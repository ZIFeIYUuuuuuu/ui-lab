import { chromium } from "@playwright/test";
import {
  previewScript,
  quickCandidate,
} from "../../workbench/next/preview-engine.mjs";
import { interactionEntries } from "../../workbench/sdk/interaction-registry.js";
import { targets, exercise } from "./actions.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:5893";
const folder = "reports/desktop-2026-12-22/phase1";
const runtime = await previewScript();
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
const filter = process.argv.slice(2);
fs.mkdirSync(folder, { recursive: true });
const report = () =>
  fs.writeFileSync(
    folder + "/" + (filter.length ? "recheck" : "actions") + ".json",
    JSON.stringify(
      { at: new Date().toISOString(), browser: browser.version(), results },
      null,
      2,
    ),
  );
try {
  for (const mode of ["no-preference", "reduce"]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: mode,
      serviceWorkers: "block",
    });
    page.setDefaultTimeout(4000);
    await page.route("**/*", (route) =>
      route.request().method() === "GET" &&
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort(),
    );
    for (const [kind, selector] of Object.entries(targets)) {
      if (filter.length && !filter.includes(kind)) continue;
      const recipe = interactionEntries.find((x) => x.kind === kind);
      const url =
        origin +
        (recipe.group === "tools"
          ? "/#/knowledge/principle/action-hierarchy"
          : "/");
      const row = {
        kind,
        mode,
        selector,
        url,
        source: recipe.id,
        passed: false,
      };
      const capture = async (name) =>
        page.screenshot({
          path: folder + "/" + name + "-" + mode + ".png",
          timeout: 8000,
        });
      const errors = [];
      const onError = (error) => errors.push(error.message.slice(0, 150));
      page.on("pageerror", onError);
      try {
        await page.goto(url, { timeout: 30000, waitUntil: "domcontentloaded" });
        if (!(await page.locator(selector).count()))
          await page.locator(selector).waitFor({ timeout: 12000 });
        if (recipe.group === "tools")
          await page
            .locator(selector + " > button:nth-child(2):enabled")
            .waitFor({ timeout: 12000 });
        await page.evaluate(() => document.fonts.ready);
        const bridge = await page.evaluateHandle(runtime);
        const target = await bridge.evaluate(
          (api, sel) => api.pick(sel),
          selector,
        );
        const card = quickCandidate(target, recipe.id);
        const check = {
          selector: target.selector,
          base: [],
          protectedTargets: [],
        };
        row.digest = card.digest;
        row.preflight = await bridge.evaluate(
          (api, { check, card }) => api.preview(check, card.designs),
          { check, card },
        );
        assert.deepEqual(row.preflight.issues, []);
        row.observations = await exercise(page, kind, mode, capture);
        await bridge.evaluate((api) => api.clear());
        await bridge.dispose();
        assert.equal(await page.locator("[data-uil-owned]").count(), 0);
        assert.deepEqual(errors, []);
        row.passed = true;
      } catch (error) {
        row.error = error.message.slice(0, 420);
        row.errors = errors;
        await capture("failed-" + kind).catch(() => {});
        await page.reload({ waitUntil: "domcontentloaded" });
      } finally {
        page.off("pageerror", onError);
        results.push(row);
        console.log(mode, kind, row.passed ? "PASS" : row.error);
        report();
      }
    }
    await page.close();
  }
} finally {
  report();
  await browser.close();
}
if (!results.every((r) => r.passed)) process.exitCode = 1;
