import { expect, test } from "@playwright/test";

test("independent Dialog renders locally, traps focus, updates content and restores focus", async ({ page }) => {
  await page.goto("/components/shadcn-ui/dialog");
  await page.getByRole("button", { name: "预览 Dialog", exact: true }).click();
  await expect(page.getByText(/UI Lab 独立复刻/)).toBeVisible();
  const preview = page.getByRole("dialog", { name: "Dialog 预览" });
  const frame = preview.frameLocator("iframe");
  const trigger = frame.getByRole("button", { name: "打开资料对话框" });
  await expect(preview.getByText("正在加载站内预览…")).toBeHidden();
  await trigger.hover();
  expect(await trigger.evaluate((node) => getComputedStyle(node).filter)).not.toBe("none");
  await trigger.press("Enter");
  const inner = frame.getByRole("dialog", { name: "编辑资料" });
  await expect(inner).toBeVisible();
  const input = inner.getByRole("textbox", { name: "显示名称" });
  await expect(input).toBeFocused();
  const close = inner.getByRole("button", { name: "关闭资料对话框" });
  await close.press("Shift+Tab");
  await expect(inner.getByRole("button", { name: "保存" })).toBeFocused();
  await input.press("Escape");
  await expect(inner).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(input).toBeFocused();
  await input.fill("预览测试");
  await inner.getByRole("button", { name: "保存" }).click();
  await expect(frame.getByRole("status")).toHaveText("预览资料已更新");
  await trigger.click();
  await expect(input).toHaveValue("预览测试");
});

test("touch viewport and reduced motion retain the dialog behavior", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 375, height: 800 }, hasTouch: true, reducedMotion: "reduce" });
  try {
    await page.goto("/components/shadcn-ui/dialog");
    await page.getByRole("button", { name: "预览 Dialog", exact: true }).tap();
    const outer = page.getByRole("dialog", { name: "Dialog 预览" });
    await outer.getByRole("combobox", { name: /预览尺寸/ }).selectOption("Mobile");
    const frame = outer.frameLocator("iframe");
    await expect(outer.getByText("正在加载站内预览…")).toBeHidden();
    await frame.getByRole("button", { name: "打开资料对话框" }).tap();
    const inner = frame.getByRole("dialog", { name: "编辑资料" });
    await expect(inner).toBeVisible();
    expect(await inner.evaluate((dialog) => getComputedStyle(dialog).transitionDuration)).toBe("0s");
    expect((await inner.boundingBox())!.width).toBeLessThan(340);
    await inner.getByRole("button", { name: "取消" }).tap();
    await expect(inner).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  } finally {
    await page.close();
  }
});

test("an unavailable preview has reasons and a failed local frame can be retried", async ({ page }) => {
  await page.goto("/components/motion-primitives/spotlight");
  await page.getByRole("button", { name: "预览状态 Spotlight" }).click();
  const unavailable = page.getByRole("dialog", { name: "Spotlight 预览" });
  await expect(unavailable.getByText(/尚未完成组件和依赖/)).toBeVisible();
  await expect(unavailable.locator("iframe")).toHaveCount(0);
  await page.route(/\/component-preview\/frame\/shadcn-ui\/card\?/, (route) => route.abort(), { times: 1 });
  await page.goto("/components/shadcn-ui/card");
  await page.getByRole("button", { name: "预览 Card", exact: true }).click();
  const preview = page.getByRole("dialog", { name: "Card 预览" });
  await expect(preview.getByRole("alert")).toContainText("站内预览加载失败", { timeout: 15_000 });
  await preview.getByRole("button", { name: "重试预览" }).click();
  await expect(preview.frameLocator("iframe").getByRole("heading", { name: "项目概览" })).toBeVisible();
});

test("plays licensed Button and Magic Card implementations in local isolated frames", async ({ page }) => {
  await page.goto("/components/shadcn-ui/button");
  await page.getByRole("button", { name: "预览 Button", exact: true }).click();
  await expect(page.getByText("正在加载站内预览…")).toBeHidden();
  const buttonFrame = page.frameLocator("iframe");
  await buttonFrame.getByRole("combobox", { name: "预览状态" }).selectOption("Disabled");
  await expect(buttonFrame.getByRole("button", { name: "确认" })).toBeDisabled();
  await buttonFrame.getByRole("combobox", { name: "预览状态" }).selectOption("Focus");
  const button = buttonFrame.getByRole("button", { name: "确认" });
  await expect(button).toHaveAttribute("data-preview-state", "Focus");
  expect(await button.evaluate((node) => parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThan(0);

  await page.goto("/components/magic-ui/magic-card");
  await page.getByRole("button", { name: "预览 Magic Card", exact: true }).click();
  const magicFrame = page.frameLocator("iframe");
  const heading = magicFrame.getByRole("heading", { name: "指针聚光预览" });
  await expect(magicFrame.getByText("移过卡面，观察聚光的位置变化。")).toBeVisible();
  const card = heading.locator("xpath=../../..");
  const original = await card.evaluate((node) => (node as HTMLElement).style.background);
  await card.hover({ position: { x: 80, y: 40 } });
  await expect.poll(() => card.evaluate((node) => (node as HTMLElement).style.background)).not.toBe(original);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(magicFrame.getByText(/使用静态样式/)).toBeVisible();
});
