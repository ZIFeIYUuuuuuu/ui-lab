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
