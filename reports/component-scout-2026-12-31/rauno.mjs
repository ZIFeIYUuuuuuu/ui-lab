import assert from "node:assert/strict";
import { verify, center } from "./browser.mjs";

async function tabs(page, frame, mode) {
  const tabs = frame.getByRole("radio");
  assert(await tabs.nth(2).isChecked());
  await tabs.first().click();
  await tabs.last().click();
  await tabs.first().click();
  await tabs.first().press("ArrowRight");
  assert(await tabs.nth(1).isChecked());
  await page.waitForTimeout(mode === "narrow" ? 40 : 820);
  const pill = frame.locator(".flashlight-glass, .exclusion-tabs span");
  const [target] = await center(tabs.nth(1));
  const [actual] = await center(pill);
  assert(Math.abs(target - actual) < 2, "Indicator was " + (target - actual) + "px away");
}

await verify({
  "tabs/rep-live-rauno-exclusion": tabs,
  "tabs/rep-live-rauno-flashlight": tabs,
  "slider/rep-live-rauno-graph": async (page, frame, mode) => {
    const chart = frame.getByRole("slider");
    const label = chart.locator("output");
    assert.equal(await label.textContent(), "8:35 AM");
    const [left, top] = await center(chart);
    if (mode === "narrow") await page.touchscreen.tap(left, top);
    else await page.mouse.move(left, top);
    assert.equal(await label.textContent(), "8:05 AM");
    const [dot] = await center(chart.locator("circle"));
    const [time] = await center(label);
    assert(Math.abs(dot - time) < 1);
    await chart.press("Home");
    assert.equal(await label.textContent(), "7:35 AM");
    await chart.press("ArrowRight");
    assert.equal(await label.textContent(), "7:36 AM");
    await chart.press("End");
    assert.equal(await label.textContent(), "8:35 AM");
  },
  "slider/rep-live-rauno-precision": async (page, frame, mode) => {
    const rail = frame.getByRole("slider");
    const [left, top] = await center(rail);
    const track = frame.locator(".precision-track");
    const width = (await track.boundingBox()).width;
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.waitForTimeout(mode === "narrow" ? 25 : 460);
    assert((await track.boundingBox()).width > width * 1.8);
    await page.mouse.move(left + 52, top, { steps: 6 });
    assert.equal(await rail.getAttribute("aria-valuenow"), "46");
    await page.mouse.move(left + 52, top - 90);
    await page.mouse.move(left, top - 90, { steps: 6 });
    const final = Number(await rail.getAttribute("aria-valuenow"));
    assert(final > 26 && final < 46);
    await page.mouse.up();
    await page.waitForTimeout(mode === "narrow" ? 25 : 450);
    assert(Math.abs((await track.boundingBox()).width - width) < 1);
    await rail.press("Home");
    await rail.press("Shift+ArrowRight");
    assert.equal(await rail.getAttribute("aria-valuenow"), "10");
  },
  "input/rep-live-rauno-vanish": async (page, frame, mode) => {
    const input = frame.getByLabel("Query");
    await input.fill("寻找安静的工作空间");
    await input.press("Enter");
    if (mode !== "narrow") {
      assert(await input.evaluate((element) => element.readOnly));
      const count = await frame.locator("canvas").evaluate(
        (canvas) =>
          canvas
            .getContext("2d")
            .getImageData(0, 0, canvas.width, canvas.height)
            .data.filter((value, index) => index % 4 === 3 && value).length,
      );
      assert(count > 40);
      await input.press("Enter");
      await page.waitForTimeout(1500);
    }
    assert.equal(await input.inputValue(), "");
    await input.fill("Again");
    assert.equal(await input.inputValue(), "Again");
  },
  "shared-transition/rep-live-rauno-copy": async (page, frame, mode) => {
    const copy = frame.getByLabel("Copy picture");
    const paste = frame.getByLabel("Paste picture");
    const image = frame.locator(".copy-proxy");
    await copy.click();
    const [left, top] = await center(paste);
    await page.mouse.move(left, top, { steps: 8 });
    await page.waitForTimeout(mode === "narrow" ? 50 : 680);
    const small = await image.boundingBox();
    const original = await copy.boundingBox();
    assert(Math.abs(small.width / original.width - 0.134) < 0.01);
    if (mode !== "narrow") assert(Math.abs(small.x - left - 14) < 3);
    await paste.click();
    await page.waitForTimeout(mode === "narrow" ? 50 : 850);
    const large = await image.boundingBox();
    assert(Math.abs(large.width - original.width) < 2);
    assert(Math.abs(large.x + large.width / 2 - left) < 2);
    await copy.press("Escape");
    assert.equal(await image.count(), 0);
  },
  "data-list/rep-live-rauno-schedule": async (page, frame) => {
    const area = frame.getByRole("slider");
    const preview = frame.locator(".schedule-range");
    const grid = await frame.locator(".schedule-grid").boundingBox();
    const left = grid.x + grid.width / 2;
    for (const [from, to] of [
      [3, 8],
      [8, 3],
    ]) {
      await page.mouse.move(left, grid.y + (grid.height * from) / 16);
      await page.mouse.down();
      await page.mouse.move(left, grid.y + (grid.height * to) / 16, { steps: 6 });
      assert.equal(await preview.locator("span").textContent(), "1:45 PM - 3 PM");
      await page.mouse.up();
      assert.equal(await preview.count(), 0);
    }
    await area.press("Home");
    await area.press("Enter");
    await area.press("ArrowDown");
    assert.equal(await area.getAttribute("aria-valuetext"), "1 PM - 1:15 PM");
    await area.press("Enter");
    assert.equal(await preview.count(), 0);
  },
});
