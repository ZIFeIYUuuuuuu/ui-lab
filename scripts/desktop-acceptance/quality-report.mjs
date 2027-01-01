import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { hosts } from "./session.mjs";
import { snapshot } from "./receipts.mjs";
const root = path.resolve("reports/quality-2026-12-31");
const file = (s) => path.join(root, s);
const read = (f) => JSON.parse(fs.readFileSync(file(f)));
const present = (f) => {
  assert.ok(fs.statSync(file(f)).size > 0, f);
  return f;
};
const hash = (input) => createHash("sha256").update(input).digest("hex");
const latest = (prefix, dir = "", match = (v) => v.ok) => {
  const name = fs
    .readdirSync(file(dir))
    .sort()
    .reverse()
    .find((x) => {
      if (!x.startsWith(prefix)) return false;
      const p = path.join(dir, x, "result.json");
      return fs.existsSync(file(p)) && match(read(p));
    });
  assert(name, "未找到通过的运行 " + prefix);
  return path.join(dir, name);
};
const threads = new Set(),
  turns = new Set();
function receipt(row) {
  assert(row.turn && row.thread && row.tokens > 0);
  assert(!threads.has(row.thread) && !turns.has(row.turn));
  threads.add(row.thread);
  turns.add(row.turn);
}
const rows = hosts.map((host, i) => {
  const dir = latest("quality-" + i + "-");
  const focus = latest(
    "focused-",
    dir,
    (r) => r.ok && (!i || r.applied.rows[0].emphasis),
  );
  const local = latest("local-review-" + i + "-");
  const gates = latest("gates-", dir);
  const get = (p) => read(dir + "/" + p + ".json");
  const run = get("run"),
    cycle = get("result"),
    fixed = read(focus + "/result.json"),
    mcp = read(local + "/result.json"),
    guard = read(gates + "/result.json");
  const current = snapshot(host);
  assert(
    current.clean && current.trees === 1 && current.entry === host.expected,
  );
  for (const result of [cycle, fixed, mcp, guard]) {
    assert(result.ok);
    assert.deepEqual(result.before, current);
    assert.deepEqual(result.final, current);
    assert.deepEqual(result.errors, []);
  }
  assert.equal(run.route, host.route);
  assert.equal(run.briefId, hash(JSON.stringify(run.brief)));
  assert.equal(run.brief.budget, 2);
  assert(run.attempts <= 2 && run.attempts === run.rounds.length - 1);
  assert(run.rounds.at(-1).rejected && run.restore);
  assert.equal(run.stop, i ? "gate" : "plateau");
  assert.equal(cycle.createdNote.selected, 0);
  assert.equal(guard.history, run.id);
  assert(guard.imported && guard.stopped.tokens === 0);
  assert.deepEqual(
    guard.views.map((v) => v.width),
    [1280, 1440, 1920],
  );
  assert.equal(mcp.contracts.length, 9);
  assert(
    mcp.changedSelectionRevoked && mcp.revoked && mcp.capture.initiallyBlocked,
  );
  assert(
    mcp.contracts.every((tool) =>
      mcp.mcp.some((v) => v.tool === tool && v.result === "OK"),
    ),
  );
  assert(mcp.mcp.filter((v) => v.result === "FORBIDDEN").length >= 5);
  assert(
    mcp.mcp.some((v) => v.result === "UNKNOWN_TOOL") &&
      mcp.mcp.some((v) => v.result === "INVALID_ARGUMENTS"),
  );
  const evidenceRoot = path.resolve(
    "workbench/.local/desktop",
    dir,
    "quality",
    run.id,
  );
  const finalRecord = JSON.parse(
    fs.readFileSync(path.join(evidenceRoot, "run.json")),
  );
  assert.equal(finalRecord.id, run.id);
  assert(
    finalRecord.rounds.some((r) =>
      r.notes?.some((n) => n.no === cycle.createdNote.no),
    ),
  );
  for (const f of ["run.json", "评审记录.md"])
    fs.copyFileSync(path.join(evidenceRoot, f), file(dir + "/evidence/" + f));
  const measures = [];
  for (const [k, round] of run.rounds.entries()) {
    const verdict = round.critique;
    receipt(verdict);
    const critic = get("evidence/" + round.id + "/critic");
    assert.equal(critic.generatorNotesIncluded, false);
    assert.equal(critic.turn, verdict.turn);
    assert.equal(critic.images.length, verdict.inputs.length);
    assert(verdict.issues.length <= 3);
    assert.deepEqual(
      round.facts.map((f) => [f.width, f.height]),
      [
        [1440, 1000],
        [1280, 800],
      ],
    );
    assert(round.facts.every((f) => f.masked > 0 && f.route === run.route));
    assert(
      ["wide", "focus", "compact", "reduced"].every((id) =>
        round.frames.some((f) => f.id === id),
      ),
    );
    for (const image of round.frames) {
      const payload = fs.readFileSync(
        file(dir + "/evidence/" + round.id + "/" + image.image),
      );
      assert.equal(hash(payload), image.hash);
      assert(critic.inputs.includes(image.hash));
    }
    assert(
      verdict.issues.every(
        (f) =>
          round.frames.some((img) => img.id === f.frame) &&
          round.scope.some((v) => v.key === f.area),
      ),
    );
    if (k) {
      receipt(round.generation);
      const prior = run.rounds[k - 1];
      assert.equal(verdict.previous.length, prior.critique.issues.length);
      assert(
        critic.inputs.includes(prior.frames.find((f) => f.id === "wide").hash),
      );
      const proposal = get("evidence/attempt-" + k + "/generation");
      assert.equal(proposal.critic, prior.critique.turn);
      assert.equal(proposal.generation.parent, prior.version);
      assert.equal(proposal.generation.version, round.version);
      assert.equal(round.checks.length, 4);
      assert(round.checks.every((c) => !c.issues.length));
    }
    measures.push({
      version: round.version,
      frames: round.frames.length,
      critic: critic.turn,
      thread: critic.thread,
      model: critic.model,
      generator: round.generation?.turn,
      progress: critic.progress,
      verdict: critic.verdict,
      issues: critic.issues.length,
      checks: round.checks?.length ?? 0,
    });
  }
  const candidate = read(focus + "/A/manifest.json");
  const model = read(focus + "/A/run.json");
  receipt({ turn: model.turnId, thread: model.threadId, tokens: model.tokens });
  assert.equal(
    run.rounds[0].critique.turn,
    candidate.correctionEvidence.critic,
  );
  assert.equal(fixed.checks.length, 4);
  assert(fixed.checks.every((c) => !c.issues.length));
  assert(
    fixed.written.length >= 2 &&
      fixed.written.every((f) => f.expected === f.actual),
  );
  const tx = read(focus + "/transaction.json");
  assert.equal(tx.id, fixed.transaction);
  assert.equal(tx.status, "undone");
  assert.equal(tx.version, fixed.version);
  assert.deepEqual(
    fixed.appliedActions.map((v) => v.index),
    [2, 1],
  );
  assert.notEqual(fixed.appliedActions[0].count, fixed.appliedActions[1].count);
  assert(fixed.applied.overflow <= 1 && fixed.compact.overflow <= 1);
  if (!i) {
    assert.equal(fixed.applied.above, "16px");
    assert.equal(fixed.applied.below, "16px");
    assert(fixed.applied.height < fixed.initial.height);
  } else {
    assert(fixed.applied.rows[0].emphasis);
    assert(
      fixed.appliedActions.every(
        (a) =>
          a.metric.rows[a.index - 1].emphasis &&
          !a.metric.rows[a.index === 1 ? 1 : 0].emphasis,
      ),
    );
  }
  if (i) {
    const pngDir = file(focus + "/review/verify");
    const pngs = fs.readdirSync(pngDir).filter((n) => n.endsWith(".png"));
    const samples = pngs.map((name) => {
      const width = Number(name.split("-")[0]);
      const payload = execFileSync(
        "ffmpeg",
        [
          "-v",
          "error",
          "-i",
          path.join(pngDir, name),
          "-pix_fmt",
          "rgb24",
          "-f",
          "rawvideo",
          "-",
        ],
        { maxBuffer: 9000000 },
      );
      const pixel = (x, y) =>
        Array.from(
          payload.subarray((width * y + x) * 3, (width * y + x) * 3 + 3),
        );
      const dark = (x, y) => Math.max(...pixel(x, y)) < 70;
      const solid = [];
      for (let y = 2; y < payload.length / 3 / width - 2; y++) {
        const x = width / 2 - 100;
        if (!dark(x, y) || !dark(x, y + 1) || dark(x, y - 1) || dark(x, y + 2))
          continue;
        let consecutive = 0;
        for (let col = x - 50; col <= x + 50; col++)
          if (
            dark(col, y) &&
            dark(col, y + 1) &&
            !dark(col, y - 1) &&
            !dark(col, y + 2) &&
            !dark(col + 177, y)
          )
            consecutive++;
        if (consecutive > 90)
          solid.push({
            startY: y,
            confirmedColumns: consecutive,
            above: pixel(x, y - 1),
            first: pixel(x, y),
            second: pixel(x, y + 1),
            below: pixel(x, y + 2),
          });
      }
      assert.equal(solid.length, 1);
      return { name, width, ...solid[0] };
    });
    assert.equal(samples.length, 4);
    fs.writeFileSync(
      file(focus + "/paint-check.json"),
      JSON.stringify(samples, null, 2) + "\n",
    );
  }
  const manual = path.join(evidenceRoot, "manual-" + fixed.version);
  for (const f of ["generation.json", "verification.json"])
    fs.copyFileSync(path.join(manual, f), file(focus + "/" + f));
  const changes = read(focus + "/verification.json");
  if (i) assert(changes.effect.length);
  return {
    name: host.id,
    route: host.route,
    dir,
    focus,
    local,
    gates,
    stop: run.stop,
    restore: run.restore,
    decision: run.approval,
    reviewed: measures,
    attempts: run.attempts,
    comment: cycle.createdNote,
    correction: {
      version: fixed.version,
      turn: model.turnId,
      initial: fixed.initial,
      after: fixed.applied,
      compact: fixed.compact,
      proof: changes.effect,
      checks: fixed.checks.length,
    },
    transaction: fixed.transaction,
    files: fixed.written.map((r) => r.file),
    restored: current.digest,
    count: current.files,
    tools: mcp.contracts,
    requests: mcp.mcp.length,
    denied: mcp.mcp.filter((v) => v.result !== "OK").length,
  };
});
assert.equal(threads.size, 10);
assert.equal(turns.size, 10);
assert.equal(fs.readdirSync("desktop/.local/mcp").length, 0);
execFileSync("codesign", ["--verify", "desktop/dist/UI Lab.app"]);
assert(
  fs
    .readFileSync(file("package.log"), "utf8")
    .includes("17 source digests verified"),
);
fs.writeFileSync(
  file("summary.json"),
  JSON.stringify({ rows, threads: threads.size, turns: turns.size }, null, 2),
);
console.log(
  "Verified",
  rows.map((r) => [r.name, r.stop, r.transaction]),
  threads.size,
  "independent invocations",
);
