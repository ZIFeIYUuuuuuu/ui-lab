import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { verify, center, drag } from "./browser.mjs";

await verify({
  "data-list/rep-live-fullcalendar-resources": async (page, frame, mode) => {
    const event = frame.getByRole("button", { name: /^Training,/ });
    const timeline = frame.locator(".time-day").first();
    const unit = (await timeline.boundingBox()).width / 24;
    const rowHeight = (await frame.locator('[data-room="Auditorium B"]').boundingBox()).height;
    await expect(event).toHaveAttribute("data-start", "2");
    const [left, top] = await center(event);
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.mouse.move(left + unit * 2.11, top + rowHeight, { steps: 10 });
    const ghost = frame.locator('[data-room="Auditorium C"] .booking-ghost');
    await expect(ghost).toHaveText("Training");
    const landing = await ghost.boundingBox();
    await expect(event).toHaveAttribute("data-previewing", "true");
    await page.mouse.up();
    await expect(ghost).toHaveCount(0);
    await expect(event).toHaveAccessibleName(/Auditorium C/);
    await expect(event).toHaveAttribute("data-start", "4");
    const settled = await event.boundingBox();
    assert(Math.abs(landing.x - settled.x) < 1);
    const adjacent = frame
      .locator('[data-room="Auditorium C"] .booking')
      .filter({ hasText: "Workshop" });
    const adjacentBox = await adjacent.boundingBox();
    assert(
      settled.y + settled.height <= adjacentBox.y || settled.y >= adjacentBox.y + adjacentBox.height,
    );
    await drag(page, event.locator(".booking-grip"), unit, 0);
    await expect(event).toHaveAttribute("data-length", "7");
    await event.press("Shift+ArrowLeft");
    await expect(event).toHaveAttribute("data-length", "6");
    await event.press("ArrowUp");
    await expect(event).toHaveAccessibleName(/Auditorium B/);
    await event.press("ArrowLeft");
    await expect(event).toHaveAttribute("data-start", "3");
    await event.click();
    const editor = frame.getByRole("dialog");
    await expect(editor).toBeVisible();
    await editor.getByLabel("Title").fill("Studio training");
    await editor.getByRole("button", { name: "Save" }).click();
    const renamed = frame.getByRole("button", { name: /^Studio training,/ });
    await expect(renamed).toBeVisible();
    const building = frame.getByRole("button", { name: "460 Bryant" });
    await building.click();
    await expect(renamed).toHaveCount(0);
    await expect(frame.locator('[data-room="Studio E"]')).toBeVisible();
    await building.click();
    await expect(renamed).toBeVisible();
    await frame.getByRole("button", { name: "Next period" }).click();
    await expect(renamed).toHaveCount(0);
    await frame.getByRole("button", { name: "Previous period" }).click();
    await expect(renamed).toBeVisible();
    await frame.getByRole("button", { name: "Week", exact: true }).click();
    await expect(frame.locator(".time-day")).toHaveCount(7);
    await expect(renamed).toBeVisible();
    await frame.getByRole("button", { name: "Day", exact: true }).click();
    await frame.getByRole("button", { name: "Add event" }).click();
    await expect(editor.getByRole("button", { name: "Save" })).toBeDisabled();
    await editor.getByLabel("Title").fill("Calibration");
    await editor.getByLabel("Room").selectOption("Auditorium B");
    await editor.getByLabel("From").selectOption("2");
    await editor.getByLabel("Until").selectOption("6");
    await editor.getByRole("button", { name: "Save" }).click();
    const created = frame.getByRole("button", { name: /^Calibration,/ });
    await expect(created).toHaveAttribute("data-length", "4");
    if (mode === "narrow") await created.tap();
    else await created.press("Enter");
    await expect(editor).toBeVisible();
    await editor.getByRole("button", { name: "Delete event" }).click();
    await expect(created).toHaveCount(0);
    await renamed.click();
    await editor.getByLabel("Title").fill("Discard");
    await editor.getByLabel("Title").press("Escape");
    await expect(editor).toHaveCount(0);
    await expect(renamed).toBeVisible();
  },
});
