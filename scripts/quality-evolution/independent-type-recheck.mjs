import fs from "node:fs";
import { chromium } from "@playwright/test";

const site = process.argv[2];
const label = process.argv[3];
const root = "reports/quality-evolution/evidence/independent/" + label;
fs.mkdirSync(root, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 1280, height: 850 }, recordVideo: { dir: root },
});
const page = await context.newPage();
const units = ["book-baseline", "book-line-height", "book-line-length"];
const replay = [];
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  for (const id of units) {
    for (const variant of ["recommended", "avoid", "comparison"]) {
      await page.goto(new URL("knowledge/principles/" + id + "/examples/" + variant + "/index.html", site).href);
      const stage = page.locator(".stage-content");
      const labs = await stage.locator(".fn-lab").all();
      if (!labs.length) await stage.locator(".fn-lab").first().waitFor();
      const result = { id: "principle/" + id, variant, samples: [] };
      for (const lab of await stage.locator(".fn-lab").all()) {
        const slider = lab.getByRole("slider");
        const before = await slider.inputValue();
        await slider.focus();
        await page.keyboard.press("End");
        const after = await slider.inputValue();
        if (id !== "book-line-length") await lab.getByRole("checkbox").check();
        const capture = () => lab.evaluate((element) => {
          const paragraph = element.querySelector("p");
          const typography = paragraph && {
            width: paragraph.getBoundingClientRect().width,
            maxWidth: getComputedStyle(paragraph).maxWidth,
            lineHeight: getComputedStyle(paragraph).lineHeight,
            fontSize: getComputedStyle(paragraph).fontSize,
            content: paragraph.textContent,
            language: paragraph.getAttribute("lang"),
          };
          const row = element.querySelector(".typ-baseline-row");
          const alignment = row && {
            alignItems: getComputedStyle(row).alignItems,
            underlines: [...row.children].map((child) => getComputedStyle(child).textDecorationLine),
          };
          return { typography, alignment, readout: element.querySelector("output").textContent };
        });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const data = await capture();
        const language = lab.getByRole("combobox", { name: "样本文字" });
        let chinese;
        if (await language.count()) {
          await language.selectOption("chinese");
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          chinese = await capture();
        }
        result.samples.push({ before, after, ...data, chinese });
      }
      await page.screenshot({ path: root + "/" + id + "-" + variant + ".png" });
      replay.push(result);
    }
  }
} finally {
  fs.writeFileSync(root + "/run.json", JSON.stringify({ site, browser: browser.version(), replay, errors }, null, 2) + "\n");
  const video = page.video();
  await context.close();
  await video.saveAs(root + "/interaction.webm");
  await video.delete();
  await browser.close();
}
