import { describe, expect, it } from "vitest";
import { exploreFacets, explorerComponent, searchExplorer } from "../../apps/web/src/app/components/catalog.ts";
import { componentPath, parseComponentId, queryString, readQuery } from "../../apps/web/src/app/components/model.ts";

const query = (value: string) => readQuery(new URLSearchParams(value));

describe("Component Explorer", () => {
  it("reads all 670 items on one page and preserves a shareable query", async () => {
    const first = await searchExplorer(query("sort=name"));
    expect([first.total, first.hits.length]).toEqual([670, 670]);
    expect(first.hits[0].entry.name.localeCompare(first.hits.at(-1)!.entry.name)).toBeLessThan(0);
    expect(queryString(query("view=list&category=card&page=2&sort=name"))).toBe("category=card&sort=name&view=list");
    const facets = exploreFacets();
    expect(facets.library).toHaveLength(8);
    expect(facets.category.map(({ value }) => value)).toContain("drawer");
  });

  it("passes a natural-language query through real hybrid search with explainable capability matches", async () => {
    const result = await searchExplorer(query("q=鼠标移动时有一个光效跟着走的卡片"));
    const magic = result.hits.find(({ entry }) => entry.id === "magic-ui/magic-card");
    expect(magic?.entry.capabilities).toContain("mouse-tracking");
    expect(magic?.reasons.some((reason) => /结构化标签|本地文本向量/u.test(reason))).toBe(true);
    if (process.env.UI_LAB_LIVE_SEMANTIC === "1") {
      expect(result.semantic).toBe("ready");
      expect(result.hits.some(({ reasons }) => reasons.includes("本地文本向量相似"))).toBe(true);
    }
  }, 30_000);

  it("combines capability, classification, visual, interaction, stack and license filters", async () => {
    const result = await searchExplorer(query("category=card&capability=mouse-tracking&visual=spotlight&interaction=hover&stack=React&license=MIT"));
    expect(result.hits.map(({ entry }) => entry.id)).toEqual(["magic-ui/magic-card"]);
    expect(result.hits[0].reasons).toContain("匹配所选技术栈：React");
    const restricted = await searchExplorer(query("license=restricted"));
    expect(restricted.hits).toHaveLength(384);
    expect(restricted.hits.map(({ entry }) => entry.id)).toContain("shadcn-ui/dialog");
    expect((await searchExplorer(query("category=drawer&license=MIT"))).total).toBeGreaterThan(0);
    expect((await searchExplorer(query("license=not-a-license"))).total).toBe(0);
  });

  it("resolves stable IDs and exposes comparison fields without restricted preview or source", () => {
    expect(componentPath("shadcn-ui/card")).toBe("/components/shadcn-ui/card");
    expect(parseComponentId(["shadcn-ui", "card"])).toBe("shadcn-ui/card");
    expect(parseComponentId(["..", "card"])).toBeUndefined();
    expect(explorerComponent("fake/card")).toBeUndefined();
    expect(explorerComponent("shadcn-ui/dialog")).toMatchObject({ sourceAccess: "metadata-only", preview: { sourceKind: "UI_LAB_RECREATED", implementationSkillName: "frontend-recreation" } });
    const spotlight = explorerComponent("motion-primitives/spotlight");
    expect(spotlight).toMatchObject({ category: "decoration", preview: { sourceKind: "UI_LAB_ADAPTED", referenceDemoUrl: null } });
    expect(spotlight?.dependencies).toContain("motion");
    expect(spotlight).not.toHaveProperty("sourceFiles");
  });
});
