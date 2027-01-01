import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { hosts } from "./session.mjs";
import { snapshot } from "./receipts.mjs";
const root = path.resolve("reports/scan-2026-12-31");
const locate = (p) => path.join(root, p);
const read = (p) => JSON.parse(fs.readFileSync(locate(p)));
const write = (p, data) =>
  fs.writeFileSync(locate(p), JSON.stringify(data, null, 2) + "\n");
const latest = (
  prefix,
  dir = "",
  file = "result.json",
  predicate = (r) => r.ok,
) => {
  const candidates = fs
    .readdirSync(locate(dir))
    .filter((v) => v.startsWith(prefix))
    .sort()
    .reverse();
  const name = candidates.find((n) => {
    const p = path.join(dir, n, file);
    return fs.existsSync(locate(p)) && predicate(read(p));
  });
  assert(name, prefix + " · 未找到通过的记录");
  return path.join(dir, name);
};
const hover = "interaction-recipe/shared-hoverfill";
const runs = new Set(),
  skills = new Set();
const acceptRun = (run) => {
  const turn = run.turnId ?? run.turn;
  assert(
    turn && (run.threadId ?? run.thread) && run.tokens > 0 && !runs.has(turn),
  );
  runs.add(turn);
  return turn;
};
const hostsChecked = hosts.map((host, i) => {
  const folder = latest(
    "scan-" + i + "-",
    "",
    "result.json",
    (r) => r.name === host.id,
  );
  const get = (f) => read(folder + "/" + f + ".json");
  const result = get("result"),
    project = get("project"),
    initial = get("selection-scan"),
    candidate = get("candidate-scan"),
    proof = get("hashes"),
    lock = get("lock-rejection"),
    restored = get("restored-scan"),
    record = get("decision");
  const original = get("before");
  assert(original.clean && original.trees === 1);
  assert.deepEqual(snapshot(host), original);
  assert.deepEqual(get("after"), original);
  assert.equal(project.key, initial.meaning.scanKey);
  assert.equal(candidate.before, project.key);
  assert.notEqual(candidate.key, project.key);
  assert.equal(candidate.key, candidate.selection.meaning.scanKey);
  assert.equal(restored.restored, project.key);
  assert.equal(get("option").before, get("option").after);
  assert(
    initial.observed.events.click >= 2 && initial.observed.events.changes >= 2,
  );
  const owner = i ? "LoginForm" : "Catalog";
  assert.equal(initial.meaning.definition.owner, owner);
  assert(initial.meaning.facts.includes("shared-owner"));
  assert(
    initial.matches.length === 11 &&
      initial.matches.every((r) => r.gates.length === 14),
  );
  const selected = initial.matches.find((m) => m.id === hover);
  assert(
    selected.verdict === "通过" &&
      selected.handlers.includes("tabs/rb-rubber-segment"),
  );
  assert(
    lock.verdict === "不通过" &&
      lock.gates.some((g) => g.area === "锁定" && g.status === "不通过"),
  );
  assert.equal(get("negative").verdict, "blocked");
  const checks = get("verdict").checks;
  assert.equal(checks.length, 4);
  assert(
    checks.every((r) => !r.issues.length && r.tested > 0 && r.unknown === 0),
  );
  assert.equal(proof.transaction, result.transaction);
  assert(proof.written.every((f) => f.actual === f.expected));
  assert(proof.restored.every((f) => f.actual === f.before));
  assert.deepEqual(proof.final, original);
  assert.equal(record.id, result.audit[1].version);
  assert.equal(
    record.events.filter((e) => e.detail.startsWith(result.transaction)).length,
    2,
  );
  const choices = ["A", "B", "C"].map((letter, index) => {
    const manifest = get(letter + "/manifest");
    const analysis = manifest.decision.analysis;
    assert.equal(analysis.meaning.scanKey, project.key);
    assert.equal(analysis.meaning.definition.digest, manifest.target.digest);
    assert(
      analysis.matches.some((m) => m.verdict === "通过" && m.id === hover),
    );
    assert(
      manifest.sources.references.some(
        (r) => r.policy.access === "metadata-only" && r.sources.length === 0,
      ),
    );
    assert(
      manifest.sources.references.some(
        (r) => r.policy.access === "local-reference" && r.sources.length > 0,
      ),
    );
    return {
      name: result.audit[index].name,
      version: result.audit[index].version,
      turn: acceptRun(get(letter + "/run")),
      fingerprint: get(letter + "/changes").fingerprint,
    };
  });
  assert.equal(new Set(choices.map((c) => c.fingerprint)).size, 3);
  for (const id of result.skillIds) {
    const f = get("skill-" + id);
    assert(f.turn && !runs.has(f.turn));
    skills.add(id);
    runs.add(f.turn);
  }
  const restart = latest("restart-", folder);
  const follow = read(restart + "/result.json");
  const diagnosis = read(restart + "/diagnosis-receipt.json");
  assert.equal(diagnosis.scan, project.key);
  assert(diagnosis.semantics.some((x) => x?.definition?.owner === owner));
  acceptRun(diagnosis);
  assert.equal(follow.ledger.transaction, result.transaction);
  assert.equal(follow.generated.files, 0);
  assert.equal(follow.tune.parent, follow.generated.version);
  assert.deepEqual(follow.tune.computed, ["18px", "rgb(24, 50, 74)"]);
  assert(
    follow.forward.after === 2 &&
      follow.reverse.after === 1 &&
      follow.checks.length === 4,
  );
  assert.deepEqual(follow.final, original);
  for (const sub of ["study", "tune"]) {
    const mf = read(restart + "/" + sub + "/A/manifest.json");
    assert(mf.decision.analysis.meaning.scanKey);
    acceptRun(read(restart + "/" + sub + "/A/run.json"));
  }
  assert(follow.insight.thread && follow.insight.tokens > 0);
  const gradient = follow.checks.some((r) => r.unknown)
    ? read(restart + "/gradient-check.json")
    : null;
  if (gradient)
    assert(gradient.length === 4 && gradient.every((c) => c.min > 4.5));
  const controls = latest("controls-", folder);
  const keys = read(controls + "/result.json");
  assert.equal(keys.selected, record.id);
  assert.deepEqual(keys.final, original);
  assert.deepEqual(
    keys.checks.map((c) => c.mode),
    ["no-preference", "reduce"],
  );
  for (const evidence of keys.checks) {
    assert.deepEqual(evidence.keys, ["Enter", "Space"]);
    assert.deepEqual(evidence.click, [2, 1]);
    assert(evidence.forward.after === 2 && evidence.reverse.after === 1);
    if (evidence.mode === "reduce")
      assert(
        evidence.style.every((button) =>
          button
            .at(-1)
            .split(",")
            .every((s) => parseFloat(s) === 0),
        ),
      );
  }
  const roles = latest(
    "roles-" + i + "-",
    "",
    "roles.json",
    (r) => r.ok && r.cases.every((c) => c.source),
  );
  const different = read(roles + "/roles.json");
  assert(
    different.cases.every((c) => c.role === c.expected && c.verdict !== "通过"),
  );
  for (const family of ["抽屉", "对话框"])
    assert(read(roles + "/" + family + ".json").length);
  if (!i) {
    const card = read(roles + "/card.json");
    assert(
      card.meaning.repeated &&
        card.observed.links === 2 &&
        different.rejection &&
        different.nested,
    );
  } else
    assert(
      different.cases
        .find((c) => c.key === "caption")
        .tokens.some((t) => t.token === "--lg-muted"),
    );
  const journey = latest(
    host.id.replaceAll(" ", "-") + "-first-",
    "",
    "report.json",
  );
  const feedback = read(journey + "/report.json");
  assert.deepEqual(feedback.final, original);
  assert(
    feedback.selected.length === 2 &&
      feedback.approved.length === 2 &&
      feedback.approved.every((c) => c.status === "已解决"),
  );
  assert.equal(feedback.context.route, different.route);
  assert.deepEqual(feedback.errors, []);
  const batchFolder = fs.existsSync(locate(journey + "/retry/A/manifest.json"))
    ? "retry"
    : "batch";
  const batch = read(journey + "/" + batchFolder + "/A/manifest.json");
  assert(batch.decision.analysis.meaning.scanKey);
  assert(batch.decision.permissions.some((x) => x.includes("metadata-only")));
  acceptRun(read(journey + "/" + batchFolder + "/A/run.json"));
  const fresh = latest(
    "scan-" + i + "-",
    "",
    "after.json",
    (r) => r.clean && r.digest === original.digest,
  );
  const refreshed = read(fresh + "/selection-scan.json");
  assert.equal(refreshed.meaning.scanKey, project.key);
  assert(refreshed.matches.find((m) => m.id === hover).verdict === "通过");
  assert.equal(read(fresh + "/lock-rejection.json").verdict, "不通过");
  assert.deepEqual(read(fresh + "/after.json"), original);
  return {
    name: host.id,
    folder,
    roles,
    controls,
    journey,
    restart,
    fresh,
    route: host.route,
    other: different.route,
    transaction: result.transaction,
    changed: proof.written.map((f) => f.path),
    owner,
    choices,
    hostFiles: original.files,
    restored: original.digest,
    flow: proof.live,
    counts: {
      eligible: project.eligible,
      parsed: project.files,
      definitions: project.definitions.length,
      paths: project.routes.length,
      links: project.links.length,
      tokens: project.tokens.length,
      dependencies: project.dependencies.length,
    },
    skipped: project.warnings,
    definition: initial.meaning.definition,
    candidate: candidate.selection.meaning.definition,
    snapshot: project.key,
    branchScan: candidate.key,
    verdicts: initial.matches.map((m) => [m.id, m.verdict]),
    checked: checks.length,
    clipFrames: follow.clip.frames,
    diagnosis: diagnosis.findings.length,
    contrast: gradient ? Math.min(...gradient.map((g) => g.min)) : null,
    reviewTurn: feedback.candidate,
    rolesChecked: different.cases.map((c) => [
      c.role,
      c.source.owner,
      c.source.line,
    ]),
  };
});
assert.equal(skills.size, 5);
const quick = latest(
  "actions-",
  "",
  "actions.json",
  (r) => r.rows.length === 32 && r.rows.every((e) => e.passed),
);
const actions = read(quick + "/actions.json");
assert.equal(new Set(actions.rows.map((r) => r.kind + "/" + r.mode)).size, 32);
assert.deepEqual(actions.errors, []);
execFileSync("codesign", ["--verify", "desktop/dist/UI Lab.app"]);
assert(
  /17 source digests verified/.test(
    fs.readFileSync(locate("package.log"), "utf8"),
  ),
);
write("summary.json", {
  hosts: hostsChecked,
  skills: [...skills],
  turns: [...runs],
  quick,
  actions: actions.rows.length,
});
console.log(
  "Verified",
  hostsChecked.map((r) => r.name),
  runs.size,
  "distinct recorded model turns plus two clip analyses",
  actions.rows.length,
  "quick actions",
);
