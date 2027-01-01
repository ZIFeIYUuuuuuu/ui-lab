import fs from "node:fs";
import path from "node:path";
import { designSystems } from "../../components/_shared/design-systems.js";
import { identify } from "./classify.mjs";
import { compatibility } from "./compatibility.mjs";

const [home, key, range] = process.argv.slice(2);
if (!home || !designSystems.has(key)) throw Error("Provide a source workspace and design system.");
const read = (file) => fs.readFileSync(file, "utf8");
const write = (file, data) => {
  const body = typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n";
  if (!fs.existsSync(file) || read(file) !== body) fs.writeFileSync(file, body);
};
function copy(source, destination) {
  if (!fs.existsSync(destination) || !fs.readFileSync(source).equals(fs.readFileSync(destination)))
    fs.copyFileSync(source, destination);
}
const { spec, accepted } = JSON.parse(read(path.join(home, "pools", key + ".json")));
const system = designSystems.get(key);
const sourceRoot = path.join(home, "sources", spec.key, "src");
const outline = path.join(home, "candidates");
fs.mkdirSync(outline, { recursive: true });
const demoRoot = path.resolve("components");
const exclude =
  /(?:^|[- ])(?:mock|fixture|test|tests|disabled|theme-shim|motion-disabled|animation-disabled|different-colors|(?:size|style|shape|color|appearance)-(?:extra-|variations|variants|brand|colorful|palette|default|medium|large|small)|extra-large|extra-small|v[0-9]|react-ref|selector-ref|ouia|custom-icons?|with-icons?|without-icons?|aria-descriptions?|class-name|single-icon|rtl|right-to-left|plain|light-theme|dark-theme|unstyled|variants|alternate-colors|size-variations|pure-css|controlled-state)(?:$|[- ])/i;
const cosmetic =
  /(?:^|-)(?:large|medium|small|bright|brand|dark|styles|styling|theming|theme|shape|sizes|colors|color|danger|warning|error-state|subtle|appearance|static-icon|secondary|primary|tiny|compact|bordered|borderless|no-border|inline-styles|multicolor|multi-color|filled|rounded|disable-animation|motion-disabled|trivial|icon-only|custom-css|padding|class-names?|styling-overrides)$/;
const seen = new Set();
const bodies = new Set();
const selection = [];
const skipped = [];
const pkg = (name) =>
  name
    .split("/")
    .slice(0, name.startsWith("@") ? 2 : 1)
    .join("/");
