import fs from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";

const site = process.argv[2] || "http://127.0.0.1:5205/";
const output = process.env.QUALITY_EVIDENCE || "reports/quality-evolution/evidence/browser-qa-candidate4-mobile";
const browser = await chromium.launch({ channel: "chrome" });
const tasks = [];
const requireAutomaticInspection = process.env.QUALITY_EXPECT_TOAST_FIX === "1";
const results = [];
fs.mkdirSync(output, { recursive: true });

function add(id, key, run) {
  tasks.push({ id, key, run });
}

async function touchDrag(page, locator, distance, cancelled = false) {
  await locator.scrollIntoViewIfNeeded();
  const bounds = await locator.boundingBox();
  if (!bounds) throw new Error("没有可拖动的可见把手");
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let step = 1; step <= 12; step++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove", touchPoints: [{ x, y: y + step * distance / 12 }],
      });
      await page.waitForTimeout(24);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: cancelled ? "touchCancel" : "touchEnd", touchPoints: [] });
  } finally {
    await cdp.detach();
  }
}

async function settle(locator) {
  await locator.evaluate(async (element) => {
    await new Promise(requestAnimationFrame);
    await Promise.allSettled(element.getAnimations().map((animation) => animation.finished));
  });
}

add("pattern/map-wxad-drawer-6", "branch", async (page, recommended, avoid) => {
  const stages = [];
  for (const [scope, expected] of [[recommended, "62"], [avoid, "90"]]) {
    const trigger = scope.getByRole("button", { name: "打开流程面板" });
    await trigger.tap();
    const panel = page.getByRole("dialog");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("status")).toContainText("32%");
    await settle(panel);
    await touchDrag(page, panel.locator(".qe-drawer-grip"), -259);
    await expect(panel.getByRole("status")).toContainText(expected + "%");
    const afterDrag = await panel.getByRole("status").textContent();
    await panel.getByRole("button", { name: "预览" }).press("Space");
    await expect(panel.getByRole("status")).toContainText("32%");
    await settle(panel);
    await touchDrag(page, panel.locator(".qe-drawer-grip"), -70, true);
    await panel.getByRole("button", { name: "协作检查" }).press("Space");
    await expect(panel.getByRole("status")).toContainText(expected + "%");
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
    stages.push({ afterDrag, throughKeyboard: expected + "%", focusReturned: true });
  }
  return stages;
});

add("pattern/map-emil-building-a-drawer-component-10", "snap-details", async (page, recommended, avoid) => {
  const stages = [];
  for (const [scope, expanded] of [[recommended, "39"], [avoid, "82"]]) {
    const trigger = scope.getByRole("button", { name: "打开交付说明" });
    await trigger.tap();
    const panel = page.getByRole("dialog");
    const status = panel.getByRole("status");
    await expect(status).toHaveText("当前停靠 39%");
    await panel.getByRole("button", { name: "展开长说明" }).tap();
    await expect(status).toHaveText("当前停靠 " + expanded + "%");
    const firstOpen = await status.textContent();
    await panel.getByRole("button", { name: "收起长说明" }).press("Enter");
    await expect(status).toHaveText("当前停靠 39%");
    const snap = panel.getByRole("button", { name: "切换停靠层级" });
    await snap.press("Space");
    await expect(status).toHaveText("当前停靠 82%");
    await snap.press("Space");
    await expect(status).toHaveText("当前停靠 39%");
    await panel.getByRole("button", { name: "关闭面板" }).tap();
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
    stages.push({ firstOpen, finalSnap: "39%", focusReturned: true });
  }
  return stages;
});

