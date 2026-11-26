---
name: ui-lab-design-loop
description: Orchestrate a visual-quality iteration loop for frontend pages: Art Direction Brief, implementation by the generator, independent browser-based Visual Critic review, focused refinement, and re-verification. Use when building a new page, substantially redesigning a page, or when the user wants repeated visual improvement. Respect approval and repository safety boundaries.
---

# UI Lab Design Loop

## Purpose

Coordinate three distinct responsibilities:
1. Art Director defines the visual intent.
2. Generator implements the page.
3. Visual Critic independently inspects the rendered result and critiques it.

The loop exists to improve actual rendered quality, not to maximize iteration count. It must not collapse into the generator praising its own output.

## Mandatory reading

Read:
- `docs/DESIGN_CONSTITUTION.md`
- `docs/VISUAL_QUALITY_LOOP.md`
- `../ui-lab-art-direction/SKILL.md`
- `../ui-lab-visual-critic/SKILL.md`
- `../ui-lab-interaction-design/SKILL.md`
- Relevant domain references for the page.

## Roles and separation

### Art Director
Creates or updates the Art Direction Brief before substantial implementation.

### Generator
The primary coding agent (normally Codex) implements the brief using Foundation, Advanced Components, Recipes, and the real project design system. It owns source changes.

### Visual Critic
A separate evaluator. It inspects the rendered page, browser states and code evidence. It does not edit files and does not accept the generator's self-assessment as proof.

If subagents or separate agent sessions are available, run the Visual Critic in a separate context. If not, use a fresh independent review invocation after the browser evidence is collected. Disclose when independence is limited; do not claim separate-agent independence if it was not achieved.

## Execution protocol

### Phase 0 — Safety and baseline

1. Confirm target repository, branch, working tree and current commit.
2. Identify the exact route, task, constraints and target files.
3. Do not overwrite unrelated user changes.
4. Record a baseline screenshot and relevant existing behavior before modifying an existing page.
5. For new pages, record the empty or pre-generation state.
6. Establish how to revert the loop's own changes.

### Phase 1 — Art Direction

1. Inspect product context, existing tokens, typography, components, assets and page patterns.
2. Produce an Art Direction Brief using the Art Director Skill.
3. Define composition, visual anchor, hierarchy, typography, color roles, surfaces, imagery, signature detail, interaction intent, responsive behavior and explicit constraints.
4. Avoid generic AI defaults unless there is a product-specific reason.
5. If the user has explicitly asked for implementation, do not create an unnecessary approval stop. Ask only when a material product or brand decision is genuinely unresolved.

### Phase 2 — Generate

1. Implement the page or requested change against the approved brief.
2. Reuse appropriate Foundation components and existing project tokens.
3. Use Advanced Components and Recipes only when they serve the task and pass compatibility gates.
4. Preserve business behavior.
5. Start the actual app and make the target route available to the browser.
6. Capture the first rendered state.

### Phase 3 — Independent Visual Critique

1. Run the Visual Critic in a separate context where possible.
2. Capture desktop and mobile screenshots and inspect relevant interactions.
3. Critic reviews the rendered output before reading the generator's self-review.
4. Return a verdict, hard gates, preserved strengths, and at most three high-impact findings.
5. Do not let the generator negotiate away a valid finding without evidence.

### Phase 4 — Focused refinement

1. Fix the highest-impact findings first.
2. Change the smallest set of things that addresses the cause.
3. Do not add new decorative effects unless the critique establishes a user or design benefit.
4. Preserve strengths explicitly listed by the critic.
5. Re-run relevant functional and interaction tests.
6. Capture the same viewports and states again.

### Phase 5 — Re-evaluate

1. Ask the Visual Critic to compare the new result against the previous screenshots and original brief.
2. Check whether each finding is fixed, partially fixed, or still present.
3. Detect regressions in previously strong areas.
4. Record the score only when the evidence requirements are met.
5. Continue only if meaningful improvements remain.

## Iteration budget and stop rules

- Default: at most 3 critique/refinement rounds after the first implementation.
- Maximum: 5 rounds, only when each round addresses material findings and shows progress.
- Fix no more than the three highest-impact findings per round.
- Stop when there are no unresolved P0/P1 findings, no material P2 findings in the agreed scope, and the last round produces no meaningful improvement.
- Stop on plateau after two consecutive rounds without meaningful improvement.
- Stop and report if a change causes regressions or the evaluator lacks sufficient evidence.
- Never iterate endlessly to chase a subjective perfect score.
- A user may request more rounds or approve a different direction.

## Approval and write boundaries

- This Skill does not grant permission to change protected branches, push, deploy, or perform irreversible actions.
- Work only in the user-authorized project and branch.
- Respect the project's approval and diff-review requirements.
- Do not push or deploy unless explicitly requested.
- For existing user projects, preserve unrelated modifications and provide a clear diff.
- The critic remains read-only throughout the loop.

## Final deliverables

Produce:
1. Art Direction Brief.
2. Summary of generated implementation.
3. Visual Critic reports for each round.
4. Before/after screenshots at identical viewports and states.
5. Functional, responsive, accessibility and performance test results, with untested scope stated.
6. Final verdict: PASS / PARTIAL / FAIL.
7. Remaining trade-offs and known issues.
8. Git diff and commit information when changes were committed.

A high visual score alone cannot produce PASS if a hard gate fails.

## Failure modes

- No browser available: do not claim visual verification; return INSUFFICIENT_EVIDENCE or code-only findings.
- Generator and critic cannot be isolated: disclose limited independence.
- Brief conflicts with existing brand or business requirements: preserve higher-priority requirements and record the conflict.
- Critic feedback is vague: request evidence and an observable change; do not implement vague adjectives.
- Score improves but usability regresses: reject the iteration or roll it back.
