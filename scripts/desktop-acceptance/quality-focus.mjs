import { session, hosts, sleep } from "./session.mjs";
import { testHost } from "./source-flow.mjs";
import { guest, point, measureLayout } from "./native.mjs";
import { snapshot, preserve, write, undo } from "./receipts.mjs";
import { film } from "./movie.mjs";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const profile = process.argv[2];
assert(/^quality-[01]-\d+$/.test(profile));
const i = Number(profile.split("-")[1]),
  host = hosts[i],
  cfg = testHost[host.id];
const source = path.resolve("reports/quality-2026-12-31", profile);
const run = JSON.parse(fs.readFileSync(source + "/run.json"));
const root = path.join(source, "focused-" + Date.now());
fs.mkdirSync(root);
const before = snapshot(host);
assert(before.clean && before.trees === 1 && before.entry === host.expected);
const s = await session(profile, true),
  page = s.page;
const report = { name: host.id, before, run: run.id, errors: s.errors };
const press = (name) => s.button(name).click();
const state = () =>
  page.evaluate(() => window.workbench.quality({ op: "status" }));
const snap = async (key) => {
  await sleep(240);
  await s.capture(root + "/" + key + ".png");
};
const wait = async (check, timeout = 65000) => {
  const stop = Date.now() + timeout;
  let change = "";
  while (Date.now() < stop) {
    const v = await state();
    if (change !== v.status) {
      change = v.status;
      console.log(change);
    }
    if (v.error) throw Error(v.error);
    if (await page.locator(".quality-pane [role=alert]").count())
      throw Error(
        await page.locator(".quality-pane [role=alert]").first().innerText(),
      );
    if (check(v)) return v;
    await sleep(440);
  }
  throw Error("等待修正超时");
};
const metric = async () => {
  const view = await guest(s);
  return view
    .locator(i ? ".lg-methods" : ".catalog-controls")
    .evaluate((root) => {
      const rect = root.getBoundingClientRect(),
        css = getComputedStyle(root);
      const rows = [...root.querySelectorAll("button[aria-pressed]")]
        .slice(0, 2)
        .map((button) => {
          const style = getComputedStyle(button);
          return {
            selected: button.getAttribute("aria-pressed") === "true",
            fg: style.color,
            bg: style.backgroundColor,
            edge:
              style.borderBottomWidth +
              " " +
              style.borderBottomStyle +
              " " +
              style.boxShadow,
            emphasis:
              (style.boxShadow.includes("inset") &&
                /0px\s+-[1-9][\d.]*px\s+0px/.test(style.boxShadow)) ||
              (parseFloat(style.borderBottomWidth) > 0 &&
                style.borderBottomStyle !== "none"),
            line: style.outline,
            top: button.getBoundingClientRect().top,
          };
        });
      return {
        width: innerWidth,
        height: rect.height,
        above: css.paddingTop,
        below: css.paddingBottom,
        overflow: root.scrollWidth - root.clientWidth,
        rows,
      };
    });
};
async function switchBack() {
  const v = await guest(s),
    tab = v.locator(cfg.target + " button");
  const active = () =>
    tab.evaluateAll(
      (nodes) =>
        nodes.findIndex((b) => b.getAttribute("aria-pressed") === "true") + 1,
    );
  const result = [];
  for (const n of [2, 1]) {
    const p = await point(s, cfg.target + " button:nth-child(" + n + ")");
    await v.mouse.click(p.x, p.y);
    await sleep(400);
    assert.equal(await active(), n);
    result.push({
      index: n,
      count: await v.locator(i ? "input[type=password]" : cfg.result).count(),
      metric: await metric(),
    });
  }
  assert.notEqual(result[0].count, result[1].count);
  for (const [n, k] of [
    [2, "Enter"],
    [1, "Space"],
  ]) {
    await tab.nth(n - 1).focus();
    await v.keyboard.press(k);
    await sleep(375);
    assert.equal(await active(), n);
  }
  return result;
}
let stop;
console.log(root);
try {
  await s.resize(1440, 900);
  await s.mount(host.id);
  await s.waitFor((v) => v.connection.phase === "online", 85000);
  await press("视觉评审");
  await page
    .locator(".quality-scroll summary")
    .filter({ hasText: "本页评审历史" })
    .click();
  const index = (await state()).history.findIndex((r) => r.id === run.id);
  assert(index >= 0, "评审记录不存在");
  await page.locator(".q-history").nth(index).click();
  await wait((v) => v.run?.id === run.id);
  await page.locator('[data-round="0"]').click();
  await page.locator(".q-result").waitFor();
  await page.getByLabel("选择发现 1", { exact: true }).check();
  report.initial = await metric();
  await snap("selected");
  await press("仅修正所选项");
  await wait((v) => v.busy || v.status.startsWith("单项修正"));
  const complete = await wait(
    (v) => !v.busy && v.status.startsWith("单项修正已复核"),
    360000,
  );
  const done = await s.state(),
    card = done.cards.find((c) => c.id === done.current);
  assert.equal(complete.run.rounds.length, run.rounds.length);
  assert.equal(done.review?.stage, "verified");
  assert(card?.manifest && card.versionId && card.thread && done.task.tokens);
  const manifest = JSON.parse(fs.readFileSync(card.manifest));
  assert.equal(manifest.correctionEvidence.critic, run.rounds[0].critique.turn);
  assert.equal(manifest.decision.trigger, "独立评审修正");
  assert(!run.rounds.some((r) => r.critique.thread === card.thread));
  preserve(root, done);
  report.version = card.versionId;
  report.generator = card.thread;
  report.checks = done.review.checks;
  assert.equal(report.checks.length, 4);
  assert(report.checks.every((v) => !v.issues.length));
  report.candidate = await metric();
  console.log(
    "revision",
    card.versionId,
    "metric",
    JSON.stringify(report.candidate),
  );
  assert(report.candidate.overflow <= 1);
  if (i) {
    assert.notEqual(report.initial.rows[0].bg, report.candidate.rows[0].bg);
    assert.notEqual(report.candidate.rows[0].fg, report.initial.rows[0].fg);
    assert.notEqual(report.candidate.rows[0].edge, report.initial.rows[0].edge);
    assert(
      report.candidate.rows[0].emphasis && !report.candidate.rows[1].emphasis,
    );
  } else {
    assert.equal(report.candidate.above, "16px");
    assert.equal(report.candidate.below, "16px");
    assert(report.candidate.height < report.initial.height);
  }
  await snap("revised");
  report.candidateActions = await switchBack();
  await page.getByLabel("预览视口").selectOption("1280");
  await s.waitFor((v) => v.viewport === 1280);
  await sleep(700);
  report.compact = await metric();
  assert.equal(report.compact.width, 1280);
  assert(report.compact.overflow <= 1);
  await snap("compact");
  await page.getByLabel("预览视口").selectOption("1440");
  await sleep(600);
  await press("审查当前差异");
  const sourceReview = path.join(
    path.dirname(card.manifest),
    "reviews",
    done.review.id,
  );
  fs.cpSync(sourceReview, root + "/review", { recursive: true });
  execFileSync("git", [
    "-C",
    host.dir,
    "apply",
    "--check",
    root + "/review/source.diff",
  ]);
  await snap("diff");
  stop = await film(s, root);
  await page.getByRole("button", { name: /^确认写回/ }).click();
  const written = await s.waitFor(
    (v) =>
      (v.server === "ready" &&
        v.url !== done.url &&
        v.history.some((h) => h.canUndo)) ||
      v.notice?.level === "error",
    125000,
  );
  if (written.notice?.level === "error") throw Error(written.notice.message);
  report.transaction = written.history.find((h) => h.canUndo)?.id;
  assert(report.transaction);
  report.written = done.review.files.map((f) => ({
    file: f.path,
    expected: f.after,
    actual: createHash("sha256")
      .update(fs.readFileSync(path.join(host.dir, f.path)))
      .digest("hex"),
  }));
  assert(report.written.every((f) => f.expected === f.actual));
  await sleep(800);
  report.applied = await metric();
  assert.equal(report.applied.above, report.candidate.above);
  assert.equal(report.applied.rows[0].bg, report.candidate.rows[0].bg);
  report.appliedActions = await switchBack();
  if (i) {
    for (const rows of [report.appliedActions, report.candidateActions])
      for (const action of rows) {
        assert(action.metric.rows[action.index - 1].emphasis);
        assert(!action.metric.rows[action.index === 1 ? 1 : 0].emphasis);
      }
  }
  report.layout = await measureLayout(s);
  await snap("applied");
  await undo(s, host, root);
  assert.deepEqual(snapshot(host), before);
  const tx = path.resolve(
    "workbench/.local/desktop-transactions",
    run.project,
    report.transaction,
    "transaction.json",
  );
  fs.copyFileSync(tx, root + "/transaction.json");
  report.restored = await metric();
  assert.equal(report.restored.above, report.initial.above);
  assert.equal(report.restored.rows[0].bg, report.initial.rows[0].bg);
  assert.deepEqual(s.errors, []);
  console.log("PASS", host.id, report.transaction);
  report.ok = true;
} catch (e) {
  console.log("FAIL", e.message.slice(0, 260));
  report.failure = e.message.slice(0, 520);
  await snap("failure").catch(() => {});
  throw e;
} finally {
  try {
    if ((await s.state()).history.some((v) => v.canUndo))
      await undo(s, host, root);
    if (stop) await stop();
  } finally {
    await s.close();
    report.final = snapshot(host);
    write(root, "result.json", report);
    assert.deepEqual(report.final, before);
  }
}
