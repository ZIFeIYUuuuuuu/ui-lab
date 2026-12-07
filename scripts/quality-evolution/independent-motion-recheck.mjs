import fs from "node:fs";
import { chromium } from "@playwright/test";

const [site, label] = process.argv.slice(2);
const root = "reports/quality-evolution/evidence/independent/" + label;
fs.mkdirSync(root, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const reversal = "techniques/map-emil-great-animations-7";
const vote = "interactions/map-wxad-likes-3";
const records = [];
const groups = [
  { label: "desktop", viewport: { width: 1280, height: 850 } },
  { label: "mobile-reduced", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" },
];
for (const group of groups) {
  const dir = root + "/" + group.label;
  fs.mkdirSync(dir, { recursive: true });
  const { label: mode, ...options } = group;
  const context = await browser.newContext({ ...options, recordVideo: { dir } });
  const page = await context.newPage();
  page.setDefaultTimeout(5200);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const activate = (button) => group.hasTouch ? button.tap() : button.press("Enter");
  try {
    for (const id of [reversal, vote]) {
      for (const variant of ["recommended", "avoid", "comparison"]) {
        const route = new URL("knowledge/" + id + "/examples/" + variant + "/index.html", site);
        const record = { id, variant, route: route.pathname, mode, sides: [] };
        try {
          await page.goto(route.href);
          const labs = page.locator(".stage-content .fn-lab");
          await labs.first().waitFor();
          for (const lab of await labs.all()) {
            if (id === reversal) {
              const button = lab.getByRole("button", { name: "反向切换" });
              const traveller = lab.locator(".reversal-traveller");
              const scroller = await traveller.evaluate((node) => {
                const samples = [];
                const start = performance.now();
                const frame = (time) => {
                  samples.push([time - start, node.getBoundingClientRect().left]);
                  if (time - start < 1500) requestAnimationFrame(frame);
                };
                requestAnimationFrame(frame);
                window.independentFrames = samples;
                return node.getBoundingClientRect().left;
              });
              await lab.getByRole("checkbox", { name: "慢放" }).check();
              await activate(button);
              await page.waitForTimeout(65);
              await activate(button);
              const second = await lab.locator("output").innerText();
              await page.waitForTimeout(50);
              await activate(button);
              const third = await lab.locator("output").innerText();
              await page.waitForTimeout(1200);
              const frames = await page.evaluate(() => window.independentFrames);
              record.sides.push({ initialX: scroller, finalX: await traveller.evaluate((node) => node.getBoundingClientRect().left), second, third, frames });
            } else {
              const button = lab.getByRole("button", { name: "赞同" });
              const read = async () => ({
                count: await lab.locator("output").innerText(),
                selected: await button.getAttribute("aria-pressed"),
                elements: await lab.locator("[data-generation]").count(),
                burst: await lab.locator(".vote-particles").getAttribute("data-burst"),
              });
              const initial = await read();
              await activate(button);
              const liked = await read();
              await activate(button);
              const withdrawn = await read();
              await page.waitForTimeout(420);
              const after = await read();
              record.sides.push({ initial, liked, withdrawn, after });
            }
          }
          record.screenshot = dir + "/" + id.split("/")[1] + "-" + variant + ".png";
          await page.screenshot({ path: record.screenshot });
        } catch (error) {
          record.replayError = error.message;
        }
        records.push(record);
      }
    }
  } finally {
    const video = page.video();
    await context.close();
    await video.saveAs(dir + "/motion.webm");
    await video.delete();
  }
  records.push({ mode, consoleErrors: errors });
}
fs.writeFileSync(root + "/run.json", JSON.stringify({ site, browser: browser.version(), records }, null, 2) + "\n");
await browser.close();
