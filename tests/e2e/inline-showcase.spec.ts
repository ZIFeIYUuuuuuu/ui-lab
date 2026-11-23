import { expect, test } from "@playwright/test";

test("Featured previews mount near the viewport and release frames on navigation", async ({ page, request }) => {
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
  const audit = await (await request.get("/api/component-curation")).json();
  await expect(items).toHaveCount(audit.summary.featured);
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
  for (const id of await items.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-component-id")!))) {
    const item = page.locator(`[data-component-id="${id}"]`);
    await item.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
    await expect(item.frameLocator("iframe").locator("main[data-preview-ready=true]").first()).toBeVisible();
    peak = Math.max(peak, await page.locator("iframe").count());
  }
  const allVisited = Math.round(performance.now() - start);
  expect(peak).toBeLessThanOrEqual(12);
  await expect(page.locator('[data-component-id="motion-primitives/magnetic"] iframe')).toHaveCount(0);
  const running = (await Promise.all(page.frames().map(async (frame) =>
    frame.evaluate(() => document.getAnimations().filter(({ playState }) => playState === "running").length).catch(() => 0))))
    .reduce((sum, count) => sum + count, 0);
  const longTasks = await page.evaluate(() => (window as unknown as { previewPerformance: { longTasks: number } }).previewPerformance.longTasks);
  await page.getByRole("link", { name: "浏览组件库" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  console.log(JSON.stringify({ listed, firstReady, allVisited, initialFrames, peak, running, initialAutomatic, longTasks, framesAfterExit: 0 }));
});

test("uses Base UI, Tabs, Tooltip, Dialog and original Drawer inline", async ({ page }) => {
  await page.goto("/components?scope=index");
  const item = (id: string) => page.locator(`[data-component-id="${id}"]`);
  async function show(id: string) {
    const card = item(id);
    await card.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
    return card.frameLocator("iframe");
  }
  const button = await show("base-ui/button");
  await button.getByRole("button", { name: /执行操作/ }).click();
  await expect(button.getByRole("status")).toHaveText("1");
  await expect(page).toHaveURL(/\/components\?scope=index$/);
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
  const card = item("shadcn-ui/card");
  const description = card.getByText("将标题、内容和操作归入同一个内容容器。");
  await description.evaluate((node) => node.scrollIntoView({ block: "center" }));
  const box = (await description.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/components\/shadcn-ui\/card\?return=/);
  await page.goto("/component-preview/frame/ui-lab/drawer");
  await page.getByRole("button", { name: "打开抽屉" }).click();
  await expect(page.getByRole("dialog", { name: "显示选项" })).toBeVisible();
  await page.getByRole("button", { name: "关闭抽屉" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("one aborted frame is isolated and can be retried", async ({ page }) => {
  await page.route("**/component-preview/frame/motion-primitives/magnetic?*", (route) => route.abort(), { times: 1 });
  await page.goto("/components");
  const card = page.locator('[data-component-id="motion-primitives/magnetic"]');
  await card.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
  await expect(card.getByRole("alert")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("iframe:visible")).not.toHaveCount(0);
  await card.getByRole("button", { name: "重试预览" }).click();
  await expect(card.frameLocator("iframe").getByRole("button", { name: "收藏组件" })).toBeVisible();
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

test("showcase routing, every detail link and mobile preview layout match the audit", async ({ page, request }, info) => {
  test.setTimeout(60_000);
  const { entries } = await (await request.get("/api/component-curation")).json();
  const featured: { id: string; name: string; curation: { category: string } }[] = entries.filter(
    (entry: { curation: { curationStatus: string } }) => entry.curation.curationStatus === "FEATURED_SHOWCASE",
  );
  await page.goto("/components?group=forms");
  await expect(page.locator("[data-component-gallery]")).toBeVisible();
  await expect(page.locator("[data-component-id]")).toHaveCount(0);
  await page.goto("/components?scope=index&group=forms");
  await expect(page.getByRole("heading", { name: "全部组件索引" })).toBeVisible();
  await expect(page.locator('[data-component-id="base-ui/checkbox"]')).toBeVisible();
  await page.goto("/components?group=background");
  const nav = page.getByRole("navigation", { name: "主要分类导航" });
  await expect(nav.getByRole("link", { name: /^背景特效/ })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("[data-component-id]")).toHaveCount(featured.filter(({ curation }) => curation.category === "background").length);
  for (const filter of await nav.getByRole("link").all()) {
    const href = (await filter.getAttribute("href"))!;
    const category = new URL(href, "http://localhost").searchParams.get("group");
    const count = category ? featured.filter((entry) => entry.curation.category === category).length : featured.length;
    await expect(filter.locator("span")).toHaveText(String(count));
  }

  await page.goto("/components");
  await expect(page.locator("[data-component-id]")).toHaveCount(featured.length);
  await expect(page.locator('[data-component-id="base-ui/checkbox"]')).toHaveCount(0);
  await expect(page.locator('[data-component-id="magic-ui/animated-gradient-text"]')).toHaveCount(0);
  for (const { id, name } of featured) {
    await page.locator(`[data-component-id="${id}"]`).getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/components/${id}$`));
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "返回组件探索器" }).click();
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/components");
  const card = page.locator("[data-component-id]").first();
  await expect(card).toHaveAttribute("data-component-id", "magic-ui/border-beam");
  const preview = card.locator("[aria-label$='实时预览']");
  await expect(preview.locator("iframe")).toBeVisible();
  const bounds = await preview.boundingBox();
  const cardBounds = await card.boundingBox();
  expect(bounds!.y).toBeLessThan(844 / 2 + 40);
  expect(bounds!.height / cardBounds!.height).toBeGreaterThan(.6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({ path: info.outputPath("showcase-mobile.png") });

  await nav.getByRole("link", { name: /^高级输入/ }).click();
  await expect(page).toHaveURL(/group=inputs$/);
  const slider = page.locator('[data-component-id="react-bits/elastic-slider"]');
  await expect(slider).toBeVisible();
  await slider.getByRole("link", { name: "Elastic Slider" }).click();
  await page.getByRole("link", { name: "返回组件探索器" }).click();
  await expect(page).toHaveURL(/group=inputs$/);
  await expect(nav.getByRole("link", { name: /^高级输入/ })).toHaveAttribute("aria-current", "page");
});
