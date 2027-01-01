import assert from "node:assert/strict";
import { expect } from "@playwright/test";
import { verify } from "./browser.mjs";

await verify({
  "toolbar/rep-live-chakra-theme": async (page, frame, mode) => {
    const field = (name) => frame.getByLabel(name, { exact: true });
    const button = (name) => frame.getByRole("button", { name, exact: true });
    const choose = button("Select theme");
    const sample = frame.locator(".property-preview article");
    const heading = sample.locator("h2");
    const checkTheme = async (name, font, text, link) => {
      await expect(choose).toHaveText(name);
      await expect(field("Font Family")).toHaveValue(font);
      await expect(field("Font Color")).toHaveValue(text);
      await expect(field("Link Color")).toHaveValue(link);
      await expect(field("Button Color")).toHaveValue(link);
      await expect(field("Button Text Color")).toHaveValue("#FFFFFF");
      await expect(sample).toHaveCSS("font-family", font);
      const fonts = await sample.evaluate(async (element, name) => {
        await document.fonts.ready;
        return (
          name === "sans-serif" ||
          [...document.fonts].some((font) => font.family === name && font.status === "loaded")
        );
      }, font);
      assert(fonts);
    };
    assert(
      await sample.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= innerHeight + 1 && rect.right <= innerWidth;
      }),
    );
    await checkTheme("Pale", "sans-serif", "#212529", "#7209B7");
    if (mode === "narrow") await choose.tap();
    else await choose.click();
    await expect(frame.getByRole("option", { name: "Pale", exact: true })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await checkTheme("Soft", "Inter", "#ADB5BD", "#F72585");
    await choose.click();
    await frame.getByRole("option", { name: "Bold", exact: true }).click();
    await checkTheme("Bold", "Poppins", "#4361EE", "#3A0CA3");
    await choose.click();
    await frame.getByRole("option", { name: "Vivid", exact: true }).click();
    await checkTheme("Vivid", "Montserrat", "#F72585", "#4361EE");
    await button("Choose Background Color").click();
    const popup = frame.getByRole("dialog", { name: "Background Color picker" });
    await expect(popup).toBeVisible();
    assert(
      await popup.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return rect.left >= 0 && rect.top >= 0 && rect.bottom <= innerHeight && rect.right <= innerWidth;
      }),
    );
    const square = popup.locator(".react-colorful__saturation");
    const bounds = await square.boundingBox();
    await page.mouse.move(bounds.x + bounds.width * 0.15, bounds.y + bounds.height * 0.22);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width * 0.55, bounds.y + bounds.height * 0.46, {
      steps: 12,
    });
    await page.mouse.up();
    const picked = await field("Background Color").inputValue();
    assert.notEqual(picked, "#F8F9FA");
    await expect(field("Section Background")).toHaveValue(picked);
    await page.keyboard.press("Escape");
    await expect(popup).toHaveCount(0);
    await button("Increase Max Width").click();
    await expect(field("Max Width")).toHaveValue("601");
    await button("Body").click();
    await expect(field("Max Width")).toHaveCount(0);
    await button("Body").click();
    await choose.click();
    await frame.getByRole("option", { name: "Pale", exact: true }).click();
    await checkTheme("Pale", "sans-serif", "#212529", "#7209B7");
    await expect(field("Max Width")).toHaveValue("601");
    await expect(field("Background Color")).toHaveValue(picked);
    await expect(field("Section Background")).toHaveValue("#F8F9FA");
    await field("Button Color").fill("#1F8072");
    await expect(sample.locator("button")).toHaveCSS("background-color", "rgb(31, 128, 114)");
    await button("Heading").click();
    const before = await heading.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
    await field("Font Size slider").press("ArrowRight");
    await field("Line Height slider").press("ArrowRight");
    await field("Letter Spacing slider").press("ArrowLeft");
    await expect(field("Font Size")).toHaveValue("33");
    await expect(field("Line Height")).toHaveValue("2");
    await expect(field("Letter Spacing")).toHaveValue("-0.05");
    assert(
      (await heading.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))) > before,
    );
    await button("Center").click();
    await expect(heading).toHaveCSS("text-align", "center");
    await field("Casing").selectOption("uppercase");
    await expect(heading).toHaveCSS("text-transform", "uppercase");
    await button("Reset design").click();
    await expect(heading).toHaveCSS("text-align", "left");
    await button("Read the story").click();
    await expect(sample.locator("p")).toHaveCount(2);
    await button("Read less").click();
    await expect(sample.locator("p")).toHaveCount(1);
  },
});
