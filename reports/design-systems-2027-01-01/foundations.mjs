import { expect } from "@playwright/test";
import assert from "node:assert/strict";
import { verify, drag } from "../component-scout-2026-12-31/browser.mjs";
const button = (frame, name) => frame.getByRole("button", { name, exact: true });
await verify({
  "gallery/ds-apple-safe-areas": async (page, frame) => {
    const shell = frame.locator(".device");
    const before = await shell.boundingBox();
    await button(frame, "Rotate viewport").click();
    const after = await shell.boundingBox();
    assert(before.width > before.height && after.width < after.height);
    await button(frame, "Safe area").click();
    await expect(frame.locator(".safe-content")).toHaveAttribute("data-guides", "false");
    await button(frame, "Favorite").click();
    await button(frame, "Next photograph").click();
    await expect(shell).toHaveAttribute("aria-label", "Blue lagoon");
    await button(frame, "Previous photograph").click();
    await expect(button(frame, "Favorite")).toHaveAttribute("aria-pressed", "true");
  },
  "navigation/ds-material-list-detail": async (page, frame) => {
    await button(frame, "Reading order").click();
    await button(frame, "Pin note").click();
    await button(frame, "Compact").click();
    await expect(frame.locator(".note-list")).toHaveCount(0);
    await button(frame, "Back to notes").click();
    await button(frame, "Reading order").click();
    await expect(button(frame, "Pin note")).toHaveAttribute("aria-pressed", "true");
    await button(frame, "Expanded").click();
    await expect(frame.locator(".note-detail h2")).toHaveText("Reading order");
    await expect(frame.locator(".note-list")).toBeVisible();
  },
  "toolbar/ds-fluent-optical-spacing": async (page, frame) => {
    const text = button(frame, "Team").locator("span");
    const before = await text.boundingBox();
    for (const amount of [10, 6, 2]) {
      await button(frame, amount + "px").click();
      assert(Math.abs(before.x - (await text.boundingBox()).x) < 0.5);
      await expect(frame.locator("output")).toHaveText(amount + "px + " + (12 - amount) + "px = 12px");
    }
    await button(frame, "Team").click();
    await expect(button(frame, "Team")).toHaveAttribute("aria-pressed", "true");
  },
  "data-list/ds-carbon-density": async (page, frame) => {
    await frame.getByLabel("Rows").selectOption("12");
    await expect(frame.locator(".density-items").first()).toHaveCSS("row-gap", "12px");
    await frame.getByLabel("Groups").selectOption("160");
    await expect(frame.locator(".density-view")).toHaveCSS("row-gap", "160px");
    await button(frame, "Library").click();
    await expect(frame.locator(".density-items")).toHaveCount(1);
    await button(frame, "Library").click();
    await expect(frame.locator(".density-items")).toHaveCount(2);
  },
  "card/ds-atlassian-inset-bleed": async (page, frame) => {
    const card = frame.locator("article"),
      picture = card.locator("img");
    await frame.getByLabel("Inset").selectOption("300");
    await expect(card).toHaveCSS("padding-left", "24px");
    await expect(card.locator("header span")).toHaveText("space.300");
    await expect
      .poll(async () =>
        Math.round((await card.boundingBox()).width - (await picture.boundingBox()).width),
      )
      .toBe(0);
    const full = await picture.boundingBox();
    await button(frame, "Bleed").click();
    await expect.poll(async () => Math.round(full.width - (await picture.boundingBox()).width)).toBe(48);
  },
  "slider/ds-ant-grid-span": async (page, frame) => {
    const track = frame.locator(".col-track");
    const handle = frame.getByRole("slider");
    await drag(page, handle, (await track.boundingBox()).width / 4, 0);
    await expect(handle).toHaveAttribute("aria-valuenow", "13");
    await handle.press("ArrowRight");
    await expect(handle).toHaveAttribute("aria-valuenow", "14");
    await frame.getByLabel("Gutter").selectOption("32");
    await expect(frame.locator(".grid-row")).toHaveCSS("column-gap", "32px");
    await button(frame, "Reset").click();
    await expect(handle).toHaveAttribute("aria-valuenow", "7");
  },
});
