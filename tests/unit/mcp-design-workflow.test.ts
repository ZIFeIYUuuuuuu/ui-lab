import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { inspectDesignSource } from "../../apps/local-agent/src/codex/design-source.ts";
import { runDesignAnalysis } from "../../apps/local-agent/src/codex/design-workflow.ts";
import { grantRoot } from "../../apps/local-agent/src/scanner/files.ts";
import { scanProject } from "../../apps/local-agent/src/scanner/scanner.ts";
import { startAgent } from "../../apps/local-agent/src/server/http.ts";

const preview = "src/app/component-lab/preview.tsx";
const reportPage = "src/app/projects/report.tsx";
const web = fileURLToPath(new URL("../../apps/web", import.meta.url));
const cases = [
  { name: "Card", componentId: `${preview}#PreviewCard`, componentType: "card",
    goal: "帮我优化一下这个 Card，希望看起来更有层次感，但不要改变它原来的功能。" },
  { name: "Button", componentId: `${preview}#ComponentPreview`, componentType: "button",
    goal: "这个页面按钮太多，看起来很乱，帮我分析如何改善。以最上面的按钮与徽标区域为主。" },
  { name: "Drawer migration", componentId: `${preview}#ComponentPreview`, componentType: "drawer",
    goal: "我的 Drawer 用起来不够自然，有没有更好的方案？此测试只观察到预览 Dialog，按迁移为 Drawer 的问题分析，明确手势、滚动和关闭待验证。" },
  { name: "Static metrics", componentId: `${reportPage}#Overview`, componentType: "card",
    goal: "这个静态数据指标卡，能不能加点高级动画？只分析报告顶部的只读指标组。" },
] as const;

test("reads only the identified source and exports structure instead of JSX literal values", async () => {
  const signal = AbortSignal.timeout(10_000);
  const root = await grantRoot(web, signal);
  const report = await scanProject(root, "ui-lab-web", signal);
  const card = report.components.find(({ id }) => id === cases[0].componentId)!;
  const source = await inspectDesignSource(root, card, signal);
  expect(source.contentHash).toBe(card.contentHash);
  expect(source.jsx.slice(0, 3).map(({ tag }) => tag)).toEqual(["Card", "CardHeader", "h2"]);
  expect(source.jsx[0].flags).not.toContain("onClick");
  expect(source.localUses.some(({ childTags }) => childTags.includes("Button"))).toBe(true);
  expect(JSON.stringify(source)).not.toMatch(/gap-4|按钮与徽标|Button and badges/);
  await expect(inspectDesignSource(root, { ...card, contentHash: "changed" }, signal)).rejects.toThrow();
  await expect(inspectDesignSource(root, { ...card, relativePath: "../.env" }, signal)).rejects.toThrow();
});

test("design route requires the paired browser and its own project authorization", async () => {
  const agent = await startAgent({ port: 0 });
  function post(path: string, body: object, token?: string, origin = "http://127.0.0.1:3000") {
    const headers: Record<string, string> = { Origin: origin, "Content-Type": "application/json", "X-UI-Lab-Client": "1" };
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(agent.url + path, { method: "POST", headers, body: JSON.stringify(body) });
  }
  try {
    const path = "/v1/projects/design";
    const input = { componentId: cases[0].componentId, projectId: "foreign-project", goal: "改善层级" };
    expect((await post(path, input)).status).toBe(401);
    const { token } = await (await post("/v1/pair", { code: agent.issueCode()!.code })).json();
    expect((await post(path, input, token, "https://foreign.example")).status).toBe(403);
    expect((await post(path, { ...input, componentSource: "/private/.env" }, token)).status).toBe(400);
    expect((await post(path, input, token)).status).toBe(404);
    agent.revoke();
    expect((await post(path, input, token)).status).toBe(401);
  } finally {
    await agent.stop();
  }
});

const liveDesign = process.env.UI_LAB_LIVE_DESIGN === "1" ? test.concurrent : test.skip;
liveDesign.each(cases)(
  "live Codex design analysis: $name", async (scenario) => {
    const signal = AbortSignal.timeout(230_000);
    const root = await grantRoot(web, signal);
    const before = await scanProject(root, "ui-lab-web", signal);
    const result = await runDesignAnalysis(root, before, {
      projectId: before.projectId, componentId: scenario.componentId,
      goal: scenario.goal, componentType: scenario.componentType,
    }, signal);
    const after = await scanProject(root, before.projectId, signal);
    expect(after.scanVersion).toBe(before.scanVersion);
    const calls = result.calls.filter(({ status }) => status === "completed");
    const ids = new Set(calls.flatMap(({ evidenceIds }) => evidenceIds));
    expect(calls.map(({ tool }) => tool)).toEqual(expect.arrayContaining(["search_components", "search_design_knowledge"]));
    expect(result.options.length).toBeGreaterThan(0);
    expect(result.options.every((option) => option.citations.every(({ id }) => ids.has(id)))).toBe(true);
    expect(result.evidence.every(({ locations }) => locations.length > 0)).toBe(true);
    if (scenario.name === "Card") {
      expect(result.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(result.options.map(({ recommendation }) => recommendation)).size).toBe(result.options.length);
      expect(ids.has("shadcn-ui/card")).toBe(true);
      expect([...ids].some((id) => id.startsWith("emil/") || id.includes("motion"))).toBe(true);
      expect([...ids].some((id) => id.startsWith("wxad/") || id.includes("hover-fill") || id.includes("hoverfill"))).toBe(true);
    } else if (scenario.name === "Button") {
      expect(ids.has("shadcn-ui/button")).toBe(true);
      expect([...ids].some((id) => id.includes("hoverfill") || id.includes("hover-fill"))).toBe(true);
    } else if (scenario.name === "Drawer migration") {
      expect(ids.has("technique/direct-drawer-transform")).toBe(true);
      expect(result.unknowns.join(" ")).toMatch(/拖|滚|手势/);
    } else {
      expect(result.motionRecommendation).toBe("static");
      expect(result.rejected.length).toBeGreaterThan(0);
    }
    console.info(JSON.stringify({ scenario: scenario.name, component: result.component, motionRecommendation: result.motionRecommendation, options: result.options.map(({ title }) => title),
      calls: result.calls.map(({ id, tool, status, durationMs }) => ({ id, tool, status, durationMs })) }));
  }, 240_000,
);
