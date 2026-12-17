---
id: review-findings
description: PR review blockers, findings audits, and intermediate handoffs.
---

## Review Findings

- Before changing code in response to findings from an internal, delegated, or automated review, and before final handoff after receiving them, load `review-findings`.
- Treat explicit intermediate checkpoints (plan step, commit, work-in-progress push, draft PR, or intermediate user inspection) as handoffs, not completion; show the requested artifact and yield without running automatic self-review.
- When reviewing a PR, leave enforcement of mechanical merge conflicts, stale branches, and other required merge checks to GitHub and CI. Omit them or mention them briefly as non-blocking status notes.
- Flag a merge conflict as blocking only if it creates a semantic contradiction with the target branch or requires changing the PR's design or approach.
- Calibrate blocking severity to the affected domain's declared stability tier. For example, exclude GA-only mixed-version rollout requirements from alpha blocking criteria.
- Before reporting, posting, or acting on delegated or automated review findings, moderate them against the task or PR scope boundary, the affected domain's stability tier (blocking vs. advisory), and practical likelihood or self-healing behaviour (downgrade seemingly high-severity bugs that self-heal, recover via retries/reconciliation, or are extremely unlikely in practice).
- Do not withhold PR approval or frame deployment or merge gates (such as waiting for an earlier PR to deploy, drain, or register metrics) as review blockers. Mention rollout ordering briefly as non-blocking context when helpful, and base approval on the PR's code and design.
