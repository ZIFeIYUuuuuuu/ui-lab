import fs from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";

const site = process.argv[2] || "http://127.0.0.1:5207/";
const dir = process.env.QUALITY_EVIDENCE || "reports/quality-evolution/evidence/browser-qa-candidate6-late-comparison";
const index = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
fs.mkdirSync(dir, { recursive: true });

async function check(id, operation, mobile = false) {
  const { manifestPath } = index.find((unit) => unit.id === id);
  const report = JSON.parse(fs.readFileSync(manifestPath));
  const url = new URL(report.comparisonExamples[0].path, site).href;
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 850 },
    hasTouch: mobile, isMobile: mobile, reducedMotion: mobile ? "reduce" : "no-preference",
    recordVideo: { dir },
  });
  const page = await context.newPage();
  const slug = id.replace("/", "--");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    const sides = page.locator(".comparison-grid > section");
    for (const avoid of [false, true]) {
      const suffix = avoid ? "avoid" : "recommended";
      try {
        await page.goto(url);
        await expect(sides).toHaveCount(2);
        const details = await operation(page, sides.nth(Number(avoid)), avoid);
        expect(errors).toEqual([]);
        results.push({ id, side: suffix, url, mobile, status: "PASS", details });
      } catch (error) {
        results.push({ id, side: suffix, url, mobile, status: "FAIL", error: String(error), errors: [...errors] });
      }
      await page.screenshot({ path: path.join(dir, slug + "-" + suffix + ".png") });
    }
  } finally {
    const video = page.video();
    await context.close();
    await video.saveAs(path.join(dir, slug + ".webm"));
    await video.delete();
  }
}

await check("principle/map-wxad-spross-4", async (page, scope, avoid) => {
  const anchor = scope.getByRole("button", { name: "添加标签" });
  await anchor.click();
  const menu = scope.getByRole("group", { name: "标签菜单" });
  await expect(menu).toHaveAttribute("data-side", avoid ? "bottom" : "top");
  const bounds = await scope.locator(".edge-boundary").boundingBox();
  const popup = await menu.boundingBox();
  expect(popup.y + popup.height > bounds.y + bounds.height).toBe(avoid);
  await page.keyboard.press("Escape");
  await expect(anchor).toBeFocused();
  await scope.getByRole("combobox", { name: "锚点位置" }).selectOption("左上");
  await anchor.press("Enter");
  await menu.getByRole("button", { name: "技术审阅" }).click();
  await expect(scope.locator("output")).toHaveText("已添加 技术审阅");
  return { initialSide: avoid ? "bottom" : "top", clippedAtBoundary: avoid, labelChosen: "技术审阅" };
});

await check("principle/map-emil-you-dont-need-animations-3", async (page, scope, avoid) => {
  const pending = scope.getByRole("tab", { name: "待处理" });
  await pending.focus();
  await page.keyboard.press("ArrowRight");
  await expect(scope.getByRole("tab", { name: "已归档" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(scope.getByRole("tab", { name: "与我有关" })).toHaveAttribute("aria-selected", "true");
  const action = scope.getByRole("button", { name: "查看我提交的校样" });
  expect(await action.isDisabled()).toBe(avoid);
  await expect(action).toBeEnabled();
  await action.press("Space");
  await expect(scope.locator("output")).toHaveText("查看我提交的校样 · 已打开");
  return { keyboardSwitchedTwice: true, initialActionBlocked: avoid };
});

await check("principle/map-emil-7-practical-animation-tips-7", async (page, scope, avoid) => {
  await scope.getByRole("button", { name: "标记已校对" }).click();
  await scope.getByRole("button", { name: "展开票据详情" }).click();
  await expect(scope.locator("p[role=status]")).toHaveText("票据详情已生效");
  const output = scope.locator("output");
  await expect(output).toHaveText(/反馈帧 \d+ ms · 形状收尾 \d+ ms/);
  const [feedback, movement] = [...(await output.textContent()).matchAll(/(\d+) ms/g)].map((match) => Number(match[1]));
  expect(feedback < movement).toBe(!avoid);
  return { feedbackMs: feedback, movementMs: movement, reentry: "票据详情已生效" };
});

await check("technique/map-emil-building-a-drawer-component-4", async (page, scope, avoid) => {
  const trigger = scope.getByRole("button", { name: "打开装订工单" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const handle = dialog.getByRole("button", { name: "横拖把手" });
  const rect = await handle.boundingBox();
  const x = rect.x + 2;
  const y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 65, y, { steps: 12 });
  await page.mouse.up();
  const text = await dialog.getByRole("status").textContent();
  const [, moves, commits] = text.match(/(\d+) 次指针更新 · 长列表提交 (\d+) 次/);
  expect(Number(moves)).toBeGreaterThan(0);
  expect(Number(commits) > 0).toBe(avoid);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  return { moves: Number(moves), commits: Number(commits), focusReturned: true };
});

await check("recipe/book-drawer-layering", async (page, scope, avoid) => {
  await scope.getByRole("checkbox", { name: "暗色主题" }).tap();
  const trigger = scope.getByRole("button", { name: "打开校对清单" });
  await trigger.tap();
  const panel = page.getByRole("dialog");
  await expect(panel).toHaveAttribute("data-dark", "true");
  const surfaceContrast = await panel.evaluate((node) => (
    getComputedStyle(node).backgroundColor !== getComputedStyle(node.querySelector("footer")).backgroundColor
  ));
  expect(surfaceContrast).toBe(!avoid);
  const finalItem = panel.getByRole("checkbox", { name: "交付单" });
  await finalItem.tap();
  await expect(finalItem).toBeChecked();
  await panel.getByRole("button", { name: "保存清单" }).tap();
  await expect(panel).toBeHidden();
  await expect(scope.locator("output")).toHaveText("本地清单已保存");
  await expect(trigger).toBeFocused();
  return { surfaceContrast, endOfListChecked: true, saved: true };
}, true);

fs.writeFileSync(path.join(dir, "results.json"), JSON.stringify({ site, browser: browser.version(), results }, null, 2) + "\n");
await browser.close();
console.log(JSON.stringify(results.map(({ id, side, status, error }) => ({ id, side, status, error: error?.split("\n")[0] }))));
process.exitCode = results.some((trial) => trial.status === "FAIL") ? 1 : 0;
