import { fileURLToPath } from "node:url";
import { grantRoot } from "../../apps/local-agent/src/scanner/files.ts";
import { scanProject } from "../../apps/local-agent/src/scanner/scanner.ts";
import { expect, test } from "vitest";
import { connectDesignCodex } from "../../apps/local-agent/src/codex/design-connection.ts";

test.skipIf(process.env.UI_LAB_LIVE_CODEX !== "1")("Codex discovers and calls real MCP tools and reconnects after process failure", async () => {
  const signal = AbortSignal.timeout(100_000);
  const root = await grantRoot(fileURLToPath(new URL("../../apps/web", import.meta.url)), signal);
  const report = await scanProject(root, "codex-test", signal);
  const connect = () => connectDesignCodex({ report, selectedId: "src/app/component-lab/preview.tsx#PreviewCard" }, signal);
  const initial = await connect();
  try {
    expect(initial.names).toHaveLength(7);
    const card = await initial.call("get_component", { componentId: "shadcn-ui/card" });
    expect(card).toMatchObject({ structuredContent: { ok: true, data: { id: "shadcn-ui/card" } } });
    const search = await initial.call("search_components", { query: "shadcn-ui/card", limit: 3 });
    expect(search).toMatchObject({ structuredContent: { ok: true, data: { results: [
      expect.objectContaining({ componentId: "shadcn-ui/card" }), expect.anything(), expect.anything(),
    ] } } });
    const recipe = await initial.call("get_design_recipe", { recipeId: "recipe/book-card-spacing-depth" });
    expect(recipe).toMatchObject({ structuredContent: { ok: true, data: { recipeId: "recipe/book-card-spacing-depth" } } });
    expect(await initial.call("get_component_source", { componentId: "shadcn-ui/card" }))
      .toMatchObject({ structuredContent: { ok: true, data: { status: "available", files: expect.arrayContaining([
        expect.objectContaining({ sha256: expect.stringMatching(/^[a-f0-9]{64}$/), content: expect.stringContaining("Card") }),
      ]) } } });
    expect(await initial.call("get_component_source", { componentId: "shadcn-ui/dialog", includeDependencies: true }))
      .toMatchObject({ structuredContent: { ok: true, data: { status: "metadata-only" } } });
    expect(await initial.call("get_component_source", { componentId: "shadcn-ui/card", filePath: "../.env" }))
      .toMatchObject({ isError: true, structuredContent: { ok: false, error: { code: "FORBIDDEN" } } });
    expect(await initial.call("search_design_knowledge", { query: "HoverFill", sourceIds: ["wxad"], limit: 4 }))
      .toMatchObject({ structuredContent: { ok: true, data: { results: expect.arrayContaining([
        expect.objectContaining({ locations: expect.arrayContaining([expect.objectContaining({ sourceUrl: expect.stringContaining("wxad.design") })]) }),
      ]) } } });
    expect(await initial.call("check_component_compatibility", { componentId: "shadcn-ui/card", projectId: report.projectId }))
      .toMatchObject({ structuredContent: { ok: true, data: { componentId: "shadcn-ui/card", versions: expect.any(Array) } } });
    expect(await initial.call("analyze_design_options", {
      projectId: report.projectId, componentName: "PreviewCard", componentType: "card", componentPurpose: "controls",
      userGoal: "改善层级与布局，保留功能",
    })).toMatchObject({ structuredContent: { ok: true, data: {
      directions: expect.arrayContaining([expect.objectContaining({ optionId: "reading-hierarchy" })]),
    } } });
    const status = await initial.audit();
    const started = status.find(({ event }) => event === "initialized");
    expect(started?.tools).toHaveLength(7);
    expect(status.some(({ name, success }) => name === "get_design_recipe" && success === true)).toBe(true);
    if (typeof started?.pid !== "number") throw new Error("Missing MCP process ID.");
    const completed = status.filter(({ event, success }) => event === "tool_call" && success === true);
    expect(new Set(completed.map(({ name }) => name)).size).toBe(7);
    console.info(JSON.stringify({ codexVersion: initial.version, event: "initialized", time: started.time, tools: initial.names,
      calls: completed.map(({ id, name, durationMs }) => ({ id, name, durationMs })) }));
    process.kill(started.pid, "SIGTERM");
    const failure = await initial.call("get_component", { componentId: "shadcn-ui/card" }, AbortSignal.timeout(8_000))
      .catch((error: Error) => {
        expect(error.name).not.toBe("TimeoutError");
        return { isError: true, transportError: error.message };
      });
    expect(failure.isError).toBe(true);
  } finally {
    await initial.close();
  }
  const recovered = await connect();
  try {
    expect(recovered.names).toHaveLength(7);
    expect(await recovered.call("get_component", { componentId: "shadcn-ui/card" }))
      .toMatchObject({ structuredContent: { ok: true, data: { id: "shadcn-ui/card" } } });
  } finally {
    await recovered.close();
  }
}, 110_000);
