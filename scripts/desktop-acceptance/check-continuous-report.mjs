import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import assert from "node:assert/strict";
const p0 = process.argv.includes("--p0");
const base = p0 ? "reports/p0-2026-12-23/" : "reports/continuous-2026-12-23/";
const browser = await chromium.launch({ headless: true, channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL(base + "index.html").href);
  const tabs = page.locator("nav button");
  assert.equal(await tabs.count(), p0 ? 2 : 4);
  const checked = [];
  for (const tab of await tabs.all()) {
    await tab.click();
    for (const choice of await page.locator("aside button").all()) {
      await choice.click();
      await page.waitForFunction(() => {
        const media = document.querySelector("#media > *");
        return media?.naturalWidth > 0 || media?.videoWidth > 0;
      });
      checked.push(await page.locator("#media > *").getAttribute("src"));
    }
    for (const a of await page.locator("a").all())
      assert.ok(fs.existsSync(base + (await a.getAttribute("href"))));
  }
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.equal(errors.length, 0);
  fs.writeFileSync(
    base + "viewer-check.json",
    JSON.stringify({ checked, errors }, null, 2),
  );
  console.log("PASS", checked.length);
} finally {
  await browser.close();
}
