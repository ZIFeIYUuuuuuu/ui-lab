import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.resolve(root, rel), "utf8"));

const errors = [];
const fail = (msg) => errors.push(msg);

const categoriesDoc = readJson("components/categories.json");
const registryDoc = readJson("components/registry.json");
const knowledgeIndex = readJson("catalog/knowledge-index.json");
const termsIndex = readJson("workbench/terms/index.json");

const groupIds = new Set();
for (const g of categoriesDoc.groups || []) {
  if (!g.id || !g.label || !g.zhLabel) fail(`Invalid group entry: ${JSON.stringify(g)}`);
  if (groupIds.has(g.id)) fail(`Duplicate group id: ${g.id}`);
  groupIds.add(g.id);
}

const categoryIds = new Set();
for (const c of categoriesDoc.categories || []) {
  if (!c.id || !c.group || !c.label || !c.zhLabel) fail(`Invalid category entry: ${JSON.stringify(c)}`);
  if (!groupIds.has(c.group)) fail(`Category "${c.id}" references unknown group "${c.group}"`);
  if (categoryIds.has(c.id)) fail(`Duplicate category id: ${c.id}`);
  categoryIds.add(c.id);
}

const knowledgeList = Array.isArray(knowledgeIndex)
  ? knowledgeIndex
  : knowledgeIndex.items || knowledgeIndex.units || [];
const validRuleIds = new Set(knowledgeList.map((x) => x.id).filter(Boolean));

const termsList = Array.isArray(termsIndex)
  ? termsIndex
  : termsIndex.terms || termsIndex.items || [];
const validTermIds = new Set(
  termsList.flatMap((x) => [x.id, x.slug, x.title, x.case].filter(Boolean)),
);

const banned = new Set(registryDoc.policy?.bannedMonolithicFrameworks || []);
const isBannedDep = (dep) => {
  if (banned.has(dep)) return true;
  return (
    dep === "antd" ||
    dep.startsWith("@mui/") ||
    dep.startsWith("@mantine/") ||
    dep.startsWith("@ionic/")
  );
};

const seenItemIds = new Set();
const allowedTiers = new Set(["production", "craft-study"]);
const allowedSourceTypes = new Set(["open-source", "replicated", "original"]);
const allowedFrameworks = new Set([
  "react",
  "vanilla-webgl2",
  "vanilla-canvas2d",
  "vanilla-css",
]);
const allowedStatuses = new Set(["draft", "implemented", "verified"]);

for (const entry of registryDoc.items || []) {
  const manifestRel = typeof entry === "string" ? entry : entry.manifest;
  if (!manifestRel || !fs.existsSync(path.resolve(root, manifestRel))) {
    fail(`Missing component manifest: ${manifestRel}`);
    continue;
  }
  const item = readJson(manifestRel);
  const itemDir = path.dirname(manifestRel);

  if (!item.id || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(item.id)) {
    fail(`${manifestRel}: invalid id "${item.id}" (expected <category>/<slug>)`);
  }
  if (seenItemIds.has(item.id)) fail(`Duplicate component id: ${item.id}`);
  seenItemIds.add(item.id);

  if (!categoryIds.has(item.category)) {
    fail(`${item.id}: unknown category "${item.category}"`);
  }
  if (item.id && !item.id.startsWith(`${item.category}/`)) {
    fail(`${item.id}: id prefix must match category "${item.category}/"`);
  }
  for (const sec of item.secondaryCategories || []) {
    if (!categoryIds.has(sec)) fail(`${item.id}: unknown secondaryCategory "${sec}"`);
    if (sec === item.category) fail(`${item.id}: secondaryCategories must not repeat primary category`);
  }

  if (!allowedTiers.has(item.tier)) fail(`${item.id}: invalid tier "${item.tier}"`);
  if (!allowedSourceTypes.has(item.source?.type)) fail(`${item.id}: invalid source.type`);
  if (!item.source?.upstreamName || !item.source?.license) {
    fail(`${item.id}: source.upstreamName and source.license are required`);
  }

  if (!allowedFrameworks.has(item.runtime?.framework)) {
    fail(`${item.id}: invalid runtime.framework "${item.runtime?.framework}"`);
  }
  for (const dep of item.runtime?.dependencies || []) {
    if (isBannedDep(dep)) {
      fail(`${item.id}: banned monolithic UI framework dependency "${dep}"`);
    }
  }

  if (!item.files?.entry || !Array.isArray(item.files?.files) || !item.files.files.length) {
    fail(`${item.id}: files.entry and non-empty files.files are required`);
  } else {
    const checkRel = (rel) => {
      const full = path.resolve(root, itemDir, rel);
      const rootFull = path.resolve(root, rel);
      if (!fs.existsSync(full) && !fs.existsSync(rootFull)) {
        fail(`${item.id}: referenced file does not exist: ${rel}`);
      }
    };
    checkRel(item.files.entry);
    if (item.files.styles) checkRel(item.files.styles);
    if (item.files.demo) checkRel(item.files.demo);
    for (const f of item.files.files) checkRel(f);
  }

  for (const ruleId of item.knowledgeRefs?.rules || []) {
    if (!validRuleIds.has(ruleId)) fail(`${item.id}: unknown knowledge rule "${ruleId}"`);
  }
  for (const termId of item.knowledgeRefs?.motionTerms || []) {
    if (!validTermIds.has(termId)) fail(`${item.id}: unknown motion term "${termId}"`);
  }

  if (!Array.isArray(item.acceptance?.checks) || !item.acceptance.checks.length) {
    fail(`${item.id}: acceptance.checks must have at least one check`);
  }
  if (!allowedStatuses.has(item.status)) {
    fail(`${item.id}: invalid status "${item.status}"`);
  }
}

if (errors.length) {
  console.error("Component registry validation failed:");
  for (const err of errors) console.error("  -", err);
  process.exit(1);
}

console.log(
  `Component registry valid: ${groupIds.size} groups, ${categoryIds.size} categories, ${seenItemIds.size} components.`,
);
