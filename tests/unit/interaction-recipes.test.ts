import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { loadInteractionRecipes, nextRecipeState } from "../../packages/design-knowledge/src/recipes/engine.ts";
import { createHandlers } from "../../packages/mcp-server/src/handlers.ts";
import { experiments } from "../../apps/web/src/app/experiments/catalog.ts";
import { loadDesignKnowledge } from "../../packages/design-knowledge/src/index.ts";
import evidence from "../../apps/web/src/app/component-preview/quality-evidence.json";

test("each verified recipe resolves design sources, actual implementations and recorded Chromium cases", async () => {
  const engine = await loadInteractionRecipes();
  const verified = engine.search({ limit: 50 }).filter(({ status }) => status === "BROWSER_VERIFIED");
  expect(verified).toHaveLength(11);
  const proof: Record<string, { level: number; tests: string[] }> = evidence.results;
  for (const item of verified) {
    expect(item.knowledge.principle.kind).toBe("principle");
    expect(item.knowledge.pattern.kind).toBe("pattern");
    expect(item.sourceReferences.every(({ locator }) => locator.length > 0)).toBe(true);
    expect(item.implementation!.sourceFiles.every((path) => existsSync(path))).toBe(true);
    const record = proof[item.implementation!.componentId];
    expect(item.browserEvidence!.level).toBe(record.level);
    expect(item.browserEvidence!.tests.every((id) => record.tests.includes(id))).toBe(true);
  }
});

test("shared highlight accepts reversal and keeps selection when leaving the group", async () => {
  const item = (await loadInteractionRecipes()).get("interaction-recipe/shared-hoverfill")!;
  let current = item.machine.initial;
  for (const event of ["target-entered", "select", "target-focused", "target-changed", "target-changed", "group-exited"]) {
    current = nextRecipeState(item, current, event);
  }
  expect(current).toBe("selected");
  expect(nextRecipeState(item, current, "outside-focus")).toBe("selected");
});

test("MCP lets Codex discover and retrieve a recipe with the implementation and source chain", async () => {
  const handlers = createHandlers();
  const matching = await handlers.search_interaction_recipes({ query: "越界", limit: 5 });
  expect(matching.results).toEqual(expect.arrayContaining([expect.objectContaining({ recipeId: "interaction-recipe/elastic-limit", status: "BROWSER_VERIFIED" })]));
  await expect(handlers.get_interaction_recipe({ recipeId: "interaction-recipe/elastic-limit" })).resolves.toMatchObject({
    evidenceLevel: "PRINCIPLE_DERIVED",
    implementation: { componentId: "react-bits/elastic-slider" },
    knowledge: { pattern: { id: "pattern/map-wxad-functional-motion-4" } },
  });
  await expect(handlers.get_interaction_recipe({ recipeId: "unknown" })).rejects.toMatchObject({ code: "NOT_FOUND" });
});

test("original experiment links resolve to grounded design knowledge", async () => {
  const source = await loadDesignKnowledge();
  for (const sample of Object.values(experiments)) {
    for (const id of sample.knowledgeIds) {
      const item = source.get(id);
      expect(item && source.checkEvidence(item), id).toBe(true);
    }
  }
});
