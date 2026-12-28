---
id: paseo-writing-delegation
description: Route dedicated writing, PR body writing, and agent guidance writing to Paseo Gemini profiles when available.
---

## Writing Delegation (Paseo)

- When running under Paseo with Antigravity Gemini profiles available (`list_profiles` / `mcp_paseo_list_profiles`), delegate dedicated writing tasks (docs, READMEs, guides, copy), PR body writing, and agent guidance writing to a Gemini subagent in the same workspace via `create_agent` / `mcp_paseo_create_agent`:
  - **Default (`Gemini 4 Neon (Medium)`):** Nuanced human-facing prose, substantial PR bodies, and agent guidance writing.
  - **Routine or bounded writing (`Gemini Helium (High)` or `Gemini Helium (Medium)`):** Short PR bodies, mechanical doc updates, and straightforward copy when Neon is unnecessary.
- If you are already running on a Gemini Neon or Helium model, handle the writing directly instead of spawning a redundant subagent.
