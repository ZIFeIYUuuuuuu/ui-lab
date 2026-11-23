import { expect, test } from "@playwright/test";

test("browses real libraries, combines filters and verifies component-level licensing", async ({ page }) => {
  await page.goto("/component-libraries");
  await expect(page).toHaveURL(/\/libraries$/);
  const libraries = page.getByRole("list", { name: "组件库列表" });
  await expect(libraries.getByRole("listitem")).toHaveCount(8);
  await expect(page.getByText("共 8 个匹配的组件库")).toBeVisible();
  const filters = page.getByRole("form", { name: "筛选组件库" });
  await filters.getByLabel("搜索名称").fill("Card");
  await filters.getByLabel("组件分类").selectOption("card");
  await filters.getByLabel("框架").selectOption("React");
  await filters.getByLabel("排序").selectOption("count");
  await filters.getByLabel("搜索名称").press("Enter");
  await expect(libraries.getByRole("heading").first()).toHaveText("React Bits");
  await expect(page).toHaveURL(/q=Card/);
  await filters.getByRole("combobox", { name: "许可证", exact: true }).selectOption("OPEN_CORE_PAID_EXTENSIONS");
  await filters.getByRole("button", { name: "筛选", exact: true }).click();
  await expect(libraries.getByRole("heading")).toHaveText(["Magic UI"]);

  await page.getByRole("link", { name: "清除筛选" }).click();
  await libraries.getByRole("link", { name: "shadcn/ui", exact: true }).click();
  await expect(page.getByRole("heading", { name: "shadcn/ui", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "GitHub", exact: true })).toHaveAttribute("href", "https://github.com/shadcn-ui/ui");
  const components = page.getByRole("region", { name: "已索引组件（63）" });
  await expect(components.getByRole("listitem")).toHaveCount(63);
  const dialog = components.getByRole("listitem").filter({ has: page.getByRole("link", { name: "Dialog", exact: true }) });
  await expect(dialog.getByText("仅元数据", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Dialog" })).toHaveAttribute("href", "https://ui.shadcn.com/docs/components/radix/dialog");

  await page.setViewportSize({ width: 375, height: 700 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.getByRole("link", { name: "返回组件库" }).click();
  await filters.getByLabel("搜索名称").fill("no-library-has-this-name");
  await filters.getByRole("button", { name: "筛选", exact: true }).click();
  await expect(page.getByText("没有匹配的组件库")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

  const missing = await page.goto("/libraries/no-such-library");
  expect(missing?.status()).toBe(404);
});
