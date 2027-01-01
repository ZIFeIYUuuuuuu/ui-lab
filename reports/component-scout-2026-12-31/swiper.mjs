import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { verify } from "./browser.mjs";

await verify({
  "gallery/rep-live-swiper-effects": async (page, frame, mode) => {
    const deck = frame.locator(".studio-deck");
    const area = frame.locator(".studio-stage");
    const selected = frame.locator('article[data-photo][aria-hidden="false"]');
    const effect = async (name) => {
      await frame.getByRole("button", { name, exact: true }).click();
      await expect(deck).toHaveAttribute("data-effect", name);
    };
    const photo = async (title) => {
      await expect(deck).toHaveAttribute("data-settled", "true");
      await expect(selected).toHaveAttribute("data-photo", title);
      assert(
        await frame.locator("article img").evaluateAll(async (images) => {
          await Promise.all(images.map((image) => image.decode()));
          return images.length > 0 && images.every((image) => image.naturalWidth > 0);
        }),
      );
    };
    const shot = async (key) => {
      if (mode !== "embed" && mode !== "card") return;
      await page.screenshot({
        path: new URL("captures/studio-" + mode + "-" + key + ".png", import.meta.url).pathname,
      });
    };
    const glide = async (from, middle, to, check) => {
      const box = await area.boundingBox();
      const vertical = box.y + box.height * 0.55;
      await page.mouse.move(box.x + box.width * from, vertical);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * middle, vertical, { steps: 11 });
      await expect(area).toHaveAttribute("data-dragging", "true");
      await check(box);
      await page.mouse.move(box.x + box.width * to, vertical, { steps: 10 });
      await page.mouse.up();
    };
    await photo("Solar");
    const first = frame.locator('[data-photo="Solar"]');
    const second = frame.locator('[data-photo="Rose"]');
    const full = (await first.boundingBox()).width;
    const partial = (await second.boundingBox()).width;
    assert(partial < full * 0.66 && partial > full * 0.55);
    await glide(0.84, 0.61, 0.36, async () => {
      assert((await first.boundingBox()).width < full * 0.6);
      assert((await second.boundingBox()).width > partial);
      await shot("material-moving");
    });
    await photo("Rose");
    await effect("Shutters");
    await photo("Rose");
    await expect(selected.locator(".shutter-cut")).toHaveCount(5);
    await glide(0.85, 0.57, 0.14, async (box) => {
      const slices = await selected
        .locator(".shutter-cut")
        .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().x));
      assert(Math.abs(slices[1] - slices[0] - box.width / 5) > 2);
      await shot("shutters-moving");
    });
    await photo("Signal");
    await effect("Expo");
    await photo("Signal");
    const adjacent = frame.locator('[data-photo="Umber"]');
    await expect(adjacent.locator("img")).toHaveCSS("filter", "grayscale(1)");
    await shot("expo");
    await glide(0.86, 0.62, 0.2, async () => {
      const opacity = await selected
        .locator("b")
        .evaluate((node) => Number(getComputedStyle(node).opacity));
      assert(opacity > 0 && opacity < 0.65);
      await shot("expo-moving");
    });
    await photo("Umber");
    await area.press("ArrowLeft");
    await photo("Signal");
    await area.press("Home");
    await photo("Solar");
    const previous = frame.getByLabel("Previous photograph");
    if (mode === "narrow") await previous.tap();
    else await previous.click();
    await photo("Copper");
    const next = frame.getByLabel("Next photograph");
    await next.click();
    await next.click();
    await photo("Rose");
    await effect("Material");
    await photo("Rose");
    await frame.locator('[data-photo="Signal"]').click();
    await photo("Signal");
    await glide(0.21, 0.39, 0.69, async () => {});
    await photo("Rose");
  },
});
