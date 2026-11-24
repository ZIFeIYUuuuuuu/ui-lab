import { expect, test, type Page } from "@playwright/test";
import type { Result } from "../../apps/web/src/app/components/model";

async function show(page: Page, id: string, width = 375) {
  await page.setViewportSize({ width, height: 360 });
  await page.goto(`/component-preview/frame/${id}`);
  await expect(page.locator("main[data-preview-ready=true]")).toBeVisible();
}

test("audits 670 declared states and opens every implementation in narrow Chromium", async ({ browser, request }, info) => {
  test.setTimeout(85_000);
  const { hits, total } = await (await request.get("/api/component-explorer")).json() as Result;
  expect(total).toBe(670);
  expect(new Set(hits.map(({ entry }) => entry.id)).size).toBe(670);
  const playable = hits.map(({ entry }) => entry).filter(({ preview }) => preview.qualityLevel > 0);
  expect(playable).toHaveLength(65);
  for (const { entry } of hits) {
    expect(entry.preview.qualityLevel === 0).toBe(entry.preview.sourceKind === "UNAVAILABLE");
    if (entry.preview.qualityLevel >= 2) expect(entry.preview.qualityEvidence).not.toHaveLength(0);
    if (entry.preview.qualityLevel === 0) expect(entry.preview.knownDifferences).not.toHaveLength(0);
    if (entry.sourceAccess === "metadata-only") expect(entry.preview.upstream).toBeUndefined();
  }
  await Promise.all([0, 1].map(async (slot) => {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    try {
      for (const [index, item] of playable.entries()) {
        if (index % 2 !== slot) continue;
        const errors: string[] = [];
        const report = (error: Error) => errors.push(error.message);
        page.on("pageerror", report);
        await show(page, item.id);
        const content = page.locator("main > :first-child").first();
        await expect(content, item.id).toBeVisible();
        const geometry = await content.boundingBox();
        expect(geometry?.width, item.id).toBeGreaterThan(0);
        expect(geometry?.height, item.id).toBeGreaterThan(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), item.id).toBeLessThanOrEqual(375);
        expect(errors, item.id).toEqual([]);
        page.off("pageerror", report);
      }
    } finally { await page.close(); }
  }));
  info.annotations.push({ type: "preview-visual-evidence", description: JSON.stringify(playable.map(({ id }) => id)) });
});

test("Checkbox and Checkbox Group expose mixed, disabled and feedback states", async ({ page }) => {
  await show(page, "base-ui/checkbox");
  const checkbox = page.getByRole("checkbox", { name: /订阅更新/ });
  await checkbox.press("Space");
  await expect(checkbox).toBeChecked();
  await expect(checkbox).toBeFocused();
  await expect(page.getByText("更新已开启")).toBeVisible();
  await checkbox.click();
  await expect(checkbox).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: /安全提醒/ })).toBeDisabled();

  await show(page, "base-ui/checkbox-group");
  const parent = page.getByRole("checkbox", { name: "全选可用渠道" });
  await expect(parent).toHaveAttribute("aria-checked", "mixed");
  await page.getByRole("checkbox", { name: "产品更新" }).click();
  await expect(page.getByText("已选 2 / 3")).toBeVisible();
  await parent.press("Space");
  await expect(parent).toBeChecked();
  await expect(page.getByText("已选 3 / 3")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /安全提醒/ })).not.toBeChecked();
  await parent.click();
  await expect(parent).not.toBeChecked();
  await expect(page.getByText("已选 0 / 3")).toBeVisible();
});

test("Collapsible runs a height transition and Accordion switches open modes", async ({ page }) => {
  await show(page, "base-ui/collapsible");
  const deployment = page.getByRole("button", { name: "显示部署详情" });
  await deployment.press("Enter");
  const body = page.getByText("亚太 · 东京");
  await expect(body).toBeVisible();
  const panel = page.locator('[class*="collapsiblePanel"]');
  await expect.poll(() => panel.evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThan(50);
  await expect.poll(() => panel.evaluate((e) => getComputedStyle(e).transitionProperty)).toContain("height");
  await deployment.press("Space");
  await expect(body).toBeHidden();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await deployment.press("Enter");
  await expect.poll(() => panel.evaluate((e) => getComputedStyle(e).transitionDuration)).toBe("0s");

  await show(page, "base-ui/accordion");
  const review = page.getByRole("button", { name: "发布要求" });
  const members = page.getByRole("button", { name: "协作范围" });
  await review.press("Enter");
  await expect(page.getByText("需一位维护者批准变更。")).toBeVisible();
  await members.press("Space");
  await expect(review).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "允许多项展开" }).click();
  await review.click();
  await expect(review).toHaveAttribute("aria-expanded", "true");
  await expect(members).toHaveAttribute("aria-expanded", "true");
});

