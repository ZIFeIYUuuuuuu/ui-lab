import fs from "node:fs";
import path from "node:path";

const root = "reports/quality-evolution";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const catalog = read("catalog/knowledge-index.json");
const examples = read("catalog/example-registry.json");
const units = new Map(catalog.map((entry) => [entry.id, {
  id: entry.id,
  article: entry.rulePath,
  entries: examples.filter((example) => example.knowledgeId === entry.id).map((example) => example.id),
  routeChecks: [],
  interactionEvidence: [],
  reviewerScorecards: [],
}]));
const reports = [];

function register(file, extract, collection) {
  if (!fs.existsSync(file)) return;
  const data = read(file);
  const trials = extract(data);
  reports.push({ file, trials: trials.length });
  for (const trial of trials) {
    const unit = units.get(trial.id || trial.knowledgeId);
    if (!unit) continue;
    unit[collection].push({
      file,
      status: trial.status,
      ...(trial.route ? { route: trial.route } : {}),
      ...(trial.exampleId ? { exampleId: trial.exampleId } : {}),
      ...(trial.variant ? { variant: trial.variant } : {}),
      ...(trial.scenario ? { scenario: trial.scenario } : {}),
      ...(trial.total !== undefined ? { score: trial.total } : {}),
    });
  }
}

const rows = (data) => Array.isArray(data) ? data : data.results || data.records || [];
for (const name of fs.readdirSync(root).filter((name) => /^routes-.+\.json$/.test(name))) {
  register(path.join(root, name), rows, "routeChecks");
}
for (const name of ["candidate-1-phase-1.json", "candidate-1-phase-2.json"]) {
  register(path.join(root, name), rows, "interactionEvidence");
}
for (const name of ["iteration-1-cases", "iteration-2-cases", "iteration-3-cases", "iteration-1-motion", "iteration-2-motion", "color-experiments", "empty-experiments", "candidate-4/implementation"]) {
  register(path.join(root, "evidence", name, "results.json"), rows, "interactionEvidence");
}
for (const label of ["publication-v3-dev", "publication-v3-retest", "publication-candidate-3", "publication-candidate-4"]) {
  register(path.join(root, "evidence", label, "publication-checks.json"), rows, "interactionEvidence");
}
const legacyReplay = path.join(root, "evidence/candidate-2/unchanged");
if (fs.existsSync(legacyReplay)) {
  for (const directory of fs.readdirSync(legacyReplay)) {
    const file = path.join(legacyReplay, directory, "results.json");
    register(file, (data) => data.results.map((trial) => ({ ...trial, id: data.id })), "interactionEvidence");
  }
}
for (const label of ["iteration-4-candidate7", "iteration-4-candidate8", "color-experiments-candidate-4", "empty-experiments-candidate-4", "browser-qa-candidate6-changed-comparison", "browser-qa-candidate6-late-comparison-retest"]) {
  register(path.join(root, "evidence", label, "results.json"), rows, "interactionEvidence");
}
for (const name of ["middle", "middle-motion", "residual", "wrapper"]) {
  register(path.join(root, "independent-" + name + "-scorecards.json"), (data) => data.scores || [], "reviewerScorecards");
}
register(path.join(root, "independent-book-review.json"), (data) => data.candidate8Scores || [], "reviewerScorecards");
const reviewerPath = path.join(root, "independent-acceptance-report.json");
register(reviewerPath, (data) => data.candidateScores || [], "reviewerScorecards");
register(path.join(root, "independent-first-twenty-scores.json"), (data) => data.scores || [], "reviewerScorecards");

const summary = [...units.values()];
fs.writeFileSync(path.join(root, "coverage-summary.json"), JSON.stringify({
  scope: "Evidence index for the V3 workstream. Replays apply only to the named build; route checks and interaction evidence are not acceptance scores.",
  manifestCount: units.size,
  entriesCount: examples.length,
  counts: {
    withRouteRecords: summary.filter((unit) => unit.routeChecks.length > 0).length,
    withInteractionRecords: summary.filter((unit) => unit.interactionEvidence.length > 0).length,
    withIndexedReviewerScorecards: summary.filter((unit) => unit.reviewerScorecards.length > 0).length,
  },
  reports,
  units: summary,
}, null, 2) + "\n");
