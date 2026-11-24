import { chromium } from "@playwright/test";

const base = process.env.UI_LAB_EVALUATION_URL ?? "http://127.0.0.1:3000";
const cases = {
  "shared-hoverfill": async (sample) => {
    await sample.getByRole("button", { name: "标注" }).hover();
    await sample.getByRole("button", { name: "导出" }).hover();
  },
  "origin-popover": async (sample) => {
    await sample.getByRole("button", { name: "画布", exact: true }).click();
    await sample.getByRole("button", { name: "对齐", exact: true }).click();
  },
  "asymmetric-list": (sample) => sample.getByRole("button", { name: "移除封面" }).click(),
  "adaptive-empty": (sample) => sample.getByRole("button", { name: "清除筛选" }).click(),
  "press-hold": async (sample, variant, page) => {
    if (variant === "A") {
      await sample.getByRole("button", { name: "保留当前快照" }).click();
      await sample.getByRole("button", { name: "确认保留" }).click();
    } else {
      await sample.getByRole("button", { name: "长按保留快照" }).focus();
      await page.keyboard.down("Space");
      try { await sample.getByText("快照已保留").waitFor(); }
      finally { await page.keyboard.up("Space"); }
    }
  },
  "layered-toast": (sample) => sample.getByRole("button", { name: "发送测试消息" }).click(),
};

const browser = await chromium.launch();
const results = [];
try {
  for (const [id, action] of Object.entries(cases)) {
    for (const variant of ["A", "B"]) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
      try {
        await page.addInitScript(() => {
          window.longTaskCount = 0;
          new PerformanceObserver((entries) => { window.longTaskCount += entries.getEntries().length; })
            .observe({ type: "longtask" });
        });
        await page.goto(`${base}/experiments/${id}`);
        const sample = page.getByRole("region", { name: `方案 ${variant}`, exact: true });
        await sample.getByRole("button").first().waitFor();
        await page.evaluate(() => {
          window.originalExperimentSample = new Promise((resolve) => {
            const frames = [];
            const startTaskCount = window.longTaskCount;
            let previous;
            function sampleFrame(time) {
              if (previous !== undefined) frames.push(time - previous);
              previous = time;
              if (frames.length < 55) requestAnimationFrame(sampleFrame);
              else resolve({ frames, longTasks: window.longTaskCount - startTaskCount });
            }
            requestAnimationFrame(sampleFrame);
          });
        });
        await action(sample, variant, page);
        const { frames, longTasks } = await page.evaluate(() => window.originalExperimentSample);
        frames.sort((a, b) => a - b);
        results.push({ id, variant, frames: frames.length, p95Ms: +frames[Math.floor(frames.length * .95)].toFixed(1),
          maxMs: +frames.at(-1).toFixed(1), longTasks });
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ viewport: [1440, 950], metrics: results }, null, 2));
