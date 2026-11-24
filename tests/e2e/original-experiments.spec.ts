import { expect, test, type Page, type TestInfo } from "@playwright/test";

const option = (page: Page, variant: "A" | "B") => page.getByRole("region", { name: `方案 ${variant}`, exact: true });

function record(info: TestInfo, id: string, behaviors: string[], level: 2 | 3 = 3) {
  info.annotations.push({ type: "preview-evidence", description: JSON.stringify({ id: `ui-lab/${id}`, level, behaviors, accessibility: true }) });
}

test("shared HoverFill reuses its layer through pointer reversal and keyboard selection", async ({ page, browser }, info) => {
  await page.goto("/experiments/shared-hoverfill");
  const a = option(page, "A");
  const b = option(page, "B");
  const layer = b.locator("[data-shared-highlight]");
  await expect(a.locator("[data-shared-highlight]")).toHaveCount(0);
  await a.getByRole("button", { name: "标注" }).hover();
  await expect(a.getByRole("button", { name: "标注" })).toHaveAttribute("data-previewed", "true");
  await a.screenshot({ path: info.outputPath("hoverfill-A.png") });

  const first = b.getByRole("button", { name: "标注" });
  const last = b.getByRole("button", { name: "导出" });
  await first.hover();
  await expect(layer).toHaveAttribute("data-visible", "true");
  await layer.evaluate((node) => node.setAttribute("data-test-identity", "existing"));
  const from = await layer.evaluate((node) => getComputedStyle(node).transform);
  await b.screenshot({ path: info.outputPath("hoverfill-start.png") });
  await last.hover();
  await expect.poll(() => layer.evaluate((node) => getComputedStyle(node).transform)).not.toBe(from);
  await b.screenshot({ path: info.outputPath("hoverfill-moving.png") });
  const end = await layer.evaluate((node) => getComputedStyle(node).transform);
  await first.hover();
  await expect.poll(() => layer.evaluate((node) => getComputedStyle(node).transform)).not.toBe(end);
  await expect(layer).toHaveAttribute("data-test-identity", "existing");
  await b.getByRole("button", { name: "图层" }).focus();
  await page.keyboard.press("Enter");
  await expect(b.getByRole("status")).toHaveText("当前工具 · 图层");
  await page.getByRole("link", { name: "返回设计实验" }).focus();
  await page.mouse.move(0, 0);
  await expect(layer).toHaveAttribute("data-visible", "false");
  await expect(b.getByRole("button", { name: "图层" })).toHaveAttribute("aria-pressed", "true");

  const touch = await browser.newPage({ viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  try {
    await touch.goto("/experiments/shared-hoverfill");
    await option(touch, "B").getByRole("button", { name: "导出" }).tap();
    await expect(option(touch, "B").getByRole("status")).toHaveText("当前工具 · 导出");
    expect(await option(touch, "B").locator("[data-shared-highlight]").evaluate((node) => getComputedStyle(node).transitionDuration)).toBe("0s");
    expect(await touch.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  } finally { await touch.close(); }
  record(info, "shared-hoverfill", ["同一背景连续切换、反向、离组、键盘激活、375 px 触控和减少动态"]);
});

test("anchored popover changes origin with its trigger and remains reversible", async ({ page }, info) => {
  await page.goto("/experiments/origin-popover");
  const a = option(page, "A");
  const b = option(page, "B");
  await a.getByRole("button", { name: "画布", exact: true }).click();
  await b.getByRole("button", { name: "画布", exact: true }).click();
  const box = b.locator("[data-origin-popover]");
  const origin = () => box.evaluate((node) => getComputedStyle(node).transformOrigin);
  const left = await origin();
  expect(left).toMatch(/ 0px$/u);
  expect(await a.locator("[data-origin-popover]").evaluate((node) => getComputedStyle(node).transformOrigin)).not.toBe(left);
  await b.screenshot({ path: info.outputPath("popover-left.png") });
  const right = b.getByRole("button", { name: "对齐", exact: true });
  await right.click();
  await expect(box).toHaveAttribute("data-side", "right");
  expect(await origin()).not.toBe(left);
  await right.press("Escape");
  await expect(right).toBeFocused();
  await expect(right).toHaveAttribute("aria-expanded", "false");
  await right.press("Enter");
  await b.getByRole("button", { name: "居中对齐" }).click();
  await expect(b.getByRole("status")).toHaveText("校样 · 居中对齐");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await box.evaluate((node) => getComputedStyle(node).transitionDuration)).toBe("0s");
  record(info, "origin-popover", ["比较计算原点、左右定位、Esc 归焦、连续关闭再打开、减少动态"]);
});

test("asymmetric list separates fade from collapse while preserving the next action", async ({ page }, info) => {
  await page.goto("/experiments/asymmetric-list");
  const a = option(page, "A");
  const b = option(page, "B");
  async function removeAndSample(region: typeof a) {
    const item = region.locator("li").filter({ hasText: "封面" });
    const started = await item.evaluate(async (node) => {
      (node.querySelector("button") as HTMLButtonElement).click();
      await new Promise<number>(requestAnimationFrame);
      const animation = node.getAnimations()[0];
      animation.pause();
      await animation.ready;
      animation.currentTime = 65;
      return { opacity: Number(getComputedStyle(node).opacity), height: node.getBoundingClientRect().height };
    });
    return { item, ...started };
  }
  const first = await removeAndSample(a);
  const second = await removeAndSample(b);
  expect(second.opacity).toBeLessThan(first.opacity);
  expect(second.height).toBeGreaterThan(first.height);
  await page.screenshot({ path: info.outputPath("removal-65ms.png"), fullPage: true });
  await page.locator("li[data-removing=true]").evaluateAll((items) => {
    for (const item of items) for (const animation of item.getAnimations()) animation.play();
  });
  await expect(first.item).toHaveCount(0);
  await expect(second.item).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await b.getByRole("button", { name: "移除正文" }).press("Enter");
  await expect(b.getByRole("button", { name: "移除色板" })).toBeFocused();
  await expect(b.getByRole("status")).toHaveText("1 项待校对");
  await b.getByRole("button", { name: "添加" }).click();
  await expect(b.getByRole("status")).toHaveText("2 项待校对");
  record(info, "asymmetric-list", ["同一时点 A/B 的透明度与高度不同、提交完成、键盘归焦、减少动态下立即移除"]);
});

test("adaptive empty state distinguishes a filtered result from a first use", async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/experiments/adaptive-empty");
  const a = option(page, "A");
  const b = option(page, "B");
  await expect(a.getByRole("heading", { name: "暂无记录" })).toBeVisible();
  await expect(b.getByRole("heading", { name: "没有符合筛选的观察" })).toBeVisible();
  await b.getByRole("button", { name: "清除筛选" }).press("Enter");
  await expect(b.getByRole("heading", { name: "工具栏切换 · 已归档" })).toBeVisible();
  await b.getByRole("button", { name: "清空样例记录" }).click();
  await expect(b.getByRole("heading", { name: "写下第一条观察" })).toBeVisible();
  await page.screenshot({ path: info.outputPath("adaptive-empty.png"), fullPage: true });
  await b.getByRole("button", { name: "创建观察" }).click();
  await expect(b.getByRole("button", { name: "清空样例记录" })).toBeVisible();
  await expect(a.getByRole("heading", { name: "暂无记录" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  record(info, "adaptive-empty", ["按结果上下文切换标题和恢复动作、键盘恢复、390 px 布局、两侧状态独立"], 2);
});

test("hold confirmation cancels on early release and leaves a keyboard alternative", async ({ page }, info) => {
  await page.goto("/experiments/press-hold");
  const a = option(page, "A");
  const b = option(page, "B");
  await a.getByRole("button", { name: "保留当前快照" }).click();
  await expect(a.getByRole("status")).toHaveText("再次确认即可保留");
  const hold = b.getByRole("button", { name: "长按保留快照" });
  await hold.press("Space");
  await expect(b.getByRole("status")).toHaveText("准备保存当前校样");
  await hold.focus();
  await page.keyboard.down("Space");
  await expect(b.getByRole("status")).toHaveText("持续按住可确认");
  const scale = () => hold.evaluate((node) => getComputedStyle(node, "::before").transform);
  const first = await scale();
  await expect.poll(scale).not.toBe(first);
  await b.screenshot({ path: info.outputPath("hold-midway.png") });
  await expect(b.getByRole("status")).toHaveText("快照已保留");
  await page.keyboard.up("Space");
  await b.getByRole("button", { name: "重新体验" }).click();
  await b.getByRole("button", { name: "改用两步确认" }).press("Enter");
  await b.getByRole("button", { name: "确认保留", exact: true }).press("Enter");
  await expect(b.getByRole("status")).toHaveText("快照已保留");
  record(info, "press-hold", ["早释放取消、真实进度变化和计时确认、键盘两步替代"]);
});

test("notification stack preserves the list after expanding and dismissing", async ({ page }, info) => {
  await page.goto("/experiments/layered-toast");
  const b = option(page, "B");
  await b.getByRole("button", { name: "发送测试消息" }).click({ clickCount: 2 });
  const list = b.getByRole("list");
  await expect(list.getByRole("listitem")).toHaveCount(1);
  expect(await list.locator("li").nth(1).evaluate((node) => getComputedStyle(node).transform)).not.toBe("none");
  await b.screenshot({ path: info.outputPath("notification-collapsed.png") });
  const expand = b.getByRole("button", { name: "展开 3 条消息" });
  await expand.press("Enter");
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await list.getByRole("button", { name: "关闭校样 2" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(2);
  await expect(b.getByRole("status")).toHaveText("已关闭校样 2");
  await b.getByRole("button", { name: "折叠消息" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await list.getByRole("listitem").evaluate((node) => getComputedStyle(node).transitionDuration)).toBe("0s");
  record(info, "layered-toast", ["真实层矩阵、展开三项、关闭、焦点输入和减少动态"], 2);
});

test("all original experiments render inside the Preview Engine and keep nested Escape local", async ({ page, request }, info) => {
  const { entries } = await (await request.get("/api/component-curation")).json();
  const originals: { id: string; preview: { sourceKind: string } }[] = entries.filter(({ provenance }: { provenance: string }) => provenance === "original");
  expect(originals).toHaveLength(6);
  await page.setViewportSize({ width: 375, height: 690 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const { id, preview } of originals) {
    expect(preview.sourceKind).toBe("UI_LAB_ORIGINAL");
    await page.goto(`/component-preview/frame/${id}`);
    const frame = page.locator("main[data-preview-ready=true]");
    await expect(frame.getByRole("button").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  }
  info.annotations.push({ type: "preview-visual-evidence", description: JSON.stringify(originals.map(({ id }) => id)) });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/components/ui-lab/origin-popover");
  await page.getByRole("button", { name: /预览 原点感知浮层/ }).click();
  const dialog = page.getByRole("dialog", { name: /原点感知浮层/ });
  const trigger = dialog.frameLocator("iframe").getByRole("button", { name: "画布", exact: true });
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await trigger.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(dialog).toBeVisible();
  await trigger.press("Escape");
  await expect(dialog).toBeHidden();
});

test("licensed Animated Beam changes route geometry and moves the SVG gradient", async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 460 });
  await page.goto("/component-preview/frame/magic-ui/animated-beam");
  const stage = page.getByRole("region", { name: "归档数据流" });
  const path = stage.locator("svg path").first();
  const gradient = stage.locator("linearGradient");
  await expect(path).toHaveAttribute("d", /^M .+ Q .+/);
  const initialPath = await path.getAttribute("d");
  const before = await gradient.getAttribute("x1");
  await expect.poll(() => gradient.getAttribute("x1")).not.toBe(before);
  await stage.screenshot({ path: info.outputPath("animated-beam.png") });
  const layers = stage.getByRole("button", { name: "图层", exact: true });
  await layers.press("Space");
  await expect(stage.getByRole("status")).toHaveText("图层 → 归档库");
  await expect(layers).toHaveAttribute("aria-pressed", "true");
  await expect(path).not.toHaveAttribute("d", initialPath!);
  await expect(path).toHaveAttribute("d", /^M .+ Q .+/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(gradient).toHaveCount(0);
  await expect(stage.getByRole("status")).toHaveText("图层 → 归档库");
  info.annotations.push({ type: "preview-evidence", description: JSON.stringify({
    id: "magic-ui/animated-beam", level: 3, accessibility: true,
    behaviors: ["真实 SVG 渐变移动", "键盘选择改变路径几何", "375 px 减少动态保留选择和方向"],
  }) });
});

test("curated originals and Animated Beam meet the same live-preview gate", async ({ page, request }) => {
  const { entries } = await (await request.get("/api/component-curation")).json();
  const batch: { id: string; curation: { curationStatus: string; reviewMethod: string }; preview: { qualityLevel: number } }[] =
    entries.filter(({ id, provenance }: { id: string; provenance: string }) => provenance === "original" || id === "magic-ui/animated-beam");
  expect(batch).toHaveLength(7);
  for (const { id, curation, preview } of batch) {
    expect(curation.curationStatus, id).toBe("FEATURED_SHOWCASE");
    expect(curation.reviewMethod, id).toBe("FULL_INTERACTION_REVIEW");
    expect(preview.qualityLevel, id).toBeGreaterThanOrEqual(2);
  }
  await page.goto("/components?group=data");
  for (const id of ["ui-lab/adaptive-empty", "magic-ui/animated-beam"]) {
    const item = page.locator(`[data-component-id="${id}"]`);
    await item.locator("[aria-label$='实时预览']").scrollIntoViewIfNeeded();
    await expect(item.frameLocator("iframe").locator("main[data-preview-ready=true]")).toBeVisible();
  }
});
