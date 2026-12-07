import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url)),
  browser = await chromium.launch({ channel: "chrome" }),
  context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    recordVideo: { dir, size: { width: 1440, height: 960 } },
  }),
  page = await context.newPage(),
  result = {};
try {
  await page.goto("http://127.0.0.1:5783/workbench/?project=signal&version=A");
  const f = page.frameLocator("iframe"),
    message = f.locator(".message"),
    body = f.locator("#message-body");
  async function metrics() {
    await body.waitFor();
    return await body.evaluate((el) => {
      const box = (q) => {
        const r = document.querySelector(q).getBoundingClientRect();
        return [r.left, r.top, r.width, r.height];
      };
      return {
        panel: box(".message"),
        enter: box(".enter"),
        layout: getComputedStyle(el.parentElement).display,
        marker: getComputedStyle(el, "::before").backgroundImage,
        innerWidth,
      };
    });
  }
  async function operate() {
    await message.getByRole("button", { name: "Close message" }).click();
    await f.locator(".reopen").click();
    await body.waitFor();
  }
  const picker = page.getByLabel("跳转版本");
  result.original = await metrics();
  await page.screenshot({ path: dir + "A.png" });
  for (const [id, key] of [
    ["I", "page"],
    ["J", "local"],
  ]) {
    await picker.selectOption(id);
    await expect
      .poll(() => f.locator("style[data-studio-sheet]").textContent())
      .toContain(key === "page" ? "scene visible" : "existing gutter");
    result[key] = await metrics();
    await operate();
    await page.screenshot({ path: dir + id + ".png" });
    await page.reload();
    await expect(picker).toHaveValue(id);
    await operate();
  }
  expect(result.page.panel[0]).toBeLessThan(result.original.panel[0]);
  expect(result.page.layout).toBe("grid");
  expect(result.local.enter).toEqual(result.original.enter);
  expect(result.local.marker).toContain("repeating-linear-gradient");
  await picker.selectOption("I");
  await page.getByRole("button", { name: "宽屏 · 960" }).click();
  result.narrow = await metrics();
  expect(
    Math.abs(
      result.narrow.panel[0] -
        (result.narrow.innerWidth - result.narrow.panel[2]) / 2,
    ),
  ).toBeLessThan(1);
  await page.screenshot({ path: dir + "I-narrow.png" });
  await fs.writeFile(dir + "replay.json", JSON.stringify(result, null, 2));
  console.log(result);
} finally {
  const vid = page.video();
  await context.close();
  await fs.rename(await vid.path(), dir + "replay.webm");
  await browser.close();
}
