import fs from "node:fs";
import path from "node:path";
import { session, hosts, sleep } from "./session.mjs";
import { snapshot, write } from "./receipts.mjs";
import { measureLayout } from "./native.mjs";
import assert from "node:assert/strict";
const profile = process.argv[2];
assert(/^quality-[01]-\d+$/.test(profile));
const host = hosts[Number(profile.split("-")[1])];
const before = snapshot(host);
const base = path.resolve("reports/quality-2026-12-31", profile);
const run = JSON.parse(fs.readFileSync(path.join(base, "run.json")));
const dir = path.join(base, "gates-" + Date.now());
fs.mkdirSync(dir);
const s = await session(profile, true),
  { page } = s;
const click = (name) => s.button(name).click();
const panel = page.locator(".quality-pane");
const report = { profile, before, errors: s.errors };
const q = () => page.evaluate(() => window.workbench.quality({ op: "status" }));
const shot = async (key) => {
  await sleep(280);
  await s.capture(dir + "/" + key + ".png");
};
const wait = async (predicate) => {
  const end = Date.now() + 60000;
  while (Date.now() < end) {
    const v = await q();
    if (predicate(v)) return v;
    await sleep(250);
  }
  throw Error("timeout");
};
try {
  console.log(dir);
  await s.resize(1440, 900);
  await s.mount(host.id);
  await s.waitFor((v) => v.connection.phase === "online", 60000);
  await click("视觉评审");
  const original = await q();
  assert.equal(original.mcp.active, false);
  assert.equal(original.brief.task, run.brief.task);
  await panel.locator("summary").filter({ hasText: "本页评审历史" }).click();
  await panel
    .locator(".q-history")
    .filter({ hasText: run.brief.task })
    .last()
    .click();
  const reopened = await wait((v) => v.run?.id === run.id);
  assert(!reopened.canReview);
  assert.equal(reopened.run.rounds.length, run.rounds.length);
  assert.equal(await panel.locator(".q-authorization").count(), 0);
  await panel.locator(".q-result").waitFor();
  const views = [];
  for (const width of [1280, 1440, 1920]) {
    await s.resize(width, width === 1280 ? 800 : 920);
    await sleep(350);
    const boxes = await measureLayout(s);
    const shape = await panel.evaluate((el) => ({
      width: el.clientWidth,
      inside: el.scrollWidth,
      content: el.querySelector(".quality-scroll").clientWidth,
      all: el.querySelector(".quality-scroll").scrollWidth,
    }));
    assert.equal(shape.width, shape.inside);
    assert(shape.all - shape.content <= 1);
    assert.equal(await panel.count(), 1);
    views.push({ width, shape, boxes });
    await shot("panel-" + width);
  }
  report.views = views;
  await click("返回设计面板");
  await click("整页");
  await s.waitFor((v) => v.scope?.zones?.length > 0);
  await click("Codex 创作");
  await click("带入已存简报");
  await page.waitForFunction(
    (task) =>
      document
        .querySelector('[aria-label="布局意图"]')
        ?.value?.startsWith(task),
    run.brief.task,
  );
  report.imported = true;
  await shot("layout-brief");
  await click("设计简报与评审");
  await panel.locator(".q-result").waitFor();
  await click("编辑简报");
  await click("采集基线");
  await click("停止任务");
  const cancelled = await wait((v) => !v.busy && v.run?.stop === "cancelled");
  assert.equal(cancelled.tokens, 0);
  assert(!cancelled.run.rounds.some((r) => r.critique));
  report.stopped = {
    id: cancelled.run.id,
    reason: cancelled.status,
    tokens: cancelled.tokens,
  };
  await shot("cancelled");
  await click("只读 MCP");
  assert.equal((await q()).mcp.active, false);
  await click("视觉评审");
  assert.equal(await panel.count(), 1);
  assert.deepEqual(s.errors, []);
  report.history = reopened.run.id;
  report.ok = true;
  console.log("PASS", host.id, report.stopped);
} catch (e) {
  report.error = e.message.slice(0, 540);
  console.log(report.error);
  await shot("failure").catch(() => {});
  throw e;
} finally {
  await s.close();
  report.final = snapshot(host);
  write(dir, "result.json", report);
  assert.deepEqual(report.final, before);
}
