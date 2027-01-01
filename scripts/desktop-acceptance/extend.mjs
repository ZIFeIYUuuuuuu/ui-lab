import fs from "node:fs";
import assert from "node:assert/strict";
import { hosts, session, sleep } from "./session.mjs";
import { waitForJob } from "./source-flow.mjs";
import { guest, pick, point, chooseReference } from "./native.mjs";
import { snapshot, review, commitUndo, write } from "./receipts.mjs";
const host = hosts[0],
  baseline = snapshot(host);
const s = await session("continuous0");
const folder = "reports/continuous-2026-12-23/extend-" + Date.now();
fs.mkdirSync(folder, { recursive: true });
const next = async (button, step) => {
  const old = (await s.state()).task?.id;
  await s.button(button).click();
  const v = await s.waitFor(
    (v) => v.task?.id !== old || v.notice?.level === "error",
    60000,
  );
  if (v.task?.id === old) throw Error(v.notice?.message);
  fs.mkdirSync(folder + "/" + step);
  return waitForJob(s, folder + "/" + step);
};
try {
  await s.resize(1440, 870);
  await s.mount("Fieldnotes");
  const restored = await next("重开留用版", "reopen");
  assert.equal(restored.steps.length, 3);
  await s.waitFor((v) => v.connection.phase === "online", 60000);
  await pick(s, ".filter-tabs button:nth-child(2)", 0.38, 0.44);
  await s.page.locator(".selection .text-action").first().click();
  await s.waitFor((v) => v.target?.selector === "div.filter-tabs");
  await s.button("锁定部件").click();
  await s.waitFor((v) => v.locks.length === 2);
  const link = ".catalog-heading a";
  console.log("link", (await pick(s, link, 0.45, 0.5)).selector);
  await chooseReference(s, "navigation/rb-gooey-nav");
  await s.page.getByLabel("推理强度").selectOption("low");
  await s.page
    .locator("textarea")
    .fill(
      "将导航参考的弹性反馈迁移到当前链接。悬停和键盘聚焦时通过圆角底色、高对比文字和阴影反馈，离开恢复，减弱动态不做过渡。保留原始 href 和文字、尺寸与位置，不加额外节点，不改筛选组。",
    );
  await s.button("1 版").click();
  const result = await next("生成 1 版", "fourth");
  assert.equal(result.steps.length, 4);
  const page = await guest(s);
  assert.equal(await page.locator("[data-uil-scope]").count(), 3);
  const el = page.locator(link);
  const read = () =>
    el.evaluate((node) => {
      const style = getComputedStyle(node);
      return [style.backgroundColor, style.color, style.boxShadow];
    });
  await page.mouse.move(10, 10);
  await sleep(550);
  const before = await read();
  const pos = await point(s, link);
  await page.mouse.move(pos.x, pos.y);
  await sleep(650);
  const hover = await read();
  assert.notDeepEqual(hover, before);
  await s.capture(folder + "/hover.png");
  await page.mouse.move(10, 10);
  await sleep(650);
  assert.deepEqual(await read(), before);
  const styles = await page
    .locator(".catalog-count")
    .evaluate((el) => [
      getComputedStyle(el).fontSize,
      getComputedStyle(el).letterSpacing,
    ]);
  assert.deepEqual(styles, ["18px", "2px"]);
  write(folder, "steps.json", {
    steps: result.steps,
    styles,
    before,
    hover,
    locks: result.locks.map((lock) => lock.selector),
  });
  const verified = await review(s, folder, host);
  await commitUndo(s, host, folder, baseline, verified);
  console.log("PASS", folder);
} finally {
  await s.close();
}
