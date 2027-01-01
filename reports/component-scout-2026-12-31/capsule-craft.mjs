import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { verify, center, drag } from "./browser.mjs";

const slot = (name) => '[data-slot="' + name + '"]';
const time = (frame) => frame.locator('input[type="range"]').first();

await verify({
  "card/uc-cloth-book": async (page, frame, mode) => {
    const press = frame.getByLabel("Hold to stamp the foil");
    await press.waitFor();
    await page.waitForTimeout(350);
    await press.press("Space");
    if (mode !== "narrow") {
      const coverage = frame.locator("output");
      await expect(coverage).not.toHaveText("Foil coverage 100%", { timeout: 8500 });
      await expect(coverage).toHaveText(/Foil coverage [1-9]\d?%/);
    }
    const [left, top] = await center(press);
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.waitForTimeout(mode === "narrow" ? 500 : 1750);
    await page.mouse.up();
    await expect(press).toBeVisible();
    await expect(frame.locator(slot("cloth-book-canvas"))).toBeVisible();
  },
  "gesture-physics/uc-drafting-ruler": async (page, frame) => {
    const ruler = frame.getByRole("button", { name: "Ruler", exact: true });
    const before = await ruler.boundingBox();
    await drag(page, ruler, 0, -38);
    await expect.poll(async () => (await ruler.boundingBox()).y).toBeLessThan(before.y - 10);
    const edge = frame.getByLabel("Pencil on the centimetre edge");
    const erase = frame.getByRole("button", { name: "Erase the 4.0 cm line", exact: true });
    await expect(erase).toHaveCount(0);
    await edge.press("Home");
    await edge.press("Enter");
    for (let count = 0; count < 4; count++) await edge.press("PageUp");
    await edge.press("Enter");
    await expect(erase).toBeVisible();
    assert(
      (await erase
        .locator("path")
        .first()
        .evaluate((path) => path.getTotalLength())) > 12,
    );
    await erase.press("Enter");
    await expect(erase).toHaveCount(0);
  },
  "slider/uc-tidal-shift": async (page, frame) => {
    const value = time(frame);
    const badge = frame.locator(slot("tidal-shift-badge"));
    const before = await value.inputValue();
    await badge.click();
    await expect.poll(() => value.inputValue()).not.toBe(before);
    await value.press("Home");
    await expect(value).toHaveValue("0");
    await value.press("ArrowRight");
    await expect(value).not.toHaveValue("0");
  },
  "slider/uc-spectrum-dial": async (page, frame) => {
    const input = time(frame);
    const before = await input.inputValue();
    const surface = frame.locator(slot("spectrum-dial-surface"));
    const bounds = await surface.boundingBox();
    await page.mouse.move(bounds.x + bounds.width * 0.5, bounds.y + bounds.height * 0.2);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width * 0.8, bounds.y + bounds.height * 0.5, { steps: 12 });
    await page.mouse.up();
    await expect.poll(() => input.inputValue()).not.toBe(before);
    await frame.getByLabel("Schedule", { exact: true }).click();
    await expect(frame.locator(slot("spectrum-dial-schedule"))).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(frame.locator(slot("spectrum-dial-schedule"))).toHaveCount(0);
  },
  "gesture-physics/uc-cross-stitch-floral": async (page, frame) => {
    const thread = frame.locator(slot("cross-stitch-floral-thread")).first();
    await thread.click();
    await expect(thread).toHaveAttribute("aria-pressed", "true");
    await thread.press("Space");
    await expect(thread).toHaveAttribute("aria-pressed", "false");
    const rose = frame.getByLabel("Unpick and restitch the rose");
    await rose.click();
    const canvas = frame.locator("canvas").first();
    assert(await canvas.evaluate((surface) => surface.width > 50 && surface.height > 50));
  },
  "card/uc-scratch-gift-card": async (page, frame, mode) => {
    const foil = frame.locator(slot("scratch-panel-foil"));
    const bounds = await foil.boundingBox();
    await page.mouse.move(bounds.x + 8, bounds.y + 12);
    await page.mouse.down();
    for (let line = 0; line < 6; line++) {
      await page.mouse.move(
        bounds.x + (line % 2 ? 0.04 : 0.96) * bounds.width,
        bounds.y + ((line + 1) * bounds.height) / 7,
        { steps: 10 },
      );
    }
    await page.mouse.up();
    const reset = frame.getByLabel("Reset foil");
    await expect(reset).toBeVisible();
    await reset.click();
    await expect(foil).toBeVisible();
    if (mode === "narrow") {
      await foil.press("Enter");
      await expect(reset).toBeVisible();
    }
  },
  "slider/uc-seek-filmstrip": async (page, frame) => {
    const toggle = frame.locator(slot("seek-filmstrip-playback"));
    if ((await toggle.innerText()) === "Pause") await toggle.click();
    await expect(toggle).toHaveText("Play");
    const track = frame.locator(slot("seek-filmstrip-timeline"));
    const bounds = await track.boundingBox();
    await page.mouse.move(bounds.x + 10, bounds.y + bounds.height / 2);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width * 0.75, bounds.y + bounds.height / 2, { steps: 8 });
    await expect(track.locator("svg").first()).toBeVisible();
    await page.mouse.up();
    await expect(frame.locator(slot("seek-filmstrip-controls"))).toContainText(/1[78]:/);
    await toggle.click();
    await expect(toggle).toHaveText("Pause");
  },
  "toolbar/uc-camera-keypad": async (page, frame) => {
    const view = frame.locator(slot("camera-keypad-viewfinder"));
    const before = await view.textContent();
    await frame.getByLabel("Pan right").click({ delay: 380 });
    await expect.poll(() => view.textContent()).not.toBe(before);
    await frame.getByRole("button", { name: "Snapshot" }).click();
    await expect(frame.locator(slot("camera-keypad-shot"))).toBeVisible();
    await frame.getByLabel("Recenter").click();
    await expect(view).toContainText("0.0°");
  },
  "gallery/uc-popup-book": async (page, frame) => {
    const city = frame.getByLabel("City", { exact: true });
    await expect(frame.locator("canvas")).toBeVisible();
    const current = Number(await city.inputValue());
    await frame.getByLabel("Next city").click();
    await expect(city).toHaveValue(String(current + 1));
    await frame.getByLabel("Previous city").click();
    await expect(city).toHaveValue(String(current));
  },
  "data-list/uc-ring-planner": async (page, frame) => {
    const april = frame.getByRole("tab", { name: "April" });
    await april.click();
    await expect(april).toHaveAttribute("aria-selected", "true");
    const march = frame.getByRole("tab", { name: "March" });
    await march.click();
    await expect(march).toHaveAttribute("aria-selected", "true");
    await expect(frame.locator(slot("ring-binder"))).toBeVisible();
  },
});
