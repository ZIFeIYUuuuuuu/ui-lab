import fs from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";

const [base, label] = process.argv.slice(2);
const folder = path.resolve("reports/quality-evolution/evidence", label);
fs.mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
const routes = ["map-wxad-functional-motion-6", "map-emil-agents-with-taste-2", "map-emil-developing-taste-3", "map-emil-train-your-judgement-9"];

async function run(page, root, slug, avoid) {
  const button = (name) => root.getByRole("button", { name, exact: true });
  if (slug === routes[0]) {
    const row = root.locator('[data-proof-row="proof-1"]');
    const following = root.locator('[data-proof-row="done"]');
    const prior = await following.boundingBox();
    await button("移除 待校对 1").click();
    await expect.poll(() => following.evaluate((node) => node.offsetTop)).toBeGreaterThan(0);
    const nextRowIsOverlaid = await row.evaluate((node) => getComputedStyle(node).position === "absolute");
    expect(nextRowIsOverlaid).toBe(avoid);
    await button("恢复最近移除").click();
    await expect(row).toHaveCount(1);
    await expect(button("移除 待校对 1")).toBeVisible();
    await button("新增待校对").click();
    await expect(root.locator('[data-proof-row="proof-2"]')).toBeAttached();
    await expect(root.getByRole("status")).toContainText("已添加待校对 2");
    return { before: prior, nextRowIsOverlaid };
  }
  if (slug === routes[1]) {
    await root.getByLabel("窄画布").check();
    await button("发送报价").click();
    await root.getByRole("textbox").fill("检查报价动作与暂存的优先级");
    await button("保存评审记录").click();
    const evidence = await root.locator("output").textContent();
    expect(evidence.includes("发送报价按钮")).toBe(!avoid);
    expect(evidence).toContain("检查报价动作与暂存的优先级");
    return { evidence };
  }
  if (slug === routes[2]) {
    const observations = [];
    for (let i = 0; i < 2; i++) {
      await button("标为已读").click();
      await button("测量下一条的位置").click();
      const evidence = await root.locator("output").textContent();
      const change = Number(evidence.match(/变化 ([-\d]+) px/)[1]);
      expect(change < 0).toBe(avoid);
      observations.push({ evidence, change });
      await button("重置未读").click();
      if (!i) await root.getByLabel("窄栏").check();
    }
    return { observations };
  }
  if (avoid) {
    await button("开合 A").click();
    await button("开合 A").click();
    await button("开合 B").click();
    await expect(root.locator("ol")).toContainText("终态");
    return { observations: await root.locator("li").allTextContents() };
  }
  await button("同时开合 A / B").click();
  await page.waitForTimeout(120);
  await button("同时开合 A / B").click();
  const evidence = await root.locator("li").last().textContent();
  const [a, b] = [...evidence.matchAll(/偏差 ([0-9.]+) px/g)].map((match) => Number(match[1]));
  expect(a).toBe(0);
  expect(b).toBeGreaterThan(8);
  return { evidence };
}

try {
  for (const slug of routes) {
    const context = await browser.newContext({ viewport: { width: 960, height: 800 }, recordVideo: { dir: folder } });
    const page = await context.newPage();
    const logs = [];
    page.on("pageerror", (error) => logs.push(error.message));
    for (const variant of ["recommended", "avoid", "comparison"]) {
      const job = { id: "principle/" + slug, variant };
      const route = "/knowledge/principles/" + slug + "/examples/" + variant + "/index.html";
      try {
        await page.goto(base + route);
        const stage = page.locator(".stage-content .fn-lab");
        await stage.first().waitFor();
        const details = variant === "comparison" ? [
          await run(page, stage.first(), slug, false),
          await run(page, stage.last(), slug, true),
        ] : [await run(page, stage.first(), slug, variant === "avoid")];
        expect(logs).toEqual([]);
        await page.screenshot({ path: path.join(folder, slug + "-" + variant + ".png") });
        results.push({ ...job, status: "PASS", details });
      } catch (error) {
        results.push({ ...job, status: "FAIL", error: String(error), logs: [...logs] });
        process.exitCode = 1;
      }
    }
    const video = page.video();
    await context.close();
    await video.saveAs(path.join(folder, slug + ".webm"));
    await video.delete();
  }
} finally {
  fs.writeFileSync(path.join(folder, "publication-checks.json"), JSON.stringify({
    base, browser: browser.version(), results,
  }, null, 2) + "\n");
  await browser.close();
}
