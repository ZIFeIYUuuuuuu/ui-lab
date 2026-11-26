# UI Lab Visual Quality Loop

## 1. Goal

The loop connects Art Direction, implementation and independent critique so that visual quality is evaluated on the rendered product rather than inferred from source code or the generator's confidence.

## 2. Roles

| Role | Responsibility | May edit product code? |
|---|---|---|
| Art Director | Define the creative direction and implementation constraints | No |
| Generator | Implement the page and respond to critique | Yes, within authorization |
| Visual Critic | Inspect screenshots, browser behavior and source evidence; identify quality gaps | No |
| Owner | Set product intent, approve material direction and accept final result | Yes, by explicit approval |

Prefer a separate agent context for the Visual Critic. If unavailable, use a fresh review invocation and disclose that separation is limited.

## 3. Pipeline

`Baseline → Art Direction Brief → Generate → Browser Render → Independent Critique → Focused Fixes → Re-render → Re-critique → Final Gate`

## 4. Baseline and comparability

For an existing page, capture the original route before changes. Keep viewport, content, data, browser settings and interaction state comparable across rounds. For a new page, preserve the first generated result as the baseline.

Minimum full-review capture:
- Desktop: 1440 × 1000 CSS px (or nearest practical size).
- Mobile: 390 × 844 CSS px.
- Initial viewport and full page.
- At least one meaningful scrolled region.
- Primary interaction and one secondary interaction.
- Keyboard path for one important task.
- Reduced-motion state when motion is used.

A code-only review must not claim visual verification.

## 5. Critique contract

Each round returns:
- Verdict.
- Hard-gate status.
- What works and must be preserved.
- Up to three highest-impact findings.
- Exact screenshot region or source evidence.
- User impact and concrete correction.
- Required regression checks.
- Evidence gaps.

The critic must not edit source files.

## 6. Iteration budget

- Default maximum: 3 refinement rounds.
- Absolute maximum: 5, only with meaningful progress.
- Stop after two rounds without meaningful improvement.
- Stop when agreed hard gates pass and no material finding remains.
- Revert a regression rather than accumulating patches.
- A score is optional and only valid with adequate browser evidence.

## 7. Final quality gates

Visual:
- Art Direction is recognisable in the rendered page.
- Composition and hierarchy are coherent.
- Typography, color, spacing, surfaces and assets are intentional.
- The result is not generic without a product-specific reason.

Interaction:
- Primary and secondary actions are discoverable.
- Feedback matches real state.
- Motion has a purpose and can be interrupted where appropriate.
- Keyboard and touch paths work.

Responsive and accessibility:
- Relevant viewports do not block the task.
- Focus and semantics are usable.
- Reduced motion is respected.
- Applicable WCAG checks are recorded.

Engineering:
- Relevant tests and build pass.
- No new critical console/runtime errors.
- Performance risks are measured or explicitly unverified.
- License and asset provenance are clear.

## 8. Reporting

Keep the following separate:
- Art Direction Brief.
- Generator implementation notes.
- Visual Critic reports.
- Automated test results.
- Browser observations.
- Performance measurements.
- Human owner approval.

Do not convert any one of these into another. In particular, a screenshot is not an interaction test, a passing E2E test is not a design-quality verdict, and an AI score is not owner approval.
