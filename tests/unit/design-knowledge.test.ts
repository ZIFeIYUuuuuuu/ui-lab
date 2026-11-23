import { describe, expect, it, vi } from "vitest";
import { getComponent } from "../../packages/component-registry/src/index.ts";
import { loadDesignKnowledge } from "../../packages/design-knowledge/src/index.ts";
import { adapters } from "../../packages/design-knowledge/src/sources/index.ts";
import { componentMentions, indexArticle } from "../../packages/design-knowledge/src/extraction/articles.ts";
import { compileKnowledge } from "../../packages/design-knowledge/src/extraction/compile.ts";
import { reviewEntry } from "../../packages/design-knowledge/src/extraction/review.ts";
import { createReader, robotsAllows } from "../../packages/design-knowledge/src/ingestion/http.ts";
import { readSnapshot } from "../../packages/design-knowledge/src/ingestion/store.ts";
import { comparableSnapshot, ingest } from "../../packages/design-knowledge/src/ingestion/index.ts";
import type { ArticleDraft } from "../../packages/design-knowledge/src/ingestion/model.ts";
import { findKnowledge } from "../../packages/design-knowledge/src/search/index.ts";
import { buildRelations, validateReferences } from "../../packages/design-knowledge/src/relations/index.ts";

const snapshot = await readSnapshot();
const now = "2026-11-20T12:00:00.000Z";
const byId = (id: string) => snapshot.articles.find((article) => article.id === id)!;
const wxad = byId("wxad/springen");
const emil = byId("emil/building-a-drawer-component");
const refactoring = byId("refactoring-ui/7-practical-tips");
const codrops = byId("codrops/button-hover-animations");

