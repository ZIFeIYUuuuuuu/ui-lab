import fs from "node:fs";
import { chromium, expect } from "@playwright/test";
const base = process.env.QUALITY_URL || "http://127.0.0.1:5190";
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
try {
  for (const variant of ["recommended", "avoid"]) {
    const page = await browser.newPage({
      viewport: { width: 1100, height: 800 },
    });
    await page.goto(
      base +
        "/knowledge/patterns/map-wxad-springen-16/examples/" +
        variant +
        "/index.html",
    );
    await page.getByRole("button", { name: "原寸" }).hover();
    const tip = page.getByRole("tooltip");
    const initial = await tip.elementHandle();
    await page.getByRole("button", { name: "放大" }).hover();
    await expect(tip).toContainText("放大");
    const sameNode = await tip.evaluate((node, prev) => node === prev, initial);
    expect(sameNode).toBe(variant === "recommended");
    await page.goto(
      base +
        "/knowledge/interactions/map-emil-7-practical-animation-tips-4/examples/" +
        variant +
        "/index.html",
    );
    const samples = [];
    const tools = ["原寸", "放大"].map(name => page.getByRole("button", { name }));
    await tools[0].scrollIntoViewIfNeeded();
    const [first, next] = await Promise.all(tools.map(button => button.boundingBox()));
    const read = async name => {
      await expect(page.getByRole("tooltip")).toContainText(name);
      const output = page.locator("output");
      await expect(output).toContainText(name);
      samples.push({ tool:name, waitMs:Number((await output.innerText()).match(/(\d+) ms/)[1]) });
    };
    await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2);
    await read("原寸");
    const gapX = (first.x + first.width + next.x) / 2;
    await page.mouse.move(gapX, first.y + first.height / 2);
    await page.mouse.move(gapX, first.y + first.height / 2 + 3);
    await page.waitForTimeout(30);
    await page.mouse.move(next.x + next.width / 2, next.y + next.height / 2);
    await read("放大");
    results.push({ variant, sameNode, samples });
    await page.close();
  }
  fs.writeFileSync(
    "reports/component-interactions/tooltip-transitions.json",
    JSON.stringify(results, null, 2),
  );
  const [good, bad] = results.map((r) => r.samples);
  expect(good[0].waitMs).toBeGreaterThan(good[1].waitMs);
  expect(bad[1].waitMs).toBeGreaterThan(good[1].waitMs);
} finally {
  await browser.close();
}
