import fs from "node:fs";
import path from "node:path";
import { splitWords } from "./classify.mjs";

const [home, ...keys] = process.argv.slice(2);
const read = (file) => fs.readFileSync(file, "utf8");
const content = (file) => (fs.existsSync(file) ? read(file) : "");
const capitalize = (value) =>
  value.replace(/(^|[-_ ])([a-z])/g, (_, prefix, letter) => letter.toUpperCase());
const idFor = (value) => splitWords(value).toLowerCase().replaceAll(" ", "-");
const risky =
  /(?:\b(?:mock|stub|fixture|fake|jest|setTimeout|setInterval|fetch|confirm|prompt|alert)\s*\(|\b(?:navigator\.(?:mediaDevices|clipboard)|XMLHttpRequest|localStorage|sessionStorage|window\.open|window\.location|document\.location)|<iframe)/i;
const reject =
  /^(?:icons?|shapes?|disabled|state|accessibility|theme|sizes?|styling|textual|colors?|colorScheme|valueStates?|colorSchemes?|designs?|width|icononly|textonly|alignments?|ariaLabel|styles?|theming|padding|margins?|whitespace|loading|customStyling|customStyles?|placement|design|visual|logo|decorative|inverted|style|variants|illustrations|variations|rtl|customwidth|sizeandshape|valueStateMessages?|groupingbycolor)$/i;
const strip = (html) => html.replace(/<!--[\s\S]*?-->/g, "").trim();
function prepareSap(root, accept, skip) {
  const origin = "packages/website/docs/_samples/";
  const samples = fs
    .readdirSync(path.join(root, origin), { recursive: true })
    .filter((file) => /^(main|fiori)\/[^/]+\/[^/]+\/sample\.html$/.test(file))
    .sort();
  for (const local of samples) {
    const file = origin + local;
    const [, family, example] = local.split("/");
    const detail = local === "main/Select/Selection/sample.html" ? "SelectedValue" :
      example.startsWith(family) ? example.slice(family.length) || "Basic" : example;
    if (
      reject.test(detail) ||
      /^(?:ProductSwitch|BarcodeScannerDialog|Icon|AvatarBadge|ProgressIndicator|UserMenu|UploadCollection)$/.test(
        family,
      )
    ) {
      skip(file, "style or unavailable browser service");
      continue;
    }
    const absolute = path.join(root, file);
    const directory = path.dirname(absolute);
    const html = read(absolute);
    const source = content(path.join(directory, "main.js"));
    if (!source || risky.test(source + html)) {
      skip(file, "network or placeholder handler");
      continue;
    }
    const imports = [...source.matchAll(/(?:import|from)\s*["'](@ui5\/[^"']+)["']/g)].map(
      (pair) => pair[1],
    );
    if (imports.some((name) => !fs.existsSync("node_modules/" + name))) {
      skip(file, "unavailable module");
      continue;
    }
    let body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || "";
    body = strip(body)
      .replace(/<script[^>]*src="main.js"[^>]*>\s*<\/script>/gi, "")
      .trim();
    if (!body || /<script|(?:src|href)="(?:https?:|about:|sap\.com|\/\/)|\son\w+=/i.test(body)) {
      skip(file, "external link or HTML script");
      continue;
    }
    const rawConfig = html.match(/<script\s+data-ui5-config[^>]*>[\s\S]*?<\/script>/i)?.[0] || "";
    const config = rawConfig ? JSON.parse(rawConfig.replace(/<[^>]+>/g, "").replace(/,\s*}/g, "}")) : {};
    const settings =
      '<script data-ui5-config type="application/json">' +
      JSON.stringify({ ...config, defaultFontLoading: false }) +
      '</script>\n  <link rel="stylesheet" href="../../_shared/ui5-fonts/font.css">';
    const head = (html.match(/<head>([\s\S]*?)<\/head>/i) || [])[1] || "";
    let css = [
      content(path.join(directory, "main.css")),
      ...[...head.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((pair) => pair[1]),
    ]
      .join("\n")
      .replaceAll("100vh", "min(86dvh, 680px)")
      .trim();
    const assets = {};
    let missing = false;
    const localize = (value) =>
      value.replace(
        /\.\.\/assets\/images\/([a-zA-Z\d_./-]+\.(?:png|jpg|webp|svg|gif))/g,
        (original, name) => {
          if (name.includes("..")) throw Error(name);
          const input = path.join(home, "sources/sap/website/images", name);
          if (!fs.existsSync(input)) missing = true;
          assets["assets/" + name] = input;
          return "./assets/" + name;
        },
      );
    let markup = localize(body.replaceAll("/images/banner-back4.jpg","../assets/images/banner-back4.jpg"));
    let code = localize(source).replaceAll("Assets-fetch.js", "Assets.js");
    const use = new Set();
    if (
      /<(ui5-(?:date-picker|datetime-picker|time-picker|step-input|numeric-input|date-?range-picker|calendar|view-settings-dialog|tabcontainer|dynamic-date-range))\b/.test(
        markup,
      ) &&
      !code.includes("/Assets.js")
    )
      use.add("@ui5/webcomponents-localization/dist/Assets.js");
    for (const [, name] of markup.matchAll(
      /(?:\bicon=|<ui5-icon\s+name=)["'](?:sap-icon:\/\/)?([a-z0-9-]+)["']/g,
    )) {
      const icon = "@ui5/webcomponents-icons/dist/" + name + ".js";
      if (!code.includes(icon) && fs.existsSync("node_modules/" + icon)) use.add(icon);
    }
    if (local === "main/Popover/Resizable/sample.html")
      code = code
        .replace("/dist/Dialog.js", "/dist/Popover.js")
        .replace(
          'popover.querySelector(".popoverCloser")',
          'popover.querySelectorAll(".popoverCloser")',
        );
    if (local === "main/Form/HeaderTextWrapping/sample.html" && !markup.includes('id="slider"'))
      code = code.split("const slider =")[0].trimEnd();
    if (local === "main/Table/Selection/sample.html") {
      use.add("@ui5/webcomponents/dist/RadioButton.js");
      markup='<template id="table-example">'+markup+'</template>';
      code=code.replace('const selectionFeature =', 'await Promise.all(["ui5-table", "ui5-table-selection", "ui5-table-row"].map(name => customElements.whenDefined(name)));\nconst template = document.getElementById("table-example");\ntemplate.replaceWith(template.content.cloneNode(true));\nconst selectionFeature =');
    }
    if (use.size)
      code = Array.from(use, (module) => 'import "' + module + '";').join("\n") + "\n" + code;
    css = localize(css);
    if (missing || /(?:https?:|\.\.\/assets\/|\/static\/)/.test(code + css)) {
      skip(file, "not local");
      continue;
    }
    const id = idFor(family + " " + detail);
    accept({
      file,
      key: "sap",
      family,
      detail,
      id,
      name: splitWords(family + " " + detail),
      vanilla: true,
      markup,
      code,
      css,
      head: settings,
      assets,
    });
  }
}
function prepareMaterial(root, accept, skip) {
  const folder = "docs/components";
  const definitions = JSON.parse(read("node_modules/@material/web/custom-elements.json")).modules;
  const modules = new Map(
    definitions.flatMap((unit) =>
      (unit.declarations || [])
        .filter((entry) => entry.tagName)
        .map((entry) => [entry.tagName, "@material/web/" + unit.path]),
    ),
  );
  const names = {
    chip: "ChipGroup",
    "text-field": "TextField",
    "icon-button": "IconButton",
    "focus-ring": "FocusRing",
    fab: "Fab",
  };
  for (const filename of fs
    .readdirSync(path.join(root, folder))
    .filter((file) => file.endsWith(".md"))
    .sort()) {
    const file = folder + "/" + filename;
    const text = read(path.join(root, file)).split(/^## (?:Theming|API)/m)[0];
    const name = filename.slice(0, -3);
    const family = names[name] || capitalize(name);
    if (["divider", "icon", "elevation", "focus-ring"].includes(name)) continue;
    for (const match of text.matchAll(/^\x60{3}html[^\n]*\n([\s\S]*?)^\x60{3}/gm)) {
      const before = text.slice(0, match.index);
      const heading = [...before.matchAll(/^#+ (.*)$/gm)].at(-1)?.[1] || "Usage";
      const detail = capitalize(heading);
      const line = before.split("\n").length;
      const reason = (message) => skip(file + "#L" + line, message);
      if (
        reject.test(detail) ||
        /^(?:Filled|Outlined|Elevated|Branded|FilledTonal|TextButton|Lowered|WithoutIcon|FocusableAndDisabled|FilledText|OutlinedText|UsageOfIcons)/i.test(
          detail,
        )
      ) {
        reason("appearance");
        continue;
      }
      const scripts = [],
        styles = [];
      const markup = strip(match[1])
        .replace(/<script[^>]*>([\s\S]*?)<\/script>/g, (_, source) => {
          scripts.push("{\n" + source.trim() + "\n}");
          return "";
        })
        .replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (_, source) => {
          styles.push(source.trim());
          return "";
        })
        .trim();
      const elements = [...new Set(Array.from(markup.matchAll(/<(md-[a-z-]+)/g), (pair) => pair[1]))];
      if (
        !elements.length ||
        elements.some((tag) => !modules.has(tag)) ||
        risky.test(match[1]) ||
        /https?:|src=|<script|<iframe/.test(markup) ||
        (/<md-dialog\s*(?:\s[^>]+)?>/.test(markup) && !/<md-dialog[^>]*\bopen\b/.test(markup))
      ) {
        reason("not standalone");
        continue;
      }
      if (/<md-icon[ >]/.test(markup))
        styles.unshift('@import "../../_shared/material-symbols/font.css";');
      const code =
        elements
          .map((tag) => 'import "' + modules.get(tag) + '";')
          .concat(scripts)
          .join("\n") + "\n";
      const id = idFor(family + " " + detail);
      const css = [
        ...styles,
        "#specimen { display:flex; flex-wrap:wrap; gap:16px; align-items:center; justify-content:center; }",
        "#specimen > * { max-width:100%; }",
      ].join("\n");
      accept({
        file: file + "#L" + line,
        key: "material",
        family,
        detail,
        id,
        name: splitWords(family + " " + detail),
        vanilla: true,
        markup,
        code,
        css,
      });
    }
  }
}
for (const key of keys) {
  const source = path.join(home, "sources", key);
  const spec = JSON.parse(read(path.join(source, "ref.json")));
  spec.license = "Apache-2.0";
  spec.licenseFile = key === "sap" ? "LICENSE.txt" : "LICENSE";
  spec.notes =
    key === "sap"
      ? "SAP UI5 官网 HTML 示例，逐模块引入 Web Components。保留交互脚本，去除网站编辑器标记，按需改用本地静态素材与语言包。"
      : "Google Material Web 官方文档示例。提取独立 HTML、脚本和样式；组件与符号字体按需本地加载。";
  const accepted = [],
    failed = [];
  const prepare = key === "sap" ? prepareSap : prepareMaterial;
  prepare(
    path.join(source, "src"),
    (entry) => accepted.push(entry),
    (file, reason) => failed.push([file, reason]),
  );
  fs.mkdirSync(path.join(home, "pools"), { recursive: true });
  for (const item of accepted)
    if (item.file.includes("#L"))
      item.url = "https://github.com/" + spec.repo + "/blob/" + spec.sha + "/" + item.file;
  fs.writeFileSync(path.join(home, "pools", key + ".json"), JSON.stringify({ spec, accepted, failed }));
  console.log(key, accepted.length, "examples", failed.length, "excluded");
}
