import { expect, test } from "@playwright/test";

test("searches motion and visual knowledge from the same workbench with source locators", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design-knowledge");
  await expect(page.getByRole("heading", { name: "设计知识库", level: 1 })).toBeVisible();
  const search = page.getByRole("search", { name: "检索设计知识" });
  await search.getByRole("searchbox").fill("共用一个 HoverFill");
  await search.getByRole("combobox", { name: "主题" }).selectOption("interaction-patterns");
  await search.getByRole("button", { name: "搜索", exact: true }).click();
  const card = page.getByRole("article").filter({ hasText: "同组目标共用一个 HoverFill" });
  await expect(card.getByText("交互模式 · 原文观点")).toBeVisible();
  await card.getByText("应用与来源证据").click();
  await expect(card.getByText("UI Lab 推导", { exact: true })).toBeVisible();
  await expect(card.getByText("反例", { exact: true })).toBeVisible();
  await expect(card.getByRole("link", { name: /共享背景/ })).toHaveAttribute("href", /^https:\/\/wxad\.design\/abc\/springen/);

  await page.goto("/design-knowledge?source=emil&q=快速往返");
  const emil = page.getByRole("article").filter({ hasText: "用快速往返动作评审 A/B" });
  await emil.getByText("应用与来源证据").click();
  await expect(emil.getByRole("link", { name: /Emil Kowalski/ })).toHaveAttribute("href", /train-your-judgement/);

  await page.goto("/design-knowledge?source=refactoring-ui-book&topic=visual-hierarchy");
  const book = page.getByRole("article").first();
  await book.getByText("应用与来源证据").click();
  await expect(book.getByText(/印刷第 \d+ 页 · PDF 第 \d+ 页/).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
