import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { verify, center, drag } from "./browser.mjs";

const part = (frame, name) => frame.locator('[data-slot="' + name + '"]');

await verify({
  "gesture-physics/uc-jiggle-mode": async (page, frame) => {
    const grid = part(frame, "jiggle-mode-grid");
    const messages = grid.getByText("Messages", { exact: true });
    const [left, top] = await center(grid.locator(":scope > div").first());
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.waitForTimeout(570);
    await page.mouse.up();
    const remove = frame.getByLabel("Remove Messages", { exact: true });
    await expect(remove).toBeVisible();
    const cell = grid.locator(":scope > div").first();
    await drag(page, cell, (await cell.boundingBox()).width * 2, 0);
    await expect(cell).not.toContainText("Messages");
    await remove.press("Enter");
    await expect(messages).toHaveCount(0);
    await part(frame, "jiggle-mode-done").click();
    await expect(part(frame, "jiggle-mode-remove")).toHaveCount(0);
  },
  "gesture-physics/uc-pip-window": async (page, frame) => {
    const window = part(frame, "pip-window-player");
    const [left, top] = await center(window);
    const size = await part(frame, "pip-window").boundingBox();
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.mouse.move(left - size.width * 0.55, top - size.height * 0.57, { steps: 12 });
    await page.waitForTimeout(180);
    const [heldLeft, heldTop] = await center(window);
    assert(
      Math.abs(left - heldLeft - size.width * 0.55) < 3,
      "Pointer and window diverged horizontally",
    );
    assert(Math.abs(top - heldTop - size.height * 0.57) < 3, "Pointer and window diverged vertically");
    await page.mouse.up();
    await page.waitForTimeout(800);
    const [newLeft, newTop] = await center(window);
    assert(
      newLeft < left - 10 || newTop < top - 10,
      "Window did not snap away from its original corner",
    );
    const direction = newLeft < size.x + size.width / 2 ? -1 : 1;
    await drag(page, window, direction * size.width * 0.45, 0);
    await expect(window).toHaveAttribute("aria-label", "Restore call");
    await window.press("Enter");
    await expect(window).toHaveAttribute("aria-label", "Move call window");
  },
  "shared-transition/uc-predictive-back": async (page, frame) => {
    const scene = part(frame, "predictive-back");
    const detail = part(frame, "predictive-back-detail");
    const bounds = await scene.boundingBox();
    for (const portion of [0.035, 0.78]) {
      await page.mouse.move(bounds.x + 4, bounds.y + bounds.height * 0.54);
      await page.mouse.down();
      await page.mouse.move(bounds.x + bounds.width * portion, bounds.y + bounds.height * 0.54, {
        steps: 9,
      });
      await page.waitForTimeout(130);
      await page.mouse.up();
      await page.waitForTimeout(580);
      await expect(detail).toHaveAttribute("aria-hidden", String(portion > 0.5));
    }
    await part(frame, "predictive-back-item").first().click();
    await expect(detail).toHaveAttribute("aria-hidden", "false");
  },
  "popover-menu/uc-context-menu-peek": async (page, frame) => {
    const entry = part(frame, "context-menu-peek-message").first();
    const menu = part(frame, "context-menu-peek-menu");
    await entry.click({ delay: 550 });
    await expect(menu).toBeVisible();
    await part(frame, "context-menu-peek-item").first().click();
    await expect(menu).toHaveCount(0);
  },
  "shared-transition/uc-screenshot-capture": async (page, frame) => {
    const thumbnail = part(frame, "screenshot-capture-thumbnail");
    const stage = part(frame, "screenshot-capture-surface");
    await part(frame, "screenshot-capture-trigger").click();
    await expect(thumbnail).toBeVisible();
    await page.waitForTimeout(820);
    assert((await thumbnail.boundingBox()).width < (await stage.boundingBox()).width * 0.45);
    const direction = (await center(thumbnail))[0] < (await center(stage))[0] ? -1 : 1;
    await drag(page, thumbnail, direction * 115, 0);
    await expect(thumbnail).toHaveCount(0);
  },
  "card/uc-widget-stack": async (page, frame) => {
    const stack = part(frame, "widget-stack");
    await frame.getByLabel("Show Calendar").click();
    await expect(stack).not.toContainText("Kyoto");
    await frame.getByLabel("Show Weather").click();
    await expect(stack).toContainText("Kyoto");
    await page.waitForTimeout(620);
    await drag(page, stack.getByText("Kyoto", { exact: true }), 0, -80);
    await expect(stack).not.toContainText("Kyoto");
  },
  "input/uc-glass-search": async (page, frame) => {
    const input = frame.locator("input[aria-label=Search]");
    await input.click();
    await input.fill("night");
    const results = part(frame, "glass-search-panel");
    await expect(results).toContainText(/Night train/i);
    await expect(results).not.toContainText("New note");
    await frame.getByLabel("Clear search").click();
    await expect(input).toHaveValue("");
  },
  "data-list/uc-gooey-chart": async (page, frame) => {
    const rows = part(frame, "gooey-chart-row");
    const first = rows.first().getByRole("button");
    await first.click();
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await rows.nth(2).getByRole("button").click();
    await expect(first).toHaveAttribute("aria-pressed", "false");
    await expect(rows.nth(2)).toHaveAttribute("data-highlighted", "");
    await drag(page, part(frame, "gooey-chart-stage"), 35, 18);
  },
  "button/uc-playful-icons": async (page, frame) => {
    const icons = part(frame, "playful-icon");
    assert.equal(await icons.count(), 8);
    for (const name of ["Like", "Favorite", "Night mode"]) {
      const button = frame.getByLabel(name, { exact: true });
      const before = await button.getAttribute("aria-pressed");
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", String(before !== "true"));
      await button.press("Space");
      await expect(button).toHaveAttribute("aria-pressed", before);
    }
  },
  "popover-menu/uc-radial-dial-menu": async (page, frame) => {
    const tasks = frame.getByRole("tab", { name: "Tasks" });
    await tasks.click();
    const panel = part(frame, "radial-dial-menu-panel");
    await expect(panel).toBeVisible();
    const entry = part(frame, "radial-dial-menu-entry").last();
    await entry.click();
    await expect(entry).toHaveAttribute("aria-checked", "true");
    await entry.press("Escape");
    await expect(panel).toHaveCount(0);
  },
});
