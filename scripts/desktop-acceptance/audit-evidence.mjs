import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { snapshot, write } from "./receipts.mjs";
import { hosts, evidence } from "./session.mjs";
import { interactionEntries } from "../../workbench/sdk/interaction-registry.js";

const read = (file) =>
  JSON.parse(fs.readFileSync(path.resolve(evidence, file), "utf8"));
const rows = (file) =>
  fs
    .readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
const sha = (file) =>
  createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const phase = "phase4/";
const recent = (prefix) =>
  fs
    .readdirSync(path.join(evidence, phase), { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        entry.name.startsWith(prefix + "-") &&
        /\d{12,}$/.test(entry.name),
    )
    .map((entry) => phase + entry.name)
    .sort()
    .at(-1);
const full = (file) => path.resolve(evidence, file);
const modeList = ["no-preference", "reduce"];
const actions = recent("actions");
const quick = read(actions + "/actions.json");
assert.equal(quick.rows.length, 32);
assert.deepEqual(quick.errors, []);
for (const recipe of interactionEntries.filter(
  (entry) => entry.handler !== "source",
)) {
  for (const mode of modeList) {
    const item = quick.rows.find(
      (row) => row.mode === mode && row.ref === recipe.id,
    );
    assert.ok(item?.passed);
    assert.equal(item.audit.length, 2);
    assert.ok(item.audit.every((row) => !row.issues.length));
    assert.ok(
      fs.existsSync(full(actions + "/" + item.kind + "-" + mode + ".png")),
    );
    if (recipe.handler === "hint")
      assert.ok(
        item.observations.overlap.length >= 6 &&
          item.observations.overlap.every((px) => px === 0),
      );
  }
}
const shell = read("phase2/electron.json"),
  packaged = read(phase + "packaged.json");
assert.ok(shell.complete && packaged.app.packaged);
assert.ok(Object.values(packaged.keyboard).every((v) => v === true));
assert.deepEqual(packaged.errors, []);
const validateLayout = (checks) => {
  const all = checks.flatMap((row) => row.views);
  assert.ok(
    all.length > 0 &&
      all.every(
        (item) =>
          item.debug &&
          item.overlap === 0 &&
          item.inside.visible === item.inside.reachable &&
          !item.inside.overlays,
      ),
  );
  return {
    layouts: checks.length,
    views: all.length,
    hits: all.reduce((sum, row) => sum + row.inside.reachable, 0),
  };
};
const layout = validateLayout(shell.layout);
const distinct = new Set();
const validateVideo = (file) => {
  const binary = full(file);
  const {
    streams: [data],
  } = JSON.parse(
    execFileSync("ffprobe", [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=codec_name,width,height,duration,nb_frames",
      "-of",
      "json",
      binary,
    ]),
  );
  execFileSync(
    "ffmpeg",
    ["-nostdin", "-v", "error", "-xerror", "-i", binary, "-f", "null", "-"],
    { timeout: 120000 },
  );
  return { file, ...data, sha256: sha(binary) };
};
const journeys = hosts.map((host) => {
  const slug = host.id === "Fieldnotes" ? "fieldnotes" : "moyag";
  const dir = recent(slug);
  const load = (file) => read(dir + "/" + file + ".json");
  const trace = load("journey"),
    hash = load("hashes"),
    guard = load("negative"),
    verdict = load("verdict"),
    transaction = load("transaction");
  assert.ok(trace.complete);
  assert.deepEqual(trace.errors, []);
  assert.equal(trace.cards.length, 3);
  assert.equal(trace.worktrees.trees, 4);
  assert.equal(trace.worktrees.digest, trace.baseline.digest);
  assert.deepEqual(trace.keyboard, ["A", "B", "A"]);
  assert.ok(trace.sizes.some((layout) => layout.views.length === 2));
  assert.deepEqual(trace.baseline, trace.final);
  assert.deepEqual(trace.final, snapshot(host));
  assert.equal(trace.final.trees, 1);
  assert.equal(trace.final.clean, true);
  assert.equal(trace.final.head, host.revision);
  assert.equal(trace.final.entry, host.expected);
  assert.equal(trace.chosen, trace.cards[1].id);
  assert.equal(transaction.status, "undone");
  assert.equal(transaction.id, hash.transaction);
  assert.equal(transaction.review, verdict.id ?? trace.review);
  assert.deepEqual(hash.baseline, hash.final);
  assert.deepEqual(hash.final, trace.final);
  assert.equal(hash.written.length, 2);
  assert.ok(
    hash.written.every(
      (file) => file.expected === file.actual && file.actual !== file.before,
    ),
  );
  assert.ok(hash.restored.every((file) => file.actual === file.before));
  assert.equal(hash.live.before, 1);
  assert.equal(hash.live.after, 2);
  assert.equal(hash.live.keyboardConfirmation, false);
  assert.equal(guard.verdict, "blocked");
  assert.ok(
    guard.faults.length && guard.faults[0].before !== guard.faults[0].broken,
  );
  assert.equal(guard.checks.length, 4);
  assert.ok(
    guard.checks.every((row) =>
      row.issues.some((issue) => issue.includes("锁定部件")),
    ),
  );
  assert.equal(verdict.stage, "verified");
  assert.equal(verdict.checks.length, 4);
  assert.ok(
    verdict.checks.every((row) => row.issues.length === 0 && row.tested > 0),
  );
  assert.equal(
    new Set(verdict.checks.map((row) => row.mode + row.width)).size,
    4,
  );
  assert.equal(sha(full(dir + "/source.diff")), verdict.digest);
  execFileSync("/usr/bin/git", [
    "-C",
    host.dir,
    "apply",
    "--check",
    full(dir + "/source.diff"),
  ]);
  const cards = trace.cards.map((entry, i) => {
    const key = "ABC"[i];
    const run = load(key + "/run"),
      changes = load(key + "/changes"),
      tree = load(key + "/tree"),
      manifest = load(key + "/manifest");
    const preflight = load(key + "/preflight/audit");
    const events = rows(full(dir + "/" + key + "/codex.jsonl"));
    assert.equal(run.threadId, entry.thread);
    assert.equal(manifest.id, entry.id);
    assert.ok(!distinct.has(run.threadId));
    distinct.add(run.threadId);
    assert.ok(
      events.some((e) => e.stage === "completed" && e.turnId === run.turnId),
    );
    assert.ok(
      events.some((e) => e.stage === "usage" && e.tokens === run.tokens),
    );
    assert.ok(
      changes.hmr &&
        tree.released &&
        !tree.retained &&
        !fs.existsSync(tree.tree),
    );
    assert.ok(preflight.ok && preflight.results.length === 2);
    if (slug === "moyag")
      assert.equal(load(key + "/typecheck").result, "passed");
    for (const mode of modeList) {
      const event = entry.modes.find((event) => event.mode === mode);
      assert.ok(
        event &&
          event.normalClick === 1 &&
          event.enter === 2 &&
          event.gesture.after === 2 &&
          !event.gesture.keyboardConfirmation,
      );
      if (mode === "reduce") assert.equal(event.sample.animations, 0);
      const movement = load(key + "/events-" + mode + "-1-2");
      assert.equal(movement.after, 2);
      assert.ok(
        movement.trace.some(
          (event) => event.type === "pointerup" && event.over === 2,
        ),
      );
      if (slug === "fieldnotes") assert.equal(event.gesture.afterCount, 85);
    }
    const proposal = path.join(
      "workbench/.local/desktop",
      "final-" + slug,
      "runs",
      manifest.task,
      key,
      "proposal.json",
    );
    if (fs.existsSync(proposal)) {
      const currentRun = JSON.parse(
        fs.readFileSync(path.join(path.dirname(proposal), "run.json")),
      );
      assert.equal(run.threadId, currentRun.threadId);
      fs.copyFileSync(proposal, full(dir + "/" + key + "/proposal.json"));
    }
    return {
      key,
      name: entry.name,
      summary: changes.summary,
      thread: run.threadId,
      turn: run.turnId,
      model: run.model,
      tokens: run.tokens,
      appearance: load(key + "/selection"),
      fingerprint: changes.fingerprint,
      hmr: changes.hmr,
      audit: load(key + "/status").audit,
      tree: tree.branch,
    };
  });
  assert.equal(new Set(cards.map((c) => c.fingerprint)).size, 3);
  assert.equal(
    new Set(cards.map((c) => c.appearance.background.join())).size,
    3,
  );
  assert.deepEqual(
    load("B/changes").files,
    Object.fromEntries(hash.written.map((file) => [file.path, file.actual])),
  );
  const video = validateVideo(dir + "/workflow.mp4");
  return {
    slug,
    dir,
    name: host.id,
    source: trace.selection,
    route: host.route,
    files: trace.final.files,
    baseline: host.revision,
    digest: trace.final.digest,
    history: hash.transaction,
    cardId: trace.chosen,
    layout: validateLayout(trace.sizes),
    cards,
    checks: verdict.checks,
    blocked: guard.checks.length,
    media: video,
    restored: hash.restored,
    switched: trace.switches.map((row) => row.elapsedMs),
  };
});
const third = recent("outside-registry"),
  nonquick = read(third + "/actions.json");
assert.ok(
  !interactionEntries.some((item) => item.id === nonquick.ref) &&
    nonquick.chosen.active === "true" &&
    nonquick.hover.active === "false",
);
const restored = recent("reopen");
const reload = read(restored + "/reopen.json");
assert.ok(
  reload.reopened.activeTokens === 0 &&
    reload.drift.includes("文件") &&
    reload.afterRestart.after === 2,
);
assert.deepEqual(reload.exit, reload.baseline);
const library = read("phase3/reference-ingest.json");
assert.ok(library.every((item) => item.files > 0));
const legacy = read("phase1/legacy-rollback.json");
assert.ok(!legacy.errors.length && !legacy.caption.includes("· 原版"));
const web = read("phase1/codex.json");
assert.ok(
  web.length === 2 &&
    web.every((row) => row.validation.accepted === 3) &&
    web.some((row) =>
      row.validation.warnings.some(
        (w) => w.property === "background-blend-mode",
      ),
    ),
);
const result = {
  checkedAt: new Date().toISOString(),
  app: packaged.app,
  keyboard: packaged.keyboard,
  shell: layout,
  quick: {
    dir: actions,
    rows: quick.rows.map((row) => ({
      kind: row.kind,
      name: interactionEntries.find((entry) => entry.kind === row.kind).name,
      mode: row.mode,
      measurements: row.observations,
    })),
  },
  journeys,
  library: {
    entries: library.length,
    excerpt: library.filter((row) => row.truncated).length,
    omitted: library.filter((row) => row.omittedLines).length,
  },
  third,
  restored,
  legacy,
  media: [
    "phase2/preview.mkv",
    "phase2/preview.mp4",
    restored + "/preview.mkv",
    restored + "/preview.mp4",
  ].map(validateVideo),
};
write(evidence, "summary.json", result);
console.log(
  "Verified real receipts",
  result.app,
  layout,
  quick.rows.length,
  "quick actions",
  distinct.size,
  "separate Codex source threads",
  journeys.map((j) => [j.name, j.files, j.layout.hits, j.media.duration]),
  "all movies decoded",
);
