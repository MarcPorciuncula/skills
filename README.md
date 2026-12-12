# Agent Skills

Personal collection of reusable agent skills and user-level guidance for portable workflow automation across harnesses.

## Skills

| Skill | Description |
|-------|-------------|
| **address-review** | Analyze and address PR review comments |
| **babysit-pr** | Watch a PR over time: address bot review comments and rebase when stale |
| **batch-jobs** | Queue heavy non-interactive batch commands through pueue so concurrent agents share host resources cleanly |
| **clean-workspaces** | Clean up worktrees for merged branches |
| **coordinate-implementation** | Retain architecture and domain decisions while delegating implementation to a subagent |
| **dev-servers** | Manage long-lived local development servers in named tmux sessions with ownership metadata and logs |
| **dex** | Decompose multi-step work into `dex` epics, tasks, and dependency DAGs, and execute task trees |
| **github-stacks** | Distinguish base-chained PRs from GitHub native Stacks (`/stacks/` and `gh stack`) and manage native stacks |
| **inspect-depot-ci** | Inspect and diagnose Depot CI failures from remote logs before reproducing locally |
| **linear-issue-workflow** | Keep Linear issues aligned with delivery units and reference them by recognizable titles |
| **map-ui-affordances** | Design and review UI structure with affordance trees |
| **opencode-subagents** | Run subagents and consult models via the OpenCode CLI |
| **pressure-test-skills** | Run blind behavior checks after skill changes |
| **testing** | Admit valuable tests, choose their level, and run red-green |
| **red-green** | Compatibility entry point for explicit TDD requests |
| **review-comment** | Draft focused, cold-read-accessible code review comments |
| **review-findings** | Audit self-review findings before changing code |
| **setup-notifications** | Set up macOS notification hooks for Claude Code |
| **setup-worktrees** | Set up a bare repo + worktrees workflow |
| **update-branch** | Rebase a branch or stack of PR branches |
| **visual-iteration** | Stage UI changes rapidly before production implementation |
| **writing-agent-guidance** | Write, revise, or review persistent agent guidance and skills |
| **writing-persistent-content** | Write durable internal or external content for its eventual audience |
| **writing-pr-bodies** | Write or revise PR titles and bodies as standalone review briefs |
| **writing-product-docs** | Write or revise reader-facing READMEs, guides, tutorials, landing pages, and release announcements |
| **writing-specs** | Write, revise, or review specifications, design docs, and RFCs at spec altitude |

## Repo utilities

These live in `.claude/skills/` and are available when working in this repo, not installed on machines:

| Skill | Description |
|-------|-------------|
| **manage-user-agent-guidance** | Manage chunked user-level guidance across supported agent harnesses |
| **sync-skills** | Compare machine vs repo skills, reconcile differences, install new ones |

## User-level agent guidance

Canonical guidance content lives in `user-agent-guidance/`. Its `chunks/` directory contains independently maintainable sections, while `examples/` contains harness-specific configuration fragments referenced by those sections.

Run the `manage-user-agent-guidance` repo utility to compare or render these chunks into a supported harness's user-level guidance file.
