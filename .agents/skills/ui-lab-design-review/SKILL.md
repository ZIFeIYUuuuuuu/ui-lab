---
name: ui-lab-design-review
description: Review an existing frontend page, component, interaction, or UI Lab showcase against Design Constitution V2. Use when asked to critique, audit, assess design quality, identify weak interactions, compare design options, or decide what should be improved. Read-only by default; do not implement fixes.
---

# UI Lab Design Review

## Purpose

Apply UI Lab Design Constitution V2 to a real page or component and produce an evidence-backed design review. The goal is not to praise a design or invent visual effects. The goal is to determine what works, what does not, why it matters, what should remain unchanged, and what should be improved first.

This Skill is an audit tool, not an implementation tool.

## Mandatory reading

Before reviewing, read:

1. ../../../docs/DESIGN_CONSTITUTION.md
2. ../../../docs/design-constitution/README.md
3. ../../../docs/design-constitution/09-anti-patterns.md
4. ../../../docs/design-constitution/10-evaluation-and-evidence.md
5. ../../../docs/design-constitution/11-source-register.md
6. ../../../docs/design-constitution/12-component-selection-and-enhancement.md
7. The domain references relevant to the target:
   - Visual: 01-visual-design.md
   - Interaction: 02-interaction-design.md
   - Motion: 03-motion-design.md
   - Information architecture: 04-information-architecture.md
   - Accessibility: 05-accessibility.md
   - Responsive: 06-responsive-design.md
   - States and feedback: 07-ux-states-feedback.md
   - Engineering: 08-design-systems-engineering.md
8. ../../../docs/DESIGN_KNOWLEDGE_MAP.md and ../../../docs/INTERACTION_RECIPE_ENGINE.md when source knowledge or a recipe is relevant.

Do not treat a source being listed in the Source Register as proof that its full content has been reviewed. Do not invent article quotations, PDF page numbers, WCAG claims, or test results.

## Review workflow

### 1. Establish scope

Identify the exact page, route, component, interaction, or showcase entry.

If the target is ambiguous and materially changes the review, ask one concise clarification. Otherwise infer the narrowest reasonable target and state the assumption.

Record:
- Repository and branch/commit, when available.
- Target route, component ID, and source files.
- Whether this is a production component, a demo, a design experiment, or a prototype.
- User task and intended audience, if known.
- Whether the review is code-only, browser-assisted, or full browser review.

### 2. Collect evidence before judging

Inspect the actual implementation, not only its documentation or screenshots.

Read relevant:
- React/Vue/etc. component source.
- CSS, tokens, animation and responsive rules.
- Component contracts, Props, Slots, Events and States.
- Call sites and nested interactive regions.
- Registry source, license and dependency records.
- Existing unit and E2E tests.
- Browser evidence manifests and their dates.
- Existing Design Decision Records and related Recipes.

Separate every important statement into:
- CODE_FACT: directly visible in source or configuration.
- TEST_EVIDENCE: asserted by a named test or recorded evidence artifact.
- BROWSER_OBSERVATION: directly observed in a browser during this review.
- INFERRED: a reasoned interpretation based on evidence.
- UNKNOWN: not established by available evidence.

Do not claim to have run tests or opened a browser unless you actually did so in this review. Existing test files and manifests are historical evidence, not fresh test execution.

### 3. Understand the component's real role

Determine:
- Business or UI role, not just component name.
- Primary user task.
- Main and secondary actions.
- Interactive regions and nested controls.
- State ownership: transient versus persistent business state.
- Usage frequency.
- Input methods: pointer, keyboard, touch, assistive technology.
- Whether the component is Foundation, Enhancement Recipe, or Composite.

If role or behavior is uncertain, record UNKNOWN rather than guessing.

### 4. Review all eight design domains

For each domain assign one status:
- PASS: evidence supports the relevant requirements.
- ISSUE: a specific problem is supported by evidence.
- UNKNOWN: evidence is insufficient.
- N/A: the domain genuinely does not apply.

Review:

