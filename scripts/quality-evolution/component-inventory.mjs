import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { parse } from "@babel/parser";

const modules = new Map();
function names(node, out = new Set()) {
  if (!node || typeof node !== "object") return out;
  if (["Identifier", "JSXIdentifier"].includes(node.type)) out.add(node.name);
  if (
    ["MemberExpression", "JSXMemberExpression"].includes(node.type) &&
    node.object?.name &&
    node.property?.name
  )
    out.add(node.object.name + "." + node.property.name);
  for (const [key, v] of Object.entries(node))
    if (!["loc", "start", "end", "extra"].includes(key)) names(v, out);
  return out;
}
function moduleInfo(file) {
  if (modules.has(file)) return modules.get(file);
  const sideEffects = new Set(),
    imports = new Map(),
    decl = new Map(),
    syntax = new Map(),
    exports = new Map();
  const tree = parse(fs.readFileSync(file, "utf8"), {
    sourceType: "module",
    plugins: ["jsx"],
  });
  for (const n of tree.program.body) {
    if (n.type === "ImportDeclaration") {
      if (!n.specifiers.length) sideEffects.add(n.source.value);
      for (const s of n.specifiers)
        imports.set(s.local.name, [
          n.source.value,
          s.type === "ImportNamespaceSpecifier"
            ? "*"
            : s.imported?.name || "default",
        ]);
      continue;
    }
    const d = n.declaration || n;
    const items = d.declarations || [d];
    for (const item of items) {
      const key =
        item.id?.name ||
        (n.type === "ExportDefaultDeclaration" ? "default" : null);
      if (!key) continue;
      decl.set(key, names(item));
      syntax.set(key, item);
      if (n.type === "ExportDefaultDeclaration") exports.set("default", key);
      if (n.type === "ExportNamedDeclaration") exports.set(key, key);
    }
  }
  const info = { decl, syntax, exports, imports, sideEffects };
  modules.set(file, info);
  return info;
}
const entries = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
function coreSource(file, symbol, seen = new Set()) {
  const key = file + "#" + symbol;
  const module = moduleInfo(file);
  const references = module.decl.get(symbol);
  const syntax = module.syntax.get(symbol);
  if (!references || seen.has(key)) throw Error("Cannot resolve " + key);
  seen.add(key);
  const candidates = [];
  for (const name of references) {
    const dependency = module.imports.get(name);
    if (!dependency || dependency[0] === "react") continue;
    if (!dependency[0].startsWith(".")) return { key, syntax };
    if (!dependency[0].endsWith(".jsx")) continue;
    const next = path.join(path.dirname(file), dependency[0]);
    candidates.push([next, moduleInfo(next).exports.get(dependency[1])]);
  }
  if (
    candidates.length === 1 &&
    syntax.body?.body?.every((node) => node.type === "ReturnStatement")
  )
    return coreSource(...candidates[0], seen);
  return { key, syntax };
}

function shapeHash(syntax) {
  const form = JSON.stringify(syntax, (key, value) => {
    if (
      [
        "loc",
        "start",
        "end",
        "extra",
        "leadingComments",
        "trailingComments",
        "innerComments",
      ].includes(key)
    )
      return undefined;
    if (
      (key === "name" || key === "value") &&
      ["number", "string", "boolean"].includes(typeof value)
    )
      return typeof value;
    return value;
  });
  return createHash("sha256").update(form).digest("hex");
}
const rows = entries.map((e, index) => {
  const libs = new Set(),
    sources = new Set(),
    seen = new Set();
  function visit(file, local) {
    const id = file + "#" + local;
    if (seen.has(id)) return;
    seen.add(id);
    const info = moduleInfo(file),
      refs = info.decl.get(local);
    if (!refs) return;
    sources.add(id);
    // jQuery plug-ins install the widget on the selected element by side-effect import.
    if (info.sideEffects.has("ion-rangeslider") && [...refs].some(ref => ref.endsWith(".ionRangeSlider")))
      libs.add("ion-rangeslider#ionRangeSlider");
    for (const ref of refs) {
      const [binding, member] = ref.split(".");
      const imp = info.imports.get(binding);
      if (!imp) {
        if (info.decl.has(ref)) visit(file, ref);
        continue;
      }
      const [spec, imported] = imp;
      if (imported === "*" && !member) continue;
      if (imported !== "*" && member) {
        if (!spec.startsWith(".") && !["react", "react-dom"].includes(spec))
          libs.add(spec + "#" + (imported === "default" ? binding : imported) + "." + member);
        continue;
      }
      const name = imported === "*" ? member : imported;
      if (spec.startsWith(".")) {
        const dest = path.normalize(path.join(path.dirname(file), spec));
        if (/\.jsx?$/.test(dest) && fs.existsSync(dest))
          visit(dest, moduleInfo(dest).exports.get(name));
      } else if (
        !["react", "react-dom"].includes(spec) &&
        !spec.startsWith("virtual:")
      )
        libs.add(spec + "#" + (name === "default" ? ref : name));
    }
  }
  const file = e.rulePath.replace("rule.md", "implementation/Component.jsx");
  const manifest = JSON.parse(fs.readFileSync(e.manifestPath));
  const recommended = manifest.recommendedExamples[0].sourcePath;
  visit(recommended, moduleInfo(recommended).exports.get("default"));
  const core = coreSource(file, moduleInfo(file).exports.get("default"));
  return {
    number: index + 1,
    id: e.id,
    entry: file,
    recommended,
    coreDeclaration: core.key,
    structureHash: shapeHash(core.syntax),
    bindings: [...libs].sort(),
    sources: [...sources].sort(),
  };
});
const dest =
  process.env.INVENTORY ||
  "reports/component-interactions/component-inventory.json";
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(rows, null, 2));
console.log(
  "未发现外部库绑定的规则",
  rows.filter((x) => !x.bindings.length).map((x) => x.number),
);
