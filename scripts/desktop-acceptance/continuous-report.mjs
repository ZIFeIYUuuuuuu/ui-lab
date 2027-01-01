import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { hosts } from "./session.mjs";
import { preserve, snapshot, write } from "./receipts.mjs";
const root = "reports/continuous-2026-12-23";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const folders = fs.readdirSync(root).sort().reverse();
const choose = (prefix, file) => {
  const found = folders.find(
    (f) => f.startsWith(prefix) && fs.existsSync(path.join(root, f, file)),
  );
  assert.ok(found, prefix + " " + file);
  return found;
};
const summary = [];
for (const host of hosts) {
  const id = choose(host.id.replaceAll(" ", "-") + "-", "negative.json");
  const folder = root + "/" + id;
  const load = (file) => read(folder + "/" + file + ".json");
  assert.equal(load("runtime").packaged, true);
  const state = load("first/draw");
  const threads = [];
  for (const step of ["first", "step1", "step2"]) {
    const data = load(step + "/draw");
    if (step !== "first") preserve(folder + "/" + step, data);
    assert.equal(data.task.status, "complete");
    for (const [i, card] of data.cards.entries()) {
      const dir = step + "/" + String.fromCharCode(65 + i);
      const run = load(dir + "/run");
      assert.equal(card.stage, "ready");
      assert.equal(card.thread, run.threadId);
      assert.ok(run.tokens > 0);
      const changes = load(dir + "/changes");
      threads.push({
        ...run,
        name: card.name,
        step,
        fingerprint: changes.fingerprint,
        hmr: changes.hmr,
      });
    }
  }
  assert.equal(state.cards.length, 3);
  assert.equal(new Set(threads.map((t) => t.threadId)).size, 5);
  assert.equal(new Set(threads.map((t) => t.fingerprint)).size, 5);
  assert.deepEqual(load("comparison").keyboard, ["A", "B", "A"]);
  const style = load("step2");
  assert.deepEqual(style.computed, ["18px", "rgb(24, 50, 74)", "2px"]);
  assert.equal(style.steps[0], state.cards[1].name);
  const negative = load("negative");
  assert.equal(negative.verdict, "blocked");
  assert.ok(
    negative.checks.some((c) => c.issues.some((e) => e.includes("锁定部件"))),
  );
  const verified = load("verdict");
  assert.equal(verified.stage, "verified");
  assert.equal(
    new Set(
      verified.checks
        .filter((c) => !c.issues.length)
        .map((c) => c.mode + "-" + c.width),
    ).size,
    4,
  );
  const audit = load("verified/audit");
  assert.ok(
    audit.ok &&
      audit.results.every(
        (row) =>
          row.previousChecks.length === 1 &&
          row.previousChecks[0].revision === row.previousChecks[0].expected,
      ),
  );
  const hashes = load("hashes");
  assert.deepEqual(hashes.baseline, hashes.final);
  assert.deepEqual(snapshot(host), hashes.final);
  assert.ok(hashes.final.clean && hashes.final.trees === 1);
  assert.ok(
    hashes.written.every((f) => f.expected === f.actual) &&
      hashes.restored.every((f) => f.before === f.actual),
  );
  assert.ok(
    hashes.live.before !== hashes.live.after &&
      !hashes.live.keyboardConfirmation,
  );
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
        folder + "/workflow.mp4",
      ],
      { encoding: "utf8" },
    ),
  );
  assert.ok(duration > 0);
  summary.push({
    name: host.id,
    id,
    threads,
    computed: style.computed,
    keyboard: load("comparison").keyboard,
    checks: verified.checks,
    negative: negative.verdict,
    transaction: hashes.transaction,
    files: hashes.written.map((f) => f.path),
    live: hashes.live,
    baseline: hashes.final,
    duration,
  });
}
const demo = choose("demo-", "result.json"),
  extend = choose("extend-", "hashes.json");
const interactive = read(root + "/" + demo + "/result.json");
assert.notEqual(interactive.before, interactive.after);
const chain = read(root + "/" + extend + "/steps.json");
assert.equal(chain.steps.length, 4);
assert.notDeepEqual(chain.before, chain.hover);
const extended = read(root + "/" + extend + "/hashes.json");
assert.deepEqual(extended.baseline, extended.final);
write(root, "summary.json", { summary, demo, extend, interactive, chain });
console.log(
  summary.map((s) => [
    s.id,
    s.threads.length,
    s.files.length,
    s.duration,
    s.live,
  ]),
  demo,
  extend,
);
const template = fs.readFileSync(
  new URL("./continuous-template.html", import.meta.url),
  "utf8",
);
fs.writeFileSync(
  root + "/index.html",
  template.replace("/* EVIDENCE */null", () =>
    JSON.stringify({ summary, demo, extend, chain, interactive }).replaceAll(
      "<",
      "\\u003c",
    ),
  ),
);
