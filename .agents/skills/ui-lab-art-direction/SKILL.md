---
name: ui-lab-art-direction
description: Create a distinctive, coherent visual direction before building or substantially redesigning a frontend page. Inspect the real product and design system, then define composition, typography, color, surfaces, imagery, signature details, motion intent, responsive behavior, and constraints. Use for new pages, major redesigns, visual refreshes, and when generated UI looks generic.
---

# UI Lab Art Direction

## Purpose

Act as the Art Director before implementation. Translate the user's product, audience, task, content, and constraints into a concrete visual direction that a coding agent can implement.

Do not jump directly from a vague request to JSX and CSS. Do not choose a fashionable aesthetic merely because it looks impressive. A direction must fit the product and make its content and primary task clearer.

This Skill creates a brief; it does not itself implement the page.

## Mandatory reading

Read:
1. `docs/DESIGN_CONSTITUTION.md`
2. `docs/design-constitution/01-visual-design.md`
3. `docs/design-constitution/04-information-architecture.md`
4. `docs/design-constitution/06-responsive-design.md`
5. `docs/design-constitution/07-ux-states-feedback.md`
6. `docs/design-constitution/08-design-systems-engineering.md`
7. `docs/design-constitution/11-source-register.md)
8. The relevant existing project tokens, component library, brand assets, and related pages.

Use `references/art-direction-brief-template.md` as the output structure.

## Workflow

### 1. Understand the product before choosing a style

Inspect the real project and establish:
- Product type, audience, context, and primary task.
- Content type and content density.
- Primary and secondary actions.
- Existing brand, logo, colors, fonts, iconography, and design tokens.
- Existing page patterns that must remain consistent.
- Technical constraints, installed libraries, and available assets.
- User-stated visual references and what exactly should be learned from them.

Separate facts from assumptions. Do not invent a brand identity, audience, product feature, or content that the user has not supplied or the project does not establish.

### 2. Diagnose the design problem

Determine whether the task needs:
- A new visual direction.
- Better composition or information hierarchy.
- Better typography and spacing.
- Better image or media treatment.
- A more distinctive visual signature.
- Better interaction and motion.
- A restrained refinement of an already good design.

Do not redesign everything when the issue is local. Preserve strong existing decisions.

### 3. Establish the Art Direction

Define a coherent direction, not a pile of adjectives.

The brief must specify:
- One-sentence creative concept.
- Desired product personality and emotional tone.
- Composition and page silhouette.
- Main visual anchor and visual hierarchy.
- Layout structure and density.
- Typography roles and pairing logic.
- Color roles and contrast relationships.
- Surface, border, depth, and material treatment.
- Image, illustration, icon, and texture strategy.
- Signature detail that makes the page recognisable.
- Interaction and motion intent, including where motion should not be used.
- Responsive transformations.
- Accessibility and content-state considerations.
- Technical implementation constraints.

A direction must be concrete enough that two implementers would produce recognisably similar compositions, while leaving room for implementation judgement.

### 4. Avoid generic AI output without banning useful patterns

Explicitly inspect for unmotivated defaults:
- The same centered hero + three cards + logo strip composition.
- Generic SaaS dashboard grids with every item inside a card.
- Default font choices without a typographic reason.
- Purple/blue gradient backgrounds used as a substitute for art direction.
- Excessive pills, glass panels, shadows, borders, and rounded containers.
- Decorative icons or motion that do not clarify the task.
- Repeated layouts across unrelated product types.

These patterns are not forbidden. They require a product-specific reason. Prefer a distinctive composition, strong typography, deliberate whitespace, meaningful imagery, and a small number of memorable details over decoration density.

### 5. Use references responsibly

When the user provides references:
- Identify the exact qualities to borrow: composition, hierarchy, typography, color, material, interaction, or motion.
- Do not blindly copy the whole page.
- Do not infer source code or license permissions from a screenshot.
- Record source URLs and what was observed.
- Keep third-party assets and distinctive protected expression subject to the project's source and licensing rules.

When references are absent, use existing project identity and task context. Do not fabricate reference research.

### 6. Produce the brief

Use the template in `references/art-direction-brief-template.md`.

Provide:
- One recommended direction.
- At most one alternative when there is a genuine strategic choice or the user asks for options.
- A concrete implementation checklist.
- Explicit "do not do" constraints.
- Open questions only when an unknown materially changes the design.

Do not ask the user to choose among many aesthetic labels. Make a reasoned recommendation. If the user explicitly asks for implementation, proceed from the brief without an unnecessary confirmation loop unless a material product decision or risk remains unresolved.

## Output and persistence

Default: present the brief in the conversation.

Save to `docs/design-briefs/<descriptive-slug>.md` only when the task is a repository deliverable or the user asks to preserve the brief. Do not overwrite a previous brief without checking its history.

## Handoff

- Hand the brief to the implementation agent / `ui-lab-interaction-design`.
- After the page is rendered, invoke `ui-lab-visual-critic`.
- For a full generation–critique–refinement cycle, invoke `ui-lab-design-loop`.

## Completion standard

The brief is successful when it gives the generator a coherent visual concept, composition, hierarchy, design vocabulary, responsive behavior, and measurable constraints—not merely a mood-board list or a collection of adjectives.
