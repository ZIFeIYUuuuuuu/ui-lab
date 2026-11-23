import { expect, test } from "@playwright/test";

const previews = {
  "base-ui/accordion": "发布要求", "base-ui/button": "执行操作", "base-ui/dialog": "打开设置", "base-ui/tooltip": "同步状态",
  "cult-ui/gradient-heading": "色彩层级", "cult-ui/shift-card": "发布检查", "cult-ui/texture-card": "纹理卡片",
  "magic-ui/animated-gradient-text": "色彩流动", "magic-ui/border-beam": "沿边缘流动的光带", "magic-ui/magic-card": "指针聚光预览",
  "motion-primitives/animated-group": "重播", "motion-primitives/spotlight": "聚光装饰", "motion-primitives/text-effect": "重播",
  "radix-ui/dialog": "打开确认对话框", "radix-ui/tabs": "项目就绪", "radix-ui/tooltip": "快捷键",
  "magic-ui/marquee": "结构",
  "shadcn-ui/button": "确认", "shadcn-ui/card": "项目概览", "shadcn-ui/dialog": "打开资料对话框", "shadcn-ui/input": "项目名称",
};

test("670 Registry entries show live DOM, mount near the viewport and release frames on navigation", async ({ page }) => {
  test.setTimeout(70_000);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.addInitScript(() => {
    const state = { longTasks: 0 };
    Object.assign(window, { previewPerformance: state });
    new PerformanceObserver((list) => { state.longTasks += list.getEntries().length; }).observe({ type: "longtask", buffered: true });
  });
  const start = performance.now();
  await page.goto("/components");
  const items = page.locator("[data-component-id]");
  await expect(items).toHaveCount(64);
  await expect(page.getByText("共 670 个组件", { exact: true })).toBeVisible();
  const listed = Math.round(performance.now() - start);
  const first = page.getByRole("region", { name: "动效精选" }).locator("iframe").first();
  await expect(first).toBeVisible();
  const firstReady = Math.round(performance.now() - start);
  const initialFrames = await page.locator("iframe").count();
  let peak = initialFrames;
  const initialAutomatic = (await Promise.all(page.frames().map((frame) =>
    frame.locator('[data-motion-policy="AUTO"][data-motion-running="true"]').count().catch(() => 0))))
    .reduce((sum, count) => sum + count, 0);
  expect(initialAutomatic).toBeLessThanOrEqual(4);
  for (const [id, text] of Object.entries(previews)) {
    const item = page.locator(`[data-component-id="${id}"]`);
    await item.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
    await expect(item.frameLocator("iframe").getByText(text, { exact: false }).first()).toBeVisible();
    peak = Math.max(peak, await page.locator("iframe").count());
  }
  const allVisited = Math.round(performance.now() - start);
  expect(peak).toBeLessThanOrEqual(12);
  await expect(first).toHaveCount(0);
  const running = (await Promise.all(page.frames().map(async (frame) =>
    frame.evaluate(() => document.getAnimations().filter(({ playState }) => playState === "running").length).catch(() => 0))))
    .reduce((sum, count) => sum + count, 0);
  const longTasks = await page.evaluate(() => (window as unknown as { previewPerformance: { longTasks: number } }).previewPerformance.longTasks);
  await page.getByRole("link", { name: "浏览组件库" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  console.log(JSON.stringify({ listed, firstReady, allVisited, initialFrames, peak, running, initialAutomatic, longTasks, framesAfterExit: 0 }));
});

test("uses Base UI, Tabs, Tooltip, Dialog and original Drawer inline", async ({ page }) => {
  await page.goto("/components");
  const item = (id: string) => page.locator(`[data-component-id="${id}"]`);
  async function show(id: string) {
    const card = item(id);
    await card.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
    return card.frameLocator("iframe");
  }
  const button = await show("base-ui/button");
  await button.getByRole("button", { name: /执行操作/ }).click();
  await expect(button.getByRole("status")).toHaveText("1");
  await expect(page).toHaveURL(/\/components$/);
  const tabs = await show("radix-ui/tabs");
  await tabs.getByRole("tab", { name: "动态" }).click();
  await expect(tabs.getByRole("tabpanel")).toHaveText("最近一次更新 · 刚刚");
  const tip = await show("base-ui/tooltip");
  await tip.getByRole("button", { name: "同步状态" }).hover();
  await expect(tip.getByRole("tooltip")).toBeVisible();
  const radixTip = await show("radix-ui/tooltip");
  await radixTip.getByRole("button", { name: "快捷键" }).press("Tab");
  await radixTip.getByRole("button", { name: "快捷键" }).focus();
  await expect(radixTip.getByRole("tooltip")).toBeVisible();
  const baseDialog = await show("base-ui/dialog");
  await baseDialog.getByRole("button", { name: "打开设置" }).click();
  await expect(baseDialog.getByRole("dialog", { name: "设置" })).toBeVisible();
  await baseDialog.getByRole("button", { name: "完成" }).click();
  const dialog = await show("shadcn-ui/dialog");
  await dialog.getByRole("button", { name: "打开资料对话框" }).click();
  await expect(dialog.getByRole("textbox", { name: "显示名称" })).toBeFocused();
  await dialog.getByRole("textbox", { name: "显示名称" }).press("Escape");
  await expect(dialog.getByRole("dialog")).toBeHidden();
  const original = page.getByRole("region", { name: "UI Lab 原创示例" });
  await original.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
  const drawer = original.frameLocator("iframe");
  await drawer.getByRole("button", { name: "打开抽屉" }).click();
  await expect(drawer.getByRole("dialog", { name: "显示选项" })).toBeVisible();
  await drawer.getByRole("button", { name: "关闭抽屉" }).click();
  await expect(drawer.getByRole("dialog")).toBeHidden();
  const card = item("shadcn-ui/card");
  const description = card.getByText("将标题、内容和操作归入同一个内容容器。");
  await description.evaluate((node) => node.scrollIntoView({ block: "center" }));
  const box = (await description.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/components\/shadcn-ui\/card$/);
});

test("one aborted frame is isolated and can be retried", async ({ page }) => {
  await page.route("**/component-preview/frame/base-ui/button?*", (route) => route.abort(), { times: 1 });
  await page.goto("/components");
  const card = page.locator('[data-component-id="base-ui/button"]');
  await card.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
  await expect(card.getByRole("alert")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("iframe:visible")).not.toHaveCount(0);
  await card.getByRole("button", { name: "重试预览" }).click();
  await expect(card.frameLocator("iframe").getByRole("button", { name: /执行操作/ })).toBeVisible();
});

test("Magic Card and Spotlight use live pointer coordinates in the grid", async ({ page }) => {
  await page.goto("/components");
  const magic = page.locator('[data-component-id="magic-ui/magic-card"]');
  await magic.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
  const magicFrame = magic.frameLocator("iframe");
  await expect(magicFrame.getByText("移过卡面，观察聚光的位置变化。")).toBeVisible();
  const card = magicFrame.getByRole("heading", { name: "指针聚光预览" }).locator("xpath=../../..");
  const initial = await card.evaluate((node) => (node as HTMLElement).style.background);
  await card.hover({ position: { x: 55, y: 40 } });
  await expect.poll(() => card.evaluate((node) => (node as HTMLElement).style.background)).not.toBe(initial);
  const spotlight = page.locator('[data-component-id="motion-primitives/spotlight"]');
  await expect(spotlight.getByText(/装饰原语/)).toBeVisible();
  await spotlight.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
  const parent = spotlight.frameLocator("iframe").locator("[data-spotlight-host]");
  const light = parent.locator("div.pointer-events-none");
  await parent.hover({ position: { x: 70, y: 35 } });
  await expect(light).toHaveClass(/opacity-100/);
  await expect.poll(() => light.evaluate((node) => parseFloat((node as HTMLElement).style.left))).toBeGreaterThan(-80);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(light).toHaveCount(0);
});
