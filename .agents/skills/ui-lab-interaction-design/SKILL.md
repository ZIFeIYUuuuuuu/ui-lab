---
name: ui-lab-interaction-design
description: Design, compare, implement, and verify UI Lab interactions using the project design constitution, source-grounded knowledge, and browser evidence. Use for component enhancement, micro-interactions, interaction recipes, and A/B design work. Public demo reconstruction belongs to frontend-recreation.
---

# UI Lab Interaction Design

**The project design constitution is mandatory.** Before proposing or implementing an interaction, read [UI Lab Design Constitution](../../../docs/DESIGN_CONSTITUTION.md). For source locations, recipe format, and evidence boundaries, also read [Design Knowledge Map](../../../docs/DESIGN_KNOWLEDGE_MAP.md) and [Interaction Recipe Engine](../../../docs/INTERACTION_RECIPE_ENGINE.md).

## Decision order

1. Understand the user task, business outcome, frequency, device context, and explicit constraints. Do not infer business semantics from a component name alone.
2. Identify the existing component and its actual interactive regions, props, slots, events, states, dependencies, and business behavior. Separate code facts from model inference and unknowns.
3. Select a mature Foundation implementation first. Reuse the user's existing component and dependencies when suitable. Do not replace working business components merely to use a more impressive visual.
4. Assess visual hierarchy, spacing, typography, color, depth, density, and empty states using Refactoring UI knowledge. Fix structural issues before adding decoration or motion.
5. Assess interaction relationships using design-dot knowledge: grouping, shared transient state, continuity, feedback, inertia, add/remove, and overlays. Share state only when targets genuinely belong to one mutually exclusive interaction group; preserve independent selections and nested actions.
6. Choose motion using Emil Kowalski's engineering guidance: transition, keyframes, spring, gesture, stagger, or no motion. Specify entry, exit, duration, easing/spring, transform origin, interruption, reversal, frequency, reduced motion, and performance. Spring is not a universal default.
7. Search search_design_knowledge for source-grounded principles and search_interaction_recipes / get_interaction_recipe for compatible recipes. Check required capabilities, events, states, slots, conflicts, dependencies, accessibility, responsive behavior, licensing, and unsuitable scenarios.
8. Produce a Design Decision Record: user goal, current state, foundation choice, visual and interaction assessment, motion specification, candidates, rejected options, recommendation, trade-offs, evidence, and unverified cases.
9. Implement the smallest appropriate change in the established React and Preview Engine entry points. Keep original business behavior intact. Tag genuinely original work UI_LAB_ORIGINAL; distinguish author claims from UI Lab inference and AI exploration.
10. Compare A and B using the same task, content, data, and viewport. Change a consequential design decision, not merely color or cosmetic parameters. Keep measured results separate from subjective judgment. Do not let the AI grade itself and declare a winner.
11. Verify real browser behavior: initial, intermediate, and settled states; hover/focus/active as applicable; rapid reversal; interruption; keyboard; touch; reduced motion; responsive layout; business actions; and performance. Capture evidence and leave untested cases explicit.

## Non-negotiable rules

- Do not add motion merely to make a component look busy.
- Do not apply Spotlight to every Card or Magnetic to every Button.
- Do not use motion to hide poor hierarchy or layout.
- Do not add delay to frequent actions without a clear reason.
- Do not combine conflicting motion mechanisms.
- Do not break business events, keyboard behavior, focus management, touch behavior, or reduced-motion support.
- Do not call code that runs “good design” without design and browser evidence.
- Do not attribute UI Lab inference or AI exploration to an author.
- Do not use frontend-recreation to bypass source licenses. For public demos, study observable behavior and create an independent implementation only after checking permitted use, source constraints, distinctive expression, and asset rights.
- If the best choice is no enhancement, say so and explain why.

## Recipe requirements

A recipe must describe its goal, compatible component roles, required capabilities/events/states/slots, conflicts, state machine, visual and spatial change, motion specification, entry/exit/interruption, keyboard/touch, reduced motion, accessibility, applicability, unsuitable cases, trade-offs, dependencies, implementation strategy, source provenance, browser evidence, and limitations.

Use the schema and validation rules in docs/INTERACTION_RECIPE_ENGINE.md. Do not mark a recipe verified until the relevant Chromium behaviors have actually been tested.
