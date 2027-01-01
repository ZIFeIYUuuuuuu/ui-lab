import fs from "node:fs";
import path from "node:path";
import { transformWithEsbuild } from "vite";
import { parse } from "@babel/parser";
import { splitWords } from "./classify.mjs";

const home = process.argv[2];
const read = (file) => fs.readFileSync(file, "utf8");
const source = path.join(home, "sources", "reactaria");
const spec = {
  ...JSON.parse(read(path.join(source, "ref.json"))),
  license: "Apache-2.0",
  notes:
    "Adobe React Aria 官方文档。将独立 JSX 示例连接到同一版本的 starters/docs 原语与样式，保留选择、键盘和状态处理。复用时一并带上 components/_shared/react-aria-starter。",
};
const docs = "packages/dev/s2-docs/pages/react-aria";
const root = path.join(source, "src", docs);
const starter = path.join(source, "src/starters/docs/src");
const target = "components/_shared/react-aria-starter";
const names = fs
  .readdirSync(root, { recursive: true })
  .filter((name) => name.endsWith(".mdx") && !/deprecated|__|testing/.test(name))
  .sort();
const files = fs
  .readdirSync(starter)
  .filter((name) => /\.(css|tsx)$/.test(name) && !name.includes("stories"))
  .sort();
const libraries = JSON.parse(read("package.json")).dependencies;
const excluded =
  /(?:^|\W)(?:mock|fixture|msw|stub|fake|playwright)\w*\b|\b(?:setTimeout|setInterval|alert|confirm|prompt|fetch|useAsyncList|useClipboard|XMLHttpRequest|localStorage|sessionStorage|navigator\.clipboard|window\.open|window\.location|document\.write|redirect|FileReader)\b|\bhttps?:\/\/|^\s*import\b.*?(?:hooks-starter|test-utils|\/examples\/|@react-spectrum|tailwind-starter)|(?:href|src)\s*=\s*['"]\//im;
const categories = {
  Autocomplete: "select",
  ColorSwatch: "badge-avatar",
  ColorSwatchPicker: "select",
  DateRangePicker: "input",
  DateField: "input",
  FileTrigger: "input",
  SearchField: "input",
  InputGroup: "input",
  TimeField: "input",
  CalendarGrid: "input",
  CalendarCell: "input",
  ColorThumb: "slider",
  GridList: "data-list",
  ListBox: "select",
  RangeCalendar: "input",
  SplitButton: "button",
  MenuTrigger: "popover-menu",
  DialogTrigger: "dialog",
  DropZone: "input",
  Group: "input",
  Disclosure: "data-list",
  DisclosureGroup: "data-list",
  TagGroup: "badge-avatar",
  Tag: "badge-avatar",
  Switch: "toggle",
  RadioGroup: "toggle",
  SelectionIndicator: "select",
  ComboBox: "select",
  TooltipTrigger: "tooltip",
  NumberField: "input",
  ToggleButtonGroup: "toggle",
  DateInput: "input",
  ColorSlider: "slider",
  ColorArea: "input",
  ColorPicker: "input",
  ProgressBar: "empty-loading",
  Separator: "card",
  Keyboard: "toolbar",
  Toolbar: "toolbar",
  ColorWheel: "input",
  Tree: "data-list",
  TextField: "input",
  TabList: "tabs",
  Table: "data-list",
  Virtualizer: "data-list",
  Button: "button",
  Menu: "popover-menu",
  DropTarget: "gesture-physics",
  Draggable: "gesture-physics",
  Slider: "slider",
  Calendar: "input",
};
const notStaff =
  /^(Keyboard|TooltipArrow|FocusScope|I18nProvider|Internationalization|VisuallyHidden|OverlayProvider|Provider|useLayoutEffect|useSSRSafeId|SSRProvider|docs|testing|types|styling|getting-started|installation)$/i;
const toCode = async (raw, filename) => {
  const result = await transformWithEsbuild(raw, filename, {
    target: "es2022",
    jsx: "preserve",
    legalComments: "inline",
  });
  return result.code.trim().replace(/[ \t]+$/gm, "") + "\n";
};
function injectReact(code) {
  if (!/\bimport\s+(?:React\b|\* as React\b)/.test(code)) return 'import React from "react";\n' + code;
  return code;
}
fs.mkdirSync(target, { recursive: true });
for (const file of files) {
  const raw = read(path.join(starter, file));
  if (file.endsWith(".css")) {
    fs.writeFileSync(path.join(target, file), raw.replace(/[ \t]+$/gm, "").trimEnd() + "\n");
  } else {
    const script = injectReact(await toCode(raw, file));
    fs.writeFileSync(path.join(target, file.replace(".tsx", ".jsx")), script);
  }
}
for (const name of ["LICENSE", "NOTICE.txt"])
  if (fs.existsSync(path.join(source, "src", name)))
    fs.copyFileSync(path.join(source, "src", name), path.join(target, name));
fs.writeFileSync(
  path.join(target, "SOURCE.md"),
  "# React Aria shared starter\n\n[Adobe repository](https://github.com/adobe/react-spectrum/tree/" +
    spec.sha +
    "/starters/docs/src) · Apache 2.0. Local adaptations remove TypeScript-only syntax, add a React binding when required, and normalize trailing whitespace.\n",
);
const accepted = [],
  failed = [];
function titleOf(section, raw) {
  const label = section
    .replace(/\[[^\]]+\]\([^)]*\)/g, "")
    .replace(/[^A-Za-z0-9 ]+/g, " ")
    .trim();
  if (
    ![
      "Content",
      "Examples",
      "Anatomy",
      "Example",
      "Value",
      "Options",
      "Basic",
      "Usage",
      "Events",
      "Composition",
    ].includes(label)
  )
    return label;
  const tags = [...new Set(Array.from(raw.matchAll(/<([A-Z][A-Za-z0-9]*)\b/g), (pair) => pair[1]))];
  const context = tags.find((item) =>
    [
      "ListBox",
      "GridList",
      "Menu",
      "Table",
      "Select",
      "TagGroup",
      "Calendar",
      "DateRangePicker",
      "ColorArea",
      "NumberField",
      "InputGroup",
      "TextArea",
      "Tree",
      "ComboBox",
      "DialogTrigger",
      "ColorWheel",
    ].includes(item),
  );
  return context ? label + " " + splitWords(context) : label;
}
for (const file of names) {
  const raw = read(path.join(root, file));
  const family = path.basename(file, ".mdx");
  if (notStaff.test(family)) continue;
  for (const block of raw.matchAll(/^\x60{3}tsx render([^\n]*)\n([\s\S]*?)^\x60{3}/gm)) {
    const [, options, snippet] = block;
    const before = raw.slice(0, block.index);
    const line = before.split("\n").length;
    const locator = docs + "/" + file + "#L" + line;
    const heading = [...before.matchAll(/^#+ (.*)$/gm)].at(-1)?.[1] || "Usage";
    const title = titleOf(heading, snippet);
    const detail =
      title
        .split(/\s+/)
        .map((word) => word.slice(0, 1).toUpperCase() + word.slice(1))
        .join("") || "Usage";
    try {
      if (
        excluded.test(snippet) ||
        /\b(?:disabled|readonly|colors|class names|styles?|accessibility|anatomy|css|sizes?|customization|low level|test)\b/i.test(
          title,
        )
      )
        throw Error("service or styling");
      let code = snippet
        .replace(/^\s*\/\/\/[-\s](?:.*)$/gm, "")
        .replace(/\{\/\*-[\s\S]*?-\*\/\}/g, "")
        .replace(/\/\*-.*?-\*\//g, "");
      const props = options.match(/initialProps=\{(\{.+?\})\}(?:\s|$)/)?.[1];
      code = code.replace(/\/\* PROPS \*\//g, props ? "{..." + props + "}" : "");
      const compiled = await toCode(code, locator + ".tsx");
      const program = parse(compiled, { sourceType: "module", plugins: ["jsx"] }).program;
      const snippets = program.body.filter(
        (part) =>
          part.type === "ExpressionStatement" &&
          ["JSXElement", "JSXFragment"].includes(part.expression.type),
      );
      const declared = program.body
        .flatMap((part) => {
          if (part.type === "FunctionDeclaration" && part.id) return [part.id.name];
          if (part.type === "VariableDeclaration")
            return part.declarations
              .filter((decl) =>
                ["ArrowFunctionExpression", "FunctionExpression"].includes(decl.init?.type),
              )
              .map((decl) => decl.id.name);
          return [];
        })
        .filter((name) => name && /^[A-Z]/.test(name));
      let result = compiled;
      if (snippets.length > 0) {
        if (snippets.length > 1) throw Error("multiple root expressions");
        const node = snippets[0];
        result =
          compiled.slice(0, node.start) +
          "export default function Example(){return (" +
          compiled.slice(node.expression.start, node.expression.end) +
          ");}" +
          compiled.slice(node.end);
      } else if (!/\bexport default /.test(compiled)) {
        if (!declared.length) throw Error("fragment");
        result += "\nexport default " + (declared.includes("Example") ? "Example" : declared[0]) + ";\n";
      }
      result = injectReact(result);
      for (const part of program.body.filter((node) => node.type === "ImportDeclaration")) {
        let ref = part.source.value;
        if (ref.startsWith("vanilla-starter/")) {
          const module = ref.split("/").at(-1);
          const asset = module.endsWith(".css") ? module : module + ".jsx";
          if (!fs.existsSync(path.join(target, asset))) throw Error("missing base " + module);
          result = result.replaceAll(ref, "../../_shared/react-aria-starter/" + asset);
          continue;
        }
        if (ref.startsWith(".")) throw Error("external sample module");
        const pkg = ref
          .split("/")
          .slice(0, ref.startsWith("@") ? 2 : 1)
          .join("/");
        if (!Object.hasOwn(libraries, pkg)) throw Error("package " + pkg);
        try {
          import.meta.resolve(ref);
        } catch {
          throw Error("unsupported export " + ref);
        }
      }
      if (!/<[A-Za-z]/.test(result) || /\b(?:require\(|import\()/.test(result))
        throw Error("not self-contained");
      parse(result, { sourceType: "module", plugins: ["jsx"] });
      const name = splitWords(family) + " · " + title;
      const id = splitWords(family + " " + detail)
        .toLowerCase()
        .replaceAll(" ", "-");
      accepted.push({
        key: "reactaria",
        family,
        detail,
        id,
        file: locator,
        name,
        code: result,
        url: "https://github.com/adobe/react-spectrum/blob/" + spec.sha + "/" + locator,
        category: categories[family] || (/(Drag|Drop)/.test(family) ? "gesture-physics" : undefined),
        format: /^(Table|GridList|Calendar|RangeCalendar|DateRangePicker|Toolbar|Tree)/.test(family)
          ? "canvas"
          : "panel",
      });
    } catch (error) {
      failed.push([locator, error.message.split("\n")[0]]);
    }
  }
}
fs.writeFileSync(path.join(home, "pools/reactaria.json"), JSON.stringify({ spec, accepted, failed }));
const issues = {};
for (const [, reason] of failed) issues[reason] = (issues[reason] || 0) + 1;
console.log(
  "React Aria",
  accepted.length,
  "prepared",
  new Set(accepted.map((item) => item.id)).size,
  "unique",
  Object.entries(issues)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12),
);
