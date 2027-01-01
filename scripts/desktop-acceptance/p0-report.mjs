import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { hosts } from "./session.mjs";
import { snapshot, write } from "./receipts.mjs";
const root = "reports/p0-2026-12-23";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const index = read("catalog/knowledge-index.json"),
  terms = read("workbench/terms/index.json"),
  components = read("components/registry.json").items;
for (const k of index)
  for (const file of [
    "rule.md",
    "examples/recommended/index.html",
    "examples/comparison/index.html",
  ]) {
    assert.ok(
      fs.existsSync(path.join(path.dirname(k.rulePath), file)),
      k.id + " " + file,
    );
  }
for (const term of terms) {
  assert.ok(index.some((k) => k.id === term.case));
  for (const file of [term.demo, term.compare])
    assert.ok(fs.existsSync(file), file);
}
const entries = [];
for (const [i, host] of hosts.entries()) {
  const prefix = host.id.replaceAll(" ", "-") + "-";
  const id = fs
    .readdirSync(root)
    .sort()
    .reverse()
    .find(
      (dir) =>
        dir.startsWith(prefix) &&
        fs.existsSync(root + "/" + dir + "/hashes.json") &&
        fs.existsSync(root + "/" + dir + "/runtime.json"),
    );
  assert.ok(id, host.id);
  const folder = root + "/" + id;
  const load = (name) => read(folder + "/" + name + ".json");
  const runtime = load("runtime");
  assert.equal(runtime.packaged, true);
  const diagnosis = load("diagnosis"),
    selection = load("selection"),
    source = load("source/A/manifest"),
    generation = load("source/A/run"),
    parameters = load("parameters"),
    adjust = load("adjust/A/manifest");
  const records = "workbench/.local/desktop/continuous" + i + "/diagnoses/";
  const record = fs
    .readdirSync(records)
    .map((file) => read(records + file))
    .find((r) => r.thread === diagnosis.thread);
  assert.deepEqual(record.findings, diagnosis.rows);
  assert.ok(
    record.tokens > 0 &&
      generation.tokens > 0 &&
      generation.threadId !== record.thread,
  );
  write(folder, "diagnosis-receipt.json", record);
  assert.ok(
    diagnosis.rows.some((row) => row.selector === source.target.selector),
  );
  assert.deepEqual(selection.selected, source.sources.methods);
  assert.deepEqual(
    selection.refs,
    source.sources.references.map((r) => r.id),
  );
  for (const ref of source.sources.references) {
    if (ref.policy?.access === "metadata-only")
      assert.equal(ref.sources.length, 0);
    else assert.ok(ref.sources.length > 0);
  }
  assert.ok(
    source.sources.rules.some((r) => r.id === "principle/action-hierarchy"),
  );
  assert.equal(selection.exampleInfo.interruptedTo, 3);
  assert.equal(parameters.sourceThread, generation.threadId);
  assert.equal(parameters.adjustTokens, 0);
  assert.equal(adjust.request, null);
  assert.deepEqual(adjust.adjust, {
    radius: 19,
    duration: 270,
    stiffness: 310,
    damping: 18,
    mass: 1.3,
    easing: "spring",
  });
  assert.deepEqual(parameters.preview, ["19px", "0.27s"]);
  assert.deepEqual(parameters.reduced, ["19px", "0s"]);
  const check = load("verdict"),
    negative = load("negative"),
    hashes = load("hashes");
  assert.equal(negative.verdict, "blocked");
  assert.ok(
    negative.checks.some((c) => c.issues.some((e) => e.includes("锁定部件"))),
  );
  assert.equal(check.stage, "verified");
  assert.equal(
    new Set(
      check.checks.filter((c) => !c.issues.length).map((c) => c.mode + c.width),
    ).size,
    4,
  );
  assert.deepEqual(hashes.appliedStyle.applied, parameters.preview);
  assert.equal(hashes.appliedStyle.timing, parameters.timing);
  assert.ok(
    hashes.live.before !== hashes.live.after &&
      !hashes.live.keyboardConfirmation,
  );
  assert.deepEqual(hashes.baseline, hashes.final);
  assert.deepEqual(snapshot(host), hashes.final);
  assert.ok(hashes.final.clean && hashes.final.trees === 1);
  assert.ok(
    hashes.written.every((f) => f.actual === f.expected) &&
      hashes.restored.every((f) => f.actual === f.before),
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
  entries.push({
    id,
    name: host.id,
    runtime,
    diagnosis: record.thread,
    findings: diagnosis.rows.length,
    methods: selection.selected,
    refs: selection.refs,
    generation,
    adjust: adjust.adjust,
    checks: check.checks,
    negative: negative.verdict,
    transaction: hashes.transaction,
    written: hashes.written.map((row) => row.path),
    live: hashes.live,
    baseline: hashes.final,
    duration,
  });
  console.log(
    id,
    record.thread,
    generation.threadId,
    hashes.transaction,
    duration,
  );
}
write(root, "summary.json", {
  rules: index.length,
  terms: terms.length,
  components: components.length,
  entries,
});

const template = fs.readFileSync(
  new URL("./p0-template.html", import.meta.url),
  "utf8",
);
fs.writeFileSync(
  root + "/index.html",
  template.replace("/* EVIDENCE */null", () =>
    JSON.stringify(entries).replaceAll("<", "\\u003c"),
  ),
);
