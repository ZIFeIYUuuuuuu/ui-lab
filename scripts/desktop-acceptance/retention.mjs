import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { session, evidence, sleep, hosts } from "./session.mjs";
import { preserve, snapshot, write, review, undo } from "./receipts.mjs";
import { configure, launch, waitForJob, drag } from "./source-flow.mjs";
import { guest } from "./native.mjs";
const host = hosts[0];
const baseline = snapshot(host);
assert.ok(baseline.clean && baseline.trees === 1);
const folder = path.join(evidence, "phase4", "reopen-" + Date.now());
const profile = process.argv.includes("--local") ? "local" : "reopen";
fs.mkdirSync(folder, { recursive: true });
const receipt = { baseline, profile };
let s;
async function close() {
  if (!s) return;
  const old = s;
  s = undefined;
  await old.close();
}
async function begin() {
  s = await session(profile);
  await s.resize(1440, 870);
}
async function mounted() {
  await begin();
  await s.mount(host.id);
}
try {
  console.log("folder", folder);
  if (!process.argv.includes("--open")) {
    await begin();
    await configure(s, host.id, 1, undefined, folder);
    await launch(s, 1);
    const created = await waitForJob(s, folder);
    preserve(folder, created);
    receipt.original = created.task;
    receipt.thread = created.cards[0].thread;
    await s.button("留用").click();
    await s.waitFor((state) => state.saved?.track === "source");
    await s.capture(folder + "/kept.png");
    await close();
    console.log("first session closed");
    assert.deepEqual(snapshot(host), baseline);
  }
  await mounted();
  await s.button("重开留用版").click();
  const reopened = await s.waitFor(
    (state) =>
      state.task?.status === "complete" ||
      state.task?.status === "error" ||
      state.notice?.level === "error",
    92000,
  );
  assert.equal(
    reopened.task?.status,
    "complete",
    reopened.notice?.message || reopened.task?.logs.at(-2),
  );
  const card = reopened.cards[0];
  assert.equal(reopened.task.tokens, 0);
  if (receipt.thread) assert.equal(card.thread, receipt.thread);
  assert.equal(reopened.kept, card.id);
  const dir = path.dirname(card.manifest);
  assert.ok(!fs.existsSync(path.join(dir, "codex.jsonl")));
  const manifest = JSON.parse(fs.readFileSync(card.manifest));
  assert.ok(manifest.reopened && manifest.request === null);
  receipt.reopened = {
    id: card.id,
    thread: card.thread,
    manifest: manifest.reopened,
    activeTokens: reopened.task.tokens,
  };
  await s.capture(folder + "/reopened.png");
  console.log("reopened", receipt.reopened);
  await s.button("录制预览").click();
  await s.waitFor((state) => state.recording);
  receipt.first = await drag(s, host.id, 1, 2, folder);
  await sleep(430);
  receipt.reverse = await drag(s, host.id, 2, 1, folder);
  await sleep(540);
  await s.button("停止录屏").click();
  const file = (
    await s.waitFor((state) => state.notice?.path?.endsWith("mkv"), 60000)
  ).notice.path;
  for (const name of ["preview.mkv", "preview.mp4", "frames.json"])
    fs.copyFileSync(
      path.join(path.dirname(file), name),
      path.join(folder, name),
    );
  await s.button("审查差异").click();
  await s.waitFor((state) => state.review?.stage === "prepared");
  const source = path.join(card.tree, host.file);
  const prior = fs.readFileSync(source);
  const changed = Buffer.concat([prior, Buffer.from("\n")]);
  fs.writeFileSync(source, changed);
  try {
    await s.button("验证两种动效").click();
    const refused = await s.waitFor(
      (state) => state.review?.stage === "blocked",
      60000,
    );
    receipt.drift = refused.review.error;
    assert.ok(receipt.drift.includes(host.file));
    assert.equal(
      await s.page.getByRole("button", { name: /^确认写回/ }).count(),
      0,
    );
    await s.page.locator(".diff-title").scrollIntoViewIfNeeded();
    await s.capture(folder + "/external-change.png");
    console.log("external edit blocked", receipt.drift);
  } finally {
    if (!fs.readFileSync(source).equals(changed))
      throw Error("外部编辑，保留工作树");
    fs.writeFileSync(source, prior);
  }
  await sleep(800);
  const plan = await review(s, folder, host);
  const oldUrl = (await s.state()).url;
  await s.page.getByRole("button", { name: /^确认写回/ }).click();
  const live = await s.waitFor(
    (state) =>
      state.server === "ready" &&
      state.url !== oldUrl &&
      state.history[0]?.canUndo,
    95000,
  );
  assert.ok(plan.files.length === 2);
  receipt.written = live.history[0].id;
  await (await guest(s)).locator("[data-uil-scope]").waitFor();
  await s.capture(folder + "/live.png");
  await close();
  await mounted();
  assert.equal((await s.state()).history[0].id, receipt.written);
  await (await guest(s)).locator("[data-uil-scope]").waitFor();
  receipt.afterRestart = await drag(s, host.id, 1, 2, folder);
  await s.capture(folder + "/restart.png");
  await undo(s, host, folder);
  receipt.final = snapshot(host);
  assert.deepEqual(receipt.final, baseline);
  console.log("PASS", receipt.written, receipt.final.clean);
} finally {
  if (!snapshot(host).clean) {
    if (!s) await mounted();
    await undo(s, host, folder);
  }
  await close();
  receipt.exit = snapshot(host);
  write(folder, "reopen.json", receipt);
  assert.deepEqual(receipt.exit, baseline);
}
