import { expect, test } from "@playwright/test";

test("searches, previews, compares and deep-links real Registry components", async ({ page }) => {
  await page.goto("/components");
  const search = page.getByRole("searchbox", { name: "搜索组件" });
  await expect(page.getByText("共 19 个组件", { exact: true })).toBeVisible();
  await search.fill("Card");
  await search.press("Enter");
  await expect(page.getByRole("heading", { name: "Card", exact: true })).toBeVisible();

  const card = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Card", exact: true }) });
  await card.getByRole("button", { name: "加入比较 Card", exact: true }).click();
  await card.getByRole("button", { name: "预览 Card", exact: true }).click();
  const preview = page.getByRole("dialog", { name: "Card 预览" });
  await expect(preview.getByRole("link", { name: "打开官方 Demo" })).toHaveAttribute("href", "https://ui.shadcn.com/docs/components/radix/card");
  await preview.getByRole("button", { name: "打开站内适配预览" }).click();
  const frame = preview.locator("iframe");
  await expect(frame).toHaveAttribute("sandbox", "");
  await expect(frame.contentFrame().getByRole("heading", { name: "项目概览" })).toBeVisible();
  const before = (await frame.boundingBox())!.width;
  await preview.getByRole("combobox", { name: /预览尺寸/ }).selectOption("Mobile");
  expect((await frame.boundingBox())!.width).toBeLessThan(before);
  await page.keyboard.press("Escape");

  await search.fill("鼠标移动时有一个光效跟着走的卡片");
  await expect(page).toHaveURL(/q=%E9/);
  const filters = page.getByRole("complementary", { name: "组件筛选" });
  await filters.getByRole("combobox", { name: "能力", exact: true }).selectOption("mouse-tracking");
  await filters.getByRole("combobox", { name: "许可证", exact: true }).selectOption("MIT");
  await expect(page.getByRole("heading", { name: "Magic Card", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "加入比较 Magic Card" }).click();
  await page.getByRole("button", { name: "比较组件", exact: true }).click();
  const comparison = page.getByRole("dialog", { name: "组件比较" });
  await expect(comparison.getByRole("rowheader", { name: "视觉标签" })).toBeVisible();
  await expect(comparison.getByRole("row", { name: /视觉标签/ })).toContainText("spotlight");
  await expect(comparison.getByRole("row", { name: /已记录依赖/ })).toContainText("项");
  await comparison.getByRole("link", { name: "Magic Card", exact: true }).click();
  await expect(page).toHaveURL(/\/components\/magic-ui\/magic-card\?return=/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Magic Card", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "返回组件探索器" }).click();
  await expect(page).toHaveURL(/capability=mouse-tracking/);
  await expect(page.getByRole("heading", { name: "Magic Card", exact: true })).toBeVisible();
  const unknown = await page.goto("/components/unknown/unknown");
  expect(unknown?.status()).toBe(404);
});

test("opens mobile filters and retries a failed search before showing a real empty result", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/component-explorer?*", (route) => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto("/components");
  await expect(page.getByRole("region", { name: "组件结果" }).getByRole("alert")).toContainText("暂时无法检索组件");
  await page.getByRole("button", { name: "重试", exact: true }).click();
  await expect(page.getByText("共 19 个组件")).toBeVisible();
  await page.getByRole("button", { name: "筛选组件" }).click();
  const drawer = page.getByRole("dialog", { name: "筛选组件" });
  await drawer.getByRole("combobox", { name: "分类", exact: true }).selectOption("card");
  await drawer.getByRole("combobox", { name: "许可证", exact: true }).selectOption("restricted");
  await drawer.getByRole("button", { name: "查看结果" }).click();
  await expect(page.getByRole("heading", { name: "没有匹配的组件" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.getByRole("button", { name: "清除筛选" }).click();
  await expect(page.getByText("共 19 个组件")).toBeVisible();
});
