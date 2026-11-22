import { fileURLToPath } from "node:url";
import { grantRoot } from "../../apps/local-agent/src/scanner/files.ts";
import { scanProject } from "../../apps/local-agent/src/scanner/scanner.ts";
import { analyzeDirections, loadKnowledgeSearch } from "../../packages/knowledge-search/src/index.ts";

const web = fileURLToPath(new URL("../../apps/web", import.meta.url));
const signal = AbortSignal.timeout(15_000);
const report = await scanProject(await grantRoot(web, signal), "ui-lab-web-verification", signal);
const engine = await loadKnowledgeSearch();
const semantic = !process.argv.includes("--no-semantic");
const result = await analyzeDirections(engine, {
  report, semantic,
  selection: { componentId: "src/app/component-lab/preview.tsx#PreviewCard", purpose: "controls",
    businessDescription: "组件实验室的预览卡承载独立按钮、输入框及选项控件；容器采用 Card 外壳并且不可点击。" },
  goal: "改善窄屏阅读、层级和卡内控件状态",
});
const readOnly = await analyzeDirections(engine, {
  report, semantic: false,
  selection: { componentId: "src/app/projects/report.tsx#Overview", componentType: "card", purpose: "information",
    businessDescription: "项目报告概览呈现统计和只读项目画像卡片。" },
  goal: "改善指标与项目属性的扫读",
});
const output = {
  ...result,
  readOnlyControl: { componentId: readOnly.context.componentId, directions: readOnly.directions.map(({ id }) => id), excluded: readOnly.excluded },
};
console.log(JSON.stringify(output, null, 2));
if (result.directions.length !== 3 || (semantic && result.semantic?.status !== "ready")
  || !readOnly.excluded.some(({ id }) => id === "scoped-feedback")) process.exitCode = 1;
