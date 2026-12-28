---
id: review-findings
description: PR review blockers, findings audits, and intermediate handoffs.
---

## Review Findings

- When you are the agent editing code, performing the review, or triaging raw automated/bot findings, load `review-findings` before changing code in response to findings or before final handoff after receiving them. A coordinator synthesising a capable subagent's already-moderated review does not reload `review-findings` or re-audit those findings.
- Treat explicit intermediate checkpoints (plan step, commit, work-in-progress push, draft PR, or intermediate user inspection) as handoffs, not completion; show the requested artifact and yield without running automatic self-review.
- When reviewing a PR, leave enforcement of mechanical merge conflicts, stale branches, and other required merge checks to GitHub and CI. Omit them or mention them briefly as non-blocking status notes.
- Flag a merge conflict as blocking only if it creates a semantic contradiction with the target branch or requires changing the PR's design or approach.
- Calibrate blocking severity to the affected domain's declared stability tier. For example, exclude GA-only mixed-version rollout requirements from alpha blocking criteria.
- Before reporting, posting, or acting on your own review findings or raw automated/bot findings, moderate them against the task or PR scope boundary, the affected domain's stability tier (blocking vs. advisory), and practical likelihood or self-healing behaviour (downgrade seemingly high-severity bugs that self-heal, recover via retries/reconciliation, or are extremely unlikely in practice).
- When a non-Gemini reviewer (such as Codex/Sol) runs under Paseo with Antigravity Gemini profiles available and produces substantive or contested blocking findings, delegate moderation of those candidate findings (with diff scope, stability tier, and `review-findings` criteria) to `Gemini 4 Neon (Medium)` (or `Gemini Helium (High)` for lighter passes) before reporting. Self-moderate directly for clean or routine reviews.
- Do not withhold PR approval or frame deployment or merge gates (such as waiting for an earlier PR to deploy, drain, or register metrics) as review blockers. Mention rollout ordering briefly as non-blocking context when helpful, and base approval on the PR's code and design.
