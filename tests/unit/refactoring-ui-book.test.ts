import { describe, expect, it } from "vitest";
import { getComponent } from "../../packages/component-registry/src/index.ts";
import { bookId, editionHash } from "../../packages/design-knowledge/src/book/identity.ts";
import { integrateBook, readRefactoringBook } from "../../packages/design-knowledge/src/book/import.ts";
import { loadDesignKnowledge } from "../../packages/design-knowledge/src/index.ts";
import { readSnapshot, decodeSnapshot } from "../../packages/design-knowledge/src/ingestion/store.ts";
import { buildSnapshot } from "../../packages/design-knowledge/src/ingestion/index.ts";
import { validateReferences } from "../../packages/design-knowledge/src/relations/index.ts";
import { reviewEntry, verificationStatus } from "../../packages/design-knowledge/src/extraction/review.ts";

const snapshot = await readSnapshot();
const api = await loadDesignKnowledge();
const book = api.books().find(({ sourceId }) => sourceId === bookId)!;
const knowledge = api.search({ sourceId: bookId });
const now = "2026-11-22T10:00:01.000Z";

describe("Refactoring UI book import", () => {
  it("preserves the edition's nine chapters and detached physical pages", () => {
    expect(book.contentHash).toBe(editionHash);
    expect(book.totalPages).toBe(235);
    expect(book.chapterIndex.map(({ printedStart }) => printedStart)).toEqual([6, 29, 55, 87, 118, 149, 173, 191, 215]);
    expect(book.chapterIndex.map(({ pdfStart }) => pdfStart)).toEqual([6, 33, 61, 96, 131, 163, 188, 207, 231]);
    expect(book.evidence).toHaveLength(108);
    expect(book.evidence.filter((evidence) => evidence.visual)).toHaveLength(58);
    expect(book.evidence.find(({ id }) => id === "visual/dialog-elevation")).toMatchObject({
      printedPage: 160, pdfPage: 175, sectionTitle: "利用阴影表达海拔高度",
    });
    expect(api.articles().some(({ sourceId }) => sourceId === bookId)).toBe(false);
  });

  it("validates every page, evidence pointer, and required recipe dependency", () => {
    expect(knowledge.filter(({ kind }) => kind === "principle")).toHaveLength(50);
    expect(knowledge.filter(({ kind }) => kind === "pattern").every((item) => item.kind === "pattern" && item.patternDomain === "visual")).toBe(true);
    expect(knowledge.filter(({ kind }) => kind === "quality-rule")).toHaveLength(12);
    expect(knowledge.filter(({ kind }) => kind === "recipe")).toHaveLength(12);
    expect(knowledge.filter(({ kind }) => kind === "principle").every((item) => item.sourceReferences.some(
      (ref) => ref.sourceType === "BOOK" && ref.evidenceReference.startsWith("visual/"),
    ))).toBe(true);
    validateReferences(snapshot.articles, snapshot.knowledge, snapshot.books);
    const wrong = structuredClone(snapshot.knowledge.find(({ id }) => id === "recipe/book-dialog-elevation")!);
    const ref = wrong.sourceReferences[0];
    if (ref.sourceType !== "BOOK") throw new Error("Expected a book reference");
    ref.printedPage = ref.pdfPage;
    expect(() => validateReferences(snapshot.articles, [wrong], snapshot.books)).toThrow("原文定位无效");
  });

  it("preserves attributed source components and only links real registry implementations as derived", () => {
    const edges = snapshot.relations.filter((item) => item.from.includes("/book-"));
    const registry = edges.filter(({ kind }) => kind === "registry-example");
    expect(new Set(registry.map(({ to }) => to)).size).toBe(8);
    expect(registry.every((edge) => getComponent(edge.to) && edge.evidenceLevel === "PRINCIPLE_DERIVED")).toBe(true);
    expect(edges).toContainEqual(expect.objectContaining({ from: "principle/book-action-semantics",
      to: "component-type:button", evidenceLevel: "ORIGINAL_PRACTICE" }));
    expect(edges).toContainEqual(expect.objectContaining({ from: "recipe/book-drawer-layering",
      to: "component-type:drawer", evidenceLevel: "PRINCIPLE_DERIVED" }));
    expect(registry.some(({ from }) => from === "recipe/book-drawer-layering")).toBe(false);
    expect(api.search({ sourceId: bookId, componentType: "select" }).map(({ id }) => id)).toContain("pattern/book-elevation");
  });

  it("keeps book results pending and requires the exact evidence to approve", () => {
    expect(knowledge.every(({ verificationStatus }) => verificationStatus === "PENDING_REVIEW")).toBe(true);
    const row = snapshot.knowledge.find(({ id }) => id === "recipe/book-dialog-elevation")!;
    const after = reviewEntry(snapshot, row.id, row.contentHash, "approved", "校对印刷页及图示", now);
    const reviewed = after.knowledge.find(({ id }) => id === row.id)!;
    expect(verificationStatus(after.articles, reviewed, after.books)).toBe("VERIFIED");
    expect(verificationStatus(after.articles, reviewed)).toBe("PENDING_REVIEW");
    expect(integrateBook(after, { ...book, scannedAt: now })).toEqual(after);
  });

  it("imports idempotently and preserves the prior web records", () => {
    const { books: _, ...base } = snapshot;
    const oldKnowledge = snapshot.knowledge.filter((item) => item.sourceReferences.every((ref) => ref.sourceType !== "BOOK"));
    const oldIds = new Set(oldKnowledge.map(({ id }) => id));
    const legacy = decodeSnapshot(JSON.stringify({
      ...base, knowledge: oldKnowledge, relations: base.relations.filter(({ from }) => oldIds.has(from)),
    }));
    validateReferences(legacy.articles, legacy.knowledge);
    expect(legacy.articles).toHaveLength(39);
    expect(legacy.knowledge.filter(({ kind }) => kind === "recipe")).toHaveLength(4);
    expect(integrateBook(legacy, book).knowledge.filter(({ id }) => oldIds.has(id))).toEqual(oldKnowledge);
    expect(integrateBook(snapshot, { ...book, scannedAt: now })).toEqual(snapshot);
    // Simulate a temporarily unreachable website without reinterpreting the book as an article.
    const recollected = buildSnapshot(snapshot, now, {
      sources: snapshot.sources, drafts: [], retained: snapshot.articles.filter(({ access }) => access === "parsed"),
      failures: snapshot.failures, coverage: snapshot.coverage,
    });
    expect(recollected.books).toEqual(snapshot.books);
    expect(recollected.knowledge.filter((item) => !oldIds.has(item.id))).toEqual(
      snapshot.knowledge.filter((item) => !oldIds.has(item.id)),
    );
  });

  it("gives Codex the principles, visual patterns, checks and page references from one component query", () => {
    for (const id of ["shadcn-ui/button", "shadcn-ui/card", "radix-ui/dialog"]) {
      const [guidance] = api.bookGuidance({ registryComponentId: id });
      expect(guidance.recipe.evidenceLevel).toBe("PRINCIPLE_DERIVED");
      expect(guidance.supportingKnowledge.map(({ kind }) => kind)).toEqual(
        expect.arrayContaining(["principle", "pattern", "quality-rule"]),
      );
      expect(guidance.visualEvidence.length).toBeGreaterThan(0);
    }
    expect(api.bookGuidance({ componentType: "drawer" })[0].recipe.id).toBe("recipe/book-drawer-layering");
    expect(api.bookGuidance({ registryComponentId: "imaginary/drawer" })).toEqual([]);
  });
});

