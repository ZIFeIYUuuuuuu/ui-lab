import { describe, expect, it } from "vitest";
import { loadDesignKnowledge } from "../../packages/design-knowledge/src/index.ts";
import { verifyRequiredEvidence, auditChecks } from "../../packages/design-knowledge/src/quality/audit.ts";
import { collect } from "../../packages/design-knowledge/src/ingestion/collect.ts";
import { comparableSnapshot, buildSnapshot } from "../../packages/design-knowledge/src/ingestion/index.ts";
import { decodeSnapshot, readSnapshot } from "../../packages/design-knowledge/src/ingestion/store.ts";
import { reviewEntry, verificationStatus } from "../../packages/design-knowledge/src/extraction/review.ts";
import { validateReferences } from "../../packages/design-knowledge/src/relations/index.ts";

const snapshot = await readSnapshot();
const now = "2026-11-20T13:00:00.000Z";
const recipe = snapshot.knowledge.find(({ id }) => id === "recipe/filter-drawer")!;

describe("design knowledge quality audit", () => {
  it("binds each of the nine analyses to attributed sections and retains existing recipes", async () => {
    const api = await loadDesignKnowledge();
    const annotated = api.search().filter((item) => item.analysis && item.sourceReferences.every((ref) => ref.sourceType !== "BOOK"));
    expect(annotated).toHaveLength(9);
    for (const item of annotated) {
      expect(item.analysis?.evidenceLevel).toBe("PRINCIPLE_DERIVED");
      expect(item.analysis?.designRationale.designReasoning).toBeTruthy();
      expect(item.analysis?.tradeOffs.disadvantages.length).toBeGreaterThan(0);
      expect(item.analysis?.applicability.unsuitableScenarios.length).toBeGreaterThan(0);
      expect(item.sourceReferences.length).toBeGreaterThan(0);
      expect(item.verificationStatus).toBe("PENDING_REVIEW");
    }
    expect(api.search({ kind: "recipe" }).filter((item) => item.sourceReferences.every((ref) => ref.sourceType !== "BOOK"))).toHaveLength(4);
    const hover = api.get("interaction/hover-fill");
    expect(hover?.fieldEvidenceLevels?.accessibility).toBe("PRINCIPLE_DERIVED");
    expect(hover?.sourceReferences.some((ref) => ref.sectionId === "标签页-tabs")).toBe(true);
  });

  it("rejects removal or substitution of source context and prevents self-authored details claiming to be original", () => {
    const detached = { ...recipe, sourceReferences: [] };
    expect(() => validateReferences(snapshot.articles, [detached])).toThrow("缺少知识依据");
    const erroneous = { ...recipe, sourceReferences: recipe.sourceReferences.map((ref) => ({ ...ref, author: "其他作者" })) };
    expect(() => validateReferences(snapshot.articles, [erroneous])).toThrow("原文定位无效");

    const fake = {
      ...recipe, evidenceLevel: "ORIGINAL_PRACTICE" as const,
      sourceReferences: recipe.sourceReferences.map((ref) => ({ ...ref, evidenceLevel: "ORIGINAL_PRACTICE" as const })),
    };
    expect(() => validateReferences(snapshot.articles, [fake])).toThrow("归属无效");
    const wrongDimension = structuredClone(recipe);
    Reflect.set(wrongDimension.analysis!, "evidenceLevel", "ORIGINAL_PRACTICE");
    expect(() => validateReferences(snapshot.articles, [wrongDimension])).toThrow("归属无效");
  });

  it("requires human confirmation and valid sources before a knowledge entry is VERIFIED", () => {
    expect(verificationStatus(snapshot.articles, recipe)).toBe("PENDING_REVIEW");
    const approved = reviewEntry(snapshot, recipe.id, recipe.contentHash, "approved", "已复核原文与推导边界", now);
    const item = approved.knowledge.find(({ id }) => id === recipe.id)!;
    expect(verificationStatus(snapshot.articles, item)).toBe("VERIFIED");
    const unsupported = { ...item, sourceReferences: [] };
    expect(verificationStatus(snapshot.articles, unsupported)).toBe("PENDING_REVIEW");
    expect(() => reviewEntry({ ...snapshot, knowledge: [unsupported] },
      unsupported.id, unsupported.contentHash, "approved", "尝试错误审批", now)).toThrow("缺少有效原文依据");
    const stale = { ...item, sourceReferences: item.sourceReferences.map((ref) => ref.sourceType === "BOOK" ? ref : { ...ref, sectionHash: "changed" }) };
    expect(verificationStatus(snapshot.articles, stale)).toBe("PENDING_REVIEW");
  });

  it("decodes the v1 shape with the old recipe and provenance fields intact", () => {
    const legacy = structuredClone(snapshot);
    delete legacy.books;
    legacy.knowledge = legacy.knowledge.filter((item) => item.sourceReferences.every((ref) => ref.sourceType !== "BOOK"));
    for (const entry of legacy.knowledge) {
      delete entry.analysis;
      delete entry.fieldEvidenceLevels;
    }
    const loaded = decodeSnapshot(JSON.stringify(legacy));
    validateReferences(loaded.articles, loaded.knowledge);
    const old = loaded.knowledge.find(({ id }) => id === recipe.id)!;
    expect(old.analysis).toBeUndefined();
    expect(old.sourceReferences).toEqual(recipe.sourceReferences);
    expect(old.kind).toBe("recipe");
  });

  it("requires body matches for all five cases, including when headings match", () => {
    expect(auditChecks.map(({ id }) => id)).toEqual(["T1", "T2", "T3", "T4", "T5"]);
    const headingsOnly = snapshot.articles.map((article) => ({
      ...article, sections: article.sections.map((section) => ({ ...section, text: "" })),
    }));
    expect(verifyRequiredEvidence(headingsOnly).every((result) => result.matched === 0)).toBe(true);
  });
});

it.skipIf(process.env.UI_LAB_LIVE_KNOWLEDGE !== "1")("checks all stored locators and the five cases against live article bodies", async () => {
  const batch = await collect(snapshot, new Date().toISOString());
  const baseline = buildSnapshot(snapshot, now, batch);
  expect(comparableSnapshot(baseline)).toEqual(comparableSnapshot(snapshot));
  for (const article of batch.drafts.filter(({ access }) => access === "parsed")) {
    expect(article.sections.some((section) => section.text.length > 20)).toBe(true);
    const saved = snapshot.articles.find(({ id }) => id === article.id)!;
    expect(saved.sections.map(({ id, locator }) => [id, locator])).toEqual(article.sections.map(({ id, locator }) => [id, locator]));
  }
  const audit = verifyRequiredEvidence(batch.drafts);
  expect(audit.every(({ matched, required }) => matched === required), JSON.stringify(audit)).toBe(true);
}, 150_000);
