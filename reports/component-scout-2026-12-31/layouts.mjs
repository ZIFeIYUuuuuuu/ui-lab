import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { verify, center } from "./browser.mjs";

await verify({
  "gallery/ul-bookshelf": async (page, frame, mode) => {
    const spine = frame.getByRole("button", { name: /Read The Small Hours/ });
    await spine.click();
    const book = frame.locator(".bookshelf-rise");
    await expect(book).toBeVisible();
    await expect(frame.getByLabel("Next page")).toBeVisible();
    const prior = await book.innerText();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => book.innerText()).not.toBe(prior);
    await page.waitForTimeout(mode === "narrow" ? 120 : 1200);
    await page.keyboard.press("Escape");
    await expect(spine).toBeVisible();
    await page.waitForTimeout(mode === "narrow" ? 80 : 830);
  },
  "card/ul-task-card": async (page, frame) => {
    const open = frame.getByRole("button", { name: "Design System" });
    await open.click();
    const tasks = frame.getByRole("checkbox");
    await expect(tasks).toHaveCount(4);
    await frame.getByRole("combobox").first().selectOption({ label: "High" });
    for (let index = 0; index < 4; index++) await tasks.nth(index).click();
    await expect(frame.getByRole("combobox").last()).toHaveValue("Done");
    await tasks.first().click();
    await expect(frame.getByRole("combobox").last()).toHaveValue("In Progress");
    await open.click();
    const progress = frame.getByRole("progressbar");
    await expect(progress).toHaveCount(1);
    await expect(progress).toHaveAttribute("aria-valuenow", "3");
    await expect(progress).toHaveAttribute("aria-valuemax", "4");
  },
  "card/ul-confidential-folder": async (page, frame) => {
    const toggle = frame.getByRole("button", { name: /Field notes folder/ });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.waitForTimeout(1250);
  },
  "gallery/ul-liquid-index": async (page, frame) => {
    const paper = frame.getByRole("button", { name: /Proofing/ });
    await paper.click();
    await expect(paper).toHaveAttribute("aria-pressed", "true");
    await expect(frame.locator('img[src*="1618005182384"]')).toBeVisible();
    await frame.getByRole("button", { name: /Darkroom/ }).press("Enter");
    await expect(frame.locator('img[src*="1557672172"]')).toBeVisible();
  },
  "gallery/ul-memory-card-stack": async (page, frame) => {
    const start = frame.getByRole("button", { name: "Start" });
    await start.click();
    const next = frame.getByLabel("Next memory");
    await expect(next).toBeVisible();
    await page.waitForTimeout(860);
    await next.click();
    await expect(frame.getByText("Jul 10, 2022", { exact: true })).toBeVisible();
    await page.waitForTimeout(580);
    await frame.getByLabel("Previous memory").click();
    await expect(frame.getByText("Jul 9, 2022", { exact: true })).toBeVisible();
    await frame.getByLabel("Close and return to the deck").click();
    await expect(start).toBeVisible();
  },
  "tabs/ul-vertical-tabs": async (page, frame) => {
    await frame.getByLabel("Next", { exact: true }).click();
    await expect(frame.getByAltText("Framer Development")).toBeVisible();
    await frame.getByLabel("Previous", { exact: true }).click();
    await expect(frame.getByAltText("Web Design")).toBeVisible();
    await frame.getByRole("button", { name: /Branding/ }).click();
    await expect(frame.getByAltText("Branding")).toBeVisible();
  },
  "navigation/ul-capsule-dock": async (page, frame) => {
    const chat = frame.getByLabel("Chat", { exact: true });
    await chat.hover();
    await expect(frame.getByText("Chat", { exact: true })).toBeVisible();
    await chat.click();
    await expect(chat).toHaveAttribute("aria-pressed", "true");
    await frame.getByLabel("Share", { exact: true }).press("Enter");
    await expect(chat).toHaveAttribute("aria-pressed", "false");
  },
  "button/ul-analog-stick": async (page, frame, mode) => {
    const stick = frame.locator(".row");
    const handle = frame.locator(".button-wrapper");
    if (mode !== "narrow") {
      await frame.locator(".t1").hover();
      await expect(handle).not.toHaveCSS("transform", "none");
    }
    await stick.focus();
    await page.keyboard.down("ArrowLeft");
    await expect(stick).toHaveAttribute("data-direction", "left");
    await page.keyboard.up("ArrowLeft");
    await expect(stick).not.toHaveAttribute("data-direction", "left");
    const [left, top] = await center(stick);
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.mouse.move(left + 60, top);
    await expect(stick).toHaveAttribute("data-direction", "right");
    await page.mouse.up();
  },
  "gallery/ul-overlapping-slider": async (page, frame) => {
    const previous = frame.getByLabel("Previous", { exact: true });
    await expect(previous).toBeDisabled();
    await frame.getByLabel("Next", { exact: true }).click();
    await expect(previous).toBeEnabled();
    await page.waitForTimeout(470);
    await previous.click();
    await expect(previous).toBeDisabled();
    await page.waitForTimeout(470);
    const follow = frame.getByRole("button", { name: "Follow", exact: true }).first();
    await follow.click();
    await expect(frame.getByRole("button", { name: "Following" })).toBeVisible();
    const track = frame.locator(".cursor-grab").first();
    const [left, top] = await center(track);
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.mouse.move(left - 152, top, { steps: 10 });
    await page.mouse.up();
    await expect(previous).toBeEnabled();
  },
  "toolbar/ul-dynamic-toolbar": async (page, frame) => {
    const more = frame.getByLabel("More tools");
    const archive = frame.getByRole("button", { name: "Archive" });
    await more.click();
    await archive.click();
    await expect(archive).toHaveAttribute("aria-pressed", "true");
    await frame.getByLabel("Previous tools").click();
    const messages = frame.getByRole("button", { name: "Messages" });
    await messages.click();
    await expect(messages).toHaveAttribute("aria-pressed", "true");
  },
});
