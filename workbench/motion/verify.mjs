import { chromium, expect } from "@playwright/test";
import fs from "node:fs";
const base = process.env.STUDIO_URL || "http://127.0.0.1:5173",
  dir = "reports/workbench-motion",
  b = await chromium.launch({ channel: "chrome" }),
  c = await b.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir },
  }),
  p = await c.newPage();
try {
  await p.goto(base + "/workbench/terms/");
  await p.locator("#q").fill("图片像突然换了一张");
  await expect(p.locator("#count")).toHaveText("1 个词条");
  const frame = p.frameLocator("iframe");
  const photo = frame
    .getByRole("button", { name: "Grace Hopper 人物资料" })
    .first();
  await photo.click();
  await p.keyboard.press("Escape");
  await p.getByText("重新开始", { exact: true }).click();
  await photo.waitFor();
  await p.screenshot({ path: dir + "/dictionary.png" });
  await p.getByText("半速看录屏").click();
  await expect
    .poll(() => p.locator("video").evaluate((v) => v.currentTime))
    .toBeGreaterThan(0);
  await p.goto(base + "/workbench/motion/");
  let parent = "";
  for (const [mode, intent] of [
    [
      "复刻",
      "参照共享元素过渡案例复刻 Grace Hopper 单张肖像卡片，用 300ms 展开大图，提供按 Esc 返回原卡片的操作。",
    ],
    [
      "优化",
      "优化现有肖像展开，打开途中按 Esc 立即反向关闭并归还键盘焦点，保持照片尺寸与文案。",
    ],
    [
      "补动效",
      "在当前肖像卡片上补上鼠标悬停和键盘聚焦轮廓淡入反馈；不要动打开和 Esc 返回。",
    ],
  ]) {
    await p.locator("#mode").selectOption(mode);
    if (parent) await p.locator("#parent").selectOption(parent);
    await p.locator("#intent").fill(intent);
    const req = p.waitForResponse(
      (r) =>
        r.url().endsWith("/api/motion/tasks") &&
        r.request().method() === "POST",
    );
    await p.getByRole("button", { name: "交给 Codex" }).click();
    const data = await (await req).json();
    if (!data.id) throw Error(JSON.stringify(data));
    parent = data.id;
    console.log(mode, parent);
    const jpath = dir + "/" + parent + "/job.json";
    await expect
      .poll(() => JSON.parse(fs.readFileSync(jpath)).status, {
        timeout: 600000,
        intervals: [2000],
      })
      .not.toBe("running");
    const job = JSON.parse(fs.readFileSync(jpath));
    if (job.status !== "ready") throw Error(JSON.stringify(job));
    const item = await c.newPage();
    await item.goto(base + job.route);
    const image = item.locator("img:visible").first();
    await image.waitFor();
    await image.hover();
    await item.screenshot({ path: dir + "/" + parent + "/before.png" });
    await image.click();
    await item.waitForTimeout(mode === "优化" ? 60 : 400);
    await item.screenshot({ path: dir + "/" + parent + "/open.png" });
    await item.keyboard.press("Escape");
    await item.waitForTimeout(450);
    await item.screenshot({ path: dir + "/" + parent + "/after.png" });
    await item.close();
    await p.reload();
    await p.waitForSelector("#parent option", { state: "attached" });
  }
} finally {
  await c.close();
  await b.close();
}
