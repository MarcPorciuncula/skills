#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';

const EXIT_DAEMON_DISCONNECTED = 75; // EX_TEMPFAIL

const PERMISSION_ERR_RE = /permission denied|operation not permitted|access denied|os error 13\b|os error 1\b/i;
const DAEMON_DOWN_RE = /connection refused|no such file or directory|failed to initialize stream|os error 111\b|os error 2\b/i;
const DAEMON_DISCONNECT_RE = /broken pipe|connection refused|connection reset|unexpected eof|failed to initialize|os error 32\b|os error 111\b|os error 104\b/i;

function usage() {
  console.error(
    'Usage: pueue-run.mjs [--group <name>] [--label <text>] [--cwd <dir>] [--async] -- <command> [args...]'
  );
  process.exit(2);
}

function shellQuote(arg) {
  if (/^[A-Za-z0-9_./:@%+=,-]+$/.test(arg)) return arg;
  return `'${arg.replace(/'/g, "'\\''")}'`;
}

function parseArgs(argv) {
  const opts = { group: null, label: null, cwd: process.cwd(), async: false };
  let i = 0;
  while (i < argv.length) {
    const arg = argv[i];
    if (arg === '--') {
      i += 1;
      break;
    }
    if (arg === '-h' || arg === '--help') {
      usage();
    }
    if (arg === '--async') {
      opts.async = true;
      i += 1;
    } else if (arg === '-g' || arg === '--group') {
      opts.group = argv[i + 1] ?? usage();
      i += 2;
    } else if (arg === '-l' || arg === '--label') {
      opts.label = argv[i + 1] ?? usage();
      i += 2;
    } else if (arg === '-w' || arg === '--cwd') {
      opts.cwd = argv[i + 1] ?? usage();
      i += 2;
    } else if (arg.startsWith('-')) {
      console.error(`[pueue-run] unknown option: ${arg}`);
      usage();
    } else {
      break;
    }
  }
  const cmd = argv.slice(i);
  if (cmd.length === 0) usage();
  return { opts, cmd };
}

function runDirect(cmd, cwd) {
  const res = spawnSync(cmd[0], cmd.slice(1), {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, PUEUE_RUN_HELD: '1' },
  });
  if (res.error) {
    console.error(`[pueue-run] failed to execute ${cmd[0]}: ${res.error.message}`);
    process.exit(127);
  }
  if (res.signal) {
    process.kill(process.pid, res.signal);
  }
  process.exit(res.status ?? 1);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function checkDaemonStatus() {
  const res = spawnSync('pueue', ['status'], { encoding: 'utf8' });
  if (res.error) {
    console.error(`[pueue-run] pueue not found on PATH: ${res.error.message}`);
    process.exit(127);
  }
  return { status: res.status ?? 1, stderr: (res.stderr || '').trim() };
}

async function ensureDaemon() {
  const check = checkDaemonStatus();
  if (check.status === 0) return;

  if (PERMISSION_ERR_RE.test(check.stderr)) {
    console.error(
      `[pueue-run] permission denied accessing pueue daemon socket (not starting pueued):\n${check.stderr}`
    );
    process.exit(1);
  }

  if (!DAEMON_DOWN_RE.test(check.stderr)) {
    console.error(
      `[pueue-run] pueue status failed (exit ${check.status}):\n${check.stderr || '(no stderr)'}`
    );
    process.exit(check.status || 1);
  }

  const daemon = spawn('pueued', ['-d'], { stdio: 'ignore', detached: true });
  daemon.on('error', (err) => {
    console.error(`[pueue-run] failed to start pueued: ${err.message}`);
    process.exit(1);
  });
  daemon.unref();

  let lastStderr = '';
  for (let attempt = 0; attempt < 25; attempt += 1) {
    await sleep(200);
    const retry = checkDaemonStatus();
    if (retry.status === 0) return;
    lastStderr = retry.stderr;
    if (PERMISSION_ERR_RE.test(lastStderr)) {
      console.error(
        `[pueue-run] permission denied accessing pueue daemon socket:\n${lastStderr}`
      );
      process.exit(1);
    }
  }
  console.error(
    `[pueue-run] timed out waiting for pueued to become ready${lastStderr ? `:\n${lastStderr}` : ''}`
  );
  process.exit(1);
}

