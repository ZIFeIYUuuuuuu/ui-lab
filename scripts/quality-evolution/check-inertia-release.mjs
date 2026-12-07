import fs from "node:fs";
import { chromium } from "@playwright/test";

const artifact = "reports/quality-evolution/evidence/drag-performance-candidate-4";
const sites = process.argv.slice(2);
const path = "knowledge/techniques/map-wxad-scroll-mock-6/examples/recommended/index.html";
const browser = await chromium.launch({channel:"chrome"});
const results = [];
try {
  for (const site of sites) {
    const page = await browser.newPage({viewport:{width:1280,height:850}});
    try {
      await page.goto(new URL(path, site).href);
      const list = page.getByLabel("拖动档案列表");
      await list.waitFor();
      const { x, y, width, height } = await list.boundingBox();
      const center = x + width / 2;
      const startY = y + height - 18;
      const endY = startY - 87;
      await page.mouse.move(center, startY);
      await page.mouse.down();
      await page.mouse.move(center, endY, {steps:7});
      await page.waitForTimeout(275);
      const beforeRelease = await list.evaluate(el=>el.scrollTop);
      await page.mouse.up();
      const output = page.locator(".fn-lab output");
      await output.filter({hasText:"惯性位移"}).waitFor({timeout:9500});
      const afterRelease = await list.evaluate(el=>el.scrollTop);
      results.push({site, holdBeforeReleaseMs:275, beforeRelease, afterRelease,
        extraScrollPx:afterRelease-beforeRelease, outcome:await output.innerText()});
      await page.screenshot({path:artifact+"/hold-release-"+new URL(site).port+".png"});
    } finally {
      await page.close();
    }
  }
} finally {
  fs.writeFileSync(artifact+"/held-release.json",JSON.stringify({browser:browser.version(),results},null,2)+"\n");
  await browser.close();
}
