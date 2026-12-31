import fs from "node:fs";
import path from "node:path";
import { transformWithEsbuild } from "vite";
import { parse } from "@babel/parser";
import { splitWords } from "./classify.mjs";
const home = process.argv[2];
const read = (file) => fs.readFileSync(file, "utf8");
const root = path.join(home, "sources/carbon");
const spec = {
  ...JSON.parse(read(path.join(root, "ref.json"))),
  license: "Apache-2.0",
  notes:
    "来自 IBM Carbon 官方 Web Components 示例。保留 Lit 模板、事件和默认参数，按需注册发布包中的组件，去除 Storybook 外层控制面板。",
};
const prefix = "packages/web-components/src/components/";
const source = path.join(root, "src", prefix);
const published = "@carbon/web-components/es";
const moduleRoot = path.join(process.cwd(), "node_modules", published);
const files = fs
  .readdirSync(source, { recursive: true })
  .filter(
    (name) => name.endsWith(".stories.ts") && !/feature-flag|tests?|mock|fixture|\.dev\./i.test(name),
  )
  .sort();
const slots = {
  Accordion: "data-list",
  ActionSet: "toolbar",
  AddSelect: "select",
  AiLabel: "badge-avatar",
  BigNumber: "card",
  Breadcrumb: "navigation",
  Button: "button",
  Card: "card",
  ChatButton: "button",
  Checkbox: "toggle",
  Coachmark: "tooltip",
  CodeSnippet: "card",
  ComboBox: "select",
  ContainedList: "data-list",
  ContentSwitcher: "toggle",
  Copy: "button",
  CopyButton: "button",
  DataTable: "data-list",
  DatePicker: "input",
  DatePickerInput: "input",
  Dialog: "dialog",
  Dropdown: "select",
  ExpandableSearch: "input",
  FileUploader: "input",
  FluidDatePicker: "input",
  FluidDropdown: "select",
  FluidComboBox: "select",
  FluidMultiSelect: "select",
  FluidNumberInput: "input",
  FluidSearch: "input",
  FluidSelect: "select",
  FluidTextInput: "input",
  FluidTextarea: "input",
  FluidTimePicker: "input",
  Form: "input",
  FormGroup: "input",
  FullPageError: "empty-loading",
  IconButton: "button",
  IconSkeleton: "empty-loading",
  InlineCheckbox: "toggle",
  InlineLoading: "empty-loading",
  InlineNotification: "toast",
  Layer: "card",
  Link: "button",
  List: "data-list",
  Loading: "empty-loading",
  Menu: "popover-menu",
  MenuButton: "popover-menu",
  Modal: "dialog",
  MultiSelect: "select",
  Notification: "toast",
  NumberInput: "input",
  OrderedList: "data-list",
  OverflowMenu: "popover-menu",
  Pagination: "navigation",
  PaginationNav: "navigation",
  Panel: "drawer",
  PasswordInput: "input",
  Popover: "popover-menu",
  ProgressBar: "empty-loading",
  ProgressIndicator: "navigation",
  RadioButton: "toggle",
  Search: "input",
  Select: "select",
  SkeletonIcon: "empty-loading",
  SkeletonText: "empty-loading",
  Slider: "slider",
  Slug: "badge-avatar",
  Stack: "card",
  StructuredList: "data-list",
  Table: "data-list",
  Tabs: "tabs",
  Tag: "badge-avatar",
  TextInput: "input",
  Textarea: "input",
  TextArea: "input",
  Tile: "card",
  TimePicker: "input",
  ToastNotification: "toast",
  Toggle: "toggle",
  ToggleTip: "tooltip",
  Tooltip: "tooltip",
  TreeView: "data-list",
  UiShell: "navigation",
  UnorderedList: "data-list",
  Wizard: "navigation",
};
const notDistinct =
  /^(?:Small|Medium|Large|Ghost|Primary|Danger.*|Secondary|Tertiary|IconOnly|Icon20Only|Skeleton|Loading|WithLayer|InlineWithLayer|withIcons?|WithAILabel|WithSlug|WithTooltip|WithDanger|WithSkeleton|WithIconOnly|ExperimentalAutoAlign|WithIconAndTooltip|InlineWithAILabel|WithAlignment|ControlledSkeleton|Condensed|HighContrast|Filled|ReadOnly|Disabled|Invalid|Size|Sizes|Themes?|Color|Status|NoLabel|WithCustomIcons?|WithCustomIconOnly|ContainedWithIcons|ContainedWithSecondaryLabelsAndIcons|WithCustomLabel|WithCustomStyle|WithoutLabel|WithError|Warning|InlineSkeleton|Light|Dark|Layer|IsExpressive)$/i;
