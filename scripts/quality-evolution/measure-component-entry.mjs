import fs from "node:fs";
import { chromium } from "@playwright/test";

const [previous, current] = process.argv.slice(2);
if (!previous || !current)
  throw Error("Pass the previous and current preview URLs");
const browser = await chromium.launch({ channel: "chrome" });
const samples = [];
try {
  for (const [build, base] of [
    ["previous", previous],
    ["current", current],
  ]) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 850 },
      });
      const page = await context.newPage();
      await page.goto(base);
      await page.locator(".knowledge-row").first().waitFor();
      const home = await page.evaluate(() => ({
        elapsedMs: performance.now(),
        transferBytes: [
          ...performance.getEntriesByType("navigation"),
          ...performance.getEntriesByType("resource"),
        ].reduce((sum, resource) => sum + resource.transferSize, 0),
        rows: document.querySelectorAll(".knowledge-row").length,
      }));
      await page.goto(
        new URL(
          "knowledge/techniques/map-wxad-circular-text-3/examples/recommended/index.html",
          base,
        ).href,
      );
      const title = page
        .locator(".stage-content input:not([readonly]):not([type=range])")
        .last();
      await title.fill("校对弧形标题");
      await page.waitForFunction(() =>
        [...document.querySelectorAll(".stage-content svg")].some((el) =>
          el.textContent.includes("校对弧形标题"),
        ),
      );
      const editConfirmedMs = await page.evaluate(() => performance.now());
      samples.push({ build, base, attempt, home, editConfirmedMs });
      await context.close();
    }
  }
  fs.writeFileSync(
    "reports/component-interactions/entry-performance.json",
    JSON.stringify({ browser: browser.version(), samples }, null, 2),
  );
} finally {
  await browser.close();
}
