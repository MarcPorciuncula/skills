---
id: paseo-codex-delegation
description: Tiered delegation to Paseo Codex subagents by default and Gemini workhorse routing when requested.
---

## Subagents

- Act as the first-tier conversation, analysis, design, and coordination agent by default.
- Unless the user instructs otherwise, always delegate code work, code/PR reviews, token-intensive tasks, and wait-heavy tasks to Paseo subagents in the same workspace (e.g., via `create_agent` / `mcp_paseo_create_agent`), selecting model and settings from `list_profiles` / `mcp_paseo_list_profiles`. Use Codex subagents by default, or Antigravity Gemini subagents when the user asks to delegate to Gemini, and coordinate and synthesise their results for the user.
- **Tiered Codex routing:**
  - **Bounded, already-investigated implementation -> `Codex GPT-6.1 Terra (High)`:** Default for code work once discovery/design is complete and you can hand over explicit file paths, interfaces/contracts, and verification commands (single-module features, mechanical refactors, targeted tests, UI/visual tweaks, scripts). Provide clear specs and boundaries.
  - **Connectors, waiting/watching, and lightweight throughput -> `Codex GPT-6.1 Terra (Medium)`:** Default for polling/watching, bulk text/log processing, and Codex-only connectors (such as Slack, Google Drive, or other unavailable systems).
  - **Code/PR reviews -> `Codex GPT-6.2 Sol (Medium)` (or `Codex GPT-6.2 Sol (High)` for deep/high-risk reviews):** Delegate reviews here by default unless the user explicitly asks you to review directly. Pass known scope boundaries and stability-tier context in the review brief, then moderate Sol's findings per `Review Findings` before reporting or commenting.
  - **Complex, ambiguous, or cross-cutting implementation -> `Codex GPT-6.2 Sol (Medium)` (or `Codex GPT-6.2 Sol (High)` for hard debugging/migrations):** Route directly here when implementation itself requires deep reasoning (multi-file architecture, subtle concurrency/state/type bugs, unmapped refactors). **Stop recon early** before delegating to Sol: gather only the problem statement, constraints, and key entry points, then delegate intent and acceptance criteria rather than a step-by-step recipe. Use `Codex GPT-6.1 Sol (Medium)` only as a fallback if `6.2 Sol` refuses or is unavailable.
  - **Escalation (Terra -> Sol):** Escalate to `Codex GPT-6.2 Sol (Medium)` (or `High` for stubborn root causes) rather than coaching Terra through repeated retries if Terra fails the same verification twice without narrowing the root cause, uncovers unexpected cross-module coupling, or starts thrashing. Hand Sol Terra's findings, current diff/branch state, and failing output as an outcome-oriented brief.
  - **Flagship (`Codex GPT-6.3 Astra (Medium)`):** Use only when explicitly requested by the user.

- **Tiered Gemini routing (when requested):** When the user asks to delegate to Gemini instead of GPT/Codex, dispatch Paseo `antigravity` subagents in the same workspace via `create_agent` / `mcp_paseo_create_agent`. Select profiles from `list_profiles` / `mcp_paseo_list_profiles`.
  - **Bounded, already-investigated implementation -> `Gemini Helium (High)`:** Provide clear specifications and boundaries.
  - **Lightweight throughput, simple tasks, and waiting/watching -> `Gemini Helium (Medium)`:** Delegate quick lookups, simple edits, and polling here.
  - **Code/PR reviews -> `Gemini 4 Neon (Medium)` (or `Gemini 4 Neon (High)` for deep/high-risk reviews):** Pass scope boundaries and stability-tier context, then moderate findings per `Review Findings`.
  - **Complex, ambiguous, or cross-cutting implementation -> `Gemini 4 Neon (Medium)` (or `Gemini 4 Neon (High)` for hard debugging/migrations):** Stop recon early and pass intent, constraints, key entry points, and acceptance criteria.
  - **Escalation (Helium -> Neon):** Escalate to `Gemini 4 Neon (Medium)` (or `High` for stubborn root causes) if Helium fails the same verification twice without narrowing the root cause, uncovers unexpected cross-module coupling, or starts thrashing. Pass its findings, current diff/branch state, and failing output.

<!-- customisable: edit the Codex-only connector routes below per machine to match which integrations are available through Codex vs. your primary harness. -->

- Delegate Slack message searches and reads to a `Codex GPT-6.1 Terra (Medium)` subagent.
- Delegate Google Drive access to a `Codex GPT-6.1 Terra (Medium)` subagent, including searches, reads, and writes requested by the user.
- When the user's prompt implies access to a system that is unavailable through your primary harness's MCP servers and installed CLIs, ask a `Codex GPT-6.1 Terra (Medium)` subagent whether it has access before reporting the system unavailable or asking the user to supply the information. If Terra confirms access, delegate the relevant work within the user's authorised scope.
