---
name: batch-jobs
description: >
  Operate pueue and pueue-run.mjs to queue, inspect, wait on, or cancel
  non-interactive batch commands on a shared host. TRIGGER when queuing a batch
  command per user-level policy, or when inspecting, waiting on, reading logs
  from, or cancelling pueue tasks. SKIP long-lived dev servers or watchers (use
  `dev-servers` if available) and commands that do not need queuing.
---

# Batch Jobs

Use `pueue` to run non-interactive batch commands through the host's configured queues. Follow user-level guidance for which commands to queue and which group to target; this skill covers operating the queue safely.

## Queue rules and conventions

- Check that `pueue` is available before queuing. When `pueue` is not installed, run the command directly.
- Start the daemon with `pueued -d` when `pueue status` reports that the daemon is not running.
- Inspect configured groups and slot limits with `pueue group` when selecting a target group. Do not change `pueue parallel` limits or remove groups unless the user asks; concurrency limits are host configuration. When the user explicitly asks to configure or change `pueue` groups, concurrency limits, daemon settings, or queue routing policy, read [references/configuring-queues.md](references/configuring-queues.md).
- Label every queued task with `<repo>-<worktree-or-branch>-<purpose>` (for example, `backend-toolplans-test`) so other agents can identify ownership in `pueue status`.
- Use `<skill-dir>/pueue-run.mjs` for synchronous runs: it auto-starts `pueued`, quotes arguments safely, skips re-queuing on nested invocations (`PUEUE_RUN_HELD` or `PUEUE_WORKER_ID`), waits for completion, prints task logs, exits with the command's exit code, and kills the queued task on `SIGINT` or `SIGTERM`.
- Use `--async` (or raw `pueue add -p`) when you can perform non-conflicting work while the job runs, then check progress with `pueue status`, `pueue wait <id>`, or `pueue log <id>`.
- When already executing inside a queued `pueue` task (`PUEUE_WORKER_ID` or `PUEUE_RUN_HELD` set), run commands directly instead of re-queuing to avoid deadlocking a bounded queue.
- Queue only the heavy command itself: finish setup, file edits, sleeps, polling, or service checks before enqueueing rather than holding a slot idle.
- Chain dependent tasks with `pueue add --after <id>` instead of calling `pueue wait` or polling another job from inside a queued task, which holds a slot idle and deadlocks a 1-slot queue.
- Do not kill another agent's running or queued task without asking the user, unless the task is stale and no active session depends on it.

## Commands

```bash
# Inspect configured groups, limits, and active queue
pueue group
pueue status

# Synchronous run (recommended when waiting for the result)
<skill-dir>/pueue-run.mjs --label backend-toolplans-vet -- go vet ./pkg/...
<skill-dir>/pueue-run.mjs --group heavy --label backend-toolplans-gen -- task gen:ent

# Asynchronous run (enqueue and continue other work)
task_id=$(<skill-dir>/pueue-run.mjs --async --label backend-toolplans-gen -- task gen:ent)
# Or directly with pueue:
task_id=$(pueue add -p -g default -l backend-toolplans-gen -- task gen:ent)

# Wait and inspect logs
pueue wait "$task_id"
pueue log "$task_id"
pueue follow "$task_id"

# Cancel your own task or clear finished entries
pueue kill "$task_id"
pueue clean
```
