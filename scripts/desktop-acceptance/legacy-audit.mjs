import fs from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { auditSurface, compareAudit } from "../../workbench/next/audit.ts";
import {
  previewScript,
  quickCandidate,
} from "../../workbench/next/preview-engine.mjs";
import { compatible } from "../../workbench/next/interactions.mjs";
import { interactionEntries } from "../../workbench/sdk/interaction-registry.js";

const folder = "reports/desktop-2026-12-22/phase1";
const origin = "http://127.0.0.1:5893";
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
try {
  const runtime = await previewScript();
  for (const width of [1440, 1280]) {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion,
        serviceWorkers: "block",
      });
      await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === origin &&
        route.request().method() === "GET"
          ? route.continue()
          : route.abort(),
      );
      await page.goto(origin);
      await page.waitForSelector(".filter-tabs button");
      const bridge = await page.evaluateHandle(runtime);
      const picked = await bridge.evaluate((controller) =>
        controller.pick(".filter-tabs"),
      );
      const lock = await bridge.evaluate((controller) =>
        controller.pick(".catalog-heading"),
      );
      const input = {
        selector: picked.selector,
        protectedTargets: [lock.selector],
        base: [],
      };
      const measure = () => page.evaluate(auditSurface, input);
      const row = { width, reducedMotion };
      const before = await measure();
      assert.ok(before.tested > 0);
      assert.equal(before.motion, reducedMotion);
      const quick = compatible(picked);
      assert.ok(quick.every((m) => m.kind !== "rubber"));
      assert.throws(
        () =>
          quickCandidate(
            picked,
            interactionEntries.find((m) => m.kind === "rubber").id,
          ),
        /源码/,
      );
      const motion = quickCandidate(picked, quick[0].id);
      row.preflight = await bridge.evaluate(
        (controller, { input, motion }) =>
          controller.preview(input, motion.designs),
        { input, motion },
      );
      row.pass = compareAudit(before, await measure());
      assert.deepEqual(row.pass.issues, []);
      assert.deepEqual(row.preflight.issues, []);
      // Deliberately mutate real rendered controls; no responses, marks or audit results are substituted.
      const title = page.locator(".catalog-heading h1");
      await title.evaluate((el) =>
        el.style.setProperty("color", "red", "important"),
      );
      const broken = await measure();
      row.lock = {
        before: before.locked,
        broken: broken.locked,
        ...compareAudit(before, broken),
      };
      assert.ok(
        row.lock.issues.some((message) => message.includes("锁定部件")),
      );
      await title.evaluate((el) => el.style.removeProperty("color"));
      const button = page.locator(".filter-tabs button").first();
      await button.evaluate((el) => {
        el.style.color = "rgba(0,0,0,.5)";
        el.style.backgroundColor = "rgba(255,255,255,.5)";
      });
      const alpha = await measure();
      row.alpha = {
        foregroundRatio: alpha.ratios[0].ratio,
        ...compareAudit(before, alpha),
      };
      assert.ok(
        row.alpha.foregroundRatio > 3.9 && row.alpha.foregroundRatio < 4.1,
      );
      assert.ok(row.alpha.issues.some((message) => message.includes("对比度")));
      await button.evaluate(
        (el) => (el.style.backgroundImage = "linear-gradient(white, gray)"),
      );
      row.unknown = compareAudit(before, await measure());
      assert.ok(
        row.unknown.issues.some((message) => message.includes("无法核对")),
      );
      await button.evaluate((el) => {
        el.style.removeProperty("background-image");
        el.style.removeProperty("color");
        el.style.removeProperty("background-color");
        el.style.minWidth = "150vw";
      });
      row.overflow = compareAudit(before, await measure());
      assert.ok(
        row.overflow.issues.some((message) => message.includes("溢出")),
      );
      await button.evaluate((el) => el.style.removeProperty("min-width"));
      await bridge.evaluate((api) => api.clear());
      row.restored = compareAudit(before, await measure());
      assert.deepEqual(row.restored.issues, []);
      await page.close();
      results.push(row);
      console.log(
        width,
        reducedMotion,
        "positive, lock, alpha, unknown, overflow and restore PASS",
      );
    }
  }
} finally {
  await browser.close();
  fs.writeFileSync(folder + "/audit.json", JSON.stringify(results, null, 2));
}