function html(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
}
function reactEntry(code, key) {
  let before =
    'import React from "react";\nimport { createRoot } from "react-dom/client";\nimport Example from "./index.jsx";';
  let example = "<Example />";
  if (key === "baseui" && /\bhref[:=]/.test(code)) {
    before +=
      '\n// Keep original href values for React identity, including links rendered in portals.\ndocument.addEventListener("click",event=>{ if(event.target.closest("a[href]"))event.preventDefault(); }, true);';
  }
  if (key === "fluent") {
    before +=
      '\nimport { FluentProvider } from "@fluentui/react-provider";\nimport { webLightTheme } from "@fluentui/react-theme";';
    example = "<FluentProvider theme={webLightTheme}><Example /></FluentProvider>";
  }
  if (key === "patternfly") before = 'import "@patternfly/patternfly/patternfly-base.css";\n' + before;
  if (key === "grommet") {
    before += '\nimport { Grommet } from "grommet";';
    example = "<Grommet><Example /></Grommet>";
  }
  if (key === "orbit") {
    before += '\nimport "@kiwicom/orbit-components/lib/tailwind.css";';
  }
  if (key === "primer") {
    before +=
      '\nimport { BaseStyles } from "@primer/react";\nimport "@primer/primitives/dist/css/functional/themes/light.css";\nimport "@primer/primitives/dist/css/base/size/size.css";\nimport "@primer/primitives/dist/css/functional/size/size.css";\nimport "@primer/primitives/dist/css/functional/typography/typography.css";\n';
    before +=
      'document.documentElement.dataset.lightTheme="light";\ndocument.documentElement.dataset.colorMode="light";\n';
    example = "<BaseStyles><Example /></BaseStyles>";
  }
  return (
    before +
    '\nimport "../../_shared/system-stage.js";\n\ncreateRoot(document.getElementById("specimen")).render(' +
    example +
    ");\n"
  );
}
function summary(family, variant, kind) {
  const name = family + "的" + variant;
  if (kind === "canvas") return "查看" + name + "如何组织多项内容，对照视窗变化后的排布。";
  if (kind === "fit") return "在独立画布中体验" + name + "，对照控件的布局与交互反馈。";
  if (kind === "control") return "检查" + name + "，观察输入内容、焦点与控件提示。";
  return "查看" + name + "，对照官方示例中的层级、对齐和组件组合。";
}
const limit = range ? Number(range) : Infinity;
for (const item of accepted) {
  const { family, detail, file, code = "", name: english, markup = "", css = "" } = item;
  const keyId = item.id.toLowerCase();
  const name = english || item.id;
  const info = identify(family, detail);
  const category = item.category || info.category;
  const format = item.format || info.format;
  const id = category + "/ds-" + key + "-" + keyId;
  const fingerprint = [code, markup, css].join("").replace(/\s+/g, " ").trim();
  const reason =
    exclude.test(keyId) || cosmetic.test(keyId)
      ? "appearance"
      : seen.has(id)
        ? "duplicate-id"
        : bodies.has(fingerprint)
          ? "duplicate-body"
          : null;
  if (reason) {
    skipped.push([file, reason]);
    continue;
  }
  seen.add(id);
  bodies.add(fingerprint);
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) throw Error(id);
  if (selection.length >= limit) break;
  const react = !item.vanilla;
  const entry = react ? "index.jsx" : "index.js";
  const wrapper = react ? reactEntry(code, key) : 'import "../../_shared/system-stage.js";\n';
  const adapted = compatibility(id, code);
  const files = { [entry]: react ? adapted.code : wrapper + adapted.code };
  for (const [file, content] of Object.entries(item.extra || {})) {
    if (
      !/^[a-z0-9-]+\.(?:json|md|js|css|txt|jsx|tsx|html)$/.test(file) ||
      file === entry ||
      ["demo.html", "component.json", "mount.jsx", "style.css"].includes(file)
    )
      throw Error("Invalid companion file " + file);
    files[file] = content;
  }
  if (react) files["mount.jsx"] = wrapper;
  if (css) files["style.css"] = css;
  if (key === "fluent" && code.includes("AlphaSlider"))
    files["style.css"] =
      '.fui-AlphaSlider__rail { background-image: linear-gradient(var(--fui-AlphaSlider--direction), transparent, var(--fui-AlphaSlider__rail--color)), url("../../_shared/fluent-alpha.png") !important; }\n';
  if (
    key === "fluent" &&
    /calendar-multi-day-view|color-picker-(color-area-default|color-slider-default|alpha-slider-default)/.test(
      keyId,
    )
  )
    files["style.css"] =
      (files["style.css"] || "") +
      "#specimen { width:min(100%, 600px); position:relative; }\n#specimen .fui-FluentProvider { max-width:100%; }\n";
  const filename = react ? "mount.jsx" : "index.js";
  const output =
    '<!doctype html>\n<html lang="en" data-system="' +
    key +
    '" data-format="' +
    format +
    '">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1">\n  <link rel="icon" href="data:,">\n  <title>' +
    html(system.name + " / " + name) +
    "</title>\n" +
    (item.head || "") +
    '\n  <link rel="stylesheet" href="../../_shared/system-stage.css">\n' +
    (files["style.css"] ? '  <link rel="stylesheet" href="./style.css">\n' : "") +
    '</head>\n<body>\n  <main id="system-stage"><div id="specimen">' +
    markup +
    '</div></main>\n  <script type="module" src="./' +
    filename +
    '"></script>\n</body>\n</html>\n';
  files["demo.html"] = output;
  const packages = new Set(
    [...(code + "\n" + wrapper).matchAll(/(?:from\s*|import\s*\(?\s*)["']([^"']+)["']/g)]
      .map((pair) => pair[1])
      .filter((raw) => !raw.startsWith("."))
      .map(pkg),
  );
  const sourceURL =
    item.url ||
    "https://github.com/" +
      spec.repo +
      "/blob/" +
      spec.sha +
      "/" +
      file.split("/").map(encodeURIComponent).join("/");
  const scenes = [...new Set([info.scene, info.scene === "micro" ? "editorial" : "micro"])];
  const stamp = spec.license || "MIT";
  const manifest = {
    id,
    category,
    name,
    zhName: item.zhName || info.zhName,
    summary: item.summary || summary(info.zh, info.variant, format),
    scene: scenes[0],
    scenes,
    source: {
      type: "open-source",
      upstreamName: system.name + " · " + name,
      upstreamUrl: sourceURL,
      license: stamp,
      notes:
        item.notes ||
        spec.notes ||
        "取自 " +
          spec.repo +
          " 的官方示例。移除文档工具专用配置和类型标记，按实际使用的模块引入组件，保留原有状态及事件处理。",
    },
    runtime: {
      framework: react ? "react" : "vanilla-css",
      dependencies: [...packages].sort(),
      tokens: [],
    },
    files: {
      entry,
      demo: "demo.html",
      ...(files["style.css"] ? { styles: "style.css" } : {}),
      files: [
        ...(react ? ["mount.jsx"] : []),
        "LICENSE",
        ...Object.keys(item.extra || {}),
        ...Object.keys(item.assets || {}),
      ],
    },
  };
  const folder = path.join(demoRoot, id);
  if (adapted.notes.length) manifest.source.notes += adapted.notes.join("");
  if (fs.existsSync(path.join(folder, "component.json"))) {
    const previous = JSON.parse(read(path.join(folder, "component.json")));
    if (previous.source.upstreamUrl !== sourceURL) throw Error("Refusing to replace " + id);
  }
  fs.mkdirSync(folder, { recursive: true });
  for (const [filename, body] of Object.entries(files)) {
    write(
      path.join(folder, filename),
      body
        .replace(/\r\n/g, "\n")
        .replace(/[ \t]+$/gm, "")
        .trimEnd() + "\n",
    );
  }
  copy(path.join(sourceRoot, spec.licenseFile || "LICENSE"), path.join(folder, "LICENSE"));
  for (const [relative, source] of Object.entries(item.assets || {})) {
    if (relative.includes("..") || path.isAbsolute(relative)) throw Error(relative);
    const dest = path.join(folder, relative);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    copy(source, dest);
  }
  selection.push({ manifest, file, format, family, detail });
}
write(path.join(outline, key + ".json"), { spec, selection, skipped });
console.log(system.name, selection.length, "candidates,", skipped.length, "collapsed or excluded.");
