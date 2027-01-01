import { expect } from "@playwright/test";
import assert from "node:assert/strict";
import { verify } from "./browser.mjs";

await verify({
  "shared-transition/rep-live-emil-trash": async (page, frame, mode) => {
    const photos = frame.locator(".toss-photo");
    const trash = frame.getByRole("button", { name: "Trash", exact: true });
    await photos.first().click();
    await photos.nth(2).click();
    await trash.click();
    const confirm = frame.getByRole("button", { name: "Trash 2 Photos" });
    await expect(confirm).toBeVisible();
    await page.waitForTimeout(mode === "narrow" ? 50 : 600);
    const bin = await frame.locator(".toss-rim").boundingBox();
    const card = await photos.first().boundingBox();
    assert(card.x >= bin.x - 4 && card.x + card.width < bin.x + bin.width + 4);
    await confirm.press("Escape");
    await expect(trash).toBeVisible();
    await expect(photos.first()).toHaveAttribute("aria-pressed", "true");
    await trash.click();
    await confirm.click();
    await expect(photos).toHaveCount(2);
    await frame.getByRole("button", { name: "Restore 2" }).click();
    await expect(photos).toHaveCount(4);
    await expect(photos.first()).toHaveAttribute("aria-pressed", "false");
  },
  "signature-micro/rep-live-emil-morph": async (page, frame, mode) => {
    const stage = frame.locator(".type-stage");
    const initial = frame.getByLabel("Initial", { exact: true });
    const final = frame.getByLabel("Final", { exact: true });
    const word = frame.locator(".type-word");
    if (mode !== "narrow") {
      await expect(word).toHaveAttribute("aria-label", "Code", { timeout: 3200 });
      await stage.click();
      await expect(stage).toHaveAttribute("aria-label", "Resume morphing");
    }
    await initial.fill("Book🌜");
    await final.fill("Boom👩‍🚀");
    await expect(word).toHaveText("Boom👩‍🚀");
    await expect(word.locator("span")).toHaveCount(5);
    const first = await word.locator("span").first().elementHandle();
    await final.press("Enter");
    await expect(word).toHaveText("Book🌜");
    assert(await first.evaluate((node) => node.isConnected && node.textContent === "B"));
    await stage.click();
    if (mode === "narrow") await expect(word).toHaveText("Boom👩‍🚀");
  },
  "signature-micro/rep-live-emil-coin": async (page, frame, mode) => {
    const button = frame.locator(".coin-flip");
    const spin = frame.locator(".coin-turn");
    const transform = () => spin.evaluate((node) => getComputedStyle(node).transform);
    if (mode === "narrow") {
      const start = await transform();
      await button.click();
      assert.notEqual(await transform(), start);
    } else {
      await button.click();
      await expect(spin).toHaveCSS("animation-play-state", "paused");
      await page.waitForTimeout(100);
      const frozen = await transform();
      await page.waitForTimeout(180);
      assert.equal(await transform(), frozen);
      await button.press("Space");
      await expect.poll(transform).not.toBe(frozen);
    }
  },
});
