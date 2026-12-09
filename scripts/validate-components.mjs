import Ajv2020 from "ajv/dist/2020.js";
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
const schema = new Ajv2020({ allErrors: true }).compile(readJson("schemas/component-item.schema.json"));

for (const entry of registryDoc.items || []) {
  const manifestRel = typeof entry === "string" ? entry : entry.manifest;
  if (!manifestRel || !fs.existsSync(path.resolve(root, manifestRel))) {
    fail(`Missing component manifest: ${manifestRel}`);
    continue;
  }
  const item = readJson(manifestRel);
  const itemDir = path.dirname(manifestRel);

  if (!schema(item)) {
    fail(manifestRel + ": " + JSON.stringify(schema.errors));
    continue;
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

  for (const dep of item.runtime?.dependencies || []) {
    if (isBannedDep(dep)) {
      fail(`${item.id}: banned monolithic UI framework dependency "${dep}"`);
    }
  }

  const files = [item.files.entry, item.files.demo || "demo.html", item.files.styles, ...(item.files.files || [])];
  for (const file of files.filter(Boolean)) {
    if (!fs.existsSync(path.resolve(root, itemDir, file)) && !fs.existsSync(path.resolve(root, file))) {
      fail(`${item.id}: referenced file does not exist: ${file}`);
    }
  }

  for (const file of new Set(files.filter(file => /\.[cm]?[jt]sx?$/.test(file)))) {
    const local = path.resolve(root, itemDir, file);
    const resolved = fs.existsSync(local) ? local : path.resolve(root, file);
    if (!fs.existsSync(resolved)) continue;
    const source = fs.readFileSync(resolved, "utf8");
    for (const [, dep] of source.matchAll(/\b(?:from\s*|import\s*(?:\(\s*)?|require\(\s*)["']([^"']+)["']/g)) {
      if (isBannedDep(dep) || dep.startsWith("antd/")) fail(`${item.id}: banned import "${dep}" in ${file}`);
    }
  }

  for (const ruleId of item.knowledgeRefs?.rules || []) {
    if (!validRuleIds.has(ruleId)) fail(`${item.id}: unknown knowledge rule "${ruleId}"`);
  }
  for (const termId of item.knowledgeRefs?.motionTerms || []) {
    if (!validTermIds.has(termId)) fail(`${item.id}: unknown motion term "${termId}"`);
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
