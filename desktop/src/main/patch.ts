import postcss from "postcss";
import fs from "node:fs";
import path from "node:path";
import { parseExpression } from "@babel/parser";
import { transform } from "lightningcss";
import { z } from "zod";
import type { DrawOptions } from "./brief";
import {
  attribute,
  managedLogic,
  checkPublic,
  isNode,
  nameOf,
  program,
  visit,
  type Site,
} from "./structure";
import { byIdScope } from "./scope";
import { checkedFile } from "./trees";
import { sha } from "./paths";

const draft = z
  .object({
    name: z.string().trim().min(1).max(38),
    summary: z.string().trim().max(480),
    jsx: z.string().trim().min(1).max(38000),
    helpers: z.string().trim().max(18000),
    css: z.string().trim().min(1).max(22000),
  })
  .strict();
const forbidden = new Set([
  "window",
  "document",
  "globalThis",
  "self",
  "top",
  "parent",
  "localStorage",
  "sessionStorage",
  "indexedDB",
  "navigator",
  "process",
  "require",
  "fetch",
  "Request",
  "WebSocket",
  "EventSource",
  "XMLHttpRequest",
  "sendBeacon",
  "Worker",
  "SharedWorker",
  "BroadcastChannel",
  "postMessage",
  "eval",
  "Function",
  "constructor",
  "__proto__",
  "prototype",
  "innerHTML",
  "outerHTML",
  "dangerouslySetInnerHTML",
  "insertAdjacentHTML",
  "submit",
  "requestSubmit",
  "click",
  "write",
  "alert",
  "prompt",
  "location",
  "cookie",
  "credentials",
  "password",
  "valueAsNumber",
  "clipboard",
  "execCommand",
  "getRootNode",
  "ownerDocument",
  "defaultView",
  "importScripts",
  "customElements",
  "open",
  "FileReader",
  "FormData",
  "Image",
  "Audio",
  "srcDoc",
  "Proxy",
  "Reflect",
]);
const semanticKeys = new Set([
  "id",
  "name",
  "onClick",
  "onChange",
  "onSubmit",
  "onInput",
  "onKeyDown",
  "onKeyUp",
  "disabled",
  "aria-pressed",
  "aria-selected",
  "aria-disabled",
  "aria-expanded",
  "checked",
  "type",
  "href",
  "src",
  "value",
  "role",
  "target",
  "formAction",
  "action",
]);
const strip = new Set([
  "loc",
  "start",
  "end",
  "extra",
  "leadingComments",
  "innerComments",
  "trailingComments",
  "errors",
  "comments",
]);
function canonical(value: unknown) {
  return JSON.stringify(value, (key, item) =>
    strip.has(key) ? undefined : item,
  );
}
function structure(jsx: string) {
  const node = parseExpression(jsx, {
    plugins: ["jsx", "typescript"],
    attachComment: false,
  });
  if (!isNode(node) || node.type !== "JSXElement")
    throw Error("选区必须保持单一 JSX 根元素");
  const attributes: string[] = [],
    tags: string[] = [];
  visit(node, (item) => {
    if (item.type === "JSXAttribute" && semanticKeys.has(nameOf(item)))
      attributes.push(canonical(item));
    if (
      item.type === "JSXOpeningElement" &&
      [
        "button",
        "a",
        "summary",
        "input",
        "select",
        "form",
        "textarea",
      ].includes(nameOf(item))
    )
      tags.push(nameOf(item));
  });
  return {
    node,
    signature: canonical([
      tags,
      attributes.sort(),
      nameOf(node.openingElement),
      attribute(node, "className"),
    ]),
  };
}
// Reject a visual-only answer for a requested structural or event change.
export function checkBehavior(
  site: Site,
  jsx: string,
  helpers: string,
  interaction: boolean,
  layout: boolean,
) {
  function descriptor(input: string) {
    const tree = structure(input).node;
    const nodes: string[] = [],
      handlers: string[] = [];
    visit(tree, (n, parents) => {
      if (n.type === "JSXOpeningElement")
        nodes.push(
          parents.filter((p) => p.type === "JSXElement").length +
            "-" +
            nameOf(n),
        );
      if (n.type === "JSXAttribute" && /^on[A-Z]/.test(nameOf(n)))
        handlers.push(canonical(n));
    });
    return { nodes: canonical(nodes), handlers: canonical(handlers.sort()) };
  }
  const before = descriptor(site.jsx),
    after = descriptor(jsx);
  if (layout && before.nodes === after.nodes)
    throw Error("结构意见没有产生实际层级变化，请重新生成");
  if (
    interaction &&
    (after.handlers === "[]" ||
      (before.handlers === after.handlers &&
        canonical(program(helpers)) === canonical(program(site.helpers ?? ""))))
  )
    throw Error("交互意见没有改变事件或局部逻辑，请重新生成");
}
function checkCode(source: string) {
  const tree = program(source);
  visit(tree, (item, parents) => {
    if (
      [
        "ImportExpression",
        "Import",
        "ImportDeclaration",
        "ExportDefaultDeclaration",
        "ExportNamedDeclaration",
        "WithStatement",
        "DebuggerStatement",
        "TSAnyKeyword",
      ].includes(item.type)
    )
      throw Error("不支持此组件语法 · " + item.type);
    if (
      item.type === "NewExpression" &&
      ![
        "Map",
        "Set",
        "WeakMap",
        "WeakSet",
        "DOMRect",
        "ResizeObserver",
        "DOMMatrix",
      ].includes(nameOf(item.callee))
    )
      throw Error("仅允许局部容器和几何对象 · NewExpression");
    const owner = parents.at(-1);
    const member =
      owner?.type === "MemberExpression" ||
      owner?.type === "OptionalMemberExpression";
    const isTopCoordinate =
      nameOf(item) === "top" &&
      ((member && owner?.property === item) ||
        (owner?.type === "ObjectProperty" && owner?.key === item));
    if (
      (item.type === "Identifier" || item.type === "JSXIdentifier") &&
      !isTopCoordinate &&
      forbidden.has(nameOf(item))
    )
      throw Error("源码触及受限接口 · " + nameOf(item));
    if (["OptionalMemberExpression", "MemberExpression"].includes(item.type)) {
      const property = nameOf(item.property);
      if (
        property === "value" ||
        (property !== "top" && forbidden.has(property))
      )
        throw Error("不可访问宿主字段或受限接口");
      if (
        item.computed &&
        isNode(item.property) &&
        ![
          "Identifier",
          "NumericLiteral",
          "BinaryExpression",
          "MemberExpression",
          "UnaryExpression",
        ].includes(item.property.type)
      )
        throw Error("不允许动态构造接口");
    }
    if (
      item.type === "StringLiteral" &&
      /^(?:javascript:|https?:|file:|data:)/i.test(nameOf(item))
    )
      throw Error("禁止引入外部资源");
    if (
      item.type === "JSXOpeningElement" &&
      [
        "script",
        "style",
        "link",
        "iframe",
        "img",
        "form",
        "object",
        "embed",
        "audio",
        "video",
      ].includes(nameOf(item))
    )
      throw Error("禁止增加外部节点");
    if (item.type === "JSXSpreadAttribute")
      throw Error("无法核对展开的控件属性");
  });
}
function stylesheet(css: string, scope: string, important: string[]) {
  const unsafe = css.match(
    /[\\]|url\s*\(|(?:image-set|attr|expression|paint|element)\s*\(|@import|javascript:|position\s*:\s*fixed|display\s*:\s*none|visibility\s*:\s*hidden/i,
  );
  if (unsafe) throw Error("样式包含禁止的表达式 · " + unsafe[0].trim());
  const properties = new Map<string, string>();
  let failure = "";
  const { code, warnings } = transform({
    filename: "migration.css",
    code: Buffer.from(css),
    minify: false,
    errorRecovery: false,
    visitor: {
      Rule(rule) {
        if (rule.type === "media") return;
        if (rule.type !== "style") {
          failure = "仅允许局部样式和媒体查询";
          return;
        }
        for (const selector of rule.value.selectors) {
          const first = selector[0];
          if (
            first?.type !== "attribute" ||
            first.name !== "data-uil-scope" ||
            first.operation?.operator !== "equal" ||
            first.operation.value !== scope ||
            selector.some(
              (token) =>
                token.type === "combinator" &&
                !["child", "descendant"].includes(token.value),
            )
          ) {
            failure =
              "样式必须以指定的 data-uil-scope 属性起始且只能作用于后代";
          }
        }
        const block = rule.value.declarations;
        const selectors = JSON.stringify(rule.value.selectors);
        for (const property of [
          ...(block?.declarations ?? []),
          ...(block?.importantDeclarations ?? []),
        ]) {
          properties.set(
            selectors + "|" + property.property,
            JSON.stringify(property),
          );
        }
      },
    },
  });
  if (failure || warnings.length || !properties.size)
    throw Error(failure || "没有可验证的样式规则");
  if (!important.length) return { css: code.toString(), properties };
  // An isolated author layer wins against the host's unlayered !important
  // declarations. Only promote conflicting properties under the verified scope.
  const visual =
    /^(?:background(?:-color)?|border(?:-(?:radius|width|color|style|bottom|top|left|right))?|font-weight|box-shadow|color)$/;
  const priority = postcss.parse(code.toString());
  priority.walkDecls((declaration) => {
    const name = declaration.prop;
    if (
      visual.test(name) &&
      important.some(
        (key) =>
          key === name ||
          name.startsWith(key + "-") ||
          key.startsWith(name + "-"),
      )
    ) {
      declaration.important = true;
    } else declaration.remove();
  });
  priority.walkRules((rule) => {
    if (!rule.nodes?.length) rule.remove();
  });
  priority.walkAtRules((rule) => {
    if (!rule.nodes?.length) rule.remove();
  });
  const overlay = priority.toString().trim();
  const layer = overlay.includes("!important")
    ? "\n@layer ui-lab-" +
      scope +
      " {\n" +
      overlay
        .split("\n")
        .map((line) => "  " + line)
        .join("\n") +
      "\n}\n"
    : "";
  return { css: code.toString() + layer, properties };
}
function indent(source: string, padding: string) {
  return source
    .split("\n")
    .map((line, i) => (i && line.trim() ? padding + line : line))
    .join("\n");
}
export function materialize(
  dir: string,
  site: Site,
  opts: DrawOptions,
  raw: unknown,
) {
  const proposal = raw;
  const scope = byIdScope(opts);
  if (opts.tune) {
    const response = draft.omit({ jsx: true, helpers: true }).parse(raw);
    const node = structure(site.jsx).node;
    const opening = node.openingElement;
    if (!isNode(opening) || !isNode(opening.name)) throw Error("无法定位元素");
    const mark = attribute(node, "data-uil-scope");
    if (mark && nameOf(mark.value) !== scope)
      throw Error("目标作用域已变化，请重新拾取");
    const pos = opening.name.end;
    raw = {
      ...response,
      helpers: "",
      jsx: mark
        ? site.jsx
        : site.jsx.slice(0, pos) +
          ' data-uil-scope="' +
          scope +
          '"' +
          site.jsx.slice(pos),
    };
  }
  const parsed = draft.safeParse(raw);
  if (!parsed.success) throw Error("Codex 的源码结构不完整");
  const answer = parsed.data;
  checkPublic(JSON.stringify(answer));
  const file = checkedFile(dir, site.file),
    source = fs.readFileSync(file, "utf8");
  if (
    sha(source) !== site.digest ||
    source.slice(site.start, site.end) !== site.jsx
  )
    throw Error("选区源码与基线不匹配");
  const { jsx, helpers } = answer;
  if (/\/\* UI-LAB /.test(jsx + helpers)) throw Error("输出包含保留的交互标记");
  if (site.marker && site.marker !== scope) throw Error("该部件作用域已变化");
  checkPublic(jsx);
  checkPublic(helpers);
  checkPublic(answer.css);
  const before = structure(site.jsx),
    after = structure(jsx);
  if (before.signature !== after.signature)
    throw Error("必须保留原控件、根类名、业务事件和选择状态表达式");
  const mark = attribute(after.node, "data-uil-scope");
  if (!mark || nameOf(mark.value) !== scope)
    throw Error("根元素缺少规定的样式作用域");
  if (helpers) {
    if (site.insert === null || site.earlyExit)
      throw Error("此作用域不可插入额外声明");
    const body = program(helpers).body;
    for (const statement of body) {
      if (
        [
          "VariableDeclaration",
          "FunctionDeclaration",
          "TSTypeAliasDeclaration",
          "TSInterfaceDeclaration",
          "EmptyStatement",
        ].includes(statement.type)
      )
        continue;
      if (
        statement.type === "ExpressionStatement" &&
        statement.expression.type === "CallExpression" &&
        ["UILabReact.useEffect", "UILabReact.useLayoutEffect"].includes(
          nameOf(statement.expression.callee),
        )
      )
        continue;
      throw Error("只允许局部声明或 React 生命周期钩子 · " + statement.type);
    }
  }
  if (!opts.tune) checkCode(helpers + "\n;(" + jsx + ");");
  if (!opts.tune && opts.refs.includes("tabs/rb-rubber-segment")) {
    const required = [
      "onPointerDown",
      "onPointerMove",
      "onPointerUp",
      "onPointerCancel",
    ];
    visit(after.node, (item) => {
      if (item.type === "JSXAttribute" && required.includes(nameOf(item)))
        required.splice(required.indexOf(nameOf(item)), 1);
    });
    if (required.length) throw Error("未完整处理弹性拖选与取消");
  }
  const styles = stylesheet(answer.css, scope, site.important);
  const revision = sha(styles.css).slice(0, 20);
  const styleText =
    styles.css +
    '\n[data-uil-scope="' +
    scope +
    '"] { --uil-source-revision: ' +
    revision +
    "; }\n";
  const baseName = "ui-lab-" + scope + ".css";
  const pathCSS =
    site.styleFile ?? path.join(path.dirname(site.file), baseName);
  const stylePath = checkedFile(dir, pathCSS);
  const reuse =
    !!attribute(before.node, "data-uil-scope") &&
    source.includes("./" + baseName) &&
    fs.existsSync(stylePath);
  if (!reuse && !site.styleFile && fs.existsSync(stylePath))
    throw Error("已有同名样式，请先检查上次迁移");
  const styleFile =
    reuse || site.styleFile
      ? checkPublic(fs.readFileSync(stylePath, "utf8")).trimEnd() +
        "\n\n" +
        styleText
      : styleText;
  const pad = (offset: number) =>
    source
      .slice(source.lastIndexOf("\n", offset) + 1, offset)
      .match(/^\s*/)?.[0] ?? "";
  let result =
    source.slice(0, site.start) +
    (opts.tune ? jsx : indent(jsx, pad(site.start))) +
    source.slice(site.end);
  if (!opts.tune) {
    const prior = managedLogic(source, scope);
    const anchor = prior?.start ?? site.insert;
    if (prior && (!site.marker || prior.end > site.start))
      throw Error("历史声明不属于当前部件");
    if (anchor !== null && (helpers || prior)) {
      const space = pad(anchor);
      const snippet = helpers
        ? "/* UI-LAB " +
          scope +
          " START */\n" +
          space +
          indent(helpers, space) +
          "\n" +
          space +
          "/* UI-LAB " +
          scope +
          " END */"
        : "";
      result =
        result.slice(0, anchor) +
        snippet +
        (prior ? "" : "\n" + space) +
        result.slice(prior?.end ?? anchor);
    }
  }
  const needsReact =
    !opts.tune &&
    (jsx + helpers).includes("UILabReact") &&
    !source.includes("import * as UILabReact");
  const imports =
    (needsReact ? '\nimport * as UILabReact from "react";' : "") +
    (reuse || site.styleFile ? "" : '\nimport "./' + baseName + '";');
  result =
    result.slice(0, site.importsAt) + imports + result.slice(site.importsAt);
  program(result);
  const fingerprint = sha(
    canonical([after.node, program(helpers), styles.css]),
  );
  if (opts.recipes && opts.nodeId && opts.sourceDigest) {
    if (!opts.tune) {
      for (let index = opts.recipes.length - 1; index >= 0; index--) {
        const old = opts.recipes[index]!;
        // Replay every previous style, but install only the newest event logic.
        if (old.selector === opts.selector && !old.tune)
          opts.recipes[index] = {
            ...old,
            tune: true,
            proposal: {
              name: old.proposal.name,
              summary: old.proposal.summary,
              css: old.proposal.css,
            },
          };
      }
    }
    opts.recipes.push({
      from: opts.nodeId,
      selector: opts.selector,
      scope,
      revision,
      role:
        opts.plan?.zones.find((z) => z.selector === opts.selector)?.kind ??
        (opts.target.groupKind === "segments" ? "选项组" : undefined),
      tune: !!opts.tune,
      refs: opts.refs,
      methods: opts.methods,
      digest: opts.sourceDigest,
      proposal: proposal as import("../shared/designs").Recipe["proposal"],
    });
  }
  return {
    name: answer.name,
    summary: answer.summary,
    files: { [pathCSS]: styleFile, [site.file]: result },
    revision,
    fingerprint,
    properties: styles.properties,
  };
}
export type Patch = ReturnType<typeof materialize>;
export function distinct(patch: Patch, others: Patch[], minimum = 2) {
  for (const other of others) {
    if (other.fingerprint === patch.fingerprint) return false;
    const keys = new Set([
      ...other.properties.keys(),
      ...patch.properties.keys(),
    ]);
    if (
      [...keys].filter(
        (key) => patch.properties.get(key) !== other.properties.get(key),
      ).length < minimum
    )
      return false;
  }
  return true;
}
