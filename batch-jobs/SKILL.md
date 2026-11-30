---
name: batch-jobs
description: >
  Queue heavy non-interactive batch commands (compilation, test suites, code
  generation, bundlers, database migrations, container builds) through pueue so
  concurrent agents share host CPU and memory cleanly. TRIGGER before running,
  inspecting, waiting on, or cancelling resource-intensive batch commands on a
  host shared with other agents. SKIP long-lived dev servers or watchers (use
  `dev-servers` if available) and fast lightweight commands.
---

# Batch Jobs

Use `pueue` as the shared queue for heavy non-interactive batch jobs so concurrent agents serialize resource-intensive work instead of starving the host.

## When to queue vs run directly

| Workload | Action |
|---|---|
| Compilation, type-checking, linters on large packages, test suites, code generation, bundlers, database migrations, container builds | Queue through `pueue` |
| Long-lived dev servers, file watchers, tunnels | Use `dev-servers` (if available) or `tmux` directly |
| Fast lightweight commands (`git`, `rg`, `ls`, `cat`, single-file formatting, status checks) | Run directly without queueing |
| Commands already running inside a queued `pueue` task (`PUEUE_WORKER_ID` or `PUEUE_RUN_HELD` set) | Run directly to avoid deadlocking on a 1-slot queue |

## Queue setup and conventions

- Check that `pueue` is available before queueing. When `pueue` is not installed, fall back to running the command directly with reduced concurrency flags if needed.
- Start the daemon with `pueued -d` when `pueue status` reports that the daemon is not running, and keep the `default` group at `1` parallel slot (`pueue parallel 1`) unless the host has clear headroom for more.
- Label every queued task with `<repo>-<worktree-or-branch>-<purpose>` (for example, `backend-toolplans-test`) so other agents can identify ownership in `pueue status`.
- Use `<skill-dir>/pueue-run.mjs` for synchronous runs: it auto-starts `pueued`, quotes arguments safely, waits for completion, prints task logs, exits with the underlying command's exit code, and kills the queued task if the caller receives `SIGINT` or `SIGTERM`.
- Use `--async` (or raw `pueue add -p`) when you can perform other non-conflicting work while the job runs, then check progress with `pueue status`, `pueue wait <id>`, or `pueue log <id>`.
- Do not kill another agent's running or queued task without asking the user, unless the task is stale and no active session depends on it.

## Commands

```bash
# Synchronous run (recommended when waiting for the result)
<skill-dir>/pueue-run.mjs --label backend-toolplans-vet -- go vet ./pkg/...

# Asynchronous run (enqueue and continue other work)
task_id=$(<skill-dir>/pueue-run.mjs --async --label backend-toolplans-gen -- task gen:ent)
# Or directly with pueue:
task_id=$(pueue add -p -l backend-toolplans-gen -- task gen:ent)

# Inspect queue, wait, and read logs
pueue status
pueue wait "$task_id"
pueue log "$task_id"
pueue follow "$task_id"

# Cancel your own task or clear finished entries
pueue kill "$task_id"
pueue clean
```