describe("P2-2 public design evidence", () => {
  it("keeps separate source coverage, access failures and the primary publisher attribution", () => {
    expect(snapshot.sources.map(({ sourceId }) => sourceId)).toEqual(["wxad", "emil", "refactoring-ui", "codrops"]);
    for (const coverage of snapshot.coverage) {
      expect(coverage.parsed + coverage.referencesOnly + coverage.unavailable + coverage.retained).toBe(coverage.discovered);
    }
    expect(snapshot.articles.filter((article) => article.sourceId === "wxad").length).toBeGreaterThanOrEqual(25);
    expect(wxad).toMatchObject({ access: "parsed", author: "Aragakey.", publishedAt: "2025-06-04" });
    expect(emil).toMatchObject({ access: "parsed", author: "Emil Kowalski" });
    expect(refactoring).toMatchObject({ author: "Adam Wathan & Steve Schoger", publishedAt: "2018-02-20" });
    expect(codrops).toMatchObject({ author: "Manoela Ilic", publishedAt: "2021-02-17" });
  });

  it("indexes sections and media metadata but keeps prose and example code out of the snapshot", () => {
    const section = wxad.sections.find(({ id }) => id === "悬浮填充-hoverfill")!;
    expect(section).toMatchObject({ level: 2, verification: "article", parentId: "intro" });
    expect(section.locator).toContain("#" + encodeURIComponent(section.id));
    expect(wxad.sections.some((item) => (item.imageCount ?? 0) > 0)).toBe(true);
    expect(emil.sections.find(({ id }) => id === "anatomy")?.codeExampleCount).toBeGreaterThan(0);
    expect(codrops.sections.find(({ id }) => id === "hover-fill-demo")).toMatchObject({
      verification: "publisher-demo", demoUrls: ["https://tympanus.net/Development/ButtonHoverStyles/"],
    });
    expect(Reflect.has(section, "text")).toBe(false);
    expect(Reflect.has(emil.sections[0], "html")).toBe(false);
  });

  it("extracts real component mentions, design principles and distinct interaction practices", async () => {
    expect(componentMentions("Drawer、抽屉、按钮 Button、气泡提示、input")).toEqual(["button", "drawer", "popover", "input"]);
    expect(emil.sections.some((item) => item.componentTypes.includes("drawer"))).toBe(true);
    const api = await loadDesignKnowledge();
    const principle = api.get("principle/action-hierarchy");
    expect(principle).toMatchObject({ kind: "principle", evidenceLevel: "ORIGINAL_PRACTICE",
      sourceReferences: expect.arrayContaining([expect.objectContaining({ articleId: refactoring.id, sectionId: "hierarchy" })]),
    });
    const hover = api.search({ kind: "interaction", query: "hover" });
    expect(hover.map((item) => item.id)).toEqual(expect.arrayContaining(["interaction/hover-fill", "interaction/css-hover-fill"]));
    expect(api.get("interaction/hover-fill")).toMatchObject({ timing: null, easing: null, componentTypes: ["button", "card", "input"] });
    expect(api.get("principle/calibrate-design-language")?.sourceReferences[0].articleId).toBe("wxad/facing-agents-and-designers");
  });

  it("validates source locations and preserves disagreements in a derived recipe", () => {
    expect(() => validateReferences(snapshot.articles, snapshot.knowledge, snapshot.books)).not.toThrow();
    const forged = structuredClone(snapshot.knowledge);
    forged[0].sourceReferences[0].locator += "#nonexistent";
    expect(() => validateReferences(snapshot.articles, forged, snapshot.books)).toThrow("原文定位无效");
    const recipes = snapshot.knowledge.filter((record) => record.kind === "recipe")
      .filter((record) => record.sourceReferences.every((ref) => ref.sourceType !== "BOOK"));
    expect(recipes.map((item) => item.targetComponent).sort()).toEqual(["button", "card", "dialog", "drawer"]);
    for (const recipe of recipes) {
      expect(recipe.evidenceLevel).toBe("PRINCIPLE_DERIVED");
      expect(new Set(recipe.sourceReferences.map(({ articleId }) => articleId)).size).toBeGreaterThanOrEqual(2);
      expect(recipe.accessibilityRules.length).toBeGreaterThan(0);
    }
    expect(recipes.find((entry) => entry.targetComponent === "dialog")?.principles)
      .toEqual(expect.arrayContaining(["principle/frequent-actions", "principle/functional-motion"]));
  });

  it("keeps typed, deduplicated knowledge links and resolves registry IDs against P2-1", async () => {
    expect(snapshot.relations).toEqual(buildRelations(snapshot.knowledge));
    const links = snapshot.relations.filter(({ kind }) => kind === "registry-example");
    expect(links.length).toBeGreaterThan(2);
    expect(links.every(({ to }) => Boolean(getComponent(to)))).toBe(true);
    expect(snapshot.relations.some(({ to }) => to === "component-type:drawer")).toBe(true);
    expect(links.some(({ to }) => to.includes("/drawer"))).toBe(false);
    const api = await loadDesignKnowledge();
    expect(api.search({ registryComponentId: "radix-ui/dialog", kind: "recipe" }).map(({ id }) => id)).toContain("recipe/filter-drawer");
    expect(api.search({ registryComponentId: "fake/dialog" })).toEqual([]);
  });

  it("requires human review against a precise version and hides rejected dependencies", () => {
    const knowledge = snapshot.knowledge.find(({ id }) => id === "principle/action-hierarchy")!;
    expect(() => reviewEntry(snapshot, knowledge.id, "stale-hash", "approved", "已核验", now)).toThrow("版本已变更");
    const approved = reviewEntry(snapshot, knowledge.id, knowledge.contentHash, "approved", "已核验作者署名与公开定位", now);
    expect(findKnowledge(approved, { review: "approved" }).map(({ id }) => id)).toContain(knowledge.id);
    const rejected = reviewEntry(approved, knowledge.id, knowledge.contentHash, "rejected", "不应直接放入推荐", now);
    expect(findKnowledge(rejected, { review: "rejected" }).map(({ id }) => id)).toContain(knowledge.id);
    expect(findKnowledge(rejected, { kind: "recipe" }).map(({ id }) => id)).not.toContain("recipe/toolbar-button");
  });

  it("deduplicates extracted knowledge and retains stable evidence and human reviews", async () => {
    const adapter = adapters.find(({ source }) => source.sourceId === "refactoring-ui")!;
    const link = { id: refactoring.id, url: refactoring.url, title: refactoring.title, author: refactoring.author, publishedAt: refactoring.publishedAt };
    const raw = (await adapter.reference?.(link, async () => { throw new Error("无网络请求"); }))!;
    const article = indexArticle(raw);
    const first = compileKnowledge([article], [raw], [], now);
    expect(first.knowledge.map(({ id }) => id)).toEqual(["principle/action-hierarchy"]);
    const reviewed = { ...first.knowledge[0], review: { status: "approved" as const, reviewedAt: now, note: "已复核" } };
    const repeated = compileKnowledge([article], [raw], [reviewed], "2026-11-21T12:00:00.000Z");
    expect(repeated.knowledge).toEqual([reviewed]);
    expect(new Set(repeated.knowledge[0].sourceReferences.map(({ sectionId }) => sectionId)).size).toBe(2);

    // Modify one real locator's source material in memory to exercise revision invalidation.
    const update: ArticleDraft = { ...raw, sections: raw.sections.map((section) =>
      section.id === "actions" ? { ...section, text: "变更内容" } : section) };
    expect(indexArticle(raw, article)).toBe(article);
    const revisedArticle = indexArticle(update, article);
    expect(revisedArticle.version).toBe(2);
    expect(revisedArticle.previousHash).toBe(article.contentHash);
    expect(revisedArticle.changedSectionIds).toEqual(["actions"]);
    expect(revisedArticle.sections[0]).toBe(article.sections[0]);
    const revised = compileKnowledge([revisedArticle], [update], repeated.knowledge, "2026-11-21T12:00:00.000Z");
    expect(revised.knowledge[0]).toMatchObject({ version: 2, review: { status: "pending" } });
  });

  it("retains verified article versions and reviews through temporary transport failures", async () => {
    const item = snapshot.knowledge.find(({ id }) => id === "interaction/hover-fill")!;
    const reviewed = reviewEntry(snapshot, item.id, item.contentHash, "approved", "已复核公开交互", now);
    const partialFailure = await ingest(reviewed, now, async () => { throw new Error("HTTP 503"); });
    const previousArticle = partialFailure.articles.find(({ id }) => id === wxad.id)!;
    expect(previousArticle).toEqual(wxad);
    expect(partialFailure.coverage.find((item) => item.sourceId === "wxad")?.retained).toBeGreaterThan(0);
    expect(partialFailure.knowledge.find(({ id }) => id === item.id)).toMatchObject({
      contentHash: item.contentHash, review: { status: "approved" },
    });
    expect(partialFailure.failures).toContainEqual({
      sourceId: "wxad", url: wxad.url, stage: "article", reason: "HTTP 503",
    });
  });

  it("honors robots rules and stops before a disallowed request", async () => {
    const url = new URL("https://wxad.design/abc/drawer");
    const body = "User-agent: *\nDisallow: /abc/\nAllow: /abc/facing-agents-and-designers$";
    expect(robotsAllows(body, url)).toBe(false);
    expect(robotsAllows(body, new URL("/abc/facing-agents-and-designers", url))).toBe(true);
    expect(robotsAllows("User-agent: *\nContent-Signal: search=no,ai-train=no", url)).toBe(false);
    const request = vi.fn<typeof fetch>(async () => new Response(body));
    await expect(createReader(request)(url.href, [url.origin])).rejects.toThrow("robots.txt 禁止索引");
    expect(request).toHaveBeenCalledTimes(1);
    expect(String(request.mock.calls[0][0])).toBe("https://wxad.design/robots.txt");
  });
});

