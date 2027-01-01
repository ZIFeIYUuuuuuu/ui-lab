import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const base = new URL(process.env.UI_LAB_BASE || "http://127.0.0.1:5896");
const output = fileURLToPath(new URL("./captures/", import.meta.url));

export async function center(locator) {
  const bounds = await locator.boundingBox();
  assert(bounds && bounds.width && bounds.height, "Missing or invisible target: " + locator);
  return [bounds.x + bounds.width / 2, bounds.y + bounds.height / 2];
}

export async function drag(page, locator, dx, dy) {
  const [left, top] = await center(locator);
  await page.mouse.move(left, top);
  await page.mouse.down();
  await page.mouse.move(left + dx, top + dy, { steps: 9 });
  await page.mouse.up();
}

async function inspect(frame) {
  await frame.locator("#root > *").first().waitFor({ state: "visible" });
  if (await frame.locator('[data-slot="popup-book"]').count()) {
    await frame.locator('[data-slot="popup-book"] div[style*="opacity: 1"] canvas').waitFor();
    await frame
      .locator("canvas")
      .first()
      .evaluate(async (element) => {
        const animations = element.parentElement.parentElement.getAnimations();
        await Promise.allSettled(animations.map((animation) => animation.finished));
      });
  }
  await frame.locator("body").evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const problems = await frame.locator("body").evaluate(() => {
    const errors = [];
    const bounds = document.querySelector("#root > *").getBoundingClientRect();
    if (
      bounds.left < -1 ||
      bounds.top < -1 ||
      bounds.right > innerWidth + 1 ||
      bounds.bottom > innerHeight + 1
    )
      errors.push("component bounds: " + JSON.stringify(bounds) + " in " + [innerWidth, innerHeight]);
    if (
      document.documentElement.scrollWidth > innerWidth ||
      document.documentElement.scrollHeight > innerHeight
    )
      errors.push("document overflow");
    if ([...document.images].some((image) => !image.naturalWidth)) errors.push("broken image");
    return errors;
  });
  assert.deepEqual(problems, []);
}

async function visit(page, item, mode, action) {
  const slug = item.id.split("/")[1];
  if (mode === "gallery") {
    const gallery = item.source.type === "replicated" ? "flagship.html" : "index.html";
    const brands = {
      npm: "npm",
      uc: "uicapsule",
      lg: "liquid-glass-ui",
      cd: "codrops",
      au: "analog-ui",
      ul: "uselayouts",
    };
    const library =
      gallery === "flagship.html" ? slug.split("-")[2] : (brands[slug.split("-")[0]] ?? "");
    await page.goto(
      new URL("/components/" + gallery + "?lib=" + library + "&q=" + encodeURIComponent(item.id), base)
        .href,
    );
    await page.locator(".card").filter({ hasText: item.zhName }).waitFor();
    await inspect(page.frameLocator(".mini-stage iframe"));
    await page.getByRole("button", { name: "放大体验与详情" }).click();
    const frame = page.frameLocator("#stage iframe");
    await inspect(frame);
    await action(page, frame, mode);
    await page.locator("#close").click();
    await page.locator("#stage iframe").waitFor({ state: "detached" });
    return;
  }
  const query = mode === "card" ? "?preview=card" : mode === "embed" ? "?embed=1" : "";
  await page.goto(new URL("/components/" + item.id + "/demo.html" + query, base).href);
  await inspect(page.mainFrame());
  await page.screenshot({ path: output + mode + "-" + slug + ".png" });
  await action(page, page.mainFrame(), mode);
  await inspect(page.mainFrame());
}

export async function verify(actions) {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
  let failed = 0;
  let total = 0;
  try {
    for (const [id, action] of Object.entries(actions)) {
      if (process.argv.length > 2 && !process.argv.slice(2).some((query) => id.includes(query)))
        continue;
      const item = JSON.parse(await readFile("components/" + id + "/component.json", "utf8"));
      for (const [mode, width, height] of [
        ["card", 420, 300],
        ["embed", 800, 520],
        ["narrow", 320, 568],
        ["gallery", 1280, 820],
      ]) {
        total++;
        const errors = [];
        const page = await browser.newPage({
          viewport: { width, height },
          reducedMotion: mode === "narrow" ? "reduce" : "no-preference",
          hasTouch: mode === "narrow",
        });
        page.setDefaultTimeout(6500);
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        page.on("request", (request) => {
          if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== base.origin)
            errors.push(request.url());
        });
        page.on("requestfailed", (request) =>
          errors.push(request.url() + " " + request.failure()?.errorText),
        );
        page.on("response", (response) => {
          if (response.status() >= 400) errors.push(response.status() + " " + response.url());
        });
        try {
          await visit(page, item, mode, action);
        } catch (error) {
          errors.push(error.stack);
          await page
            .screenshot({ path: output + "failure-" + mode + "-" + id.split("/")[1] + ".png" })
            .catch(() => {});
        }
        await page.close();
        if (errors.length) failed++;
        console.log(
          id,
          mode,
          errors.length ? "FAIL " + [...new Set(errors)].join(" | ").slice(0, 1100) : "OK",
        );
      }
    }
  } finally {
    await browser.close();
  }
  console.log(total - failed + "/" + total + " cases passed");
  assert(total > 0 && !failed);
}
