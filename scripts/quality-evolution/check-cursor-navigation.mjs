import { chromium, expect } from "@playwright/test";

const base = process.argv[2] || "http://127.0.0.1:5219";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const articleIds = [
    "principle/map-wxad-trail-3",
    "principle/map-emil-good-vs-great-animations-5",
    "principle/map-emil-you-dont-need-animations-3",
  ];
  for (const id of articleIds) {
    await page.goto(base + "/#/knowledge/" + id);
    await expect(page.locator(".detail-heading h1")).toBeVisible();
    await expect(page.locator("[data-demo-ready]").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
  console.log("PASS: reduced-motion navigation between three live articles");
} finally {
  await browser.close();
}
