import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { startAgent } from "../../apps/local-agent/src/server/http";
import type { DesignAnalysisResult } from "../../packages/contracts/src/design-analysis.ts";

test("authorized browser selection reaches real Codex and renders citations", async ({ page, baseURL }) => {
  test.skip(process.env.UI_LAB_LIVE_DESIGN !== "1", "Requires a logged-in local Codex session");
  test.setTimeout(260_000);
  const agent = await startAgent({ webOrigin: baseURL });
  try {
    await page.goto("/connect");
    await page.getByLabel(/配对码|pairing code/i).fill(agent.issueCode()!.code);
    await page.getByRole("button", { name: /^(配对|Pair)$/i }).click();
    await expect(page.getByRole("heading", { name: /^(已连接|Connected)$/i })).toBeVisible();
    await page.getByRole("navigation").getByRole("link", { name: /^(项目|Projects)$/i }).click();
    await page.getByLabel(/项目绝对路径|absolute project path/i)
      .fill(fileURLToPath(new URL("../../apps/web", import.meta.url)).replace(/\/$/, ""));
    await page.getByRole("button", { name: /^(授权目录|Authorize directory)$/i }).click();
    await page.getByRole("button", { name: /^(扫描项目|Scan project)$/i }).click();
    await page.getByRole("tab", { name: /^(组件|Components)$/i }).click();
    await page.getByRole("button", { name: "PreviewCard", exact: true }).click();
    const details = page.getByRole("dialog", { name: "PreviewCard" });
    await details.getByLabel("设计目标").fill("优化视觉层次，保留 Card 原有功能。");
    const response = page.waitForResponse((entry) => entry.url() === agent.url + "/v1/projects/design", { timeout: 230_000 });
    await details.getByRole("button", { name: "分析组件", exact: true }).click();
    const completed = await response;
    expect(completed.status()).toBe(200);
    const result: DesignAnalysisResult = await completed.json();
    expect(result.component.name).toBe("PreviewCard");
    expect(result.options.length).toBeGreaterThanOrEqual(2);
    expect(result.calls.some(({ status, tool }) => status === "completed" && tool === "get_design_recipe")).toBe(true);
    await expect(details.getByRole("heading", { name: result.options[0].title })).toBeVisible();
    await expect(details.locator("summary").first()).toBeVisible();
    console.info(JSON.stringify({ browser: true, calls: result.calls.map(({ id, tool, status }) => ({ id, tool, status })) }));
  } finally {
    await agent.stop();
  }
});
