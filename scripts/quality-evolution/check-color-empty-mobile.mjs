import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, expect } from "@playwright/test";

const base = process.argv[2] || "http://127.0.0.1:5193/";
const artifact = process.argv[3] || "reports/quality-evolution/evidence/editorial-mobile";
const index = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
fs.mkdirSync(artifact, { recursive: true });

function example(id, variant) {
  const row = index.find((item) => item.id === id);
  const unit = JSON.parse(fs.readFileSync(row.manifestPath));
  return new URL(unit[variant + "Examples"][0].path, base).href;
}

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
  recordVideo: { dir: artifact },
});
const page = await context.newPage();
const reported = [];
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));

async function prepare(id, variant = "recommended") {
  await page.goto(example(id, variant));
  const lab = page.locator(".stage-content .fn-lab").first();
  await lab.waitFor({ state: "visible" });
  const environment = await page.evaluate(() => ({
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    viewport: innerWidth,
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    touch: navigator.maxTouchPoints,
  }));
  assert(environment.reduced && environment.touch > 0 && environment.viewport === 390 && !environment.overflow);
  return lab;
}

async function record(id, name, run) {
  try {
    const metrics = await run();
    await page.screenshot({ path: artifact + "/" + id.replace("/", "--") + ".png" });
    reported.push({ id, name, status: "PASS", metrics });
  } catch (error) {
    reported.push({ id, name, status: "FAIL", error: error.stack });
  }
}

try {
  const id = "principle/book-redundant-state";
  await record(id, "触屏连续切换后的灰度状态", async () => {
    const lab = await prepare(id);
    await lab.getByRole("checkbox", { name: "灰度查看" }).tap();
    const confirm = lab.getByRole("button", { name: "通过封面" });
    const reject = lab.getByRole("button", { name: "退回目录" });
    await confirm.tap();
    await reject.tap();
    await confirm.tap();
    await expect(lab.getByRole("status").first()).toContainText("已通过");
    await reject.tap();
    await expect(lab.getByRole("status").first()).toContainText("需修改");
    return { touchActivations: 4 };
  });

  const navId = "recipe/book-navigation-emphasis";
  await record(navId, "触屏紧凑导航和键盘焦点保持独立", async () => {
    const lab = await prepare(navId);
    await lab.getByRole("checkbox", { name: "紧凑导航" }).tap();
    const archive = lab.getByRole("link", { name: "纸样记录" });
    await archive.tap();
    await expect(archive).toHaveAttribute("aria-current", "page");
    await archive.focus();
    await page.keyboard.press("Tab");
    const history = lab.getByRole("link", { name: "版本历史" });
    await expect(history).toBeFocused();
    await expect(archive).toHaveAttribute("aria-current", "page");
    await page.keyboard.press("Enter");
    await expect(history).toHaveAttribute("aria-current", "page");
    return { initialTouchCurrent: "纸样记录", finalKeyboardCurrent: "版本历史" };
  });

  const contrastId = "principle/book-contrast";
  await record(contrastId, "小屏对比读数随着键盘极值和快速往返更新", async () => {
    const lab = await prepare(contrastId);
    const slider = lab.getByRole("slider", { name: "局部底色明度" });
    const output = lab.locator("output");
    await slider.focus();
    const initial = await output.innerText();
    await page.keyboard.press("Home");
    await expect(output).not.toHaveText(initial);
    const first = await output.innerText();
    await page.keyboard.press("End");
    await expect(output).not.toHaveText(first);
    const last = await output.innerText();
    await page.keyboard.press("Home");
    await expect(output).toHaveText(first);
    return { first, last };
  });

  const firstRunId = "principle/book-empty-state";
  await record(firstRunId, "触屏开启首建后聚焦实际输入字段", async () => {
    const lab = await prepare(firstRunId);
    await lab.getByRole("button", { name: "创建第一份校样" }).tap();
    const title = lab.getByRole("textbox", { name: "校样名称" });
    await expect(title).toBeFocused();
    await title.fill("窄屏提交");
    await title.press("Enter");
    await expect(lab.getByRole("status")).toContainText("已建立");
    return { committed: "窄屏提交" };
  });

  const emptyId = "pattern/book-empty";
  await record(emptyId, "触屏两次筛选归零和恢复", async () => {
    const lab = await prepare(emptyId);
    await lab.getByRole("button", { name: "登记第一份校样" }).tap();
    await lab.getByRole("textbox", { name: "校样名称" }).fill("早春装订");
    await lab.getByRole("button", { name: "添加校样" }).tap();
    for (const query of ["没有纸样", "另一个筛选"]) {
      await lab.getByRole("searchbox").fill(query);
      await expect(lab.getByText("没有符合筛选的校样")).toBeVisible();
      await lab.getByRole("button", { name: "清除筛选" }).tap();
      await expect(lab.getByText("早春装订", { exact: true })).toBeVisible();
    }
    return { repeatedRecovery: 2 };
  });

  const importId = "recipe/book-empty-state";
  await record(importId, "窄屏真实选取文件、解析失败、返回首建", async () => {
    const lab = await prepare(importId);
    await lab.getByRole("button", { name: "导入", exact: true }).tap();
    const file = lab.getByLabel("本地名称文件");
    await file.setInputFiles("README.md");
    await expect(lab.getByRole("alert")).toBeVisible();
    await lab.getByRole("button", { name: "取消当前操作" }).tap();
    await lab.getByRole("button", { name: "导入", exact: true }).tap();
    await file.setInputFiles("catalog/knowledge-index.json");
    await expect(lab.getByRole("status")).toContainText("已导入 156 条");
    await expect(lab.getByRole("searchbox")).toBeVisible();
    return { failedPath: "README.md", imported: 156 };
  });
} finally {
  fs.writeFileSync(artifact + "/results.json", JSON.stringify({
    base, browser: browser.version(), width: 390, hasTouch: true, reducedMotion: true, reported, errors,
  }, null, 2) + "\n");
  const video = page.video();
  await context.close();
  await video.saveAs(artifact + "/interaction.webm");
  await video.delete();
  await browser.close();
  if (reported.some((r) => r.status === "FAIL") || errors.length) process.exitCode = 1;
}
