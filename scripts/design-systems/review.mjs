import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { systemOf } from "../../components/_shared/design-systems.js";
const [home, key, passes, command] = process.argv.slice(2);
if (!home || !key || !passes || !["select", "publish"].includes(command))
  throw Error("Expected <workspace> <system> <comma-separated runs> select|publish");
const source = path.join(home, "candidates", key + ".json");
const read = (file) => fs.readFileSync(file, "utf8");
const sha = (data) => createHash("sha256").update(data).digest("hex");
const catalog = JSON.parse(read(source));
const inventory = JSON.parse(read("components/registry.json")).items;
const history = path.join(home, "history", key);
const planFile = path.join(home, "selected-" + key + ".json");
const chosenRoot = "scripts/design-systems/verified";
const ledger = path.join(chosenRoot, key + ".json");
const current = new Map();
const candidates = new Set(catalog.selection.map(entry=>entry.manifest.id));
const seenScreens = new Map();
const exactExamples = new Set();
const definitions = new Map();
const reviewed = new Map();
const opened = new Map();
const manualFile = path.join(home, key + "-exclude.list");
const unwanted = new Set(fs.existsSync(manualFile) ? read(manualFile).trim().split("\n") : []);
function verifyId(id) {
  if (!/^[a-z0-9-]+\/ds-[a-z]+-[a-z0-9-]+$/.test(id) || !id.includes("/ds-" + key + "-"))
    throw Error("Unexpected id " + id);
  return path.join("components", id);
}
function records(name) {
  const file = path.join(history, name, "results.ndjson");
  if (!fs.existsSync(file)) return [];
  return read(file)
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}
for (const version of passes.split(",")) {
  for (const row of records(version)) {
    if (["card", "embed", "narrow"].some((mode) => !row.modes[mode]))
      throw Error("Incomplete evidence " + row.id);
    if(candidates.has(row.id))reviewed.set(row.id, { ...row, version });
  }
}
for (const row of records("opened"))
  if (row.pass && row.modes.embed.action?.changed && row.modes.embed.action?.opened)
    opened.set(row.id, row.modes.embed.action);
for (const row of inventory) {
  if (row.id.includes("/ds-" + key + "-")) continue;
  const item = JSON.parse(read(row.manifest));
  if (item.source.upstreamUrl) exactExamples.add(item.source.upstreamUrl);
}
if (fs.existsSync(chosenRoot))
  for (const file of fs
    .readdirSync(chosenRoot)
    .filter((file) => file !== key + ".json" && file.endsWith(".json"))) {
    const other = JSON.parse(read(path.join(chosenRoot, file)));
    for (const record of other.items) {
      if (record.visual) seenScreens.set(record.visual, [{ id: record.id, opened: record.after }]);
      if (record.implementation) definitions.set(record.implementation, record.id);
    }
  }
const retained = [],
  rejected = [];
