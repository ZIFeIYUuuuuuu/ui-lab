import fs from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";

const [site, label = "candidate"] = process.argv.slice(2);
const directory = path.resolve("reports/quality-evolution/evidence", label);
fs.mkdirSync(directory, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
  permissions: ["clipboard-read", "clipboard-write"],
  recordVideo: { dir: directory },
});
const page = await context.newPage();
const outcomes = [];
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
async function scenario(description, run) {
  try {
    await run();
    outcomes.push({ description, status: "PASS" });
  } catch (error) {
    outcomes.push({ description, status: "FAIL", error: String(error) });
    process.exitCode = 1;
  }
}
try {
  await scenario("窄屏筛选全部六类知识，空结果可恢复", async () => {
    await page.goto(site);
    const rows = page.locator(".knowledge-row");
    const catalog = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
    const kinds = {
      principle: "设计原则", pattern: "界面模式", interaction: "交互实践",
      technique: "实现技术", recipe: "组件配方", "quality-rule": "质量规则",
    };
    await expect(rows).toHaveCount(156);
    for (const [kind, title] of Object.entries(kinds)) {
      await page.getByRole("button", { name: title, exact: true }).tap();
      await expect(rows).toHaveCount(catalog.filter((entry) => entry.kind === kind).length);
    }
    await page.getByRole("searchbox").fill("不会出现的匹配词");
    await expect(page.getByText("没有匹配的知识")).toBeVisible();
    await page.getByRole("button", { name: "重置筛选" }).tap();
    await expect(rows).toHaveCount(156);
  });
  await scenario("组件词匹配可见，移动端目录从长文章跳转到正文", async () => {
    await page.goto(site);
    await page.getByRole("searchbox").fill(" drawer ");
    await expect(page.locator(".component-tags [data-match]").first()).toBeVisible();
    await page.screenshot({ path: path.join(directory, "mobile-search.png") });
    await page.getByRole("searchbox").fill("technique/map-wxad-circular-text-3");
    await page.locator(".knowledge-row h2 a").tap();
    await page.getByText("文章目录", { exact: true }).first().tap();
    const chapter = page.locator(".mobile-contents nav a").last();
    const expected = await chapter.textContent();
    await chapter.tap();
    await expect(page.locator(".article h2").last()).toBeFocused();
    await expect(page.locator(".article h2").last()).toHaveText(expected);
    await page.screenshot({ path: path.join(directory, "mobile-article.png") });
  });
  await scenario("窄屏折行源码与切换文件，剪贴板保持真实原文", async () => {
    const selector = page.getByLabel("源码文件");
    await expect(selector).toBeVisible();
    const selection = await selector.locator("option").nth(1).getAttribute("value");
    await selector.selectOption(selection);
    const source = page.getByLabel("当前文件源码");
    const expected = fs.readFileSync(selection, "utf8");
    await expect(source.locator("code")).toHaveJSProperty("textContent", expected);
    await expect(page.getByRole("button", { name: "源码折行" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "复制源码" }).tap();
    await expect(page.getByText("已复制当前文件")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(expected);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.screenshot({ path: path.join(directory, "mobile-source.png") });
  });
  await scenario("快速切换正反实验，重放回到初始输入，导航可由 Escape 关闭", async () => {
    await page.getByRole("button", { name: "反例", exact: true }).tap();
    await page.getByRole("button", { name: "推荐", exact: true }).tap();
    await page.locator(".stage-content [data-demo-ready]").waitFor();
    const field = page.locator(".stage-content input").first();
    const initial = await field.inputValue();
    await field.fill("V3 验收试读");
    await expect(field).toHaveValue("V3 验收试读");
    await page.getByRole("button", { name: "重放", exact: true }).tap();
    await expect(field).toHaveValue(initial);
    const menu = page.getByRole("button", { name: "知识导航" });
    await menu.tap();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    const catalog = page.locator("#knowledge-navigation .nav-home");
    await expect(catalog).toBeFocused();
    await expect(page.locator("main")).toHaveAttribute("inert", "");
    for (let count = 0; count < 14; count++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement.closest("#knowledge-navigation, .mobile-nav") !== null)).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  });
  if (errors.length) process.exitCode = 1;
} finally {
  fs.writeFileSync(path.join(directory, "workbench-checks.json"), JSON.stringify({ site, browser: browser.version(), outcomes, errors }, null, 2) + "\n");
  const video = page.video();
  await context.close();
  await video.saveAs(path.join(directory, "mobile-workbench.webm"));
  await video.delete();
  await browser.close();
}
