import Ajv2020 from "ajv/dist/2020.js";
import fs from "node:fs";
import path from "node:path";
import { inspectRegistry } from "./sync-registry.mjs";

const root = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.resolve(root, rel), "utf8"));

const categoriesDoc = readJson("components/categories.json");
const registryDoc = readJson("components/registry.json");
const { manifests, errors, drift } = inspectRegistry(registryDoc);
errors.push(...drift);
const fail = (msg) => errors.push(msg);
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

const banned = new Set(registryDoc?.policy?.bannedMonolithicFrameworks || []);
const isBannedDep = (dep) => {
  if (banned.has(dep)) return true;
  return (
    dep === "antd" ||
    dep.startsWith("@mui/") ||
    dep.startsWith("@mantine/") ||
    dep.startsWith("@ionic/")
  );
};

// Walk exact directory entries, even on case-insensitive filesystems.
// A symlink, parent traversal or repository-root fallback could escape the demo.
function componentFile(dir, file) {
  const parts = file.split("/");
  if (file.includes("\\") || path.isAbsolute(file) || parts.includes("..")) return;
  for (const [index, name] of parts.entries()) {
    if (name === ".") continue;
    const entry = fs.readdirSync(dir, { withFileTypes: true }).find(f => f.name === name);
    if (!entry) return;
    if (index === parts.length - 1) return entry.isFile() ? path.join(dir, name) : undefined;
    if (!entry.isDirectory()) return;
    dir = path.join(dir, name);
  }
}

const schema = new Ajv2020({ allErrors: true }).compile(readJson("schemas/component-item.schema.json"));
for (const [manifestRel, item] of manifests) {
  const itemDir = path.dirname(manifestRel);

  if (!schema(item)) {
    fail(manifestRel + ": " + JSON.stringify(schema.errors));
    continue;
  }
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

  const { entry, demo = "demo.html", styles, files = [] } = item.files;
  for (const file of new Set([entry, demo, styles, ...files])) {
    if (file === undefined) continue;
    const resolved = componentFile(itemDir, file);
    if (!resolved) {
      fail(`${item.id}: expected a file inside ${itemDir}: ${JSON.stringify(file)}`);
      continue;
    }
    if (!/\.[cm]?[jt]sx?$/.test(file)) continue;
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
  `Component registry valid: ${groupIds.size} groups, ${categoryIds.size} categories, ${manifests.size} components.`,
);
