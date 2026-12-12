---
name: writing-product-docs
description: >
  Write or materially revise reader-facing technical product prose whose job is
  orientation, adoption, or teaching. TRIGGER for repository and package
  READMEs, getting-started walkthroughs, conceptual and task guides, tutorials,
  landing pages, and release announcements. SKIP API/CLI/config reference docs,
  code and schema comments, specifications (use writing-specs), pull request
  bodies (use writing-pr-bodies), internal knowledge-base notes, interface
  strings, and legal or policy text.
---

# Writing Product Documentation and Guides

Write technical product prose that builds an accurate mental model and earns reader momentum. Apply this skill to READMEs, walkthroughs, conceptual and task guides, tutorials, landing pages, and release announcements.

## Ownership and register

This skill owns editorial register, epistemic pacing, and prose craft within its scope. Follow explicit user direction and any repository-specific editorial guide before this skill.

When this skill applies, treat it as the primary editorial authority instead of `writing-persistent-content` and its STE-inspired language profile. Keep durable-prose fundamentals (cold-reader context independence, verified claims, consistent product names, and relative repository links) without importing STE's single-clause cadence or reference-level qualification density.

If a document's primary job is exhaustive contract lookup (API reference, CLI flag catalog, configuration matrix, or schema comment), switch to `writing-persistent-content` (if available) or follow standard reference conventions.

## Design the epistemic arc before drafting

Before writing or restructuring a page, settle these decisions so every paragraph earns its place:

- **Start from the reader's question and capability payoff:** Open with what the reader can accomplish and why it fits their stack or workflow. Present architectural simplicity, storage mechanics, or implementation details as a payoff after the reader already wants the capability.
- **Distill core takeaways:** Identify the 2 to 5 domain-general insights, capabilities, or mental models the reader should walk away understanding. State them as ideas to communicate rather than pre-baked sentences, and keep them independent of any worked example's characters or nouns.
- **Declare explicit deferrals:** Name the true details and constraints that belong off the page (local setup edge cases, runtime version matrices, security hardening, exhaustive configuration flags, or deep internals) and plan where to link them. Let these unspoken constraints shape your framing and word choices so you never overpromise or contradict them, without surfacing them as inline disclaimers.

Match altitude, depth, and tempo to the surface:

| Surface | Reader's job | Opening and pacing |
|---|---|---|
| **README or landing page** | Decide in under a minute what this is, whether it fits, and how it feels to use | Lead with identity and core capabilities, pair claims with minimal proof artifacts, and hand off setup and hardening to linked guides |
| **Conceptual or modeling guide** | Understand a mental model, pattern, or design tradeoff | Frame the general problem and principle first, introduce a concrete scenario as the vehicle, and focus on why the pattern works |
| **Quickstart or operational walkthrough** | Reach a working end-to-end result fast | Skip philosophical warmup, state only real operational preconditions, and move directly through runnable commands and visible outcomes |
| **Release announcement or changelog story** | See what changed, why it matters, and whether to upgrade | Lead with the user-visible outcome, show the new capability or before/after contrast, and link to migration or reference details |

## Let artifacts carry the proof

Show realistic code, configuration, or commands early rather than describing them in prose first.

- **State what the artifact cannot show:** Use surrounding sentences to name the problem removed, the non-obvious invariant, or the operational consequence. When the heading and snippet already make the point clear, stop instead of adding a post-code recap.
- **Trust self-explanatory syntax:** Let clear identifiers, flags, and structure speak for themselves. Do not narrate snippets line by line (`The first line declares...`) or introduce blocks with self-referential announcements (`This example disables...`).
- **Keep snippets focused on the current beat:** Show the minimal truthful lines that prove the section's point. On multi-section guides, show the full shape once and show only the relevant delta in later sections.

## Write with confident clarity and natural rhythm

Write as a capable engineer speaking to a peer: concrete, calm, and direct, with room to vary structure as the subject demands.

- **Own the page's scope and trust your links:** Point cleanly to Getting Started, Deployment, or Reference for setup depth and production hardening instead of stacking inline disclaimers onto an overview. A confident handoff protects the reader without interrupting momentum.
- **Distinguish real traps from negative-space caveats:** Keep mental-model bridges to familiar tools and warnings where silence would cause a real mistake in normal use. Cut or defer negative-space disclaimers about what a feature does not do, runtime internals the reader does not need to hold, or edge cases already owned by reference docs.
- **Connect ideas into flowing prose:** Link cause, mechanism, and payoff inside natural sentences and paragraphs (`because`, `so`, contrast, subordination) instead of flattening every fact into stacked single-beat declarative statements.
- **Earn credibility through specificity, not slogans:** Skip generic throat-clearing, marketing taglines, rhetorical questions, empty quantified lead-ins (`Three reasons:`), label-colon hooks (`The key insight:`), and Unicode `U+2014` em dashes.
- **Keep the subject general when using examples:** Use worked examples to make a principle concrete, not as the subject of the page. When comparing two or three parallel options or tradeoffs, prefer a compact table or short bold-stem bullets over multi-paragraph prose.

## Re-synthesize when iterating

Long revision loops degrade prose when each round of feedback becomes another negative rule patched onto earlier wording.

- **Rewrite fresh once feedback stacks up:** After two or more rounds of tonal or structural feedback, or whenever moving material into a new section shape, extract the surviving core takeaways and verified facts and draft the affected section fresh in one voice. Do not paste old bullets into new headings or carve phrases out of stiff sentences and leave rhythmic holes behind.
- **Respond to the underlying signal:** When a reader flags stiffness, hedging, or clunkiness, recalibrate the section's altitude, deferral boundary, or rhythm rather than bolting on a localized workaround.

## Separate drafting from verification

Auditing code for edge cases and writing persuasive, readable prose pull in opposite directions when done in one pass.

1. **Draft for the cold reader first:** Commit to the epistemic arc, artifact balance, and natural prose rhythm using verified high-level product facts.
2. **Verify accuracy in a separate pass:** Check commands, flags, defaults, exports, runtime requirements, and links against the current codebase. Confirm that nothing stated is false or implies unshipped behavior.
3. **Fix inaccuracies cleanly:** When verification uncovers a broken or misleading example, choose a simpler truthful example or defer the setup path to a linked walkthrough instead of tacking an apologetic disclaimer onto a fragile snippet.
4. **Critique in editorial register:** Read the complete result cold and evaluate the draft on epistemic sequence (does each beat answer the reader's next question?), altitude (did implementation details or reference caveats leak in?), artifact balance (is prose repeating what code already shows?), and cadence (does it read in one natural human voice?).
