import { verify, center, drag } from "./browser.mjs";
import { expect } from "@playwright/test";
import assert from "node:assert/strict";

async function checkPanel(locator) {
  await expect(locator).toBeVisible();
  await expect
    .poll(() =>
      locator.evaluate((node) => {
        const bounds = node.getBoundingClientRect();
        return (
          bounds.top >= -1 &&
          bounds.left >= -1 &&
          bounds.bottom <= innerHeight + 1 &&
          bounds.right <= innerWidth + 1 &&
          bounds.height > 85
        );
      }),
    )
    .toBe(true);
}

await verify({
  "navigation/lg-tab-bar": async (page, frame) => {
    const saved = frame.getByRole("tab", { name: "Saved" });
    await saved.click();
    await expect(saved).toHaveAttribute("aria-selected", "true");
    await saved.press("ArrowRight");
    const profile = frame.getByRole("tab", { name: "Profile" });
    await expect(profile).toBeFocused();
    await profile.press("Enter");
    await expect(profile).toHaveAttribute("aria-selected", "true");
  },
  "select/lg-date-reel": async (page, frame) => {
    const minutes = frame.getByRole("spinbutton", { name: "minute" });
    await frame.getByRole("button", { name: "Monday, 9:00" }).click();
    await expect(frame.locator("p[aria-live]")).toContainText("Monday");
    await expect(minutes).toHaveAttribute("aria-valuenow", "0");
    await minutes.press("ArrowUp");
    await expect(minutes).not.toHaveAttribute("aria-valuenow", "0");
    await frame.getByRole("button", { name: "Tomorrow, 9:00" }).click();
    await expect(minutes).toHaveAttribute("aria-valuenow", "0");
  },
  "select/lg-city-select": async (page, frame) => {
    const button = frame.getByRole("combobox").first();
    await button.click();
    const list = frame.getByRole("listbox");
    await checkPanel(list);
    const query = frame.getByLabel("Search cities");
    await query.fill("Kyoto");
    const option = frame.getByRole("option", { name: "Kyoto" });
    await expect(option).toBeVisible();
    await expect(frame.getByRole("option")).toHaveCount(1);
    await option.click();
    await expect(button).toContainText("Kyoto");
    await expect(list).not.toBeVisible();
    await button.click();
    await page.keyboard.press("Escape");
    await expect(list).toHaveCount(0);
  },
  "popover-menu/lg-view-menu": async (page, frame) => {
    const trigger = frame.getByRole("button", { name: "View" });
    await trigger.click();
    const menu = frame.getByRole("menu");
    const closed = async () => {
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(menu).toHaveCount(0);
    };
    await checkPanel(menu);
    const sidebar = frame.getByRole("menuitemcheckbox", { name: "Sidebar" });
    await sidebar.click();
    await expect(sidebar).toHaveAttribute("aria-checked", "false");
    const sort = frame.getByRole("menuitemradio", { name: "Size" });
    await sort.click();
    if ((await trigger.getAttribute("aria-expanded")) === "true") await page.keyboard.press("Escape");
    await closed();
    await trigger.click();
    await expect(sort).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape");
    await closed();
  },
  "data-list/lg-accordion": async (page, frame) => {
    const panels = frame.locator('[data-slot="accordion-trigger"]');
    await expect(panels.first()).toHaveAttribute("aria-expanded", "true");
    await panels.nth(1).click();
    await expect(panels.nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(panels.first()).toHaveAttribute("aria-expanded", "false");
    await panels.nth(1).press("Space");
    await expect(panels.nth(1)).toHaveAttribute("aria-expanded", "false");
  },
  "gesture-physics/lg-slide": async (page, frame) => {
    const thumb = frame.locator('[data-glass-slide="thumb"]');
    const photo = frame.locator("figure img");
    const width = (await frame.locator('[data-glass-slide="track"]').boundingBox()).width;
    await drag(page, thumb, 12, 0);
    await page.waitForTimeout(550);
    await expect(photo).toHaveCSS("filter", "grayscale(1)");
    await drag(page, thumb, width - 40, 0);
    await expect(photo).toHaveCSS("filter", "none");
    await expect(frame.getByRole("slider")).toHaveAttribute("aria-label", "Slide for monochrome");
  },
  "input/lg-field": async (page, frame) => {
    const email = frame.locator('input[type="email"]');
    const button = frame.getByRole("button", { name: "Check format" });
    await button.click();
    await expect(
      frame.locator("span.rounded-full").filter({ hasText: "Enter an address." }),
    ).toBeVisible();
    await email.fill("incomplete");
    await email.press("Enter");
    await expect(
      frame.locator("span.rounded-full").filter({ hasText: "Check the email format." }),
    ).toBeVisible();
    await email.fill("hello@example.com");
    await email.press("Enter");
    await expect(frame.locator("output")).toHaveText("Valid format");
    await frame.getByLabel("Clear").click();
    await expect(email).toHaveValue("");
    await expect(frame.locator("output")).toHaveText("");
  },
  "toast/lg-stack": async (page, frame) => {
    const save = frame.locator("button[aria-pressed]");
    await save.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await frame.getByRole("button", { name: "Undo" }).click();
    await expect(save).toHaveAttribute("aria-pressed", "false");
  },
  "gallery/lg-carousel": async (page, frame) => {
    const slide = frame.getByRole("tab", { name: "Slide 4" });
    await slide.click();
    await expect(slide).toHaveAttribute("aria-selected", "true");
    const play = frame.getByLabel("Start slide rotation");
    await play.click();
    const pause = frame.getByLabel("Pause slide rotation");
    await pause.click();
    await expect(play).toBeVisible();
    const region = frame.locator('[data-slot="carousel-viewport"]');
    const [left, top] = await center(region);
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.mouse.move(left - 128, top, { steps: 10 });
    await page.mouse.up();
    await expect(slide).not.toHaveAttribute("aria-selected", "true");
    assert((await frame.getByRole("tab").count()) === 5);
  },
});
