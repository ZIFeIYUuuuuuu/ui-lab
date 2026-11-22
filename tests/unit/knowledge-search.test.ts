import { describe, expect, it, vi } from "vitest";
import { loadKnowledgeSearch } from "../../packages/knowledge-search/src/index.ts";

describe("unified knowledge search", () => {
  it("resolves true registry, article, cross-source and book records with provenance", async () => {
    const engine = await loadKnowledgeSearch();
    const card = engine.search({ text: "shadcn-ui/card", kinds: ["component"], licenses: ["MIT"] })[0];
    expect(card.record).toMatchObject({ id: "shadcn-ui/card", provenance: [{ type: "registry", sourceId: "shadcn-ui", commit: expect.any(String) }] });
    expect(engine.get(card.record.id)?.kind).toBe("component");
    expect(engine.search({ text: "HoverFill", kinds: ["interaction"] })[0].record.provenance).toEqual(
      expect.arrayContaining([expect.objectContaining({ reference: expect.objectContaining({ sourceId: "wxad", sectionId: "共享背景" }) })]),
    );
    expect(engine.search({ kinds: ["technique"], sourceIds: ["emil"] }).map(({ record }) => record.id)).toContain("technique/direct-drawer-transform");
    const recipe = engine.search({ componentType: "card", kinds: ["recipe"], sourceIds: ["refactoring-ui-book"], reviewStatus: "PENDING_REVIEW" })[0];
    expect(recipe.record.provenance).toEqual(expect.arrayContaining([expect.objectContaining({
      reference: expect.objectContaining({ chapterId: "ch3", pdfPage: expect.any(Number), printedPage: expect.any(Number), evidenceReference: expect.any(String) }),
    })]));
    expect(engine.search({ sourceIds: ["refactoring-ui-book"], reviewStatus: "VERIFIED" })).toEqual([]);
  });

  it("keeps registry source reads behind the existing authorization checks", async () => {
    const engine = await loadKnowledgeSearch();
    const request = vi.fn<typeof fetch>();
    const metadata = await engine.readComponentSource("shadcn-ui/dialog", { request });
    expect(metadata.status).toBe("metadata-only");
    expect(request).not.toHaveBeenCalled();
    expect(engine.search({ componentType: "dialog", kinds: ["component"], requireSource: true }).map(({ record }) => record.id))
      .not.toContain("shadcn-ui/dialog");
  });
});

it("combines multilingual keywords, aliases and explicit capability matches without converting decorations into cards", async () => {
  const engine = await loadKnowledgeSearch();
  const query = { text: "聚光卡片", kinds: ["component" as const], componentType: "card",
    framework: "React", styling: "Tailwind CSS" };
  const result = await engine.searchHybrid(query, { semantic: false });
  expect(result.semantic.status).toBe("disabled");
  expect(result.hits[0].record.id).toBe("magic-ui/magic-card");
  expect(result.hits[0].channels.map(({ channel }) => channel)).toEqual(expect.arrayContaining(["tag", "synonym"]));
  expect(result.hits.some(({ record }) => record.id === "motion-primitives/spotlight")).toBe(false);
});

it("reports a missing local model and preserves non-semantic results", async () => {
  vi.stubEnv("UI_LAB_KNOWLEDGE_CACHE", "/dev/null/ui-lab-unavailable");
  try {
    const engine = await loadKnowledgeSearch();
    const query = { text: "spotlight card", componentType: "card" };
    const result = await engine.searchHybrid(query);
    expect(result.semantic).toEqual({ status: "degraded", reason: "MODEL_NOT_INSTALLED" });
    expect(result.hits).toEqual((await engine.searchHybrid(query, { semantic: false })).hits);
  } finally {
    vi.unstubAllEnvs();
  }
});

it.skipIf(process.env.UI_LAB_LIVE_SEMANTIC !== "1")("runs real multilingual E5 inference and reuses its index", async () => {
  const engine = await loadKnowledgeSearch();
  const query = { text: "多个短时通知进入时可以叠在一起", kinds: ["pattern" as const], sourceIds: ["emil"] };
  const result = await engine.searchHybrid(query);
  expect(result.semantic).toMatchObject({ status: "ready", model: { dimensions: 384 } });
  const toast = result.hits.find(({ record }) => record.id === "pattern/stacked-toast");
  expect(toast?.channels).toEqual(expect.arrayContaining([expect.objectContaining({ channel: "semantic", value: expect.any(Number) })]));
  const second = await engine.searchHybrid(query);
  expect(second.semantic).toMatchObject({ status: "ready", cache: expect.stringMatching(/disk|memory/u) });
  expect(second.hits).toEqual(result.hits);
}, 120_000);
