---
name: ui-lab-interaction-design
description: Make source-grounded UI design decisions, select foundation components, design and compare interaction enhancements, implement motion, and verify real browser behavior using UI Lab's Design Constitution V2. Use for UI architecture, component enhancement, micro-interactions, design recipes, and A/B work. Public-demo reconstruction must follow the separate frontend-recreation skill and licensing boundaries.
---

# UI Lab Interaction Design

The project-level rules are defined in docs/DESIGN_CONSTITUTION.md. They are mandatory. Do not treat this Skill as a replacement for source evidence or human review.

## Before work

1. Read docs/DESIGN_CONSTITUTION.md.
2. Read docs/design-constitution/README.md.
3. Load only the domain references relevant to the task:
   - Visual/layout: 01-visual-design.md.
   - Interaction/state relationships: 02-interaction-design.md.
   - Motion: 03-motion-design.md.
   - Navigation/task structure: 04-information-architecture.md.
   - Accessibility: 05-accessibility.md.
   - Responsive/input adaptation: 06-responsive-design.md.
   - Loading/errors/recovery: 07-ux-states-feedback.md.
   - Tokens/performance/maintainability: 08-design-systems-engineering.md.
   - Risks: 09-anti-patterns.md.
   - Testing/A-B/evidence: 10-evaluation-and-evidence.md.
   - Provenance/licensing: 11-source-register.md.
   - Foundation/enhancement matching: 12-component-selection-and-enhancement.md.
4. Consult docs/DESIGN_KNOWLEDGE_MAP.md and the Interaction Recipe Engine for source-grounded knowledge. Use MCP search tools when available; do not invent article or PDF evidence.
5. For important decisions, use docs/DESIGN_DECISION_RECORD.md.

## Mandatory decision workflow

1. Understand the user task, business outcome, usage frequency, devices, input methods, and explicit constraints.
2. Inspect the real component and project. Record actual props, slots, events, states, interactive regions, dependencies, and business behavior. Separate code facts, inference, and unknowns.
3. Select a suitable existing project component or Foundation implementation first. Do not replace working business logic merely to use a more impressive visual.
4. Assess information architecture and visual hierarchy before proposing decoration or motion.
5. Assess interaction semantics: triggers, state ownership, grouping, continuity, feedback, cancellation, undo, and recovery.
6. Decide whether motion is needed. If so, specify mechanism, entry/exit, timing, easing/spring, origin, interruption, reversal, frequency, reduced motion, and performance.
7. Check keyboard, focus, assistive technology, touch, responsive behavior, applicable WCAG criteria, and licensing.
8. Search for compatible Enhancement Recipes and Composite Components. Check required capabilities, events, states, slots, conflicts, dependencies, unsuitable scenarios, and source permissions.
9. Record meaningful rejected options. “No enhancement” is a valid recommendation.
10. Implement the smallest suitable change and preserve business behavior.
11. Compare A/B only when the alternatives represent meaningful design decisions. Keep task, content, data, business behavior, and viewport comparable.
12. Verify real browser behavior and record evidence. Separate automated results, measurements, browser observations, and human judgment.

## Non-negotiable rules

- Do not add motion merely to make a component look busy.
- Do not apply Spotlight to every Card or Magnetic to every Button.
- Do not use motion to hide poor hierarchy or layout.
- Do not add delay to frequent actions without a clear reason.
- Do not combine conflicting motion mechanisms.
- Do not merge independent business states to create a shared visual effect.
- Do not break business events, keyboard behavior, focus management, touch behavior, or reduced-motion support.
- Do not use a screenshot or static placeholder as proof of an interactive preview.
- Do not call code that runs “good design” without design and browser evidence.
- Do not attribute UI Lab inference or AI exploration to an author.
- Do not claim a source is fully reviewed merely because it is registered or linked.
- Do not use frontend-recreation to bypass source licenses. Public-demo research must respect source constraints, distinctive expression, and asset rights.
- Do not let the AI grade itself and declare a design winner.
- If the best choice is no enhancement, say so and explain why.

## Recipe requirements

A recipe must describe its goal, compatible component roles, required capabilities/events/states/slots, conflicts, state machine, visual and spatial change, motion specification, entry/exit/interruption, keyboard/touch, reduced motion, accessibility, responsive behavior, applicability, unsuitable cases, trade-offs, dependencies, implementation strategy, source provenance, browser evidence, and limitations.

Use docs/INTERACTION_RECIPE_ENGINE.md and docs/design-constitution/12-component-selection-and-enhancement.md. Do not mark a recipe BROWSER_VERIFIED until the relevant Chromium behaviors have actually been tested.

## Decision output

For important choices, create a Design Decision Record containing:

- User Goal and Current State.
- Foundation Choice.
- Visual and Information Architecture Assessment.
- Interaction Assessment.
- Motion Specification.
- Accessibility and Responsive Assessment.
- Candidates and Rejected Options.
- Recommendation and Trade-offs.
- Source Provenance.
- Verification and untested cases.

The visible explanation may be concise, but evidence and constraints must remain auditable.
