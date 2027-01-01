import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import fs from "node:fs";
import { hosts } from "./session.mjs";
import { snapshot } from "./receipts.mjs";
const dir = "reports/shell-2026-12-27/";
const read = (p) => JSON.parse(fs.readFileSync(dir + p + ".json", "utf8"));
const before = read("before/checks"),
  after = read("final/checks"),
  q = read("final/interaction/report"),
  edit = read("round3/edit/results");
assert.ok(
  before.ok && after.ok && after.app.packaged && q.passed && edit.passed,
);
assert.deepEqual(hosts.map(snapshot), before.baseline);
for (const row of [before.final, after.final, q.final, edit.after])
  assert.deepEqual(row, before.baseline);
const views = [
  ...Object.values(after.layouts),
  ...q.views.flatMap((v) => (v.view ? [v.view] : [])),
].flatMap((item) => item.views);
assert.ok(views.every((v) => !v.overlap && !v.inside.overlays));
assert.ok(
  after.errors.length === 0 &&
    q.failedAssets.length === 0 &&
    q.errors.length === 0 &&
    edit.errors.length === 0,
);
assert.ok(
  q.locator.before < 0 &&
    q.locator.after >= 0 &&
    q.mode.focused &&
    q.tab.focused &&
    q.sweeps &&
    q.reduced.transition === "0s",
);
assert.ok(
  edit.verdict.length === 4 &&
    edit.verdict.every((c) => c.issues.length === 0) &&
    edit.preview[2] === edit.candidate[2],
);
const report = {
  views: views.length,
  comparisons: 0,
  frames: [],
  failures: [],
};
const b = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (e) => report.failures.push(e.message));
  await p.goto(pathToFileURL(dir + "index.html").href);
  const buttons = await p.locator("nav button").all();
  assert.equal(buttons.length, 13);
  for (const button of buttons) {
    await button.click();
    await p.locator("#after").evaluate((img) => img.decode());
    report.frames.push(await button.textContent());
    if (await p.locator("aside button").last().isVisible()) {
      await p.locator("aside button").last().click();
      await p.locator("#before").evaluate((img) => img.decode());
      await p.locator("#range").fill("33");
      assert.ok(
        await p.evaluate(
          () =>
            before.naturalWidth === after.naturalWidth &&
            before.naturalHeight === after.naturalHeight &&
            getComputedStyle(document.querySelector("#stage")).getPropertyValue(
              "--split",
            ) === "33%",
        ),
      );
      report.comparisons++;
      await p.locator("aside button").first().click();
    }
  }
  assert.deepEqual(report.failures, []);
  assert.equal(report.comparisons, 9);
  fs.writeFileSync(dir + "verified.json", JSON.stringify(report, null, 2));
  console.log(report);
} finally {
  await b.close();
}
