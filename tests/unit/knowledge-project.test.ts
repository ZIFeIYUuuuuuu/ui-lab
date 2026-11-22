import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { grantRoot } from "../../apps/local-agent/src/scanner/files.ts";
import { scanProject } from "../../apps/local-agent/src/scanner/scanner.ts";
import { analyzeDirections, loadKnowledgeSearch, projectContext } from "../../packages/knowledge-search/src/index.ts";

const web = fileURLToPath(new URL("../../apps/web", import.meta.url));
const selected = "src/app/component-lab/preview.tsx#PreviewCard";

async function realReport() {
  const signal = AbortSignal.timeout(15_000);
  return scanProject(await grantRoot(web, signal), "ui-lab-web-verification", signal);
}

it("uses a real P1 scan, keeps static observations separate and gates the same Card query by business role", async () => {
  const report = await realReport();
  const engine = await loadKnowledgeSearch();
  const uncertain = projectContext(report, { componentId: selected });
  expect(uncertain).toMatchObject({ componentName: "PreviewCard", componentType: "card", purposeBasis: "inferred" });
  expect(uncertain.observations[0].reference.relativePath).toBe("src/app/component-lab/preview.tsx");
  expect(uncertain.unknowns.join(" ")).toContain("是否可点击");
  expect(uncertain.observedImports).toContain("@ui-lab/ui/card");
  const navigating = projectContext(report, { componentId: "src/components/workspace/recent-projects.tsx#RecentProjects", componentType: "card", purpose: "navigation",
    businessDescription: "最近项目列表的卡片式项目入口使用 Link 跳转" });
  const reading = projectContext(report, { componentId: "src/app/projects/report.tsx#Overview", componentType: "card", purpose: "information",
    businessDescription: "项目报告概览含只读统计摘要和项目画像卡片" });
  const query = { text: "聚光卡片", kinds: ["component" as const], componentType: "card", framework: "React", styling: "Tailwind CSS" };
  const clickable = await engine.searchHybrid(query, { context: navigating, semantic: false });
  const readOnly = await engine.searchHybrid(query, { context: reading, semantic: false });
  expect(clickable.hits.some(({ record }) => record.id === "magic-ui/magic-card")).toBe(true);
  expect(readOnly.hits.some(({ record }) => record.id === "magic-ui/magic-card")).toBe(false);
  expect(readOnly.excluded).toContainEqual({ id: "magic-ui/magic-card", reasons: [expect.stringContaining("交互暗示")] });
  const fit = engine.assess("magic-ui/magic-card", navigating);
  expect(fit.status).toBe("adaptation");
  expect(fit.dependencies).toContainEqual(expect.objectContaining({ name: "react", status: "declared", declaredRange: expect.any(String) }));
  expect(fit.dependencies).toContainEqual(expect.objectContaining({ name: "apps/www/lib/utils.ts", status: "local-upstream" }));
});

it("handles missing framework evidence, declared incompatibility, metadata-only candidates and unexpected paths", async () => {
  const report = await realReport();
  const engine = await loadKnowledgeSearch();
  const ctx = projectContext(report, { componentId: selected });
  expect(engine.assess("magic-ui/magic-card", { ...ctx, frameworks: [] }).status).toBe("unknown");
  expect(engine.assess("magic-ui/magic-card", { ...ctx, frameworks: ["Vue"] }).status).toBe("conflict");
  expect(engine.assess("shadcn-ui/dialog", ctx).reasons.join(" ")).toContain("仅允许元数据");
  const record = report.components.find(({ id }) => id === selected)!;
  record.relativePath = "/not-a-relative-path";
  expect(() => projectContext(report, { componentId: selected })).toThrow("相对来源路径");
});

it("composes three independently grounded directions for the existing Card and gates read-only feedback", async () => {
  const report = await realReport();
  const engine = await loadKnowledgeSearch();
  const result = await analyzeDirections(engine, {
    report, selection: { componentId: selected, purpose: "controls",
      businessDescription: "组件实验室中的卡片承载独立演示控件，容器不可点击。" },
    goal: "改善窄屏阅读和内部控件反馈", semantic: false,
  });
  expect(result.context).toMatchObject({ componentType: "card", purposeBasis: "caller" });
  expect(result.directions.map(({ id }) => id)).toEqual(["responsive-groups", "reading-hierarchy", "scoped-feedback"]);
  expect(new Set(result.directions.map(({ changes }) => changes.visual)).size).toBe(3);
  for (const direction of result.directions) {
    expect(direction.implementation.references).toContainEqual(expect.objectContaining({ id: "shadcn-ui/card", license: { id: "MIT", status: "OPEN_SOURCE" } }));
    expect(direction.claims.every((claim) => claim.evidenceLevel === "PRINCIPLE_DERIVED"
      && claim.evidenceIds.every((id) => direction.evidence.some((item) => item.id === id && engine.get(id))))).toBe(true);
    expect(direction.acceptance.length).toBeGreaterThan(0);
  }
  const sourceIds = new Set(result.directions.flatMap((direction) => direction.evidence.flatMap(({ sourceIds }) => sourceIds)));
  expect([...sourceIds].sort()).toEqual(["emil", "refactoring-ui-book", "wxad"]);
  expect(result.excluded.map(({ id }) => id)).toEqual(expect.arrayContaining(["magic-ui/magic-card", "motion-primitives/spotlight"]));
  const information = await analyzeDirections(engine, {
    report, selection: { componentId: "src/app/projects/report.tsx#Overview", componentType: "card", purpose: "information" },
    goal: "优化只读项目指标", semantic: false,
  });
  expect(information.directions.map(({ id }) => id)).toEqual(["reading-hierarchy", "responsive-groups"]);
  expect(information.excluded.find(({ id }) => id === "scoped-feedback")).toBeDefined();
  const uncertain = await analyzeDirections(engine, { report, selection: { componentId: selected }, goal: "", semantic: false });
  expect(uncertain.evidenceGaps).toContain("未确认整卡与内部控件的交互语义，暂停添加操作反馈方向。");
  expect(uncertain.directions).toHaveLength(2);
});
