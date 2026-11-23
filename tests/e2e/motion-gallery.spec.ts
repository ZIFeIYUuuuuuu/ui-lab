import { expect, test, type Locator, type Page } from "@playwright/test";

const tile = (page: Page, id: string) => page.locator(`[data-component-id="${id}"]`);
const stage = (item: Locator) => item.locator("[aria-label$='实时预览']");
const status = (item: Locator) => item.frameLocator("iframe").locator("main[data-motion-policy]");

async function centerPreview(item: Locator) {
  await stage(item).evaluate((element) => element.scrollIntoView({ block: "center" }));
}

test("automatically moves real pixels, pauses offscreen, and can pause, replay and reduce motion", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto("/components");
  const featured = page.getByRole("region", { name: "动效精选" });
  await expect(featured.getByRole("listitem").first()).toBeVisible();
  const beam = featured.getByRole("listitem").filter({ hasText: "Border Beam" });
  await centerPreview(beam);
  const inner = beam.frameLocator("iframe");
  const light = inner.locator('[style*="offset-path"]');
  const distance = () => light.evaluate((element) => getComputedStyle(element).offsetDistance);
  await expect(status(beam)).toHaveAttribute("data-motion-running", "true");
  const before = await distance();
  const first = await stage(beam).screenshot({ path: info.outputPath("border-beam-first.png") });
  await expect.poll(distance).not.toBe(before);
  await expect.poll(async () => (await stage(beam).screenshot()).equals(first)).toBe(false);
  await stage(beam).screenshot({ path: info.outputPath("border-beam-moving.png") });

  await inner.getByRole("button", { name: "暂停", exact: true }).click();
  await expect(status(beam)).toHaveAttribute("data-motion-running", "false");
  const stopped = await distance();
  await expect.poll(() => light.evaluate((element) => getComputedStyle(element).animationPlayState)).toBe("paused");
  const paused = await stage(beam).screenshot();
  expect((await stage(beam).screenshot({ path: info.outputPath("border-beam-paused.png") })).equals(paused)).toBe(true);
  expect(await distance()).toBe(stopped);

  await inner.getByRole("button", { name: "重播" }).click();
  await expect(status(beam)).toHaveAttribute("data-motion-running", "true");
  await stage(beam).evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().bottom - 32));
  await expect(status(beam)).toHaveAttribute("data-motion-running", "false");
  await expect(beam.locator("iframe")).toHaveCount(1);
  await centerPreview(beam);
  await expect(status(beam)).toHaveAttribute("data-motion-running", "true");

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(status(beam)).toHaveAttribute("data-motion-running", "false");
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(status(beam)).toHaveAttribute("data-motion-running", "true");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(status(beam)).toHaveAttribute("data-motion-running", "false");
  await expect(inner.getByRole("button", { name: "重播" })).toBeDisabled();
  await expect.poll(() => light.evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
});

test("runs and replays each entry effect once and retains completion after unloading", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 660 });
  await page.goto("/components");
  const item = tile(page, "motion-primitives/animated-group");
  await centerPreview(item);
  await expect(status(item)).toHaveAttribute("data-motion-running", "true");
  await expect(status(item)).toHaveAttribute("data-motion-running", "false", { timeout: 6000 });
  await expect(item.frameLocator("iframe").getByText("间距")).toBeVisible();
  await item.locator("[aria-label$='实时预览']").evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().bottom + 200));
  await expect(item.locator("iframe")).toHaveCount(0);
  await centerPreview(item);
  await expect(status(item)).toHaveAttribute("data-motion-running", "false");
  await item.frameLocator("iframe").getByRole("button", { name: "重播" }).click();
  await expect(status(item)).toHaveAttribute("data-motion-running", "true");
  await expect(status(item)).toHaveAttribute("data-motion-running", "false", { timeout: 6000 });
});

test("gradient, text and marquee share viewport policies and expose their actual motion", async ({ page }) => {
  await page.goto("/components");
  const featured = page.getByRole("region", { name: "动效精选" });
  const gradient = featured.getByRole("listitem").filter({ hasText: "Animated Gradient Text" });
  await centerPreview(gradient);
  const fill = gradient.frameLocator("iframe").locator(".animate-gradient");
  await expect(status(gradient)).toHaveAttribute("data-motion-running", "true");
  const position = () => fill.evaluate((el) => getComputedStyle(el).backgroundPositionX);
  const initially = await position();
  await expect.poll(position).not.toBe(initially);
  const text = featured.getByRole("listitem").filter({ hasText: "Text Effect" });
  await centerPreview(text);
  await text.frameLocator("iframe").getByRole("button", { name: "重播" }).click();
  await expect(status(text)).toHaveAttribute("data-motion-running", "true");
  await expect(status(text)).toHaveAttribute("data-motion-running", "false", { timeout: 6000 });

  await page.getByRole("navigation", { name: "主要分类导航" }).getByRole("link", { name: /滚动与手势/ }).click();
  await expect(page).toHaveURL(/group=scroll/);
  await expect(tile(page, "magic-ui/marquee")).toBeVisible();
  const marquee = tile(page, "magic-ui/marquee");
  await centerPreview(marquee);
  await page.mouse.move(0, 0);
  await expect(status(marquee)).toHaveAttribute("data-motion-running", "true");
  const track = marquee.frameLocator("iframe").locator(".animate-marquee").first();
  const translate = () => track.evaluate((el) => getComputedStyle(el).transform);
  const start = await translate();
  await expect.poll(translate).not.toBe(start);
});

