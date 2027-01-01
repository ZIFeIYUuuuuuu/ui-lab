import { chromium } from "@playwright/test";
import { hosts, session, sleep } from "./session.mjs";
import { guest, point } from "./native.mjs";
import { snapshot, write } from "./receipts.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
const i = Number(process.argv[2] || 0);
const host = hosts[i],
  before = snapshot(host);
const folder = "reports/notes-2026-12-27/follow-" + i + "-" + Date.now();
fs.mkdirSync(folder, { recursive: true });
const s = await session("continuous" + i);
let browser;
const report = { before, errors: s.errors };
const snap = (name) => s.capture(folder + "/" + name + ".png");
const press = (label) => s.button(label).click();
try {
  await s.resize(1280, 800);
  await s.mount(host.id);
  await press("重开留用版");
  const restored = await s.waitFor(
    (v) => v.task?.status === "complete" || v.task?.status === "error",
    90000,
  );
  assert.equal(restored.task.status, "complete");
  assert.equal(restored.task.tokens, 0);
  const p = await guest(s);
  await sleep(500);
  const trigger = await point(
    s,
    i ? ".lg-methods button:nth-child(2)" : ".filter-tabs button:nth-child(2)",
  );
  const currentId = (await s.geometry()).views.at(-1).id;
  report.focus = await s.app.evaluate(({ webContents, BrowserWindow }, id) => {
    const wc = webContents.fromId(id);
    const prior = wc.isFocused();
    BrowserWindow.getAllWindows()[0].focus();
    wc.focus();
    return { prior, now: wc.isFocused() };
  }, currentId);
  console.log("native focus", report.focus);
  await p.mouse.click(trigger.x, trigger.y);
  await p.keyboard.press("Alt+p");
  const paused = await s.waitFor(
    (v) => v.board?.paused || v.notice?.level === "error",
  );
  if (!paused.board) throw Error(paused.notice?.message);
  report.paused = paused.notice?.message;
  report.version = paused.board.key;
  report.comments = paused.board.posts.length;
  console.log(report.paused, report.comments);
  const read = () =>
    p.evaluate(() =>
      document
        .getAnimations()
        .map((a) => ({ t: a.currentTime, state: a.playState })),
    );
  report.first = await read();
  await sleep(600);
  report.second = await read();
  await snap("frozen");
  const layer = await guest(s);
  await layer.locator(".still").waitFor();
  assert.equal(await layer.locator("button.pin").count(), 3);
  assert.deepEqual(
    report.first.filter((a) => a.state === "paused"),
    report.second.filter((a) => a.state === "paused"),
  );
  await press("继续预览");
  await s.waitFor((v) => !v.board?.paused);
  await sleep(550);
  report.after = await read();
  const other = paused.board.history.find((h) => h.name.includes("走查"));
  assert.ok(other);
  await s.page.getByLabel("走查版本").selectOption(other.key);
  await s.waitFor((v) => v.board?.archive?.key === other.key);
  assert.equal(
    await s.page.locator(".discussion input[type=checkbox]").count(),
    0,
  );
  const previous = (await s.state()).board.archive;
  report.originalShots = previous.posts.map((post) => {
    const parent = paused.board.posts.find((p) => p.id === post.origin);
    assert.ok(
      post.shot?.startsWith("data:image/jpeg") && post.shot === parent?.shot,
    );
    return post.origin;
  });
  assert.equal(report.originalShots.length, 2);
  const photos = s.page.locator(".discussion details summary");
  await photos.first().click();
  await s.page
    .locator(".discussion img")
    .first()
    .evaluate((el) => el.decode());
  await snap("history");
  await press("返回当前版");
  await s.waitFor((v) => !v.board.archive);
  await press("邀请协作");
  await press("定格并复制评审链接");
  await s.waitFor((v) => v.board.sharing);
  const link = await s.app.evaluate(async ({ clipboard }) => {
    const link = await clipboard.readText();
    if (!link.startsWith("http://127.0.0.1:")) throw Error("邀请未复制");
    return link;
  });
  browser = await chromium.launch({ headless: true, channel: "chrome" });
  const visitors = await Promise.all(
    [1050, 1500].map(async (width, j) => {
      const page = await browser.newPage({ viewport: { width, height: 930 } });
      await page.goto(link);
      await page.locator(".still").waitFor();
      await page.getByLabel("评审昵称").fill(j ? "开发同伴" : "设计同伴");
      const box = await page.locator(".sheet").boundingBox();
      await page.mouse.move(
        box.x + box.width * (j ? 0.2 : 0.7),
        box.y + box.height * (j ? 0.6 : 0.4),
      );
      return page;
    }),
  );
  const session = await s.waitFor(
    (v) =>
      v.board.members.length === 3 &&
      v.board.members.slice(1).every((p) => p.cursor),
  );
  report.members = session.board.members.length;
  await snap("three");
  for (const [j, v] of visitors.entries()) {
    await v.locator(".peer").first().waitFor();
    await v.screenshot({ path: folder + "/member" + j + ".png" });
  }
  await press("撤销邀请");
  await s.waitFor((v) => v.board.members.length === 1 && !v.board.sharing);
  for (const v of visitors)
    await v.locator(".joining").waitFor({ timeout: 8000 });
  await press("退出评论");
  await s.waitFor((v) => !v.board);
  assert.deepEqual(s.errors, []);
  report.pass = true;
  console.log("PASS", host.id, folder, report.first, report.after);
} catch (e) {
  await snap("failure");
  throw e;
} finally {
  await browser?.close();
  await s.close();
  report.final = snapshot(host);
  write(folder, "audit.json", report);
  assert.deepEqual(before, report.final);
}