test("Popover collision and Tooltip keyboard sequence use the actual floating primitives", async ({ page }) => {
  await show(page, "base-ui/popover", 315);
  const trigger = page.getByRole("button", { name: "查看同步详情" });
  await page.getByRole("combobox").selectOption("right");
  await trigger.press("Enter");
  const popup = page.getByRole("dialog");
  await expect(popup).toBeVisible();
  const placement = popup.locator("..");
  await expect(placement).not.toHaveAttribute("data-side", "right");
  const bounds = (await popup.boundingBox())!;
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(315);
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.mouse.click(2, 2);
  await expect(popup).toBeHidden();

  await show(page, "base-ui/tooltip");
  await page.mouse.move(0, 0);
  const sync = page.getByRole("button", { name: "同步状态" });
  await sync.hover();
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await expect(page.getByRole("tooltip")).toHaveText("已同步到当前工作区");
  await expect(sync).toHaveAttribute("aria-describedby", /.+/);
  await page.mouse.move(0, 0);
  await sync.press("Tab");
  await expect(page.getByRole("button", { name: "导出" })).toBeFocused();
  const download = page.getByRole("tooltip", { name: "下载当前版本快照" });
  await expect(download).toBeVisible();
  await expect(download).toHaveAttribute("data-open", "");
  await expect(page.getByRole("tooltip", { name: "已同步到当前工作区" })).toBeHidden();
});

test("Progress stages and Slider drag, numeric range and arrows are live", async ({ page }) => {
  await show(page, "base-ui/progress");
  const progress = page.getByRole("progressbar");
  const next = page.getByRole("button", { name: "更新进度" });
  await expect(progress).toHaveAttribute("aria-valuenow", "40");
  await next.click();
  await next.click();
  await expect(page.getByRole("status")).toHaveText("正在校验文件");
  await next.click();
  await expect(progress).toHaveAttribute("aria-valuenow", "100");
  await expect(page.getByRole("status")).toContainText("上传完成");
  await page.getByRole("button", { name: "重新上传" }).click();
  await expect(progress).toHaveAttribute("aria-valuenow", "0");

  await show(page, "base-ui/slider");
  const slider = page.getByRole("slider").first();
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuenow", "45");
  const control = (await page.locator('[class*="sliderControl"]').first().boundingBox())!;
  await page.mouse.move(control.x + control.width * .45, control.y + control.height / 2);
  await page.mouse.down();
  await page.mouse.move(control.x + control.width * .82, control.y + control.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => Number(await slider.getAttribute("aria-valuenow"))).toBeGreaterThan(60);
  await expect(page.getByRole("slider", { name: "片段结束" })).toHaveAttribute("max", "12");
  await expect(page.getByRole("slider").last()).toBeDisabled();
});

