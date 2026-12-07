import { chromium, expect } from "@playwright/test";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
const base = process.env.STUDIO_URL || "http://127.0.0.1:5783",
  dir = path.dirname(new URL(import.meta.url).pathname);
const b = await chromium.launch({ channel: "chrome" }),
  ctx = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 1440, height: 900 } },
  }),
  p = await ctx.newPage();
const errorLog = [];
p.on("pageerror", (e) => errorLog.push(e.message));
const shot = (name) => p.screenshot({ path: path.join(dir, name + ".png") });
const field = async () =>
  createHash("sha256")
    .update(await p.locator("canvas.dot-field").evaluate((c) => c.toDataURL()))
    .digest("hex");
let results = {};
try {
  await p.goto(base + "/workbench/");
  await p.waitForTimeout(2350);
  results.idleBefore = await field();
  await p.waitForTimeout(700);
  results.idleAfter = await field();
  expect(results.idleAfter).not.toBe(results.idleBefore);
  await shot("after");
  await p.mouse.move(820, 230);
  for (let i = 0; i < 20; i++) {
    await p.mouse.move(820 + i * 14, 230 + i * 8);
    await p.waitForTimeout(23);
  }
  await p.mouse.move(1250, 550, { steps: 3 });
  await p.mouse.move(850, 250, { steps: 3 });
  await p.waitForTimeout(540);
  const spread = () =>
    p
      .locator(".glass-nav")
      .evaluate((n) => Number(n.style.getPropertyValue("--spread") || 0));
  for (let i = 0; i < 9; i++) {
    await p.mouse.wheel(0, 75);
    await p.waitForTimeout(28);
  }
  results.duringScroll = await spread();
  expect(results.duringScroll).toBeGreaterThan(0.3);
  await shot("moving-navigation");
  await p.waitForTimeout(1600);
  results.afterStop = await spread();
  expect(results.afterStop).toBe(0);
  await shot("joined-navigation");
  for (let i = 0; i < 8; i++) {
    await p.mouse.wheel(0, 120);
    await p.waitForTimeout(45);
  }
  await p.locator("#version").scrollIntoViewIfNeeded();
  await expect(p.locator("#next")).toBeEnabled();
  await p
    .frameLocator("#demo-frame")
    .locator("iframe")
    .first()
    .waitFor({ timeout: 20000 });
  await p.waitForTimeout(900);
  results.initialDemo = await p.locator("#demo-frame").getAttribute("src");
  await shot("real-workspace");
  await p.locator("#next").click();
  await p.waitForTimeout(700);
  results.nextDemo = await p.locator("#demo-frame").getAttribute("src");
  expect(results.nextDemo).not.toBe(results.initialDemo);
  await p.locator("#previous").click();
  expect(await p.locator("#demo-frame").getAttribute("src")).toBe(
    results.initialDemo,
  );
  await p.locator(".about").scrollIntoViewIfNeeded();
  await shot("credits");
  await p.getByRole("link", { name: "UI Lab 首页", exact: true }).click();
  await expect.poll(() => p.evaluate(() => window.scrollY)).toBe(0);
  await p.getByRole("link", { name: "知识库", exact: true }).click();
  await p.locator("#q").fill("图片像突然换了一张");
  await expect(p.locator("#count")).toHaveText("1 个词条");
  await p
    .frameLocator("#detail iframe")
    .getByRole("button", { name: "Grace Hopper 人物资料" })
    .first()
    .click();
  await p.keyboard.press("Escape");
  await shot("knowledge");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto(base + "/workbench/");
  await p.waitForTimeout(600);
  results.reducedBefore = await field();
  await p.mouse.move(1000, 400, { steps: 8 });
  await p.waitForTimeout(300);
  results.reducedAfter = await field();
  expect(results.reducedBefore).toBe(results.reducedAfter);
  results.useHref = await p
    .locator(".glass-nav a")
    .first()
    .getAttribute("href");
  results.libraryHref = await p.locator(".library-link").getAttribute("href");
  results.errorLog = errorLog;
  fs.writeFileSync(
    path.join(dir, "results.json"),
    JSON.stringify(results, null, 2),
  );
  console.log(results);
} finally {
  const file = await p.video().path();
  await ctx.close();
  fs.renameSync(file, path.join(dir, "home.webm"));
  await b.close();
}