test("supports touch alternatives and real Accordion, Sheet and static controls", async ({ browser }, info) => {
  const page = await browser.newPage({ viewport: { width: 375, height: 760 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  await page.goto("/components?group=cards");
  const magic = tile(page, "magic-ui/magic-card");
  await centerPreview(magic);
  const effect = magic.frameLocator("iframe").getByRole("button", { name: /指针聚光预览/ });
  await expect(effect).toHaveAttribute("aria-pressed", "false");
  await effect.tap();
  await expect(effect).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

  await page.goto("/component-preview/frame/base-ui/accordion");
  await page.getByRole("button", { name: "发布要求" }).tap();
  await expect(page.getByText("先完成审核，再发布到工作区。")).toBeVisible();
  await page.getByRole("button", { name: "发布要求" }).press("Space");
  await expect(page.getByText("先完成审核，再发布到工作区。")).toBeHidden();

  await page.goto("/component-preview/frame/shadcn-ui/sheet");
  const trigger = page.getByRole("button", { name: "打开发布面板" });
  await trigger.tap();
  const sheet = page.getByRole("dialog", { name: "发布检查" });
  await expect(sheet).toBeVisible();
  const box = (await sheet.boundingBox())!;
  expect(box.x + box.width).toBeCloseTo(375, 0);
  expect(box.width).toBeLessThan(375);
  await expect.poll(() => sheet.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
  await page.screenshot({ path: info.outputPath("sheet-mobile-reduced-motion.png") });
  await sheet.getByRole("button", { name: "关闭发布面板" }).press("Escape");
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.goto("/component-preview/frame/shadcn-ui/input");
  await page.getByRole("textbox").fill("设计系统");
  await expect(page.getByRole("textbox")).toHaveValue("设计系统");
  await page.close();
});

test("keeps source restrictions and splits the grid into one through four columns", async ({ page, request }) => {
  await page.goto("/components?license=restricted");
  await expect(page.getByText("共 384 个组件")).toBeVisible();
  await expect(tile(page, "shadcn-ui/sheet")).toContainText("源码仅元数据 · UI Lab 独立复刻");
  await expect(tile(page, "shadcn-ui/sheet").getByRole("link", { name: "GitHub 源码" })).toHaveCount(0);
  expect((await request.get("/component-preview/frame/shadcn-ui/carousel")).status()).toBe(404);
  const grid = page.getByRole("list", { name: "搜索结果" });
  for (const [width, columns] of [[375, 1], [850, 2], [1440, 3], [1920, 4]]) {
    await page.setViewportSize({ width, height: 850 });
    await expect.poll(() => grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(columns);
  }
});


test("Shift Card restores its content and Magnetic returns to center on pointer exit", async ({ page }) => {
  await page.goto("/components?group=cards");
  const shift = tile(page, "cult-ui/shift-card");
  await centerPreview(shift);
  const frame = shift.frameLocator("iframe");
  const heading = frame.getByText("发布检查", { exact: true });
  await expect(frame.getByText("预览与文档已更新")).toBeVisible();
  await heading.hover();
  await expect(frame.getByText("检查通过", { exact: true })).toBeVisible();
  await frame.getByRole("button", { name: "切换检查状态" }).hover();
  await expect(frame.getByText("检查通过", { exact: true })).toHaveCount(0);
  await expect(frame.getByText("预览与文档已更新")).toBeVisible();

  await page.mouse.move(3, 3);
  await page.goto("/components?group=cursor");
  const magnetic = tile(page, "motion-primitives/magnetic");
  await centerPreview(magnetic);
  const area = magnetic.frameLocator("iframe").locator("[data-magnetic-host]");
  const moving = area.locator(":scope > div");
  const transform = () => moving.evaluate((el) => getComputedStyle(el).transform);
  await expect.poll(transform).toBe("none");
  const box = (await moving.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2 + 50, box.y + box.height / 2 + 2);
  await expect.poll(transform).not.toBe("none");
  await page.mouse.move(3, 3);
  await expect.poll(transform).toBe("none");
});
