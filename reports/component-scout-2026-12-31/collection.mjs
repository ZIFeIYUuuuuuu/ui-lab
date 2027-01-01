import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { discoveries } from "../../components/_shared/discoveries.js";

const base = process.env.UI_LAB_BASE || "http://127.0.0.1:5896";
const registry = JSON.parse(readFileSync("components/registry.json", "utf8")).items;
const members = new Set(discoveries);
const recent = registry.filter((item) => members.has(item.id));
assert.equal(discoveries.length, members.size);
assert.equal(recent.length, discoveries.length);
assert(recent.every((row) => row.featured));
const manifest = (row) => JSON.parse(readFileSync(row.manifest, "utf8"));
const replicated = recent.filter((row) => manifest(row).source.type === "replicated");
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 840 } });
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    await page.goto(base + "/components/?q=" + discoveries.at(-1));
    const cards = page.locator("#grid .card");
    await expect(cards).toHaveCount(1);
    await page.locator(".discovery-link").click();
    await expect(cards).toHaveCount(members.size);
    const displayed = await page
      .locator(".mini-stage")
      .evaluateAll((stages) => stages.map((stage) => stage.dataset.url.split("/demo.html")[0].slice(2)));
    assert.deepEqual(new Set(displayed), members);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.locator('[data-lib="replicated"]').click();
    await expect(cards).toHaveCount(replicated.length);
    await page.locator("#query").fill(replicated[0].id);
    await expect(cards).toHaveCount(1);
    await page.reload();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText(manifest(replicated[0]).zhName);
    await page.locator(".discovery-link").click();
    await expect(cards).toHaveCount(registry.filter((row) => row.featured).length);
    assert.deepEqual(failures, []);
    await page.close();
    console.log(width + "px: " + members.size + " discoveries; filters, reload and return passed.");
  }
} finally {
  await browser.close();
}
