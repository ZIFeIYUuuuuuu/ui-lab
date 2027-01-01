import fs from "node:fs";
import path from "node:path";

const read = (file) => fs.readFileSync(file, "utf8");
const registry = JSON.parse(read("components/registry.json")).items;
const data = {},
  stats = {},
  cache = new Map();

const isCode = /\.(?:[cm]?[jt]sx?|s?css|html|less|njk)$/i;
function files(dir) {
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((x) => x.isFile())
    .map((x) => path.join(x.parentPath, x.name))
    .sort();
}
function content(file) {
  if (!cache.has(file)) cache.set(file, read(file));
  return cache.get(file);
}
for (const { id, manifest } of registry) {
  if (
    !/^[\w-]+\/[\w-]+$/.test(id) ||
    manifest !== "components/" + id + "/component.json"
  )
    throw Error(id);
  const item = JSON.parse(read(manifest)),
    dir = path.dirname(manifest);
  const deps = new Set(item.runtime?.dependencies || []),
    shared = new Set(),
    upstream = new Set();
  const local = files(dir).filter(
    (f) =>
      !f.endsWith("/component.json") &&
      (isCode.test(f) || /\.(?:json|csv|txt|md)$|\/LICENSE$/i.test(f)),
  );
  let demo = "",
    script = "";
  function scan(file) {
    const text = content(file);
    if (file.endsWith("/demo.html")) demo = text;
    if (file.startsWith(dir + "/") && /\.[jt]sx?$/.test(file))
      script += "\n" + text;
    for (const [, spec] of text.matchAll(
      /(?:\bfrom\s*|\bimport\s*\(?\s*|(?:src|href)=|@import\s*)["']([^"'\s]+)["']/g,
    )) {
      if (spec.startsWith(".")) {
        const base = path.join(path.dirname(file), spec);
        if (
          !base.startsWith("components/_shared/") &&
          base !== "components/tokens.css"
        )
          continue;
        const target = ["", ".jsx", ".js", ".tsx", ".ts", "/index.tsx"]
          .map((s) => base + s)
          .find(
            (s) =>
              isCode.test(s) &&
              fs.statSync(s, { throwIfNoEntry: false })?.isFile(),
          );
        if (target && !shared.has(target)) {
          shared.add(target);
          scan(target);
        }
        continue;
      }
      const pkg = spec.match(/^(@[\w.-]+\/[\w.-]+|[\w-]+)(?:\/|$)/)?.[1];
      if (!pkg || !fs.existsSync("node_modules/" + pkg + "/package.json"))
        continue;
      deps.add(pkg);
      const add = (name) => {
        const f = "node_modules/" + pkg + "/" + name;
        if (
          isCode.test(f) &&
          fs.statSync(f, { throwIfNoEntry: false })?.isFile()
        )
          upstream.add(f);
      };
      const sub = spec.slice(pkg.length + 1);
      if (pkg === "@material/web" && sub.endsWith(".js")) {
        add(sub);
        for (const [, relative] of content("node_modules/" + spec).matchAll(
          /from\s*["'](\.\/internal\/[^"']+\.js)["']/g,
        )) {
          add(path.join(path.dirname(sub), relative));
        }
      }
      if (
        pkg.startsWith("@fluentui/react-") &&
        !/react-(theme|provider|icons)$/.test(pkg)
      ) {
        for (const [, name] of text.matchAll(/<([A-Z]\w*)/g)) {
          const base = "lib/components/" + name + "/";
          for (const entry of [
            name,
            "use" + name,
            "render" + name,
            "use" + name + "Styles.styles",
          ])
            add(base + entry + ".js");
        }
      }
      if (pkg === "@primer/react") {
        for (const [, name] of text.matchAll(/<([A-Z]\w*)/g)) {
          for (const dir of [
            "Button",
            "Label",
            "TextInput",
            "ActionList",
            "FormControl",
            "Dialog",
            "Select",
            "Avatar",
            "TreeView",
          ])
            add("dist/" + dir + "/" + name + ".js");
        }
      }
      if (
        /^(?:@ui5\/|@awesome.me\/|@shoelace-style\/|@spectrum-web-components\/)/.test(
          pkg,
        ) &&
        sub.endsWith(".js") &&
        !pkg.endsWith("/theme")
      ) {
        const entry = "node_modules/" + spec;
        if (!fs.existsSync(entry)) continue;
        if (pkg.startsWith("@ui5/")) {
          add(sub);
          add(sub.replace(".js", "Template.js"));
        } else {
          for (const [, rel] of content(entry).matchAll(
            /from\s*["'](\.[^"']+\.js)["']/g,
          )) {
            const target = path.join(path.dirname(sub), rel);
            if (
              pkg.includes("shoelace") &&
              content("node_modules/" + pkg + "/" + target).includes(".define(")
            ) {
              const rel = content("node_modules/" + pkg + "/" + target).match(
                /from\s*["'](\.\/chunk\.[\w.]+)["']/,
              )?.[1];
              if (rel) {
                const component = path.join(path.dirname(target), rel);
                add(component);
                for (const [, chunk] of content(
                  "node_modules/" + pkg + "/" + component,
                ).matchAll(/from\s*["'](\.\/chunk\.[\w.]+)["']/g)) {
                  const style = path.join(path.dirname(component), chunk);
                  if (
                    content("node_modules/" + pkg + "/" + style).includes(
                      ".styles.",
                    )
                  )
                    add(style);
                }
              }
            }
            add(target);
            if (pkg.includes("shoelace") || pkg.includes("webawesome")) {
              for (const [, chunk] of content(
                "node_modules/" + pkg + "/" + target,
              ).matchAll(/from\s*["'](\.\/chunk\.[\w.]+)["']/g)) {
                const style = path.join(path.dirname(target), chunk);
                if (
                  content("node_modules/" + pkg + "/" + style).includes(
                    ".styles.",
                  )
                )
                  add(style);
              }
            }
          }
        }
      }
      if (
        pkg === "@base-ui/react" &&
        /^[\w-]+$/.test(sub) &&
        fs.existsSync("node_modules/" + spec)
      ) {
        for (const f of files("node_modules/" + spec))
          if (
            /\.mjs$/.test(f) &&
            !/(?:Context|Attributes|index|constants|utils|\.d)\b/.test(f)
          )
            add(path.relative("node_modules/" + pkg, f));
      }
      if (pkg === "@patternfly/react-core" && sub.endsWith(".js")) add(sub);
      if (
        [
          "react-aria-components",
          "@primer/react",
          "@patternfly/react-core",
        ].includes(pkg)
      ) {
        for (const [, name] of script.matchAll(/<([A-Z]\w*)/g)) {
          if (pkg === "react-aria-components")
            add("dist/private/" + name + ".mjs");
          else
            for (const folder of [
              "dist",
              "dist/experimental",
              "dist/esm/components",
            ])
              add(folder + "/" + name + "/" + name + ".js");
        }
      }
      if (id.includes("/npm-") && pkg !== "react" && pkg !== "react-dom") {
        try {
          const f = path.relative(
            path.resolve("node_modules/" + pkg),
            new URL(import.meta.resolve(spec)).pathname,
          );
          if (!f.startsWith("..")) add(f);
          else {
            const actual = path.relative(
              fs.realpathSync("node_modules/" + pkg),
              new URL(import.meta.resolve(spec)).pathname,
            );
            if (!actual.startsWith("..")) add(actual);
          }
        } catch {}
      }
    }
  }
  for (const f of local) if (isCode.test(f)) scan(f);
  for (const [pkg, folder, prefix] of [
    ["govuk-frontend", "dist/govuk/components", "govuk"],
    ["nhsuk-frontend", "src/nhsuk/components", "nhsuk"],
  ]) {
    if (!deps.has(pkg)) continue;
    const base = "node_modules/" + pkg + "/" + folder;
    for (const name of fs.readdirSync(base))
      if (
        demo.includes(prefix + "-" + name) ||
        (name.endsWith("s") && demo.includes(prefix + "-" + name.slice(0, -1)))
      )
        for (const f of [
          "template.njk",
          name + ".mjs",
          "_index.scss",
          "_" + name + ".scss",
        ]) {
          const file = base + "/" + name + "/" + f;
          if (fs.existsSync(file)) upstream.add(file);
        }
  }
  function score(f) {
    const t = content(f).trim();
    if (!t || !isCode.test(f)) return -1;
    if (f.endsWith(".html"))
      return /data-system="(?:shoelace|sap|spectrum|webawesome|govuk|nhs|material|ariaapg)"/.test(
        t,
      ) || !script.trim()
        ? 1e8
        : 50;
    if (/\.s?css$/.test(f)) return 2;
    const body = t
      .replace(
        /^\s*(?:import\b[^;\n]*;?|export\s*\{[^}]*\}\s*from[^;]+;)/gm,
        "",
      )
      .trim();
    if (!body) return 0;
    if (f.endsWith("/mount.jsx")) return 3;
    if (
      /\/Index.jsx$/.test(f) &&
      local.some((x) => x !== f && /\.[jt]sx$/.test(x))
    )
      return Math.min(99, body.length);
    return (
      Math.min(body.length, 50000) +
      (f === dir + "/" + item.files.entry && body.length > 200 ? 50000 : 0)
    );
  }
  local.sort((a, b) => score(b) - score(a));
  const list = [...local, ...shared, ...upstream].filter((f) =>
    content(f).trim(),
  );
  for (const dep of deps)
    if (!/^(?:@[\w.-]+\/)?[a-zA-Z0-9][\w.-]*$/.test(dep)) deps.delete(dep);
  data[id] = { files: list, dependencies: [...deps].sort() };
  const s = (stats[item.source.type] ??= {
    items: 0,
    local: 0,
    shared: 0,
    upstream: 0,
    missing: 0,
  });
  s.items++;
  s.local += local.filter((f) => content(f).trim()).length;
  s.shared += shared.size;
  s.upstream += upstream.size;
  if (
    !demo ||
    score(local[0]) < 50 ||
    !list.includes(dir + "/" + item.files.entry)
  ) {
    console.error(id);
    s.missing++;
  }
}
const out = "components/gallery-sources.json";
const output = JSON.stringify(data, null, 1) + "\n";
console.log(stats);
if (process.argv.includes("--check")) {
  if (read(out) !== output) throw Error("Run node scripts/gallery-sources.mjs");
} else fs.writeFileSync(out, output);
if (Object.values(stats).some((s) => s.missing)) process.exitCode = 1;