function ruleFor(entry, row) {
  const id = entry.manifest.id;
  if (unwanted.has(id)) return "manual review";
  if (!row) return "not evaluated";
  if (!row.pass || Object.values(row.modes).some((mode) => mode.errors.length))
    return "rendering or browser error";
  const card = row.modes.card;
  if (!card.visual) return "no capture";
  if (exactExamples.has(entry.manifest.source.upstreamUrl)) return "source already in collection";
  if (card.bounds[0] < 9 || card.bounds[1] < 8) return "no full example";
  if (Math.max(...Object.values(row.modes).map((mode) => mode.bounds[2])) > 70) return "clipped content";
  if (
    /(?:^|-)(?:colors?|hues?|tints?|appearance|overrides?|dark-theme|shape|size|variant|icon|styles?)-(?:brand|palette|outlined|horizontal|vertical|filled|small|medium|large|tiny|smallest|neutral|subtle|transparent|primary|secondary|default|success|error|variants?|circle|round|square|theming|custom|colorful|customized|strong|picker-color-area)(?:-|$)/.test(
      id,
    )
  )
    return "visual-only variation";
  if (
    /(?:^|-)(?:brand|no-inset|plain|untitled|emphasis|no-wrap|colors|different-sizes|size-pie|size-stack|size-spread|theme-changes|body-icon|type-font|with-default-icon|pill|green|inverse|insets|custom-classname|rounded|demo-sizes|smaller|borders|custom-icon-only|sticky-styles|small-text|with-font-size|without-spacing|no-padding|ouia|no-style|no-shadow|line-height)$/.test(
      id,
    )
  )
    return "presentation-only";
  if (
    /(?:^|-)(?:config-provider|provider|ouia|theme-shim|deprecated|css-only|basic-provider|colors-and-appearance)(?:-|$)/.test(
      id,
    )
  )
    return "infrastructure";
  const stage = entry.manifest;
  const directory = verifyId(id);
  const code = read(path.join(directory, stage.files.entry));
  if(/\b(?:TODO|FIXME|not implemented|coming soon)\b/i.test(code))return "unfinished upstream example";
  if(key==="primer"&&/(?:issue-label-variant|state-label-(?:pull|issue|alert)|skeleton-(?:avatar|text)|text-(?:normal|semibold|bold|weight|font|decoration|small|italic|light)|small-action-bar|simple-button|height-(?:initial|medium|small|large)|button-(?:size|variant|custom-color)|(?:^|-)with-border|(?:^|-)has-bottom-border|(?:^|-)variant-flush|\.performance\.)/.test(id))return "single style or component state";
  const markup =
    stage.runtime.framework === "react"
      ? ""
      : read(path.join(directory, stage.files.demo))
          .split('<div id="specimen">')
          .at(-1)
          .split("</div></main>")[0];
  const fingerprint = sha([code, markup].join("").replace(/\s+/g, " ").trim());
  if (definitions.has(fingerprint)) return "identical code";
  if (/on(?:Click|Select|Change)=\{(?:[^=]{0,45})=>\s*\{\s*\}\}/.test(code))
    return "empty event handler";
  const behavior = row.modes.embed.action;
  if (
    /(?:^|-)text-(?:italic|strike-through|underline|weight|font)$|avatar-(?:square|name|badge-icon|active)|persona-(?:text-alignment|presence-previous)|rating-display-(?:count|max|value)|label-weight|divider-(?:align-content|inset|default|using-li)|badge-(?:read|unread)|^icon-basic|card-(?:subtitle|with-dividers|with-no-|with-only-|with-heading-element)|content-(?:body|wrapper|visited|headings)|flex-(?:align-self-|justify-content-|spacing-|alternative|align-right-single|aligning-right|column-gap|row-gap|basic)|level-basic|panel-(?:basic|raised|no-body|footer-example|header-example|secondary-variant)|progress-(?:success|failure|outside|inside|four-colors|bar-thickness|without-measure|basic|title-outside)|table-striped|sidebar-(?:border|padding)|progress-stepper-basic-(?:failure|issue)|tabs-(?:secondary|primary)-tabs|chart-theme-|chart-legend-standalone|empty-state-spinner|skeleton-percentage|list-large-icons|button-custom-component|first-letter|link-(?:inline|subtle|appearance)|-size-(?:small|large|medium)|-color-(?:palette|colorful|brand)/.test(
      id,
    )
  )
    return "styling or isolated property";
  if (
    /^(Text|Badge|Avatar|Icon|Divider|PresenceBadge|Label|Title|Progress|Button|Content)$/.test(
      entry.family,
    ) &&
    !behavior?.changed &&
    !/action|toggle|truncate|dismiss|accessib|focus|announce|editable|loading|link|label|switch|format|overflow|gradient|copy|layout|icon-and-text|typography|multiline|initials|notification|progress-buffer/i.test(
      entry.detail,
    )
  )
    return "atomic style only";
  if (/\bconsole\.log\s*\(/.test(code) && !behavior?.changed) return "console-only response";
  if (
    /\b(?:mouse|focus|tabindex|ARIA|sr-only|decorative|hidden)\b/i.test(entry.detail) &&
    !card.text &&
    !card.controls &&
    !card.shapes
  )
    return "no standalone content";
  const matches = seenScreens.get(card.visual) || [];
  const secondary = opened.get(id);
  if (
    matches.length &&
    (!secondary ||
      matches.some(
        (prior) => !prior.opened || prior.opened === secondary.opened || prior.state === secondary.state,
      ))
  )
    return "duplicate presentation";
  matches.push({ id, opened: secondary?.opened, state: secondary?.state });
  seenScreens.set(card.visual, matches);
  exactExamples.add(entry.manifest.source.upstreamUrl);
  definitions.set(fingerprint, id);
  const mode = behavior?.changed
    ? "observed"
    : behavior?.method === "display"
      ? "presentation"
      : behavior?.method === "inconclusive"
        ? "rendered"
        : "exercised";
  retained.push({
    id,
    implementation: fingerprint,
    visual: card.visual,
    after: secondary?.opened,
    mode,
    file: entry.file,
  });
  current.set(id, entry.manifest);
  return null;
}
const score = (entry) => {
  const row = reviewed.get(entry.manifest.id);
  if (!row?.pass) return -1;
  return (
    (row.modes.embed.action?.changed ? 10 : 0) +
    (opened.has(entry.manifest.id) ? 2 : 0) +
    Math.min(7, row.modes.embed.controls) / 10 +
    (entry.detail === "Basic" || entry.detail === "Default" ? 1 : 0)
  );
};
for (const entry of [...catalog.selection].sort(
  (first, second) =>
    score(second) - score(first) || first.manifest.id.localeCompare(second.manifest.id, "en"),
)) {
  const row = reviewed.get(entry.manifest.id);
  const reason = ruleFor(entry, row);
  if (reason) rejected.push({ id: entry.manifest.id, reason });
}
retained.sort((first, second) => first.id.localeCompare(second.id, "en"));
const report = {
  system: key,
  source: catalog.spec.repo,
  revision: catalog.spec.sha,
  candidates: catalog.selection.length,
  checks: ["420×300 card", "800×520 embed", "320×568 narrow / reduced motion"],
  items: retained,
};
const reasons = {};
for (const { reason } of rejected) reasons[reason] = (reasons[reason] || 0) + 1;
const counts = {};
for (const item of retained) counts[item.mode] = (counts[item.mode] || 0) + 1;
console.log(
  key,
  report.candidates,
  "checked",
  reviewed.size,
  "retained",
  retained.length,
  counts,
  "excluded",
  reasons,
);
fs.writeFileSync(planFile, JSON.stringify({ report, rejected }, null, 2) + "\n");
if (command === "publish") {
  if (reviewed.size !== catalog.selection.length || !retained.length)
    throw Error("All candidates require a full browser pass.");
  fs.mkdirSync(chosenRoot, { recursive: true });
  const approved = new Set(retained.map((entry) => entry.id));
  for (const record of retained) {
    const pathName = verifyId(record.id);
    const manifest = current.get(record.id);
    if (!systemOf(manifest)) throw Error("Missing source " + record.id);
    const file = path.join(pathName, "component.json");
    if (fs.existsSync(file) && JSON.parse(read(file)).source.upstreamUrl !== manifest.source.upstreamUrl)
      throw Error("Unexpected manifest " + file);
    fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
  }
  for (const row of catalog.selection) {
    if (approved.has(row.manifest.id)) continue;
    const folder = verifyId(row.manifest.id);
    if (!fs.existsSync(folder)) continue;
    if (fs.existsSync(path.join(folder, "component.json")))
      throw Error("Refusing to move an existing registered item " + folder);
    const target = path.join(home, "held", key, path.basename(folder));
    if (fs.existsSync(target)) throw Error("Destination exists " + target);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.renameSync(folder, target);
  }
  fs.writeFileSync(ledger, JSON.stringify(report, null, 2) + "\n");
}