const risky =
  /(?:\b(?:alert|confirm|prompt|setInterval|setTimeout|nyan|action|createObjectURL|mock|stub|fake|fixture|fetch|window\.open|document\.write|window\.location|useArgs|localStorage|navigator\.clipboard)\s*\(|\.addEventListener\(["'](?:message|beforeunload)|(?:href|src|image|action)\s*=\s*["']https?:|url\(\s*["']?https?:|\bmock(?!up)\w*\b|<iframe|<audio|<video|\bTODO\b|\bStorybook\b)/i;
function namesIn(tree) {
  const names = new Set();
  const visit = (node, parent, role) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) visit(item, parent, role);
      return;
    }
    if (node.type === "Identifier") {
      if (
        (role === "property" && !parent.computed) ||
        (role === "key" && !parent.computed) ||
        role === "id"
      )
        return;
      names.add(node.name);
      return;
    }
    for (const [field, child] of Object.entries(node))
      if (!["loc", "start", "end", "extra", "leadingComments", "trailingComments"].includes(field))
        visit(child, node, field);
  };
  visit(tree, null, "root");
  return names;
}
function publicPath(file, original) {
  if (original.startsWith(".") && !original.includes(".storybook")) {
    const target = path.posix.normalize("components/" + path.posix.dirname(file) + "/" + original);
    if (target.startsWith("..") || target.includes("?") || target.endsWith(".mdx")) return null;
    for (const suffix of [".js", "/index.js", ""]) {
      const test = path.join(moduleRoot, target + suffix);
      if (fs.existsSync(test) && fs.statSync(test).isFile()) return published + "/" + target + suffix;
    }
  }
  if (original === "lit" || original.startsWith("lit/") || original.startsWith("@carbon/icons/es/"))
    return original;
  return null;
}
const accepted = [],
  failed = [];
