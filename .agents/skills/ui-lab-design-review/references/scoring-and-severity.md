# Design Review — Severity and Scoring

## 1. Finding severity

| Severity | Definition | Examples |
|---|---|---|
| P0 Critical | Security, privacy, licensing, destructive business failure, or core task impossible | Unauthorized file write; purchase action broken; prohibited asset redistribution |
| P1 High | Primary task or essential accessibility/input path blocked or materially misleading | Reduced-motion setting ignored by major motion; keyboard cannot operate essential dialog |
| P2 Medium | Meaningful usability, visual hierarchy, state feedback, responsiveness, consistency, or maintainability problem | Toggle label does not match effect; mobile layout hides a secondary action |
| P3 Polish | Low-risk refinement with limited task impact | Small easing refinement; minor spacing inconsistency |

Severity must be justified by user impact, not by how easy the issue is to spot.

## 2. Hard gates

Assess before scoring:

- Business semantics and core task are correct.
- Existing business behavior is preserved.
- Technology, dependencies and framework are compatible.
- License, copyright and asset rights are clear for the intended use.
- Keyboard, focus, touch and assistive-technology paths are defined where applicable.
- Reduced-motion behavior is reasonable where motion exists.
- Responsive behavior is defined for relevant viewports.
- Performance risk is acceptable or explicitly unmeasured.
- No unresolved blocking defect exists.

Use PASS / FAIL / UNKNOWN. FAIL blocks approval. UNKNOWN prevents a full approval claim.

## 3. Weighted candidate score

Only score candidates after hard gates are assessed. Rate each dimension from 0 to 5, then calculate the weighted result:

| Dimension | Weight |
|---|---:|
| Business and semantic fit | 20 |
| Interaction quality and predictability | 20 |
| Visual coherence | 15 |
| Motion quality | 15 |
| Continuity and interruptibility | 10 |
| Practical user value | 10 |
| Implementation and maintenance cost | 10 |
| Total | 100 |

Formula: sum of (dimension rating / 5 × dimension weight).

Rules:
- Attach evidence and a short rationale to every rating.
- If a dimension is UNKNOWN or not applicable, do not silently score it as zero; mark it unscored and explain how the total is normalized or omit the total.
- If a hard gate FAILS, do not present the weighted score as an approval.
- The score ranks alternatives; it is not an objective measure of aesthetic quality.
- AI scoring is not human design approval.

## 4. Evidence levels

- SOURCE_LOCATED: a source location is known.
- SOURCE_REVIEWED: the specific content has been inspected.
- IMPLEMENTED: code exists.
- BROWSER_VERIFIED: a named behavior was tested in a named browser, viewport and input mode.
- HUMAN_REVIEWED: a human assessed the design.
- APPROVED: project owner accepted it.

Do not infer a stronger state from a weaker one. A test file is not proof that the test ran in the current review. A Boolean accessibility flag is not proof of full WCAG conformance.

## 5. Verdict mapping

- KEEP: no meaningful issue is supported by evidence; preserve the design.
- IMPROVE: keep the core direction and fix prioritized issues.
- REWORK: the structure or interaction model does not fit the task.
- BLOCKED: a hard gate fails or a critical defect exists.
- INSUFFICIENT_EVIDENCE: the available material cannot support a reliable judgment.
