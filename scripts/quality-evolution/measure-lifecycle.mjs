import fs from "node:fs";
import { chromium, expect } from "@playwright/test";

const sessions = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
try {
  for (const site of sessions) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 850 } });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Performance.enable");
    const measures = [];
    async function take(point) {
      const targetListeners = {};
      for (const expression of ["window", "document"]) {
        const { result } = await cdp.send("Runtime.evaluate", { expression, objectGroup: "quality-lifecycle" });
        const { listeners } = await cdp.send("DOMDebugger.getEventListeners", { objectId: result.objectId });
        targetListeners[expression] = listeners.reduce((counts, listener) => {
          counts[listener.type] = (counts[listener.type] || 0) + 1;
          return counts;
        }, {});
      }
      await cdp.send("Runtime.releaseObjectGroup", { objectGroup: "quality-lifecycle" });
      await cdp.send("HeapProfiler.collectGarbage");
      const { metrics } = await cdp.send("Performance.getMetrics");
      const counters = Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
      measures.push({
        point,
        listeners: targetListeners,
        nodes: counters.Nodes,
        listenerCount: counters.JSEventListeners,
        heapUsedBytes: counters.JSHeapUsedSize,
        layoutCount: counters.LayoutCount,
      });
    }
    await page.goto(site);
    const search = page.getByPlaceholder("名称、ID 或组件…");
    await search.fill("technique/map-wxad-circular-text-3");
    const row = page.locator(".knowledge-row h2 a");
    await expect(row).toHaveCount(1);
    await take("before");
    for (let index = 0; index < 12; index++) {
      await row.click();
      await page.getByRole("button", { name: "推荐", exact: true }).click();
      const text = page.locator(".stage-content input").first();
      await text.fill("Cycle " + (index + 1));
      await expect(text).toHaveValue("Cycle " + (index + 1));
      await page.getByRole("link", { name: "全部知识", exact: true }).click();
      await expect(row).toBeVisible();
      if (index === 2 || index === 5 || index === 11) await take("after-" + (index + 1));
    }
    results.push({ site, browser: browser.version(), measures });
    await context.close();
  }
  fs.writeFileSync("reports/quality-evolution/lifecycle-comparison.json", JSON.stringify(results, null, 2) + "\n");
} finally {
  await browser.close();
}
