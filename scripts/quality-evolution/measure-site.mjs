import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const [url, phase] = process.argv.slice(2);
assert(url && /^[a-z][a-z0-9-]*$/.test(phase || ""), "Expected site URL and evidence label");
const directory = path.resolve("reports/quality-evolution/evidence", phase);
fs.mkdirSync(directory, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const viewport = { width: 1280, height: 850 };
const context = await browser.newContext({
  viewport,
  permissions: ["clipboard-read", "clipboard-write"],
  recordVideo: { dir: directory, size: viewport },
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => {
  if (["warning", "error"].includes(message.type())) errors.push(message.text());
});
await page.addInitScript(() => {
  const longTasks = [];
  const shifts = [];
  const rafIntervals = [];
  new PerformanceObserver((list) => longTasks.push(...list.getEntries().map(({ startTime, duration }) => ({ startTime, duration })))).observe({ type: "longtask", buffered: true });
  new PerformanceObserver((list) => shifts.push(...list.getEntries().map(({ startTime, value, hadRecentInput }) => ({ startTime, value, hadRecentInput })))).observe({ type: "layout-shift", buffered: true });
  let lastFrame;
  function frame(time) {
    if (lastFrame !== undefined) rafIntervals.push(time - lastFrame);
    lastFrame = time;
    if (rafIntervals.length < 1800) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.readQualityMetrics = () => {
    const js = performance.getEntriesByType("resource").filter((resource) => resource.name.includes("/assets/") && new URL(resource.name).pathname.endsWith(".js"));
    return {
      longTasks,
      shifts,
      rafIntervals,
      jsResources: js.map(({ name, decodedBodySize, transferSize }) => ({ name, decodedBodySize, transferSize })),
      visibleDemoControls: document.querySelectorAll(".catalog-list .stage-content :is(button, input, select, textarea)").length,
      documentElements: document.getElementsByTagName("*").length,
      heapBytes: performance.memory?.usedJSHeapSize,
    };
  };
});
const steps = [];
const metrics = {};
const plan = [
  "打开全量目录并等首条可见",
  "滚动目录到 920px 后返回顶部",
  "输入 drawer，观察结果并返回全部目录",
  "搜索 technique/map-wxad-circular-text-3 且进入规则详情",
  "切换推荐，编辑标题，复制当前源码，返回目录",
];
try {
  let started = performance.now();
  await page.goto(url);
  const rows = page.locator(".knowledge-row");
  await rows.first().waitFor();
  assert.equal(await rows.count(), 156);
  steps.push({ action: plan[0], elapsedMs: performance.now() - started, rows: await rows.count() });
  await page.screenshot({ path: path.join(directory, "home.png") });
  metrics.home = await page.evaluate(() => window.readQualityMetrics());
  await page.mouse.move(1000, 550);
  await page.mouse.wheel(0, 920);
  await page.waitForFunction(() => window.scrollY > 800);
  await page.mouse.wheel(0, -920);
  await page.waitForFunction(() => window.scrollY < 100);
  steps.push({ action: plan[1] });
  const search = page.getByPlaceholder("名称、ID 或组件…");
  started = performance.now();
  await search.fill("drawer");
  await rows.first().waitFor();
  steps.push({ action: plan[2], elapsedMs: performance.now() - started, matches: await rows.count() });
  await page.screenshot({ path: path.join(directory, "search.png") });
  await search.fill("");
  assert.equal(await rows.count(), 156);
  started = performance.now();
  await search.fill("technique/map-wxad-circular-text-3");
  const result = rows.getByRole("heading", { level: 2 }).getByRole("link");
  await result.click();
  await page.locator(".detail-heading h1").waitFor();
  steps.push({ action: plan[3], elapsedMs: performance.now() - started });
  await page.getByRole("button", { name: "推荐", exact: true }).click();
  const title = page.locator(".stage-content input");
  await title.fill("Arc type · 排印");
  assert.equal(await title.inputValue(), "Arc type · 排印");
  await page.screenshot({ path: path.join(directory, "detail.png") });
  await page.getByRole("button", { name: "复制源码" }).click();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  assert(clipboard.includes("export"));
  await page.getByRole("link", { name: "全部知识", exact: true }).click();
  await rows.first().waitFor();
  steps.push({ action: plan[4], copiedCharacters: clipboard.length });
  metrics.journey = await page.evaluate(() => window.readQualityMetrics());
} finally {
  fs.writeFileSync(path.join(directory, "site-run.json"), JSON.stringify({
    url, browser: browser.version(), viewport, plan, steps, metrics, console: errors,
  }, null, 2) + "\n");
  const video = page.video();
  await context.close();
  await video.saveAs(path.join(directory, "site-journey.webm"));
  await video.delete();
  await browser.close();
}
