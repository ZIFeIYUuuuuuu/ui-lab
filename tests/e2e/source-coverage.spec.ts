import { expect, test } from "@playwright/test";
import type { Result } from "../../apps/web/src/app/components/model";

test("shows fixed-source coverage, restrictions and explicit registry gaps", async ({ page, request, baseURL }) => {
  await page.goto("/libraries");
  const source = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "React Bits", exact: true }) });
  await expect(source).toContainText("219");
  await expect(source).toContainText("100.0%");
  await expect(source).toContainText("Commons Clause");
  await page.getByRole("link", { name: "Animate UI", exact: true }).click();
  await expect(page.getByRole("heading", { name: "公开组件清单" })).toBeVisible();
  await expect(page.getByText("已核验待登记（0）")).toBeVisible();
  await page.getByText("排除或待核对的目录入口").click();
  await expect(page.getByText(/官方标注为 Dialog/)).toBeVisible();
  await page.getByRole("link", { name: /待预览组件/ }).click();
  await expect(page).toHaveURL(/library=animate-ui&quality=0|quality=0&library=animate-ui/);
  await expect(page.getByText("共 83 个组件", { exact: true })).toBeVisible();
  expect((await request.post("/api/source-coverage/rescan?source=unknown", { headers: { origin: baseURL! } })).status()).toBe(404);
  expect((await request.post("/api/source-coverage/rescan?source=animate-ui", { headers: { origin: "https://example.com" } })).status()).toBe(403);
});

test("serves all Registry results and progressively renders responsive gallery cards", async ({ page, request }) => {
  const { total, hits } = await (await request.get("/api/component-explorer")).json() as Result;
  expect(total).toBe(670);
  expect(hits).toHaveLength(total);
  await page.goto("/components?scope=index");
  const tiles = page.locator("[data-component-id]");
  await expect(tiles).toHaveCount(64);
  await page.getByRole("button", { name: "加载更多组件" }).click();
  await expect(tiles).toHaveCount(128);
  await page.goto("/components?motion=ONCE");
  const once = await (await request.get("/api/component-explorer?motion=ONCE")).json() as Result;
  await expect(page.getByText(`共 ${once.total} 个组件`)).toBeVisible();
  await expect(page.locator('[data-component-id="magic-ui/blur-fade"]')).toBeVisible();
  await page.goto("/components?type=dialog");
  await expect(page.locator('[data-component-id="base-ui/dialog"]')).toBeVisible();
});

test("new preview controls and motion are live and a recreated control never exposes upstream code", async ({ page }) => {
  const show = async (id: string) => {
    await page.goto(`/component-preview/frame/${id}`);
    await expect(page.locator("[data-preview-ready=true]")).toBeVisible();
  };
  await page.setViewportSize({ width: 375, height: 360 });
  await show("animate-ui/accordion");
  const second = page.getByText("验收进度", { exact: true });
  await second.click();
  await expect(page.locator("details[open] summary")).toHaveText("验收进度");
  await second.press("Space");
  await expect(page.locator("details[open]")).toHaveCount(0);
  await expect(second).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await second.press("Enter");
  await expect.poll(() => page.locator("details[open]").evaluate((item) => getComputedStyle(item, "::details-content").transitionDuration)).toBe("0s");
  await page.goto("/components/animate-ui/accordion");
  await page.getByText("授权与源码证据").click();
  await expect(page.getByRole("link", { name: "固定许可证" })).toBeVisible();
  await expect(page.getByRole("link", { name: /accordion\.tsx/ })).toHaveCount(0);

  await show("base-ui/meter");
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", "48");
  await page.getByRole("button", { name: "切换用量样本" }).press("Space");
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", "84");
  await show("magic-ui/animated-circular-progress-bar");
  await page.getByRole("button", { name: "推进构建" }).press("Space");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60");
  await show("shadcn-ui/kbd");
  await expect(page.locator('kbd[data-slot="kbd"]')).toHaveCount(4);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await show("magic-ui/blur-fade");
  await page.getByRole("button", { name: "重播" }).click();
  const row = page.getByText("设计令牌已同步");
  await expect.poll(() => row.evaluate((element) => Number.parseFloat(getComputedStyle(element).opacity))).toBeLessThan(1);
  await expect(page.locator("main")).toHaveAttribute("data-motion-running", "false");
  await expect(row).toBeVisible();
});
