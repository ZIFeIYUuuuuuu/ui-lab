import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { transformWithEsbuild } from "vite";
import { parse } from "@babel/parser";
const require = createRequire(import.meta.url);
const root = process.cwd();
const home = process.argv[2];
const selected = process.argv.slice(3);
if (!home || !selected.length) throw Error("Supply the source workspace followed by library keys.");
const read = (file) => fs.readFileSync(file, "utf8");
const catalog = JSON.parse(read("package.json")).dependencies;
const fluent = new Map();
const patternfly = new Map();
const iconIndex = new Map();
const isFile = (file) => fs.existsSync(file) && fs.statSync(file).isFile();
function registerFluent() {
  for (const name of Object.keys(catalog)) {
    if (
      (!name.startsWith("@fluentui/") && name !== "@griffel/react") ||
      name === "@fluentui/react-icons"
    )
      continue;
    let module;
    try {
      module = require(name);
    } catch {
      continue;
    }
    for (const symbol of Object.keys(module)) if (!fluent.has(symbol)) fluent.set(symbol, name);
  }
  for (const symbol of Object.keys(require("@fluentui/react-icons/utils")))
    iconIndex.set(symbol, "@fluentui/react-icons/utils");
  const folder = "node_modules/@fluentui/react-icons/lib/atoms/svg";
  for (const filename of fs.readdirSync(folder).filter((name) => name.endsWith(".d.ts"))) {
    const code = read(path.join(folder, filename));
    for (const [, name] of code.matchAll(/export declare const (\w+)/g))
      iconIndex.set(name, "@fluentui/react-icons/svg/" + filename.replace(".d.ts", ""));
  }
}
function registerPF() {
  const prefix = "@patternfly/react-core/dist/esm/";
  for (const section of ["components", "layouts", "helpers"]) {
    const directory = path.join("node_modules", prefix, section);
    for (const source of fs
      .readdirSync(directory, { recursive: true })
      .filter((file) => file.endsWith(".js"))) {
      const specifier = prefix + section + "/" + source;
      for (const [, symbols] of read(path.join(directory, source)).matchAll(/\bexport\s*\{([^}]+)\}/g)) {
        for (const item of symbols.split(",")) {
          const name = item
            .trim()
            .split(/\s+as\s+/)
            .at(-1);
          if (name && !patternfly.has(name)) patternfly.set(name, specifier);
        }
      }
      for (const [, name] of read(path.join(directory, source)).matchAll(
        /\bexport\s+(?:function|class|var|let|const)\s+(\w+)/g,
      )) {
        if (!patternfly.has(name)) patternfly.set(name, specifier);
      }
    }
  }
}
function normalize(value) {
  return value
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim();
}
function transformImports(item, collector) {
  const specifier = item.source.value;
  if (item.specifiers.some((entry) => !entry.imported)) return null;
  const perFile = new Map();
  for (const token of item.specifiers) {
    const symbol = token.imported.name;
    const mapped = collector.get(symbol);
    if (!mapped) throw Error("symbol " + specifier + " " + symbol);
    const entries = perFile.get(mapped) ?? [];
    entries.push(symbol === token.local.name ? symbol : symbol + " as " + token.local.name);
    perFile.set(mapped, entries);
  }
  return Array.from(
    perFile,
    ([name, symbols]) => "import { " + symbols.join(", ") + ' } from "' + name + '";',
  ).join("\n");
}
function adapt(source, key) {
  const ast = parse(source, { sourceType: "module", plugins: ["jsx"] });
  const stars = [];
  const edits = [];
  let needsReact = true;
  const candidates = [];
  for (const node of ast.program.body) {
    if (node.type === "ImportDeclaration") {
      const original = node.source.value;
      let replacement = null;
      if (original === "react" && node.specifiers.some((entry) => entry.local.name === "React"))
        needsReact = false;
      if (original === "@fluentui/react-components") replacement = transformImports(node, fluent);
      if (original === "@fluentui/react-icons") replacement = transformImports(node, iconIndex);
      if (original === "@patternfly/react-core") replacement = transformImports(node, patternfly);
      if (replacement) {
        edits.push([node.start, node.end, replacement]);
        continue;
      }
      if (original.startsWith(".")) throw Error("relative " + original);
      if (
        original === "@fluentui/react-components" ||
        original === "@patternfly/react-core" ||
        original.startsWith("@storybook/") ||
        original.includes("/demos/")
      )
        throw Error("unsupported " + original);
      const pkg = original
        .split("/")
        .slice(0, original.startsWith("@") ? 2 : 1)
        .join("/");
      if (!Object.hasOwn(catalog, pkg)) throw Error("dependency " + pkg);
      if (
        original.startsWith("@patternfly/") &&
        original.split("/").length > 2 &&
        !["victory", "echarts"].includes(original.split("/")[2])
      ) {
        const file = path.join(root, "node_modules", original);
        if (![file, file + ".js", file + ".mjs", file + "/index.js"].some(isFile))
          throw Error("missing " + original);
      }
    }
    if (
      node.type === "ExpressionStatement" &&
      node.expression.type === "AssignmentExpression" &&
      ["parameters", "storyName", "argTypes", "tags"].includes(node.expression.left?.property?.name)
    ) {
      edits.push([node.start, node.end, ""]);
      continue;
    }
    if (node.type === "ExportNamedDeclaration") {
      const decl = node.declaration;
      for (const name of [decl?.id?.name, ...(decl?.declarations ?? []).map((entry) => entry.id?.name)])
        if (name && /^[A-Z]/.test(name)) candidates.push(name);
      for (const spec of node.specifiers)
        if (spec.local?.name && /^[A-Z]/.test(spec.local.name)) candidates.push(spec.local.name);
    }
    if (node.type === "ExportDefaultDeclaration") stars.push("default");
  }
  if (!stars.length && candidates.length !== 1) throw Error("entry count " + candidates.length);
  let code = source;
  for (const [start, end, value] of edits.reverse())
    code = code.slice(0, start) + value + code.slice(end);
  code =
    (needsReact ? 'import React from "react";\n' : "") +
    code.trim() +
    (stars.length ? "" : "\n\nexport default " + candidates[0] + ";") +
    "\n";
  return code;
}
function candidate(file, key) {
  if (
    /(?:^|\/)(?:_+|src\/demos|__|deprecated|tests?|fixtures?|mocks?|\.storybook|internal|testing|stories\/utilities)/i.test(
      file,
    )
  )
    return false;
  if (key === "fluent")
    return (
      /packages\/react-components\/react-[^/]+\/stories\/src\/[^/]+\/[^/]+\.stories\.tsx$/.test(file) &&
      !file.endsWith("/index.stories.tsx")
    );
  if (key === "patternfly")
    return (
      /packages\/react-(core|table|drag-drop|charts)\/src\/(components|layouts|patterns|examples|[^/]+)\/.*examples\/[^/]+\.tsx$/.test(
        file,
      ) || /packages\/react-table\/src\/components\/Table\/examples\/.+tsx$/.test(file)
    );
  return false;
}
function batch(key) {
  const folder = path.join(home, "sources", key);
  const spec = JSON.parse(read(path.join(folder, "ref.json")));
  const files = read(path.join(folder, "saved.txt"))
    .split("\n")
    .filter((file) => candidate(file, key))
    .sort();
  const accepted = [],
    failed = [];
  if (key === "fluent") registerFluent();
  if (key === "patternfly") registerPF();
  return (async () => {
    for (const file of files) {
      const fullname = path.basename(file).replace(/(\.stories)?\.tsx$/, "");
      const family = key === "fluent" ? file.split("/").at(-2) : file.split("/").at(-3);
      const detail = fullname.replace(new RegExp("^" + family, "i"), "") || "Basic";
      try {
        if (
          /^(?:css|styles|[A-Z]+Size|size|sizes?|shape|shapes|colors?|branding|brand|variants?|appearance|appearances|themes?|theming|disabled|readonly|loading|icons?|rtl|alignments?|horizontal|vertical|inline|bordered|compact|inverted|filled|standard|subtle|transparent|large|small|round|rounded|circular|plain|styled|style|dark|light|classNames?|WithIcon|WithIcons|WithoutIcon|CustomIcon|IconOnly|WithBadge|Visual|Padded|HighContrast|StyleOverrides|ColorSchemes?)$/i.test(
            detail,
          )
        )
          throw Error("cosmetic");
        const source = read(path.join(folder, "src", file));
        if (
          /\b(?:mock(?:ed|ing)?|stub|fixture|jest|fake|msw|setInterval|useFakeTimers)\b|\b(?:fetch|alert|confirm|prompt|setTimeout)\s*\(|\b(?:XMLHttpRequest|localStorage|sessionStorage|navigator\.clipboard|window\.open|location(?:\.href)?\s*=)\b/i.test(
            source,
          )
        )
          throw Error("external or simulation");
        const compiled = await transformWithEsbuild(source, file, {
          jsx: "preserve",
          target: "es2022",
          legalComments: "inline",
        });
        const code = adapt(compiled.code, key);
        if (/["'`(]https?:\/\/|data:image\/|onClick=\{\(\)\s*=>\s*\{?\s*console\.log/.test(code))
          throw Error("remote or console-only");
        if (!/<[A-Za-z]/.test(code)) throw Error("not visual");
        const name = normalize(fullname);
        const id = normalize(family + " " + detail)
          .toLowerCase()
          .replaceAll(" ", "-");
        accepted.push({ key, family, detail, name, file, id, code });
      } catch (problem) {
        failed.push([file, problem.message.split("\n")[0]]);
      }
    }
    const output = path.join(home, "pools");
    fs.mkdirSync(output, { recursive: true });
    fs.writeFileSync(path.join(output, key + ".json"), JSON.stringify({ spec, accepted, failed }));
    const reasons = {};
    for (const [, reason] of failed) reasons[reason] = (reasons[reason] || 0) + 1;
    console.log(
      key,
      files.length,
      accepted.length,
      Object.entries(reasons)
        .sort((left, right) => right[1] - left[1])
        .slice(0, 20),
    );
  })();
}
for (const key of selected) await batch(key);
