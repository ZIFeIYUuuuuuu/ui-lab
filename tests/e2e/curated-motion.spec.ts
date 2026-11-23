import { expect, test, type Page, type TestInfo } from "@playwright/test";

async function show(page: Page, id: string) {
  await page.goto(`/component-preview/frame/${id}`);
  await expect(page.locator("main[data-preview-ready=true]")).toBeVisible();
}

function record(info: TestInfo, id: string, level: 2 | 3, behaviors: string[], accessibility = true) {
  info.annotations.push({ type: "preview-evidence", description: JSON.stringify({ id, level, behaviors, accessibility }) });
}

test("Dock magnifies nearest tools and preserves keyboard and touch actions", async ({ page, browser }, info) => {
  await show(page, "magic-ui/dock");
  const tool = page.getByRole("button", { name: "波形" });
  const shell = tool.locator("xpath=../..");
  await expect.poll(async () => (await shell.boundingBox())!.width).toBe(37);
  await tool.hover();
  await expect.poll(async () => (await shell.boundingBox())!.width).toBeGreaterThan(48);
  await page.mouse.move(1, 1);
  await expect.poll(async () => Math.round((await shell.boundingBox())!.width)).toBe(37);
  await tool.press("Space");
  await expect(tool).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("声音工作区 · 波形")).toBeVisible();
  const touch = await browser.newPage({ viewport: { width: 375, height: 440 }, hasTouch: true, reducedMotion: "reduce" });
  try {
    await show(touch, "magic-ui/dock");
    const target = touch.getByRole("button", { name: "监听" });
    await target.tap();
    await expect(target).toHaveAttribute("aria-pressed", "true");
    expect((await target.locator("xpath=../..").boundingBox())!.width).toBe(37);
  } finally { await touch.close(); }
  record(info, "magic-ui/dock", 3, ["距离放大、离开归位、键盘选择、375 px 触屏及减少动态效果"]);
});

test("Morphing Dialog visibly expands and returns focus after closing", async ({ page }, info) => {
  await page.setViewportSize({ width: 600, height: 500 });
  await show(page, "motion-primitives/morphing-dialog");
  const card = page.getByRole("button", { name: /展开现场记录/ });
  const dialog = page.getByRole("dialog", { name: "潮汐档案" });
  await card.press("Enter");
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  await expect(dialog.getByRole("button")).toBeFocused();
  await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await dialog.getByRole("button").press("Escape");
  await expect(dialog).toBeHidden();
  await expect(card).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 440 });
  await card.press("Enter");
  expect(await dialog.evaluate((el) => el.getAnimations().length)).toBe(0);
  expect((await dialog.boundingBox())!.width).toBeLessThan(375);
  await dialog.getByRole("button").click();
  await expect(card).toBeFocused();
  record(info, "motion-primitives/morphing-dialog", 3, ["几何变形、终态、Escape、焦点归还、375 px 减少动态效果"]);
});

test("Blur Text and Spotlight move from distinct entry frames to a static accessible state", async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 410 });
  for (const [id, title, selector, property] of [
    ["react-bits/blur-text", "先看见轮廓，再读细节。", "h2 span", "filter"],
    ["aceternity-ui/spotlight", "夜间展映", "main section div[aria-hidden]", "opacity"],
  ]) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await show(page, id);
    const replay = page.getByRole("button", { name: "重播" });
    await replay.press("Enter");
    const target = page.locator(selector).first();
    const style = () => target.evaluate((el, key) => getComputedStyle(el).getPropertyValue(key), property);
    const start = await style();
    await expect.poll(style).not.toBe(start);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.locator("main")).toHaveAttribute("data-motion-running", "false");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(replay).toBeDisabled();
    expect(await target.evaluate((el) => el.getAnimations().length)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    record(info, id, 3, ["入场中的计算样式变化、键盘重播、静态可读终态、375 px 减少动态效果"]);
  }
});

test("Threads animates actual pixels and responds to pointer without moving visible content", async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 440 });
  await show(page, "react-bits/threads");
  const title = page.getByRole("heading", { name: "等高线" });
  const scene = title.locator("xpath=..");
  const layer = scene.locator("svg");
  const first = await scene.screenshot({ path: info.outputPath("threads-initial.png") });
  await expect.poll(async () => (await scene.screenshot()).equals(first)).toBe(false);
  const position = async () => layer.evaluate((el) => getComputedStyle(el).transform);
  const before = await position();
  await scene.hover({ position: { x: 80, y: 38 } });
  await expect.poll(position).not.toBe(before);
  await page.getByRole("button", { name: "暂停", exact: true }).press("Space");
  await expect.poll(() => layer.locator("g").evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(title).toBeVisible();
  expect(await layer.locator("g").evaluate((el) => el.getAnimations().length)).toBe(0);
  record(info, "react-bits/threads", 3, ["像素变化、独立指针偏移、键盘暂停、减少动态效果"]);
});

