import { expect } from "@playwright/test";
import assert from "node:assert/strict";
import { verify, center } from "./browser.mjs";
async function menusFit(frame) {
  const menus = frame.getByRole("menu");
  await expect(menus.first()).toBeVisible();
  assert(
    await menus.evaluateAll((nodes) =>
      nodes.every((node) => {
        const box = node.getBoundingClientRect();
        return (
          box.left >= 0 && box.top >= 0 && box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1
        );
      }),
    ),
  );
}
await verify({
  "input/rep-live-tiptap-blocks": async (page, frame, mode) => {
    const doc = frame.getByRole("textbox", { name: "Document" });
    const blocks = frame.locator(".tiptap > *");
    const grip = frame.getByLabel("Block actions");
    const insert = frame.getByLabel("Insert block");
    const command = (name) => frame.getByRole("menuitem", { name, exact: true });
    const original = await blocks.nth(1).innerText();
    const size = await blocks.count();
    await expect(grip).toBeVisible();
    await blocks.nth(1).hover();
    const [startX, startY] = await center(grip);
    const top = await blocks.first().boundingBox();
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(top.x + 18, top.y + 2, { steps: 10 });
    await expect(frame.locator(".paper-drop")).toBeVisible();
    await expect(frame.locator(".paper-ghost")).toHaveText(original);
    await page.mouse.up();
    await expect(blocks.first()).toHaveText(original);
    await expect(blocks.nth(1)).toHaveText("Design notes");
    await grip.press("Alt+ArrowDown");
    await expect(blocks.nth(1)).toHaveText(original);
    await blocks.nth(1).hover();
    if (mode === "narrow") await grip.tap();
    else await grip.click();
    await menusFit(frame);
    await command("Duplicate node").click();
    await expect(blocks).toHaveCount(size + 1);
    await expect(blocks.nth(2)).toHaveText(original);
    await blocks.nth(2).hover();
    await grip.click();
    await command("Delete").click();
    await expect(blocks).toHaveCount(size);
    await blocks.nth(1).hover();
    await grip.click();
    await command("Turn Into").click();
    await menusFit(frame);
    await command("Heading 2").click();
    await expect(frame.locator(".tiptap>h2").first()).toHaveText(original);
    await doc.press("ControlOrMeta+z");
    await expect(frame.locator(".tiptap>p").first()).toHaveText(original);
    await blocks.nth(1).hover();
    await grip.click();
    await command("Color").click();
    await menusFit(frame);
    await command("Purple text").click();
    await expect(blocks.nth(1)).toHaveAttribute("data-ink", "Purple");
    await blocks.nth(1).hover();
    await insert.click();
    await expect(blocks.nth(2)).toHaveText("/");
    await expect(command("Bullet List")).toBeVisible();
    await menusFit(frame);
    await page.keyboard.type("hea");
    await expect(blocks.nth(2)).toHaveText("/hea");
    await expect(blocks.first()).toHaveText("Design notes");
    await expect(frame.getByRole("menuitem")).toHaveCount(3);
    await page.keyboard.press("ArrowDown");
    await expect(command("Heading 2")).toHaveAttribute("data-current", "true");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Outline");
    await expect(blocks.nth(2)).toHaveText("Outline");
    assert.equal(await blocks.nth(2).evaluate((node) => node.tagName), "H2");
    await page.keyboard.press("Enter");
    await page.keyboard.type("/");
    await menusFit(frame);
    await page.keyboard.press("Escape");
    await expect(frame.getByRole("menu")).toHaveCount(0);
    await expect(blocks.nth(3)).toHaveText("/");
    await page.keyboard.press("Backspace");
    await page.keyboard.type("/quo");
    await command("Blockquote").click();
    await page.keyboard.type("The useful pause");
    await expect(frame.locator(".tiptap>blockquote")).toHaveText("The useful pause");
    await blocks.last().hover();
    await grip.press("Enter");
    await menusFit(frame);
    await page.keyboard.press("ArrowRight");
    await expect(frame.getByRole("menu", { name: "Text color" })).toBeVisible();
    await menusFit(frame);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(frame.getByRole("menu")).toHaveCount(0);
  },
});
