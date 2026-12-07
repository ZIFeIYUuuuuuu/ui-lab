import fs from "node:fs";
import { chromium, expect } from "@playwright/test";
const [stage, mode, id] = process.argv.slice(2),
  base = process.env.STUDIO_URL || "http://127.0.0.1:5173",
  dir = "reports/workbench-motion";
const b = await chromium.launch({ channel: "chrome" }),
  c = await b.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir, size: { width: 1280, height: 800 } },
  }),
  p = await c.newPage();
p.setDefaultTimeout(12000);
const intent = {
  复刻: "按参考图和案例还原 Grace Hopper 肖像卡，点图用 300ms 从原位展开，Esc 返回原卡。",
  优化: "展开到一半按 Esc 时从当前位置平滑收回，并把键盘焦点还给照片。",
  补动效:
    "鼠标移到照片上时给我一个轻微上浮的反馈，Tab 选中也看得出来，Esc 仍能回到照片。",
};
let job = id;
try {
  if (stage === "request") {
    await p.goto(base + "/workbench/motion/");
    await p.locator("#mode").selectOption(mode);
    if (id) await p.locator("#parent").selectOption(id);
    else
      await p
        .locator("#file")
        .setInputFiles(
          "reports/quality-evolution/evidence/iteration-1-motion/map-wxad-wxad-21--recommended.png",
        );
    await p.locator("#intent").fill(intent[mode]);
    const response = p.waitForResponse((r) =>
      r.url().endsWith("/api/motion/handoffs"),
    );
    await p.getByText("在已有 Codex 对话执行").click();
    const data = await (await response).json();
    if (!data.id) throw Error(JSON.stringify(data));
    job = data.id;
    console.log(job);
  } else {
    const item = JSON.parse(fs.readFileSync(dir + "/" + id + "/job.json"));
    if (item.parent) {
      await p.goto(
        base + "/workbench/motion/results/" + item.parent + "/index.html",
      );
      await p.locator("#portrait").hover();
      await p.locator("#portrait").click();
      await p.waitForTimeout(100);
      await p.keyboard.press("Escape");
      await p.waitForTimeout(370);
      await p.screenshot({ path: dir + "/" + id + "/baseline.png" });
    }
    await p.goto(base + item.route);
    const trigger = p.locator("#portrait"),
      dialog = p.locator("dialog");
    await trigger.waitFor();
    await p.screenshot({ path: dir + "/" + id + "/before.png" });
    if (mode === "补动效") {
      await trigger.hover();
      await p.waitForTimeout(220);
      const ty = await trigger.evaluate((n) => getComputedStyle(n).transform);
      if (ty === "none") throw Error("悬停无位移");
      await p.mouse.move(0, 0);
      await p.keyboard.press("Tab");
      await expect(trigger).toBeFocused();
    }
    await trigger.click();
    await expect(dialog).toBeVisible();
    await p.waitForTimeout(mode === "优化" ? 100 : 420);
    await p.screenshot({ path: dir + "/" + id + "/open.png" });
    await p.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await p.screenshot({ path: dir + "/" + id + "/after.png" });
    console.log("PASS", mode, item.route);
  }
} finally {
  const file = await p.video().path();
  await c.close();
  if (job) fs.renameSync(file, dir + "/" + job + "/" + stage + ".webm");
  await b.close();
}
