import { loadDesignKnowledge } from "../../packages/design-knowledge/src/index.ts";
import { expect, it } from "vitest";
import { evaluate } from "../evaluation/knowledge-search.mts";

it("verifies corpus references and rejects forged printed page and article location", async () => {
  const knowledge = await loadDesignKnowledge();
  const hover = knowledge.get("interaction/hover-fill")!;
  const card = knowledge.get("recipe/book-card-spacing-depth")!;
  expect(knowledge.checkEvidence(hover)).toBe(true);
  expect(knowledge.checkEvidence(card)).toBe(true);
  const hoverReference = hover.sourceReferences[0];
  const bookReference = card.sourceReferences[0];
  if (hoverReference.sourceType === "BOOK" || bookReference.sourceType !== "BOOK") throw new Error("实际来源种类发生变化");
  hoverReference.locator += "#invalid";
  bookReference.printedPage += 1;
  expect(knowledge.checkEvidence(hover)).toBe(false);
  expect(knowledge.checkEvidence(card)).toBe(false);
});

it("runs the preregistered search evaluation without a model", async () => {
  const benchmark = await evaluate(false);
  const keyword = benchmark.metrics.keyword;
  const mixed = benchmark.metrics["mixed-without-semantic"];
  expect(benchmark.count).toBe(25);
  expect(mixed.violations).toBe(0);
  expect(mixed.recallAt5!).toBeGreaterThan(keyword.recallAt5!);
  expect(benchmark.cases["mixed-without-semantic"].filter(({ group }) => group !== "holdout")
    .every(({ missedThreshold }) => !missedThreshold)).toBe(true);
});
