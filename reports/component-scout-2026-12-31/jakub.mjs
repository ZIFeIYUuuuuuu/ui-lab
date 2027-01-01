import { verify, center, drag } from "./browser.mjs";
import { expect } from "@playwright/test";
import assert from "node:assert/strict";

await verify({
  "shared-transition/rep-live-jakub-teams": async (page, frame) => {
    const canvas = frame.locator(".team-scene");
    const nodes = canvas.locator("g");
    const initial = await center(nodes.first());
    await frame.getByLabel("Engineering", { exact: true }).click();
    await frame.getByLabel("Sales", { exact: true }).click();
    await frame.getByLabel("Product", { exact: true }).click();
    await expect(canvas).toHaveAttribute("aria-label", "Product flow");
    await expect.poll(async () => (await center(nodes.first()))[1]).toBeLessThan(initial[1] - 12);
    await page.waitForTimeout(690);
    const points = await Promise.all([0, 1, 2].map((index) => center(nodes.nth(index))));
    assert(points[1][0] > points[0][0] && points[2][0] < points[0][0]);
    assert(Math.abs(points[1][1] - points[2][1]) < 2);
    await frame.getByLabel("Design", { exact: true }).click();
    await expect
      .poll(async () => Math.abs((await center(nodes.first()))[0] - initial[0]))
      .toBeLessThan(1);
  },
  "generative-canvas/rep-live-jakub-dither": async (page, frame) => {
    const canvas = frame.locator(".dither-scene canvas");
    await expect(canvas).toBeVisible();
    await frame.getByLabel("Animation speed", { exact: true }).press("Home");
    await page.waitForTimeout(370);
    const start = await canvas.screenshot();
    await frame.getByRole("combobox").first().selectOption("ripple");
    await page.waitForTimeout(260);
    const ripple = await canvas.screenshot();
    assert(!ripple.equals(start), "Shape did not affect rendered texture");
    const size = frame.getByLabel("Pixel size", { exact: true });
    await size.press("End");
    await expect(size).toHaveValue("10");
    await page.waitForTimeout(300);
    assert(!(await canvas.screenshot()).equals(ripple), "Pixel size had no effect on a paused shader");
    await frame.getByRole("combobox").last().selectOption("2x2");
    await frame.getByLabel("Rotation", { exact: true }).press("ArrowRight");
    await frame.getByRole("button", { name: "Reset" }).click();
    await expect(frame.getByRole("combobox").first()).toHaveValue("warp");
    await expect(frame.getByRole("combobox").last()).toHaveValue("8x8");
    await expect(size).toHaveValue("1");
    await expect(frame.getByLabel("Rotation", { exact: true })).toHaveValue("0");
  },
  "data-list/rep-live-jakub-inbox": async (page, frame) => {
    const row = frame.locator(".swipe-entry").first();
    const message = row.locator(".swipe-mail");
    const initial = await center(message);
    await drag(page, row, 96, 0);
    await expect(row).toHaveAttribute("data-position", "116");
    await expect
      .poll(async () => Math.abs((await center(message))[0] - initial[0] - 116))
      .toBeLessThan(2);
    await frame.getByLabel("Mark unread").click();
    await expect(message.locator("i")).toHaveCount(1);
    await page.waitForTimeout(450);
    await drag(page, row, -32, 0);
    await expect(row).toHaveAttribute("data-position", "0");
    await drag(page, row, -104, 0);
    await expect(row).toHaveAttribute("data-position", "-116");
    await frame.getByLabel("Remove message").click();
    await expect(frame.locator(".swipe-mail")).toHaveCount(2);
    await frame.getByRole("button", { name: "Restore 1" }).click();
    await expect(frame.locator(".swipe-mail")).toHaveCount(3);
    await message.press("ArrowLeft");
    await message.press("Escape");
    await expect(row).toHaveAttribute("data-position", "0");
  },
  "slider/rep-live-jakub-radius": async (page, frame) => {
    const values = async () =>
      frame.locator("input").evaluateAll((nodes) => nodes.map((input) => input.valueAsNumber));
    const [outer, inner, padding] = await frame.getByRole("slider").all();
    assert.deepEqual(await values(), [20, 12, 8]);
    await outer.press("Home");
    assert.deepEqual(await values(), [4, 2, 2]);
    await outer.press("End");
    assert.deepEqual(await values(), [64, 40, 24]);
    await inner.press("Home");
    assert.deepEqual(await values(), [26, 2, 24]);
    await padding.press("Home");
    assert.deepEqual(await values(), [4, 2, 2]);
    await expect(frame.locator(".outer-radius")).toHaveCSS("border-top-left-radius", "4px");
  },
  "input/rep-live-jakub-wrap": async (page, frame) => {
    const measure = frame.locator(".wrap-measure");
    const breaks = await measure.locator("strong").evaluateAll((nodes) =>
      nodes.map((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()].map((rect) => Math.round(rect.width));
      }),
    );
    assert.notDeepEqual(breaks[0], breaks[1]);
    await frame.getByLabel("Width", { exact: true }).press("End");
    await expect(frame.locator("output")).toHaveText("300px");
    await frame.getByRole("button", { name: "Hide guides" }).click();
    await expect(frame.locator(".wrap-columns")).toHaveAttribute("data-guides", "false");
    await frame.getByLabel("Edit headline").click();
    const input = frame.getByLabel("Headline", { exact: true });
    await input.fill("Let a title find its rhythm");
    await input.press("Enter");
    await expect(measure.locator("strong")).toHaveText([
      "Let a title find its rhythm",
      "Let a title find its rhythm",
    ]);
  },
});