add("pattern/map-emil-building-a-toast-component-4", "isolated-stacks", async (page, recommended, avoid) => {
  const active = "[data-sonner-toast][data-removed=false]";
  const controls = (scope, text) => scope.getByRole("button", { name: text });
  for (let i = 0; i < 3; i++) await controls(recommended, "添加通知").tap();
  await expect(recommended.locator(active)).toHaveCount(3);
  await expect(avoid.locator(active)).toHaveCount(0);
  await controls(avoid, "添加通知").tap();
  await expect(recommended.locator(active)).toHaveCount(3);
  await expect(avoid.locator(active)).toHaveCount(1);
  await controls(recommended, "展开通知栈").tap();
  await controls(recommended, "折叠通知栈").press("Space");
  await controls(recommended, "展开通知栈").tap();
  await controls(recommended, "检查通知位置").tap();
  const status = recommended.getByRole("status").first();
  const firstInspection = await status.textContent();
  for (const toast of await recommended.locator(active).all()) await settle(toast);
  const rects = await recommended.locator(active).evaluateAll((toasts) => toasts.map((toast) => {
    const rect = toast.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom };
  }));
  const actualOverlap = rects.some((a, index) => rects.slice(index + 1).some((b) => a.top < b.bottom && b.top < a.bottom));
  if (requireAutomaticInspection) await expect(status).toContainText("展开后分开排列");
  const inspectionAfterSettling = await status.textContent();
  let settledInspection = inspectionAfterSettling;
  if (!requireAutomaticInspection) {
    await controls(recommended, "检查通知位置").tap();
    await expect(status).toContainText("展开后分开排列");
    settledInspection = await status.textContent();
  }
  const close = recommended.locator("button[data-close-button]").first();
  await close.focus();
  await close.press("Enter");
  await expect(recommended.locator(active)).toHaveCount(2);
  await expect(avoid.locator(active)).toHaveCount(1);
  let obsoleteInspectionCancelled = null;
  if (requireAutomaticInspection) {
    await controls(recommended, "检查通知位置").tap();
    await controls(recommended, "折叠通知栈").tap();
    for (const toast of await recommended.locator(active).all()) await settle(toast);
    await expect(status).toContainText("排布已切换，可重新检查");
    obsoleteInspectionCancelled = true;
  }
  return {
    recommended: 2, avoid: 1, firstInspection, inspectionAfterSettling, obsoleteInspectionCancelled,
    actualOverlap, settledInspection,
    staleInspection: !actualOverlap && inspectionAfterSettling.includes("仍有重叠"),
  };
});

async function run(task, reducedMotion) {
  const viewport = { width: 390, height: 844 };
  const context = await browser.newContext({
    viewport, hasTouch: true, isMobile: true, reducedMotion,
    recordVideo: { dir: output },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5500);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const [, slug] = task.id.split("/");
  const route = new URL("knowledge/patterns/" + slug + "/examples/comparison/index.html", site);
  const stem = task.key + "-" + reducedMotion;
  const current = { id: task.id, scenario: task.key, url: route.href, reducedMotion };
  try {
    await page.goto(route.href);
    const regions = page.locator(".comparison-grid > section");
    await expect(regions).toHaveCount(2);
    const details = await task.run(page, regions.nth(0), regions.nth(1));
    expect(errors).toEqual([]);
    results.push({ ...current, status: details?.staleInspection ? "FAIL" : "PASS", details });
  } catch (error) {
    results.push({ ...current, status: "FAIL", errors, error: String(error) });
  } finally {
    await page.screenshot({ path: path.join(output, stem + ".png"), fullPage: true }).catch(() => {});
    const video = page.video();
    await context.close();
    await video.saveAs(path.join(output, stem + ".webm"));
    await video.delete();
  }
}

try {
  for (const task of tasks.filter((task) => !process.argv[3] || task.key === process.argv[3])) {
    for (const motion of ["no-preference", "reduce"]) await run(task, motion);
  }
} finally {
  fs.writeFileSync(path.join(output, "results.json"), JSON.stringify({ site, browser: browser.version(), results }, null, 2) + "\n");
  await browser.close();
}
console.log(JSON.stringify(results.map(({ id, status, reducedMotion, error }) => ({ id, status, reducedMotion, error: error?.split("\n")[0] }))));
process.exitCode = results.some((trial) => trial.status === "FAIL") ? 1 : 0;