function inspectTaskResult(taskId) {
  const res = spawnSync('pueue', ['status', '--json'], { encoding: 'utf8' });
  const stderr = (res.stderr || '').trim();
  if (res.status !== 0 || !res.stdout) {
    if (PERMISSION_ERR_RE.test(stderr)) {
      return { ok: false, kind: 'permission', detail: stderr };
    }
    if (DAEMON_DISCONNECT_RE.test(stderr) || DAEMON_DOWN_RE.test(stderr)) {
      return { ok: false, kind: 'daemon_disconnected', detail: stderr };
    }
    return { ok: false, kind: 'status_failed', detail: stderr || `exit ${res.status ?? 1}` };
  }
  try {
    const data = JSON.parse(res.stdout);
    const task = data?.tasks?.[String(taskId)];
    if (!task) {
      return { ok: false, kind: 'not_found', detail: `task ${taskId} not found in pueue status` };
    }
    const done = task?.status?.Done;
    if (!done) {
      return { ok: false, kind: 'not_done', detail: `task ${taskId} is not Done` };
    }
    const result = done.result ?? done;
    if (result === 'Success') return { ok: true, code: 0 };
    if (typeof result === 'object' && result !== null) {
      if (typeof result.Failed === 'number') return { ok: true, code: result.Failed };
      if ('Killed' in result) return { ok: true, code: 137 };
    }
    if (result === 'Killed') return { ok: true, code: 137 };
    return { ok: true, code: 1 };
  } catch (err) {
    return {
      ok: false,
      kind: 'parse_error',
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

async function main() {
  const { opts, cmd } = parseArgs(process.argv.slice(2));

  // Avoid self-deadlock when already executing inside a queued pueue task.
  if (process.env.PUEUE_RUN_HELD === '1' || process.env.PUEUE_WORKER_ID) {
    runDirect(cmd, opts.cwd);
  }

  await ensureDaemon();

  const quotedCmd = `PUEUE_RUN_HELD=1 ${cmd.map(shellQuote).join(' ')}`;
  const addArgs = ['add', '--print-task-id', '-w', opts.cwd];
  if (opts.group) addArgs.push('-g', opts.group);
  if (opts.label) addArgs.push('-l', opts.label);
  addArgs.push('--', quotedCmd);

  const add = spawnSync('pueue', addArgs, { encoding: 'utf8' });
  if (add.status !== 0) {
    process.stderr.write(add.stderr || '[pueue-run] pueue add failed\n');
    process.exit(add.status ?? 1);
  }

  const taskId = add.stdout.trim();
  if (!/^\d+$/.test(taskId)) {
    console.error(`[pueue-run] unexpected task id from pueue add: ${JSON.stringify(taskId)}`);
    process.exit(1);
  }

  if (opts.async) {
    console.log(taskId);
    process.exit(0);
  }

  console.error(`[pueue-run] queued task ${taskId}${opts.label ? ` (${opts.label})` : ''}`);

  let cleanedUp = false;
  let waitStderr = '';
  const waitChild = spawn('pueue', ['wait', taskId], { stdio: ['ignore', 'ignore', 'pipe'] });
  waitChild.stderr.on('data', (chunk) => {
    const text = chunk.toString('utf8');
    waitStderr += text;
    process.stderr.write(text);
  });

  const abort = (signal, code) => {
    if (cleanedUp) return;
    cleanedUp = true;
    waitChild.kill('SIGTERM');
    console.error(`[pueue-run] received ${signal}, cancelling task ${taskId}`);
    spawnSync('pueue', ['kill', taskId], { stdio: 'ignore' });
    process.exit(code);
  };

  process.on('SIGINT', () => abort('SIGINT', 130));
  process.on('SIGTERM', () => abort('SIGTERM', 143));

  const waitExit = await new Promise((resolve) => {
    waitChild.on('close', (code) => resolve(code ?? 1));
    waitChild.on('error', () => resolve(1));
  });

  if (cleanedUp) return;

  const taskResult = inspectTaskResult(taskId);
  if (!taskResult.ok) {
    if (
      taskResult.kind === 'daemon_disconnected' ||
      (waitExit !== 0 && DAEMON_DISCONNECT_RE.test(waitStderr))
    ) {
      console.error(
        `[pueue-run] lost connection to pueued while waiting for task ${taskId} (daemon communication failure, not necessarily a command failure); inspect with 'pueue status' and 'pueue log ${taskId}' once pueued is reachable`
      );
      process.exit(EXIT_DAEMON_DISCONNECTED);
    }
    console.error(
      `[pueue-run] could not read final status for task ${taskId} (${taskResult.kind}): ${taskResult.detail}`
    );
    process.exit(1);
  }

  if (waitExit !== 0) {
    console.error(`[pueue-run] pueue wait exited with ${waitExit} for task ${taskId}`);
  }

  spawnSync('pueue', ['log', taskId], { stdio: 'inherit' });
  process.exit(taskResult.code);
}

main().catch((err) => {
  console.error(`[pueue-run] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
