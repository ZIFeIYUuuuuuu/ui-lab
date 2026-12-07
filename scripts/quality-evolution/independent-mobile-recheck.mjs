import fs from "node:fs";
import { chromium } from "@playwright/test";

const [site, label] = process.argv.slice(2);
const root = "reports/quality-evolution/evidence/independent/" + label;
fs.mkdirSync(root, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  recordVideo: { dir: root },
});
const page = await context.newPage();
const steps = {};
const issues = [];
const snapshot = () => page.evaluate(() => {
  const active = document.activeElement;
  return {
    expanded: document.querySelector(".mobile-nav")?.getAttribute("aria-expanded"),
    inNav: Boolean(active?.closest("#knowledge-navigation")),
    focus: active?.tagName,
    label: (active?.innerText || active?.getAttribute("aria-label") || "").trim().slice(0, 72),
    contentInert: Boolean(document.getElementById("workspace")?.inert),
    url: location.href,
  };
});
try {
  page.setDefaultTimeout(5000);
  await page.goto(new URL("#/", site).href);
  const toggle = page.getByRole("button", { name: "知识导航", exact: true });
  await toggle.tap();
  await page.waitForTimeout(100);
  steps.open = await snapshot();
  steps.tabbing = [];
  for (let index = 0; index < 14; index += 1) {
    await page.keyboard.press("Tab");
    steps.tabbing.push(await snapshot());
  }
  await page.screenshot({ path: root + "/open-tab.png" });
  await page.keyboard.press("Escape");
  steps.escape = await snapshot();
  if (steps.escape.expanded !== "false" || steps.escape.label !== "知识导航") issues.push("Escape did not close and restore focus");
  if (steps.tabbing.some((step) => !step.inNav && step.label !== "知识导航")) issues.push("Focus leaves the open navigation");
  if (steps.escape.expanded === "true") await toggle.tap();

  await toggle.tap();
  const nav = page.locator("#knowledge-navigation");
  await nav.getByText(/^设计原则/).first().tap();
  await nav.getByRole("link", { name: "动效服务任务", exact: true }).tap();
  await page.locator(".detail-heading h1").waitFor();
  steps.chooseLesson = await snapshot();
  if (steps.chooseLesson.expanded !== "false" || steps.chooseLesson.focus !== "MAIN") issues.push("Selection did not move focus to lesson");

  await page.goto(new URL("#/", site).href);
  await toggle.tap();
  await page.waitForTimeout(100);
  await nav.getByRole("link", { name: /^知识目录/ }).tap();
  steps.selfLink = await snapshot();
  if (steps.selfLink.expanded === "true") issues.push("Activating 知识目录 on the directory leaves the overlay open");
  await page.screenshot({ path: root + "/directory-selection.png" });

  await page.setViewportSize({ width: 1280, height: 850 });
  await page.waitForTimeout(100);
  const input = page.getByPlaceholder("名称、ID 或组件…");
  await input.fill("drawer", { timeout: 1600 }).catch((error) => issues.push(error.message.split("\n")[0]));
  steps.resize = await snapshot();
  if (steps.resize.contentInert) issues.push("Desktop content remains inert after resize");
} catch (error) {
  issues.push(error.message.split("\n")[0]);
} finally {
  fs.writeFileSync(root + "/run.json", JSON.stringify({site,browser:browser.version(),steps,issues},null,2)+"\n");
  console.log(JSON.stringify({ site, steps, issues }, null, 2));
  const video = page.video();
  await context.close();
  await video.saveAs(root + "/interaction.webm");
  await video.delete();
  await browser.close();
}
