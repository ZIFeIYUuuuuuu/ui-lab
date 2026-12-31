import assert from "node:assert/strict";
import { verify, drag, center } from "./browser.mjs";

await verify({
  "input/npm-iro-palette": async (page, frame) => {
    const stops = frame.locator(".iro-stops button");
    const before = await stops.allTextContents();
    await stops.nth(1).click();
    await stops.nth(1).press("Shift+ArrowLeft");
    const edited = await stops.nth(1).textContent();
    assert.notEqual(edited, before[1]);
    await drag(page, frame.locator(".IroWheel"), 36, 20);
    assert.notEqual(await stops.nth(1).textContent(), edited);
    assert.equal(await stops.first().textContent(), before[0]);
    assert.equal(await stops.last().textContent(), before[2]);
  },
  "slider/npm-scrubtime": async (page, frame) => {
    const hour = frame.getByRole("spinbutton").first();
    const before = await hour.textContent();
    await drag(page, hour, -36, 0);
    assert.notEqual(await hour.textContent(), before);
    await hour.click();
    const field = frame.locator("input.scrubtime-value");
    await field.fill("02");
    await field.press("Enter");
    assert.equal(Number(await hour.textContent()), 2);
    assert.equal((await frame.locator(".daylight-view").textContent()).trim(), "Night");
    await frame.getByRole("slider").press("End");
    assert.equal(await hour.textContent(), "23");
  },
  "slider/npm-bezier-curve": async (page, frame) => {
    const input = frame.getByLabel("Start X");
    const before = await input.inputValue();
    await drag(page, frame.locator(".start-control"), 25, 12);
    assert.notEqual(await input.inputValue(), before);
    await input.press("ArrowUp");
    const endY = frame.getByLabel("End Y");
    await endY.fill("-0.12");
    await endY.press("Enter");
    await frame.getByLabel("End handle").press("Shift+ArrowUp");
    assert.equal(await endY.inputValue(), "-0.02");
    await frame.getByLabel("Play easing").click();
    await frame
      .locator(".easing-play span")
      .evaluate((dot) =>
        Promise.all(dot.getAnimations().map((animation) => animation.finished.then(() => true))),
      );
    assert.notEqual(
      await frame.locator(".easing-play span").evaluate((dot) => getComputedStyle(dot).transform),
      "none",
    );
    await frame.getByLabel("Reset").click();
    assert.equal(await input.inputValue(), before);
  },
  "input/npm-pressure-ink": async (page, frame, mode) => {
    const canvas = frame.locator(".pressure-ink > svg");
    await frame.getByLabel("Coral").click();
    await frame.getByLabel("Brush width").press("ArrowRight");
    await drag(page, canvas, 65, 23);
    const strokes = canvas.locator("path");
    assert.equal(await strokes.first().getAttribute("fill"), "#f3644e");
    assert.equal(await canvas.locator("text").count(), 0);
    if (mode === "narrow") await page.touchscreen.tap(...(await center(canvas)));
    else await drag(page, canvas, -60, -33);
    assert.equal(await strokes.count(), 2);
    await frame.getByLabel("Undo").click();
    assert.equal(await strokes.count(), 1);
    await frame.getByLabel("Redo").click();
    assert.equal(await strokes.count(), 2);
    await frame.getByLabel("Clear").click();
    await canvas.locator("text").waitFor();
    await frame.getByLabel("Undo").click();
    assert.equal(await strokes.count(), 2);
  },
  "gesture-physics/npm-moveable-photo": async (page, frame) => {
    const image = frame.locator(".transform-board img");
    const original = await image.boundingBox();
    await drag(page, image, 24, 6);
    assert((await image.boundingBox()).x - original.x > 10, "drag did not move image");
    await drag(page, frame.locator(".moveable-control[data-direction=se]"), 12, 10);
    assert((await image.boundingBox()).width > original.width + 3, "scale did not increase");
    await drag(page, frame.locator(".moveable-rotation-control"), 23, 4);
    const angle = frame.locator(".transform-board output");
    assert.notEqual(await angle.textContent(), "-8°");
    await frame.getByLabel("Reset image").click();
    assert.equal(await angle.textContent(), "-8°");
    await image.press("Shift+ArrowRight");
    assert((await image.boundingBox()).x - original.x > 5);
    await image.press("Home");
    assert(Math.abs((await image.boundingBox()).x - original.x) < 1);
  },
});
