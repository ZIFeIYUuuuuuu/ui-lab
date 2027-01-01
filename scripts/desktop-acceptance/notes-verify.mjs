import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { hosts } from "./session.mjs";
import { snapshot, write } from "./receipts.mjs";
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
const base = "reports/notes-2026-12-27";
const summary = [];
for (const [i, host] of hosts.entries()) {
  const candidates = fs
    .readdirSync(base)
    .filter((name) => name.startsWith(host.id.replaceAll(" ", "-") + "-"))
    .sort()
    .reverse();
  const id = candidates.find(
    (name) =>
      fs.existsSync(base + "/" + name + "/hashes.json") &&
      fs.existsSync(base + "/" + name + "/approved.png") &&
      fs.existsSync(base + "/" + name + "/shared.png"),
  );
  assert.ok(id, host.id);
  const dir = path.join(base, id);
  const load = (key) =>
    JSON.parse(fs.readFileSync(dir + "/" + key + ".json", "utf8"));
  const r = load("result"),
    batch = load("batch"),
    source = load("A/manifest"),
    generation = load("A/run"),
    hashes = load("hashes");
  assert.ok(
    r.runtime.packaged && r.complete && r.revoked && r.errors.length === 0,
  );
  assert.deepEqual(r.baseline, r.final);
  assert.deepEqual(hashes.baseline, hashes.final);
  assert.deepEqual(snapshot(host), r.final);
  assert.ok(
    hashes.written.every((f) => f.expected === f.actual) &&
      hashes.restored.every((f) => f.before === f.actual),
  );
  assert.ok(r.final.clean && r.final.trees === 1);
  assert.deepEqual(hashes.appliedStyle, r.candidate);
  assert.equal(r.candidate[0][0], "18px");
  assert.equal(r.candidate[0][2], "rgb(24, 50, 74)");
  assert.equal(r.candidate[1][1], "2px");
  assert.equal(r.candidate[1][0], r.initial[1][0]);
  assert.equal(r.transaction, hashes.transaction);
  assert.ok(
    hashes.live.before !== hashes.live.after &&
      !hashes.live.keyboardConfirmation,
  );
  assert.notEqual(r.parent, r.originalKey);
  assert.equal(source.feedback.parent, r.parent);
  assert.deepEqual(source.feedback.rows, batch.rows);
  assert.deepEqual(
    batch.rows.map((p) => p.id),
    r.selected.map((p) => p.id),
  );
  assert.ok(r.omitted && !JSON.stringify(source).includes(r.omitted));
  assert.ok(
    batch.rows.length === 2 &&
      batch.targets.length === 2 &&
      batch.rows.every((p) => p.replies.length === 1 && !p.shot),
  );
  assert.ok(batch.rows.every((p) => batch.results[p.pin.target]));
  assert.ok(generation.tokens > 0 && generation.threadId && generation.turnId);
  const store =
    "workbench/.local/desktop/continuous" +
    i +
    "/walkthrough/" +
    source.project;
  const editions = fs
    .readdirSync(store)
    .filter((n) => n.endsWith(".json"))
    .flatMap(
      (f) => JSON.parse(fs.readFileSync(path.join(store, f), "utf8")).editions,
    );
  const parent = editions.find((e) => e.key === r.parent),
    accepted = editions.find((e) => e.transaction === r.transaction);
  assert.ok(accepted && parent);
  assert.equal(accepted.source, r.parent);
  const linked = accepted.posts.filter((p) => accepted.batch.includes(p.id));
  assert.deepEqual(
    linked.map((p) => p.origin),
    batch.rows.map((p) => p.id),
  );
  const follow = fs
    .readdirSync(base)
    .sort()
    .reverse()
    .find((d) => {
      if (
        !d.startsWith("follow-" + i + "-") ||
        !fs.existsSync(base + "/" + d + "/audit.json")
      )
        return false;
      const check = JSON.parse(fs.readFileSync(base + "/" + d + "/audit.json"));
      return (
        check.pass &&
        check.version === r.parent &&
        check.originalShots?.length === 2 &&
        check.members === 3
      );
    });
  assert.ok(follow);
  const followData = JSON.parse(
    fs.readFileSync(base + "/" + follow + "/audit.json"),
  );
  assert.deepEqual(followData.first, followData.second);
  assert.ok(followData.first.some((a) => a.state === "paused"));
  assert.deepEqual(
    followData.originalShots,
    linked.map((post) => post.origin),
  );
  assert.ok(
    linked.every(
      (p) =>
        p.status === "已解决" &&
        parent.posts
          .find((row) => row.id === p.origin)
          ?.shot?.startsWith("data:image/jpeg"),
    ),
  );
  console.log("跨重启复核", follow);
  assert.equal(parent.posts.find((p) => p.id === r.omitted)?.status, "待处理");
  const verdict = load("verdict"),
    negative = load("negative");
  assert.equal(negative.verdict, "blocked");
  assert.ok(
    negative.checks.some((row) =>
      row.issues.some((s) => s.includes("锁定部件")),
    ),
  );
  assert.equal(verdict.stage, "verified");
  assert.equal(
    new Set(
      verdict.checks
        .filter((c) => !c.issues.length)
        .map((c) => c.mode + c.width),
    ).size,
    4,
  );
  const hits = r.cursors.map((p, k) =>
    Math.hypot(...p.map((n, j) => n - r.coordinates[1 - k][j])),
  );
  assert.ok(Math.max(...hits) < 0.018);
  const duration = Number(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "csv=p=0",
        dir + "/workflow.mp4",
      ],
      { encoding: "utf8" },
    ),
  );
  assert.ok(duration > 0);
  const item = {
    name: host.id,
    follow,
    id,
    route: host.route,
    version: r.parent,
    accepted: accepted.key,
    transaction: r.transaction,
    thread: generation.threadId,
    turn: generation.turnId,
    model: generation.model,
    tokens: generation.tokens,
    targets: linked.map((p) => p.pin.target),
    submitted: batch.rows.length,
    rechecked: linked.length,
    omitted: r.omitted,
    revoked: r.revoked,
    cursorDistance: hits,
    duration,
    verdict: verdict.checks,
    blocked: negative.verdict,
    applied: hashes.appliedStyle,
    files: hashes.written.map((f) => f.path),
    live: hashes.live,
    baseline: hashes.final,
  };
  summary.push(item);
  console.log(
    item.name,
    id,
    item.submitted,
    item.rechecked,
    item.transaction,
    item.files.length,
    item.duration,
  );
}
write(base, "summary.json", summary);
const html = fs.readFileSync(
  new URL("./notes-template.html", import.meta.url),
  "utf8",
);
fs.writeFileSync(
  base + "/index.html",
  html.replace("/* REPORT */null", () =>
    JSON.stringify(summary).replaceAll("<", "\\u003c"),
  ),
);
const b = await chromium.launch({ headless: true, channel: "chrome" });
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const seen = [];
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL(base + "/index.html").href);
  const tabs = await page.locator("nav button").all();
  assert.equal(tabs.length, 2);
  for (const tab of tabs) {
    await tab.click();
    for (const step of await page.locator("aside button").all()) {
      await step.click();
      await page.waitForFunction(() => {
        const el = document.querySelector("figure img,figure video");
        return el?.naturalWidth > 0 || el?.videoWidth > 0;
      });
      seen.push(
        await page.locator("figure img,figure video").getAttribute("src"),
      );
    }
    for (const a of await page.locator("a").all())
      assert.ok(fs.existsSync(path.join(base, await a.getAttribute("href"))));
  }
  assert.equal(errors.length, 0);
  write(base, "viewer-check", { seen, errors });
  console.log("Media", seen.length);
} finally {
  await b.close();
}