test("Bitmap and computed frames confirm Beam and typography use visible motion", async ({ page }, info) => {
  await show(page, "magic-ui/border-beam");
  await page.mouse.move(0, 0);
  const light = page.locator('[style*="offset-path"]');
  const distance = () => light.evaluate((element) => getComputedStyle(element).offsetDistance);
  const before = await distance();
  await expect.poll(distance).not.toBe(before);
  const first = await page.locator("main").screenshot({ path: info.outputPath("beam-first.png") });
  await expect.poll(async () => (await page.locator("main").screenshot()).equals(first)).toBe(false);
  await page.locator("main").screenshot({ path: info.outputPath("beam-moving.png") });
  await page.getByRole("heading", { name: "发布预检" }).hover();
  await expect.poll(() => light.evaluate((element) => getComputedStyle(element).animationPlayState)).toBe("paused");
  expect(await light.evaluate((element) => element.getAnimations().length)).toBe(1);

  for (const [id, selector] of [
    ["animated-gradient-text", ".animate-gradient"], ["animated-shiny-text", ".animate-shiny-text"], ["aurora-text", ".animate-aurora"],
  ]) {
    await show(page, `magic-ui/${id}`);
    const fill = page.locator(selector);
    const background = () => fill.evaluate((element) => getComputedStyle(element).backgroundPosition);
    const initial = await background();
    await expect.poll(background).not.toBe(initial);
    await expect.poll(() => fill.evaluate((element) => getComputedStyle(element).backgroundImage)).toContain("gradient");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => fill.evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("Marquee motion reverses and Number Ticker reaches its end without repeating", async ({ page }) => {
  await show(page, "magic-ui/marquee");
  await page.mouse.move(0, 0);
  const track = page.locator(".animate-marquee").first();
  const translate = () => track.evaluate((el) => getComputedStyle(el).transform);
  const initial = await translate();
  await expect.poll(translate).not.toBe(initial);
  await expect(page.locator(".animate-marquee")).toHaveCount(2);
  await page.getByRole("button", { name: "反向滚动" }).press("Space");
  await expect.poll(() => track.evaluate((el) => getComputedStyle(el).animationDirection)).toBe("reverse");
  await page.getByRole("heading", { name: "设计活动" }).hover();
  await expect.poll(() => track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");

  await show(page, "magic-ui/number-ticker");
  const ticker = page.locator("[data-ticker]");
  await expect(ticker).toHaveText("128", { timeout: 7000 });
  await page.getByRole("button", { name: "重播" }).click();
  await expect.poll(async () => Number(await ticker.innerText())).toBeLessThan(128);
  await expect(ticker).toHaveText("128", { timeout: 7000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(ticker).toHaveText("128");
  await expect(page.getByRole("button", { name: "重播" })).toBeDisabled();
});

test("Animated Group staggers real entries and Text Effect preserves reading order", async ({ page }) => {
  await show(page, "motion-primitives/animated-group");
  await page.getByRole("button", { name: "重播" }).click();
  const tiles = page.locator("[data-group-tile]");
  await expect.poll(() => tiles.evaluateAll((items) =>
    new Set(items.map((item) => getComputedStyle(item.parentElement!).opacity)).size)).toBeGreaterThan(1);
  await expect(page.locator("main")).toHaveAttribute("data-motion-running", "false");
  await expect(page.getByText("12 个图层")).toBeVisible();

  await show(page, "motion-primitives/text-effect");
  await page.getByRole("button", { name: "重播" }).click();
  const title = page.getByRole("heading", { name: "让文字逐步出现" });
  await expect(title).toBeVisible();
  await expect.poll(() => title.locator("span").evaluateAll((items) => items.some((item) =>
    Number.parseFloat(getComputedStyle(item).filter.slice(5)) > 0))).toBe(true);
  await expect(page.locator("main")).toHaveAttribute("data-motion-running", "false");
  await expect(page.getByText("先建立阅读焦点。 再按顺序展开信息。")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(title).toBeVisible();
  await expect(page.getByRole("button", { name: "重播" })).toBeDisabled();
  await show(page, "motion-primitives/animated-group");
  await expect(page.locator("main")).toHaveAttribute("data-motion-running", "false");
  await expect(page.getByText("12 个图层")).toBeVisible();
  await expect(page.getByRole("button", { name: "重播" })).toBeDisabled();
});

test("new and recreated showcases preserve their real input and focus behavior", async ({ page }) => {
  await show(page, "shadcn-ui/checkbox");
  const nativeCheckbox = page.getByRole("checkbox", { name: "接收每周摘要" });
  await nativeCheckbox.press("Space");
  await expect(nativeCheckbox).toBeChecked();
  await nativeCheckbox.click();
  await expect(nativeCheckbox).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "必要服务通知" })).toBeDisabled();

  await show(page, "shadcn-ui/breadcrumb");
  const more = page.locator("summary");
  await more.press("Space");
  await expect(page.getByRole("link", { name: "设计指南" })).toBeVisible();
  await page.getByRole("link", { name: "设计指南" }).press("Escape");
  await expect(more).toBeFocused();
  await more.press("Enter");
  await page.getByRole("link", { name: "设计指南" }).click();
  await expect(page.locator("[aria-current=page]")).toHaveText("设计指南");

  await show(page, "base-ui/radio-group");
  await page.getByRole("radio", { name: "候审" }).press("ArrowDown");
  await expect(page.getByText("当前 · 公开")).toBeVisible();
  await show(page, "base-ui/select");
  await page.getByRole("combobox").press("Enter");
  await page.getByRole("option", { name: "欧洲 · 法兰克福" }).press("Enter");
  await expect(page.getByRole("combobox")).toContainText("欧洲 · 法兰克福");

  await show(page, "radix-ui/alert-dialog");
  await page.getByRole("button", { name: "归档历史版本" }).click();
  await expect(page.getByRole("button", { name: "取消" })).toBeFocused();
  await page.getByRole("button", { name: "确认归档", exact: true }).click();
  await expect(page.getByText("历史版本已归档")).toBeVisible();

  await show(page, "shadcn-ui/resizable");
  const separator = page.getByRole("separator", { name: "调节文件面板宽度" });
  const size = () => page.locator('[data-slot="resizable-panel"]').first().evaluate((el) => el.getBoundingClientRect().width);
  const previous = await size();
  await separator.press("ArrowRight");
  await expect.poll(size).toBeGreaterThan(previous);
  const box = (await separator.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(box.x + 35, box.y + 5, { steps: 5 });
  await page.mouse.up();
  await expect.poll(size).toBeGreaterThan(previous + 20);
});
