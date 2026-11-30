#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';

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

async function ensureDaemon() {
  const check = spawnSync('pueue', ['status'], { stdio: 'ignore' });
  if (check.error) {
    console.error(`[pueue-run] pueue not found on PATH: ${check.error.message}`);
    process.exit(127);
  }
  if (check.status === 0) return;

  const daemon = spawn('pueued', ['-d'], { stdio: 'ignore', detached: true });
  daemon.on('error', (err) => {
    console.error(`[pueue-run] failed to start pueued: ${err.message}`);
    process.exit(1);
  });
  daemon.unref();
  for (let attempt = 0; attempt < 25; attempt += 1) {
    await sleep(200);
    const retry = spawnSync('pueue', ['status'], { stdio: 'ignore' });
    if (retry.status === 0) return;
  }
  console.error('[pueue-run] timed out waiting for pueued to become ready');
  process.exit(1);
}

function extractExitCode(taskId) {
  const res = spawnSync('pueue', ['status', '--json'], { encoding: 'utf8' });
  if (res.status !== 0 || !res.stdout) return 1;
  try {
    const data = JSON.parse(res.stdout);
    const task = data?.tasks?.[String(taskId)];
    const done = task?.status?.Done;
    if (!done) return 1;
    const result = done.result ?? done;
    if (result === 'Success') return 0;
    if (typeof result === 'object' && result !== null) {
      if (typeof result.Failed === 'number') return result.Failed;
      if ('Killed' in result) return 137;
    }
    if (result === 'Killed') return 137;
    return 1;
  } catch {
    return 1;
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
  const waitChild = spawn('pueue', ['wait', taskId], { stdio: ['ignore', 'ignore', 'inherit'] });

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
  if (waitExit !== 0) {
    console.error(`[pueue-run] pueue wait exited with ${waitExit}`);
  }

  spawnSync('pueue', ['log', taskId], { stdio: 'inherit' });
  process.exit(extractExitCode(taskId));
}

main().catch((err) => {
  console.error(`[pueue-run] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