const cases = [
  ["T1", "button", "book-button-hierarchy", [52, 54], /主要动作|主动作/u, /等价/u],
  ["T2", "card", "book-card-spacing-depth", [72, 78], /max-width/u, /严格列宽/u],
  ["T3", "dialog", "book-dialog-elevation", [159, 160, 166], /遮罩.*阴影/u, /非模态/u],
  ["T4", "input", "book-input-inset", [155, 157], /inset/u, /清晰边界/u],
  ["T5", "color-system", "book-color-scale", [131, 140], /背景端点|收敛/u, /分类色/u],
  ["T6", "form", "book-form-spacing", [60, 84], /token/u, /比较型录入/u],
  ["T7", "table", "book-table-hierarchy", [206, 209], /边线/u, /独立排序/u],
  ["T8", "empty-state", "book-empty-state", [204, 205], /首次空.*错误/u, /未授权/u],
  ["T9", "card", "book-card-spacing-depth", [84, 104, 168, 209], /字号和 padding 独立/u, /比较网格/u],
] as const;

for (const [id, component, recipe, printedPages, expected, boundary] of cases) {
  it(`${id} retrieves an actionable answer and its verified reference pages`, () => {
    const result = api.bookGuidance({ componentType: component }).find(({ recipe: item }) => item.id === `recipe/${recipe}`)!;
    const { recipe: item, supportingKnowledge } = result;
    expect(item.kind).toBe("recipe");
    if (item.kind !== "recipe") throw new Error("Expected recipe");
    expect(item.implementationHints.join(" ")).toMatch(expected);
    expect(item.analysis?.applicability.unsuitableScenarios.join(" ")).toMatch(boundary);
    expect(item.sourceReferences.flatMap((ref) => ref.sourceType === "BOOK" ? [ref.printedPage] : [])).toEqual(
      expect.arrayContaining([...printedPages]),
    );
    expect(supportingKnowledge.some((entry) => entry.evidenceLevel === "ORIGINAL_PRACTICE")).toBe(true);
    expect(item.evidenceLevel).toBe("PRINCIPLE_DERIVED");
  });
}

it("T6 locates complementary typography and color scales", () => {
  expect(api.bookGuidance({ componentType: "typography" })[0].recipe.id).toBe("recipe/book-type-hierarchy");
  expect(api.bookGuidance({ componentType: "color-system" })[0].recipe.id).toBe("recipe/book-color-scale");
});

it("T10 ties product personality to the authors' specimen and transfers it within brand restrictions", () => {
  const result = api.search({ sourceId: bookId, query: "产品 气质", kind: "principle" }).find(({ id }) => id === "principle/book-personality")!;
  expect(result.kind).toBe("principle");
  if (result.kind !== "principle") throw new Error("Expected principle");
  expect(result.name).toMatch(/字体、色彩、圆角和语气/u);
  expect(result.unsuitableScenarios.join(" ")).toMatch(/品牌/u);
  expect(result.sourceReferences).toEqual(expect.arrayContaining([
    expect.objectContaining({ printedPage: 17, pdfPage: 20, sourceType: "BOOK", evidenceLevel: "ORIGINAL_PRACTICE" }),
    expect.objectContaining({ printedPage: 18, pdfPage: 21, evidenceReference: "visual/font-personality" }),
  ]));
});

it.skipIf(!process.env.UI_LAB_REFACTORING_PDF)("verifies the real binary, chapter/section headings and page fingerprints", async () => {
  const scanned = await readRefactoringBook(process.env.UI_LAB_REFACTORING_PDF!, now);
  expect({ ...scanned, scannedAt: book.scannedAt }).toEqual(book);
  expect(integrateBook(snapshot, scanned)).toEqual(snapshot);
});