test("3D Card tilts with desktop input and exposes a tactile static toggle", async ({ page, browser }, info) => {
  await show(page, "aceternity-ui/3d-card-effect");
  const toggle = page.getByRole("button", { name: "深度图层" });
  const card = toggle.locator("xpath=..");
  const matrix = () => card.evaluate((el) => getComputedStyle(el).transform);
  const neutral = await matrix();
  await card.hover({ position: { x: 15, y: 30 } });
  await expect.poll(matrix).not.toBe(neutral);
  await page.mouse.move(0, 0);
  await expect.poll(matrix).toBe(neutral);
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  const touch = await browser.newPage({ viewport: { width: 375, height: 440 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  try {
    await show(touch, "aceternity-ui/3d-card-effect");
    const target = touch.getByRole("button", { name: "深度图层" });
    await target.tap();
    await expect(target).toHaveAttribute("aria-pressed", "true");
    expect(await target.locator("xpath=..").evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
  } finally { await touch.close(); }
  record(info, "aceternity-ui/3d-card-effect", 3, ["指针改变 3D 矩阵、移出复位、键盘、375 px 触屏及减少动态效果"]);
});

test("Spotlight and Magic Card follow the pointer and have non-hover controls", async ({ page }, info) => {
  const showWide = async (id: string) => {
    await page.setViewportSize({ width: 600, height: 420 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await show(page, id);
  };
  await showWide("motion-primitives/spotlight");
  const surface = page.locator("[data-spotlight-host]");
  const light = surface.locator("div.pointer-events-none");
  await surface.hover({ position: { x: 70, y: 35 } });
  await expect(light).toHaveClass(/opacity-100/);
  const initial = await light.evaluate((el) => el.style.left);
  await surface.hover({ position: { x: 150, y: 60 } });
  await expect.poll(() => light.evaluate((el) => el.style.left)).not.toBe(initial);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "聚光" }).press("Space");
  await expect(surface).toHaveAttribute("data-lit", "true");
  await expect(light).toHaveCount(0);
  record(info, "motion-primitives/spotlight", 2, ["两点指针坐标变化、减少动态效果、键盘切换"]);
  await showWide("magic-ui/magic-card");
  const card = page.getByRole("heading", { name: "指针聚光预览" }).locator("xpath=../../..");
  const background = await card.evaluate((node) => (node as HTMLElement).style.background);
  await card.hover({ position: { x: 55, y: 40 } });
  await expect.poll(() => card.evaluate((node) => (node as HTMLElement).style.background)).not.toBe(background);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const fallback = page.getByRole("button", { name: /指针聚光预览/ });
  await fallback.press("Space");
  await expect(fallback).toHaveAttribute("aria-pressed", "true");
  record(info, "magic-ui/magic-card", 2, ["指针驱动真实渐变、减少动态效果的键盘替代"]);
});

test("Decrypted Text changes visible glyphs and settles without moving its title", async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 450 });
  await show(page, "react-bits/decrypted-text");
  const heading = page.getByRole("heading", { name: "SIGNAL LOCKED" });
  const glyphs = heading.locator("span");
  const width = (await heading.boundingBox())!.width;
  const stage = heading.locator("..");
  await page.mouse.move(0, 0);
  await stage.hover();
  await expect(heading).toHaveAttribute("data-decoded", "false");
  const text = async () => (await glyphs.allTextContents()).join("").trim();
  const first = await text();
  expect(first).not.toBe("SIGNAL LOCKED");
  await expect.poll(text).not.toBe(first);
  expect((await heading.boundingBox())!.width).toBe(width);
  await expect(heading).toHaveAttribute("data-decoded", "true");
  await expect.poll(text).toBe("SIGNAL LOCKED");
  const replay = page.getByRole("button", { name: "重播解码" });
  await replay.press("Enter");
  await expect(heading).toHaveAttribute("data-decoded", "false");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(replay).toBeDisabled();
  await expect.poll(text).toBe("SIGNAL LOCKED");
  record(info, "react-bits/decrypted-text", 3, ["指针触发字形变化、布局宽度稳定、键盘重播和减少动态效果"]);
});

test("Elastic Slider stretches past a clamped value and returns after release", async ({ page, browser }, info) => {
  await page.setViewportSize({ width: 375, height: 450 });
  await show(page, "react-bits/elastic-slider");
  const slider = page.getByRole("slider", { name: "监听音量" });
  const track = page.locator("[data-elastic-track]");
  const width = async () => (await track.boundingBox())!.width;
  const initial = await width();
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 25, box.y + box.height / 2);
  await expect(slider).toHaveValue("100");
  await expect.poll(width).toBeGreaterThan(initial + 5);
  await page.mouse.up();
  await expect.poll(width).toBeCloseTo(initial, 0);
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("99");
  await slider.press("Home");
  await expect(page.locator("output")).toHaveText("0%");
  const touch = await browser.newPage({ viewport: { width: 375, height: 450 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  try {
    await show(touch, "react-bits/elastic-slider");
    const range = touch.getByRole("slider", { name: "监听音量" });
    const rect = (await range.boundingBox())!;
    await range.tap({ position: { x: Math.round(rect.width * .75), y: rect.height / 2 } });
    await expect(range).toHaveValue(/7[45]|76/);
    expect(await touch.locator("[data-elastic-track]").evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
  } finally { await touch.close(); }
  record(info, "react-bits/elastic-slider", 3, ["拖到端点时宽度继续变化、松手回弹、方向键、375 px 触控和减少动态效果"]);
});
