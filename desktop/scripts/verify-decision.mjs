import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (file) => {
  const name = path.resolve(root, file);
  assert(
    name.startsWith(root) &&
      name === fs.realpathSync(name) &&
      !/(^|\/)(\.env|credentials\.|tokens\.|secrets\.)/i.test(file),
  );
  return fs.readFileSync(name);
};
const data = (file) => JSON.parse(read(file));
const digest = (file) => createHash("sha256").update(read(file)).digest("hex");
const stats = {};
const test = (label, col, count) => {
  assert.equal(col.length, count, label);
  stats[label] = count;
};
const { revision, hashes } = data("catalog/decision/resources.json");
for (const [file, sha256] of Object.entries(hashes))
  assert.equal(digest(file), sha256, file);
const resources = Object.keys(hashes);
test(
  "skills",
  resources.filter((x) => x.endsWith("/SKILL.md")),
  5,
);
test(
  "skillReferences",
  resources.filter((x) => x.includes("/references/")),
  7,
);
test(
  "domains",
  resources.filter((x) => /design-constitution\/\d+/.test(x)),
  12,
);
const components = Object.values(data("catalog/decision/components.json")),
  registry = data("catalog/decision/registry.json");
test("components", components, 491);
test("upstream", Object.keys(registry), 670);
const paired = components.filter((p) => p.related);
test("paired", paired, 160);
test(
  "sameSourceURL",
  paired.filter((p) => p.sameURL),
  26,
);
test(
  "sameEntry",
  paired.filter((p) => p.match),
  6,
);
test(
  "both",
  paired.filter((p) => p.sameURL && p.match),
  4,
);
test(
  "unavailableUpstream",
  Object.values(registry).filter((p) => p.sourceAccess === "metadata-only"),
  384,
);
test(
  "unavailablePaired",
  paired.filter((p) => registry[p.related].sourceAccess === "metadata-only"),
  129,
);
test(
  "localReference",
  components.filter((p) => !p.flags.length),
  25,
);
test(
  "metadataOnly",
  components.filter((p) => p.flags.length),
  466,
);
const rules = data("catalog/knowledge-index.json"),
  keys = new Set(rules.map((r) => r.id)),
  terms = data("workbench/terms/index.json");
test("rules", rules, 156);
test("terms", terms, 83);
test("distinctRulesForTerms", [...new Set(terms.map((t) => t.case))], 54);
const edges = data("catalog/relation-graph.json");
test("edges", edges, 398);
test(
  "registryExamples",
  edges.filter((e) => e.kind === "registry-example"),
  15,
);
for (const r of rules) assert(read(r.rulePath).length > 0);
for (const t of terms) assert(keys.has(t.case));
for (const e of edges) {
  assert(keys.has(e.from));
  if (e.kind === "registry-example") assert(registry[e.to]);
  if (e.kind === "references") assert(keys.has(e.to));
}
const recipes = data("catalog/decision/recipes.json");
test("contracts", recipes, 11);
for (const r of recipes) {
  assert(
    keys.has(r.principleId) &&
      keys.has(r.patternId) &&
      r.keyboard &&
      r.reducedMotion &&
      r.interruptibility &&
      r.acceptance.length,
  );
  const seen = new Set([r.machine.initial]);
  for (const _ of r.machine.transitions)
    for (const [from, event, to] of r.machine.transitions)
      if (event && seen.has(from)) seen.add(to);
  assert(
    r.machine.transitions.every(
      ([from, event, to]) => event && seen.has(from) && seen.has(to),
    ),
  );
}
for (const p of components) {
  assert.equal(digest(p.manifest), p.manifestHash, p.id);
  if (!p.flags.length) {
    assert(p.files[p.entry]);
    for (const [file, hash] of Object.entries(p.files))
      assert.equal(digest(path.join(path.dirname(p.manifest), file)), hash);
    if (p.related) {
      const origin = registry[p.related];
      assert.equal(origin.sourceAccess, "allowed");
      assert(origin.deps.every((d) => d.status === "OPEN_SOURCE"));
      assert(
        origin.sourceFiles.some(
          (s) =>
            s.url === p.source.upstreamUrl && s.sha256 === p.files[p.entry],
        ),
      );
    }
  }
  if (p.related && registry[p.related].sourceAccess === "metadata-only")
    assert(p.flags.length > 0);
}
console.log(
  JSON.stringify({ revision, stats, verifiedFiles: resources.length }, null, 2),
);
