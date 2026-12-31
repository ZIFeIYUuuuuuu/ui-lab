import { verify, center, drag } from "./browser.mjs";
import { expect } from "@playwright/test";
import assert from "node:assert/strict";

const part = (frame, name) => frame.locator('[data-slot="' + name + '"]');
async function toggle(button) {
  const previous = await button.getAttribute("aria-pressed");
  assert(["true", "false"].includes(previous));
  await button.press("Space");
  await expect(button).toHaveAttribute("aria-pressed", String(previous === "false"));
  await button.press("Space");
  await expect(button).toHaveAttribute("aria-pressed", previous);
}

await verify({
  "signature-micro/uc-cat-lettering": async (page, frame) => {
    const key = frame.getByLabel("Scratch the P", { exact: true });
    const marks = part(frame, "cat-lettering-letter").first().locator("path");
    const start = await marks.count();
    await key.click();
    await expect.poll(() => marks.count()).toBeGreaterThan(start);
    await key.press("ArrowRight");
    await expect(frame.getByLabel("Scratch the R", { exact: true })).toBeFocused();
  },
  "toolbar/uc-lighting-console": async (page, frame) => {
    await toggle(frame.getByLabel("Blackout", { exact: true }));
    await frame.getByRole("tab", { name: "Page 2, gels" }).click();
    await expect(frame.getByRole("tab", { name: "Page 2, gels" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const fader = frame.getByLabel("Channel 01 gel", { exact: true });
    const initial = await fader.inputValue();
    await fader.press(Number(initial) > 0 ? "Home" : "End");
    await expect(fader).not.toHaveValue(initial);
    await frame.getByRole("tab", { name: "Page 1, levels" }).click();
    await expect(frame.getByLabel("Channel 01 level", { exact: true })).toHaveCount(1);
  },
  "generative-canvas/uc-wireframe-ziggurats": async (page, frame) => {
    const tower = part(frame, "wireframe-ziggurat").first();
    await tower.waitFor();
    await toggle(tower);
    const canvas = frame.locator("canvas");
    const before = await canvas.evaluate((el) => el.toDataURL());
    await drag(page, part(frame, "wireframe-ziggurats"), 47, 20);
    await expect.poll(() => canvas.evaluate((el) => el.toDataURL())).not.toBe(before);
  },
  "slider/uc-vibe-dial": async (page, frame) => {
    const dial = part(frame, "vibe-dial");
    const wheel = dial.locator(":scope > div").first();
    const start = await dial.innerText();
    await drag(page, wheel, 0, -40);
    await expect.poll(() => dial.innerText()).not.toBe(start);
    await drag(page, wheel, 0, 40);
    await expect(dial).toHaveText(start, { useInnerText: true });
  },
  "button/uc-glass-capsule-button": async (page, frame) => {
    const button = part(frame, "glass-capsule-button");
    await expect(button).toHaveAttribute("data-status", "idle");
    await button.click();
    await expect(button).toHaveAttribute("data-status", "running");
    await expect(button).toHaveAttribute("data-status", "done");
  },
  "card/uc-dither-book": async (page, frame) => {
    const button = part(frame, "dither-book-toggle");
    await toggle(button);
    await button.press("ArrowRight");
    await button.press("Home");
    await expect(part(frame, "dither-book-cover")).toBeVisible();
  },
  "slider/uc-eye-tuner": async (page, frame) => {
    const input = frame.getByLabel("Frequency", { exact: true });
    const before = await input.inputValue();
    await input.press("PageUp");
    await expect.poll(() => input.inputValue()).not.toBe(before);
    await input.press("Home");
    await expect(input).toHaveValue(await input.getAttribute("min"));
  },
  "signature-micro/uc-terminal-disintegrate": async (page, frame) => {
    const display = frame.getByRole("slider");
    await display.press("End");
    await expect(display).toHaveAttribute("aria-valuenow", "100");
    await display.press("Home");
    await expect(display).toHaveAttribute("aria-valuenow", "0");
  },
  "cursor-pointer/uc-paper-roll": async (page, frame) => {
    const canvas = part(frame, "paper-roll").locator("canvas");
    await canvas.waitFor();
    await page.waitForTimeout(700);
    await canvas.click();
    await page.waitForTimeout(400);
    const paused = await canvas.screenshot();
    await canvas.click();
    await drag(page, canvas, 74, -44);
    await page.waitForTimeout(650);
    assert(!paused.equals(await canvas.screenshot()), "Paper roll did not change");
  },
  "shared-transition/uc-coffee-label": async (page, frame) => {
    const origin = frame.getByRole("radio", { name: "Coorg" });
    await origin.click();
    await expect(origin).toHaveAttribute("aria-checked", "true");
    await origin.press("ArrowRight");
    await expect(frame.getByRole("radio", { name: "Chikmagalur" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(
      frame.locator("body").evaluate(() => document.fonts.check("600 16px Eczar", "कॉफ़ी")),
    ).resolves.toBe(true);
  },
  "card/uc-oracle-card": async (page, frame) => {
    const deck = part(frame, "oracle-card-deck");
    const reading = frame.locator("p[aria-live]");
    const before = await reading.textContent();
    await deck.click();
    await expect.poll(() => reading.textContent()).not.toBe(before);
    const after = await reading.textContent();
    await deck.press("ArrowRight");
    await expect.poll(() => reading.textContent()).not.toBe(after);
  },
  "hero/uc-mars-poster": async (page, frame) => {
    const selected = frame.locator("[role=radio][aria-checked=true]");
    const before = await selected.getAttribute("aria-label");
    await frame.getByLabel("Next landing site").click();
    await expect(selected).not.toHaveAttribute("aria-label", before);
    await expect(part(frame, "mars-globe").locator("canvas")).toBeVisible();
  },
  "generative-canvas/uc-chibi-plants": async (page, frame) => {
    const canvas = part(frame, "chibi-plants").locator("canvas");
    const [left, top] = await center(canvas);
    await page.mouse.move(left, top);
    await expect(canvas).toHaveCSS("cursor", "grab", { timeout: 9000 });
    await page.mouse.down();
    await page.mouse.move(left + 40, top - 35, { steps: 5 });
    await expect(canvas).toHaveCSS("cursor", "grabbing");
    await page.mouse.up();
    await expect(canvas).not.toHaveCSS("cursor", "grabbing");
  },
});