1. Visual Design: hierarchy, spacing, typography, color, depth, density, decoration and content states.
2. Interaction Design: affordance, triggers, state model, feedback, continuity, user control, cancellation, undo and nested interactions.
3. Motion Design: purpose, mechanism, timing, easing/spring, origin, entry/exit, frequency, interruption, reversal, reduced motion and performance.
4. Information Architecture: task path, labels, navigation, grouping, discoverability, recognition versus recall and cognitive load.
5. Accessibility: semantic HTML, keyboard, focus, assistive technology, contrast, non-color cues, touch alternatives and applicable WCAG criteria.
6. Responsive Design: content-driven layout, narrow viewports, touch behavior, hover alternatives, zoom, orientation and overflow.
7. UX States & Feedback: default, loading, pending, success, error, empty, disabled, offline and recovery states, as applicable.
8. Design Systems & Engineering: tokens, API, dependencies, source/licensing, performance, resource lifecycle, maintainability and compatibility.

Do not force every domain to apply to every component. Explain N/A where useful.

### 5. Detect anti-patterns

Use the anti-pattern register. Check especially:
- Animation Overuse.
- Decorative Noise.
- Spotlight Everywhere.
- Magnetic Everywhere.
- Hover-only Interaction.
- Hidden Affordance.
- Fake Feedback.
- Motion Conflict.
- Layout Instability.
- Visual Competition.
- Dead-end Error.
- Desktop-only Design.
- Over-engineering.
- Shared-State Overreach.
- Tooltip Dependence.
- Unbounded Motion.
- Confirmation Fatigue.
- Token Drift.

An anti-pattern is a diagnostic signal, not an automatic deletion rule. Explain its context and evidence.

### 6. Evaluate candidates

Only after understanding the actual task and component, consider:
- Keep the current implementation.
- Improve the current implementation.
- Use an existing Foundation component.
- Apply a compatible Enhancement Recipe.
- Use a Composite Component.
- Build an original solution.
- Make no enhancement.

For each meaningful candidate, check hard compatibility first:
- Component role and capabilities.
- Events, states and slots.
- Business behavior and nested controls.
- Dependencies and framework.
- Conflicting effects.
- Accessibility and reduced motion.
- Responsive and touch behavior.
- Performance constraints.
- License, source and asset rights.

Do not recommend a popular effect merely because it exists in the Registry. Record important rejected options and why they were rejected.

### 7. Prioritize findings

Use severity:
- P0 Critical: data/security/license violation, destructive business breakage, or a core task cannot be completed.
- P1 High: a primary task or essential accessibility/input path is blocked or materially misleading.
- P2 Medium: meaningful quality, consistency, responsiveness, feedback, or maintainability issue.
- P3 Polish: low-risk refinement with limited task impact.

Every finding must include:
1. Finding title and severity.
2. Evidence with exact file and line, test, or browser observation.
3. Why it matters to the user.
4. Relevant Constitution section.
5. Smallest useful recommendation.
6. How to verify the fix.
7. Confidence: high, medium, or low.

Do not inflate severity to make the report look useful.

### 8. Score only when justified

Apply the scoring rubric in references/scoring-and-severity.md only after hard gates have been assessed.

If a hard gate fails or is unknown, do not present a clean final score as if the component passed. You may provide a provisional score with explicit exclusions, or omit the score and explain why.

Never let a numeric score override a hard-gate failure or human review.

### 9. Produce the report

Use references/review-report-template.md.

The report must:
- Start with a clear verdict: KEEP, IMPROVE, REWORK, BLOCKED, or INSUFFICIENT_EVIDENCE.
- State the scope and review method.
- Separate what is already good from what needs work.
- Include the eight-domain status table.
- List findings in priority order.
- Explain which candidate is recommended and which are rejected.
- Include a verification plan.
- List evidence gaps and untested cases.
- Distinguish AUTHOR_EXPLICIT, UI_LAB_DERIVED and AI_EXPLORATION.
- Avoid vague advice such as “make it more premium” without an observable change.

Write the report in Chinese unless the user asks otherwise.

## Read-only boundary

- Do not modify application source, styles, tokens, tests, dependencies, lockfiles, or user data.
- Do not apply fixes while performing a review.
- Do not install packages or change project configuration.
- Do not claim success from a proposed fix.
- Save a report file only when the user explicitly asks for a saved report or the task explicitly requires a repository audit artifact.
- If the user asks to implement approved findings, hand off to the implementation workflow and obtain the required approval before changing files.

## Completion standard

A useful review is allowed to conclude that the current design is already appropriate. The Skill succeeds when it produces fewer, better, evidence-backed decisions—not when it produces the largest number of suggestions.
