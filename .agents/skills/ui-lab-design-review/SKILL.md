---
name: ui-lab-design-review
description: Perform a read-only, evidence-backed review of an existing frontend page, component, interaction, architecture, or design system against Design Constitution V2. Use for code-level design audits and broad eight-domain reviews. For rendered visual quality and screenshots, use ui-lab-visual-critic; for generation-to-critique iteration, use ui-lab-design-loop.
---

# UI Lab Design Review

## Purpose

Apply UI Lab Design Constitution V2 to a real page, component, interaction, or design-system implementation. This is a read-only source and design-structure audit. It is not the visual generation agent and not the iterative visual loop.

For screenshot-led visual judgement, delegate to or invoke `ui-lab-visual-critic`. For a new page or major redesign, use `ui-lab-art-direction` first. For repeated generation, critique, and refinement, use `ui-lab-design-loop`.

## Mandatory reading

Read:
1. `docs/DESIGN_CONSTITUTION.md`
2. `docs/design-constitution/README.md`
3. `docs/design-constitution/09-anti-patterns.md`
4. `docs/design-constitution/10-evaluation-and-evidence.md`
5. `docs/design-constitution/11-source-register.md`
6. `docs/design-constitution/12-component-selection-and-enhancement.md`
7. Relevant domain references.
8. `docs/DESIGN_KNOWLEDGE_MAP.md` and `docs/INTERACTION_RECIPE_ENGINE.md` when relevant.

## Workflow

1. Establish repository, branch, commit, target route/component and scope.
2. Inspect source, styles, tokens, Props, Slots, Events, States, nested controls, dependencies, licenses and existing tests.
3. Separate CODE_FACT, TEST_EVIDENCE, BROWSER_OBSERVATION, INFERRED and UNKNOWN.
4. Identify the real user task and component role; do not infer semantics from the component name alone.
5. Review all applicable design domains and detect contextual anti-patterns.
6. Compare keeping, improving, replacing, enhancing, using a Composite Component, or making no change.
7. Prioritize findings by user impact and provide exact evidence, a smallest useful recommendation and a verification plan.
8. Use the report template in `references/review-report-template.md`.

## Read-only boundary

Do not modify application source, styles, tokens, tests, dependencies, lockfiles or user data. Do not claim to have opened a browser or run tests unless that happened in the current review. Historical test files are not fresh test execution.

## Completion standard

A review may conclude KEEP or INSUFFICIENT_EVIDENCE. Do not invent problems to fill a report. Visual aesthetics cannot be reliably judged from source alone; invoke Visual Critic when rendered screenshots and browser interaction are required.
