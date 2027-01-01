import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto(
    (process.env.UI_LAB_BASE || "http://127.0.0.1:5896") +
      "/components/generative-canvas/rep-live-heroui-routes/demo.html",
  );
  let checked = 0;
  const failures = [];
  for (const [width, height] of [
    [420, 300],
    [320, 568],
    [800, 520],
    [1178, 418],
    [380, 390],
    [460, 700],
    [320, 250],
    [1280, 720],
    [820, 330],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(120);
    const expand = page.getByLabel("All routes");
    if ((await expand.getAttribute("aria-expanded")) === "false") await expand.click();
    const buttons = page.locator(".flight-row");
    assert.equal(await buttons.count(), 6);
    for (const button of await buttons.all()) {
      checked++;
      await button.click();
      await page.waitForTimeout(80);
      const result = await button.evaluate((el) => {
        const [from, to] = el.ariaLabel.split(" to ");
        const index = [...document.querySelectorAll(".flight-row")].indexOf(el);
        const arc = document.querySelector('[data-route="' + index + '"]');
        if (!arc) return "missing arc";
        return [from, to].map((tag, order) => {
          const marker = document.querySelector('[data-port="' + tag + '"]');
          if (!marker) return tag + " hidden";
          const bounds = marker.getBoundingClientRect();
          const point = arc
            .getPointAtLength(arc.getTotalLength() * order)
            .matrixTransform(arc.getScreenCTM());
          const exact = Math.hypot(
            point.x - bounds.left - bounds.width / 2,
            point.y - bounds.top - bounds.height / 2,
          );
          if (exact > 1) return tag + " offset " + exact;
          if (document.elementFromPoint(point.x, point.y) !== marker)
            return tag + " covered " + document.elementFromPoint(point.x, point.y)?.className;
          return true;
        });
      });
      if (!Array.isArray(result) || result.some((state) => state !== true))
        failures.push([width, height, await button.getAttribute("aria-label"), result]);
    }
  }
  assert.equal(checked, 54);
  assert.deepEqual(failures, []);
  console.log("54 route framing checks passed.");
} finally {
  await browser.close();
}