const cap = (value) => value.replace(/(^|[-_ ])([a-z])/g, (_, prefix, char) => char.toUpperCase());
for (const file of files) {
  const raw = read(path.join(source, file));
  const family = cap(file.split("/")[0]);
  const topic = path.basename(file, ".stories.ts");
  const dirname = file.split("/")[0];
  const { code } = await transformWithEsbuild(raw, file, { target: "es2022", legalComments: "none" });
  let ast;
  try {
    ast = parse(code, { sourceType: "module" });
  } catch {
    continue;
  }
  const literal = (node) => code.slice(node.start, node.end);
  const imports = new Map(),
    helpers = new Map(),
    stories = [];
  const registrations = new Set();
  const principal = path.join(moduleRoot, "components", dirname, "index.js");
  if (fs.existsSync(principal)) registrations.add(published + "/components/" + dirname + "/index.js");
  for (const node of ast.program.body) {
    if (node.type === "ImportDeclaration") {
      const link = publicPath(file, node.source.value);
      if (!node.specifiers.length && link && node.source.value.startsWith(".")) registrations.add(link);
      for (const binding of node.specifiers) imports.set(binding.local.name, { link, node });
    }
    const part = node.declaration || node;
    if (part.type === "FunctionDeclaration" || part.type === "ClassDeclaration")
      helpers.set(part.id.name, part);
    if (part.type !== "VariableDeclaration") continue;
    for (const variable of part.declarations) {
      if (!variable.id?.name || !variable.init) continue;
      const story = variable.init;
      if (node.type === "ExportNamedDeclaration" && story.type === "ObjectExpression") {
        const attr = (name) => story.properties.find((prop) => prop.key?.name === name)?.value;
        const renderer = attr("render");
        if (renderer && ["FunctionExpression", "ArrowFunctionExpression"].includes(renderer.type))
          stories.push({ detail: variable.id.name, render: renderer, args: attr("args") });
      }
      helpers.set(variable.id.name, part);
    }
  }
  for (const entry of stories) {
    const { detail, render, args } = entry;
    const display = topic.startsWith(dirname + "-")
      ? topic.slice(dirname.length + 1) + " " + detail
      : detail;
    const line = raw
      .split("export const " + detail)
      .at(0)
      .split("\n").length;
    const locator = prefix + file + "#L" + line;
    try {
      if (
        notDistinct.test(detail) ||
        /^(?:ai-label|slug|icon-skeleton|skeleton-text|skeleton-placeholder|layer|ai-skeleton)$/.test(
          dirname,
        )
      )
        throw Error("style");
      const needed = new Set([...namesIn(render), ...(args ? namesIn(args) : [])]);
      const defaults =
        dirname === "data-table" &&
        helpers.has("defaultArgs") &&
        (!args || literal(args) !== "defaultArgs")
          ? "defaultArgs"
          : dirname === "overflow-menu" && !args && detail === "Default" && helpers.has("args")
            ? "args"
            : null;
      if (defaults) needed.add(defaults);
      const support = new Set();
      const required = new Set();
      for (const name of needed) {
        if (helpers.has(name)) {
          const helper = helpers.get(name);
          if (support.has(helper) || name === detail) continue;
          support.add(helper);
          for (const ref of namesIn(helper)) needed.add(ref);
        }
        if (imports.has(name)) {
          const { node, link } = imports.get(name);
          if (!link) throw Error("docs dependency " + node.source.value);
          required.add(literal(node).replace(node.source.value, link));
        }
      }
      const helperCode = Array.from(support)
        .sort((left, right) => left.start - right.start)
        .map(literal)
        .join("\n");
      const values = args ? literal(args) : "{}";
      const merged = defaults ? "{ ..." + defaults + ", ..." + values + " }" : values;
      const example =
        helperCode +
        "\nconst initialArguments = " +
        merged +
        ";\nconst exampleTemplate = " +
        literal(render) +
        ";\n";
      if (risky.test(example) || !/<(?:cds-|\$\{prefix)/.test(example))
        throw Error("not self-contained");
      const scripts = Array.from(registrations)
        .map((module) => 'import "' + module + '";')
        .join("\n");
      const header = raw.match(/^\/\*\*[\s\S]*?Copyright IBM[\s\S]*?\*\//)?.[0] || "";
      const body =
        [
          header,
          'import {render as renderTemplate} from "lit";',
          scripts,
          ...required,
          example,
          'renderTemplate(exampleTemplate(initialArguments),document.getElementById("specimen"));',
        ].join("\n") + "\n";
      parse(body, { sourceType: "module" });
      const fullName = splitWords(family + " " + display);
      const id = fullName.toLowerCase().replaceAll(" ", "-");
      const css =
        '#specimen { --cds-font-family: "Helvetica Neue", Arial, sans-serif; font: 14px/1.4 "Helvetica Neue",Arial,sans-serif; color:#161616; }\n#specimen > * {max-width:100%;}\n' +
        (id === "structured-list-selection"
          ? "#specimen {position:relative; overflow:auto; max-height:calc(100dvh - 32px);}\n"
          : "");
      accepted.push({
        key: "carbon",
        id,
        name: fullName,
        family,
        detail: cap(display),
        code: body,
        css,
        vanilla: true,
        category: slots[family],
        file: locator,
        url: "https://github.com/" + spec.repo + "/blob/" + spec.sha + "/" + locator,
      });
    } catch (error) {
      failed.push([locator, error.message.split("\n")[0]]);
    }
  }
}
fs.writeFileSync(path.join(home, "pools/carbon.json"), JSON.stringify({ spec, accepted, failed }));
const reasons = {};
for (const [, reason] of failed) reasons[reason] = (reasons[reason] || 0) + 1;
console.log(
  files.length,
  "Carbon modules,",
  accepted.length,
  "eligible",
  Object.entries(reasons)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15),
);
