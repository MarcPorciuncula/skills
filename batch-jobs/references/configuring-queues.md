# Configuring Pueue Queues and Policy

Read this reference only when the user asks to configure, add, remove, or change `pueue` groups, concurrency limits, daemon settings, or per-machine queue routing policy.

## 1. Update `pueue` groups and concurrency limits

`pueued` persists group definitions and per-group slot limits across restarts. Inspect current state before making changes:

```bash
# Ensure daemon is running and inspect current groups and limits
pueue status >/dev/null 2>&1 || pueued -d
pueue group

# Set concurrency for an existing group (for example, default)
pueue parallel 1 -g default

# Add a new group with a slot limit
pueue group add heavy --parallel 1
pueue group add light --parallel 2

# Remove a group (fails if tasks still belong to it or if it is `default`)
pueue group remove light
```

## 2. Update `pueue.yml` daemon settings (when needed)

Daemon-level defaults live in `pueue.yml`:

- **Linux:** `${XDG_CONFIG_HOME:-$HOME/.config}/pueue/pueue.yml`
- **macOS:** `~/Library/Application Support/pueue/pueue.yml`

Common keys:

- `daemon.default_parallel_tasks`: Default slot count for newly created groups.
- `daemon.pause_group_on_failure`: Set `false` (default) so one failed build does not pause other agents' queued jobs.

Changes to `pueue.yml` take effect after restarting the daemon. Confirm no tasks are running in `pueue status` before restarting:

```bash
pueue shutdown
pueued -d
```

## 3. Update user-level guidance to match

Keep the machine's user-level agent guidance aligned with the live `pueue` groups:

1. Locate the active user-level guidance file(s) on the host (for example, `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, or the harness's global rules file) and find the `Batch Jobs` section (or `<!-- chunk:batch-jobs -->` block).
2. Add, rename, or remove group subsections (`### \`<group>\``) and their workload lists to reflect the user's requested policy.
3. Verify that every group name listed in guidance exists in `pueue group` output with the requested slot count.
