---
name: ui-lab-interaction-design
description: Design and verify original UI Lab React interactions. Use for a new micro-interaction, an interaction recipe, or an A/B comparison grounded in design knowledge and browser evidence. Public demo reconstruction belongs to frontend-recreation.
---

# UI Lab Interaction Design

Build an interaction that solves a specific user problem. Start from the live component and its normal entry point, or from the prototype task when the interaction is new.

1. Identify the action, target, frequency, strongest visual signal, and confirmed result. Separate immediate input feedback from pending and confirmed business states. If motion adds little to a frequent action, compare an instant state change first.
2. Use MCP `search_design_knowledge` for relevant principles and patterns with locations. Query `search_interaction_recipes` and open a candidate with `get_interaction_recipe`. Use `pnpm --filter @ui-lab/design-knowledge knowledge search` when MCP is unavailable. Cite the author’s claim and label your application of it as a UI Lab inference. Follow the original book for visual hierarchy, spacing, typography and depth.
3. Define the state machine before styling. Specify event ownership, entry and exit, transient and persistent state, what happens on repeated and reversed input, keyboard and touch equivalence, cancellation and focus return. Share a visual layer only when targets really share a mutually exclusive transient state. Keep independent selections independent.
4. Choose a motion mechanism based on input. Use a transition for a predictable short settle. Compare a damped spring if continuous input hands off position or velocity. Keep pointer tracking and actual inputs direct where interpolation would misrepresent data. Use reduced motion to remove travel while preserving semantic feedback and decisions.
5. Implement in the established React and Preview Engine entry points. Tag original experiments `UI_LAB_ORIGINAL` and record what the source motivated, which rules were inferred, the implementation paths, and known limits. Use `frontend-recreation` for a public external demo and check permitted reuse before using code, assets, or a near port.
6. Compare A and B with the same content, viewport and task. Change a consequential interaction decision, such as a shared versus per-target layer, transition versus spring, or immediate feedback versus staged entry. Measure first response, continuity under interruption and frame cost. Describe applicable conditions and drawbacks for each. Keep subjective judgments separate from measured evidence.
7. Test real browser input and visual state. Capture start, intermediate and settled states. Assert DOM, focus, computed geometry or animation progress. Exercise rapid reversal, touch, keyboard, reduced motion and failure paths where applicable. Link only passing Chromium evidence as verified. Keep untested cases visible.

For the recipe format, lookup commands and evidence boundaries, read [the recipe engine documentation](../../../docs/INTERACTION_RECIPE_ENGINE.md).
