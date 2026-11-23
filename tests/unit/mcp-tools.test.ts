import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { grantRoot } from "../../apps/local-agent/src/scanner/files.ts";
import { scanProject } from "../../apps/local-agent/src/scanner/scanner.ts";
import { createHandlers } from "../../packages/mcp-server/src/handlers.ts";
import { getComponent } from "../../packages/component-registry/src/index.ts";

const signal = AbortSignal.timeout(45_000);
const tools = createHandlers();

test("Registry search, metadata and compatibility preserve true identity and permissions", async () => {
  const search = await tools.search_components({ query: "shadcn-ui/card", category: "card", framework: ["React"], limit: 4 });
  expect(search.results[0]).toMatchObject({ componentId: "shadcn-ui/card", licenseStatus: "OPEN_SOURCE" });
  expect(await tools.get_component({ componentId: "shadcn-ui/card" })).toMatchObject({ id: "shadcn-ui/card" });
  await expect(tools.check_component_compatibility({ componentId: "shadcn-ui/card", projectId: "unapproved" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  const mismatch = await tools.check_component_compatibility({ componentId: "shadcn-ui/card", projectManifest: { frameworks: ["Vue"] } });
  expect(mismatch).toMatchObject({ compatible: false, recommendedIntegrationMode: "BLOCKED" });
  const unknown = await tools.check_component_compatibility({ componentId: "shadcn-ui/card", projectManifest: {} });
  expect(unknown).toMatchObject({ compatible: null, status: "unknown" });
}, 30_000);

test("restricted source and paths outside the Registry never expose text", async () => {
  const restricted = await tools.get_component_source({ componentId: "shadcn-ui/dialog", includeDependencies: true }, signal);
  expect(restricted).toMatchObject({ status: "metadata-only", officialDocumentationUrl: expect.stringMatching(/^https:/) });
  expect(restricted).not.toHaveProperty("files");
  const meta = tools.get_component({ componentId: "shadcn-ui/dialog" });
  expect(meta.sourceFiles).toEqual([]);
  expect(meta.license.evidence.every(({ kind }) => kind !== "source-review")).toBe(true);
  await expect(tools.get_component_source({ componentId: "shadcn-ui/card", filePath: "../.env", includeDependencies: false }, signal))
    .rejects.toMatchObject({ code: "FORBIDDEN" });
  const missing = tools.get_component_source({ componentId: "shadcn-ui/does-not-exist", includeDependencies: false }, signal);
  await expect(missing).rejects.toMatchObject({ code: "NOT_FOUND" });
});

test.skipIf(process.env.UI_LAB_LIVE_REGISTRY !== "1")("open source includes exact audited path, SHA and license notice", async () => {
  const [source] = getComponent("shadcn-ui/card")!.sourceFiles;
  const result = await tools.get_component_source({ componentId: "shadcn-ui/card", filePath: source.path, includeDependencies: true }, signal);
  expect(result).toMatchObject({ status: "available", files: [{ path: source.path, sha256: source.sha256, content: expect.stringContaining("Card") }],
    notices: [expect.objectContaining({ content: expect.stringContaining("MIT License") })] });
}, 30_000);

test("knowledge returns authentic web attribution and dual book pagination", async () => {
  const hover = await tools.search_design_knowledge({ query: "HoverFill", sourceIds: ["wxad"], knowledgeKinds: ["interaction"], limit: 4 });
  expect(hover.results[0]).toMatchObject({ locations: expect.arrayContaining([expect.objectContaining({ sourceUrl: expect.stringContaining("wxad.design"), locator: expect.any(String) })]) });
  const recipe = await tools.get_design_recipe({ recipeId: "recipe/book-card-spacing-depth", componentType: "card" });
  expect(recipe).toMatchObject({ recipeId: "recipe/book-card-spacing-depth", reviewStatus: "PENDING_REVIEW",
    sourceReferences: expect.arrayContaining([expect.objectContaining({ sourceType: "BOOK", printedPage: expect.any(Number), pdfPage: expect.any(Number) })]) });
  expect(recipe.designPrinciples.length + recipe.patterns.length + recipe.qualityRules.length).toBeGreaterThan(0);
}, 30_000);

test("authorized P1 Card can be analyzed and only the selected component is eligible", async () => {
  const web = fileURLToPath(new URL("../../apps/web", import.meta.url));
  const report = await scanProject(await grantRoot(web, signal), "verified-web", signal);
  const scoped = createHandlers(report, "src/app/component-lab/preview.tsx#PreviewCard");
  const input = { projectId: report.projectId, componentName: "PreviewCard", componentType: "card",
    componentPurpose: "controls" as const, userGoal: "增强层次，保持原功能", limit: 3 };
  const result = await scoped.analyze_design_options(input);
  expect(result.directions.length).toBeGreaterThanOrEqual(2);
  expect(result.directions[0].sourceReferences.length).toBeGreaterThan(0);
  await expect(scoped.analyze_design_options({ ...input, componentSource: "/private/arbitrary" })).rejects.toMatchObject({ code: "NOT_FOUND" });
  await expect(scoped.analyze_design_options({ ...input, componentName: "Overview" })).rejects.toMatchObject({ code: "NOT_FOUND" });
}, 45_000);
