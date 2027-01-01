import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
import { chromium, expect } from "@playwright/test";
import { proSources, proStudy } from "../../components/_shared/pro-studies.js";
import { discoveries } from "../../components/_shared/discoveries.js";
import { flagshipLibraries, flagshipSource } from "../../components/flagship.js";

const base = process.env.UI_LAB_BASE || "http://127.0.0.1:5896";
const registry = JSON.parse(readFileSync("components/registry.json", "utf8")).items;
const members = proSources.flatMap((source) => source.ids);
assert.equal(new Set(members).size, members.length);
assert.equal(new Set(proSources.map((source) => source.repo)).size, proSources.length);
const read = (id) => JSON.parse(readFileSync(registry.find((row) => row.id === id).manifest, "utf8"));
for (const id of members) {
  const item = read(id);
  const source = proStudy(item);
  assert.equal(source.library, flagshipSource(item));
  assert(flagshipLibraries.has(source.library));
  assert(discoveries.includes(id));
  assert.equal(item.source.license, "Recreation");
  assert.match(item.source.upstreamUrl, /^https:\/\//);
  assert.match(source.evidence, /^https:\/\//);
  assert(source.stars > 0 && Number.isInteger(source.stars));
}
const output = new URL("./captures/", import.meta.url);
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
try {
  for (const width of [1280, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") failures.push(message.text());
    });
    page.on("request", (request) => {
      if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(base).origin)
        failures.push(request.url());
    });
    await page.goto(base + "/components/?q=" + encodeURIComponent(members[0]) + "&returnTo=studio");
    await page.locator(".study-link").click();
    const cards = page.locator("#grid .card");
    await expect(cards).toHaveCount(members.length);
    await expect(page.locator("h1")).toHaveText("热门库付费交互");
    const displayed = await page
      .locator(".mini-stage")
      .evaluateAll((stages) => stages.map((stage) => stage.dataset.url.split("/demo.html")[0].slice(2)));
    assert.deepEqual(new Set(displayed), new Set(members));
    assert.equal(new URL(page.url()).searchParams.get("returnTo"), "studio");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page
      .frameLocator(".mini-stage iframe")
      .first()
      .locator("#root > *")
      .first()
      .waitFor({ state: "visible" });
    await page.screenshot({ path: new URL("pro-" + width + ".png", output).pathname });
    for (const source of proSources) {
      const selector = page.locator('[data-lib="' + source.library + '"]');
      await selector.click();
      await expect(cards).toHaveCount(source.ids.length);
      await page.locator("#query").fill(source.repo);
      await expect(cards).toHaveCount(source.ids.length);
      await page.reload();
      await expect(cards).toHaveCount(source.ids.length);
      await expect(selector).toHaveAttribute("aria-pressed", "true");
      const target = read(source.ids[0]);
      await cards
        .filter({ hasText: target.zhName })
        .first()
        .getByRole("button", { name: "放大体验与详情" })
        .click();
      await page.locator("details summary").click();
      await expect(page.locator(".study-evidence")).toContainText(source.stars.toLocaleString("en-US"));
      await expect(page.locator(".study-evidence a").first()).toHaveAttribute(
        "href",
        "https://github.com/" + source.repo,
      );
      await expect(page.locator(".study-evidence a").last()).toHaveAttribute("href", source.evidence);
      await expect(page.locator("#refs")).toContainText(target.source.notes);
      await page.locator("#close").click();
      await page.locator("#query").fill("");
      await page.locator('[data-lib=""]').click();
      await expect(cards).toHaveCount(members.length);
    }
    await page.locator(".study-link").click();
    await expect(cards).toHaveCount(discoveries.length);
    await page.locator(".study-link").click();
    await expect(cards).toHaveCount(members.length);
    await page.locator(".discovery-link").click();
    await expect(cards).toHaveCount(registry.filter((item) => item.featured).length);
    assert.deepEqual(failures, []);
    await page.close();
    console.log(
      width + "px · " + members.length + " studies · " + proSources.length + " repositories · OK",
    );
  }
} finally {
  await browser.close();
}