it.skipIf(process.env.UI_LAB_LIVE_KNOWLEDGE !== "1")("recollects the real article indexes, body sections and publisher demo without duplicates", async () => {
  const collected = await ingest(snapshot, new Date().toISOString());
  const counts = collected.coverage;
  expect(counts.find(({ sourceId }) => sourceId === "wxad")?.parsed).toBeGreaterThanOrEqual(25);
  expect(counts.find(({ sourceId }) => sourceId === "emil")?.parsed).toBeGreaterThanOrEqual(5);
  expect(collected.articles.some((article) => article.id === refactoring.id && article.sections.length)).toBe(true);
  expect(collected.articles.find(({ id }) => id === codrops.id)?.sections.some((section) => section.verification === "publisher-demo")).toBe(true);
  expect(comparableSnapshot(collected)).toEqual(comparableSnapshot(snapshot));
}, 150_000);

it("indexes authored map notes for every reviewed article and keeps author claims distinct from UI Lab guidance", async () => {
  const api = await loadDesignKnowledge();
  const notes = api.search().filter(({ mapGuidance }) => mapGuidance);
  const expected = api.articles().filter(({ sourceId }) => ["wxad", "emil"].includes(sourceId));
  expect(new Set(notes.flatMap((note) => note.sourceReferences.map(({ articleId }) => articleId))))
    .toEqual(new Set(expected.map(({ id }) => id)));
  expect(notes.every((note) => api.checkEvidence(note) && note.evidenceLevel === "ORIGINAL_PRACTICE"
    && note.fieldEvidenceLevels?.mapGuidance === "PRINCIPLE_DERIVED")).toBe(true);
  expect(api.search({ query: "HoverFill", topic: "interaction-patterns" })).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: "同组目标共用一个 HoverFill", mapGuidance: expect.objectContaining({ counterexample: expect.any(String) }) }),
  ]));
  const chapters = new Set(api.search({ sourceId: "refactoring-ui-book", kind: "principle" })
    .flatMap(({ sourceReferences }) => sourceReferences.flatMap((ref) => ref.sourceType === "BOOK" ? [ref.chapterId] : [])));
  expect(chapters.size).toBe(9);
});
