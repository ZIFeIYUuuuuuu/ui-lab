import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { grantRoot } from "../../apps/local-agent/src/scanner/files.ts";
import { scanProject } from "../../apps/local-agent/src/scanner/scanner.ts";
import { loadKnowledgeSearch, projectContext } from "../../packages/knowledge-search/src/index.ts";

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
