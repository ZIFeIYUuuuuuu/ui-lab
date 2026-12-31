import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { verify, drag } from "./browser.mjs";

async function controlsFit(frame) {
  const outside = await frame.locator(".instrument").evaluate((panel) => {
    const bounds = panel.getBoundingClientRect();
    return [...panel.querySelectorAll("button,[role=spinbutton],[data-slot=slider-control]")]
      .filter((control) => {
        const rect = control.getBoundingClientRect();
        return (
          rect.left < bounds.left - 1 ||
          rect.right > bounds.right + 1 ||
          rect.top < bounds.top - 1 ||
          rect.bottom > bounds.bottom + 1
        );
      })
      .map((control) => control.ariaLabel || control.innerText);
  });
  assert.deepEqual(outside, []);
}

await verify({
  "slider/au-needle": async (page, frame) => {
    await controlsFit(frame);
    const gain = frame.getByRole("spinbutton", { name: "Gain" });
    await gain.press("End");
    await expect(gain).toHaveAttribute("aria-valuenow", "100");
    await expect(frame.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
    await gain.press("Home");
    await expect(frame.locator("output")).toContainText("0%");
    await gain.press("ArrowUp");
    await expect(gain).toHaveAttribute("aria-valuenow", "1");
  },
  "select/au-rotary": async (page, frame) => {
    await controlsFit(frame);
    const input = frame.getByRole("slider");
    await input.press("ArrowRight");
    await expect(frame.locator("output")).toHaveText("70 mm");
    await input.press("End");
    await expect(frame.locator("output")).toHaveText("135 mm");
    await input.press("Home");
    await expect(frame.locator("output")).toHaveText("14 mm");
  },
  "input/au-countdown": async (page, frame) => {
    await controlsFit(frame);
    const input = frame.locator('input[aria-label="Duration in seconds"]');
    await input.fill("3");
    await input.press("Enter");
    const readout = frame.locator("output");
    await expect(readout).toHaveText("00:03");
    await frame.getByLabel("Start", { exact: true }).click();
    await expect(readout).toHaveText("00:02", { timeout: 2200 });
    await frame.getByLabel("Pause", { exact: true }).click();
    await page.waitForTimeout(1150);
    await expect(readout).toHaveText("00:02");
    await frame.getByLabel("Reset", { exact: true }).click();
    await expect(readout).toHaveText("00:03");
    await frame.getByLabel("Decrease").click();
    await expect(readout).toHaveText("00:02");
    await frame.getByLabel("Start", { exact: true }).click();
    await expect(readout).toHaveText("00:00", { timeout: 3500 });
    await expect(frame.getByLabel("Start", { exact: true })).toBeEnabled();
  },
  "slider/au-faders": async (page, frame) => {
    await controlsFit(frame);
    const sliders = frame.getByRole("slider");
    const left = sliders.first();
    const right = sliders.last();
    await left.press("ArrowUp");
    await expect(left).toHaveValue("74");
    await expect(right).toHaveValue("42");
    await frame.getByLabel("Link", { exact: true }).click();
    await expect(right).toHaveValue("74");
    await drag(page, frame.locator("[data-slot=slider-thumb]").last(), 0, 32);
    await expect(right).not.toHaveValue("74");
    assert.equal(await left.inputValue(), await right.inputValue());
  },
  "toggle/au-light-bank": async (page, frame) => {
    await controlsFit(frame);
    const output = frame.locator("output");
    await frame.getByLabel("Red on").click();
    await expect(output).toHaveText("#FFFFFF");
    await frame.getByLabel("Green off").click();
    await expect(output).toHaveText("#FF00FF");
    await frame.getByLabel("Blue off").press("Space");
    await expect(output).toHaveText("#FF0000");
  },
  "select/au-world-clock": async (page, frame) => {
    await controlsFit(frame);
    const selector = frame.getByRole("spinbutton");
    await selector.press("ArrowDown");
    await expect(frame.locator(".well span.engraved")).toHaveText("London");
    const date = await page.evaluate(() =>
      new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "Europe/London",
      }).format(new Date()),
    );
    await expect(frame.locator("output")).toHaveText(date);
    await selector.press("ArrowUp");
    await expect(frame.locator(".well span.engraved")).toHaveText("Tokyo");
    await selector.press("ArrowDown");
    await selector.press("ArrowDown");
    await expect(frame.locator(".well span.engraved")).toHaveText("New York");
    await selector.press("Home");
    await expect(frame.locator(".well span.engraved")).toHaveText("Paris");
  },
});
