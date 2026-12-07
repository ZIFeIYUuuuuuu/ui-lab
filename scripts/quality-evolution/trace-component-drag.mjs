import fs from "node:fs";
import { gzipSync } from "node:zlib";
import { chromium, expect } from "@playwright/test";

const dir = "reports/component-interactions";
const base = process.env.QUALITY_URL || "http://127.0.0.1:5190";
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
try {
  for (const variant of ["recommended", "avoid"]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 850 },
    });
    await page.goto(
      base +
        "/knowledge/techniques/map-emil-building-a-drawer-component-4/examples/" +
        variant +
        "/index.html",
    );
    await page.getByRole("button", { name: "打开装订工单" }).click();
    const handle = page.locator(".render-drawer-handle");
    await handle.waitFor();
    const box = await handle.boundingBox();
    const start = [box.x + box.width / 2, box.y + box.height / 2];
    const session = await page.context().newCDPSession(page);
    const finished = new Promise((resolve) =>
      session.once("Tracing.tracingComplete", resolve),
    );
    await session.send("Tracing.start", {
      categories: "devtools.timeline,blink.user_timing",
      transferMode: "ReturnAsStream",
    });
    await page.mouse.move(...start);
    await page.mouse.down();
    await page.mouse.move(start[0] + 92, start[1], { steps: 16 });
    await page.mouse.up();
    const readout = page.getByText(/次指针更新 · 长列表提交/).last();
    await expect(readout).toBeVisible();
    const text = await readout.innerText();
    await session.send("Tracing.end");
    const { stream } = await finished;
    const chunks = [];
    for (;;) {
      const { data, base64Encoded, eof } = await session.send("IO.read", {
        handle: stream,
      });
      chunks.push(Buffer.from(data, base64Encoded ? "base64" : "utf8"));
      if (eof) break;
    }
    await session.send("IO.close", { handle: stream });
    const file = "drag-" + variant + ".trace.json.gz";
    fs.writeFileSync(dir + "/" + file, gzipSync(Buffer.concat(chunks)));
    const [, moves, commits] = text.match(
      /(\d+) 次指针更新 · 长列表提交 (\d+) 次/,
    );
    results.push({
      variant,
      recordedMoves: Number(moves),
      listCommits: Number(commits),
      start,
      release: [start[0] + 92, start[1]],
      file,
    });
    await page.close();
  }
  expect(results[0].recordedMoves).toBeGreaterThan(0);
  expect(results[0].listCommits).toBeLessThan(results[1].listCommits);
  fs.writeFileSync(
    dir + "/drag-performance.json",
    JSON.stringify({ browser: browser.version(), results }, null, 2),
  );
} finally {
  await browser.close();
}
