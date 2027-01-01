import fs from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import { transform } from "lightningcss";
import type { Target } from "../shared/contracts";
import { sourceFiles, sha } from "./paths";

export interface NodeData {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
}
export function isNode(value: unknown): value is NodeData {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    typeof value.type === "string"
  );
}
export function visit(
  node: unknown,
  accept: (node: NodeData, parents: NodeData[]) => void,
  parents: NodeData[] = [],
) {
  if (!isNode(node)) return;
  accept(node, parents);
  const next = [...parents, node];
  for (const [key, child] of Object.entries(node)) {
    if (["loc", "extra", "comments", "tokens"].includes(key)) continue;
    if (Array.isArray(child))
      for (const entry of child) visit(entry, accept, next);
    else if (isNode(child)) visit(child, accept, next);
  }
}
export function program(code: string) {
  return parse(code, {
    sourceType: "unambiguous",
    plugins: ["jsx", "typescript", "decorators-legacy"],
    attachComment: false,
  }).program;
}
export function nameOf(node: unknown): string {
  if (!isNode(node)) return "";
  if (typeof node.name === "string") return node.name;
  if (typeof node.value === "string") return node.value;
  if (node.type === "JSXMemberExpression" || node.type === "MemberExpression")
    return [nameOf(node.object), nameOf(node.property)].join(".");
  return nameOf(node.name);
}
export function attribute(node: NodeData, key: string): NodeData | undefined {
  const opening = node.openingElement;
  if (!isNode(opening) || !Array.isArray(opening.attributes)) return;
  return opening.attributes.find(
    (attr: unknown) => isNode(attr) && nameOf(attr) === key,
  );
}
const privateMaterial =
  /(?:-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY|(?:password|api[_-]?key|secret|authorization|access[_-]?token|auth[_-]?token)\s*(?::|=)\s*["'`][^"'`\n]{3,}|(?:sk|ghp)[-_][A-Za-z0-9_-]{16,}|Bearer\s+[\w./+-]{12,})/i;
export function checkPublic(text: string) {
  if (privateMaterial.test(text))
    throw Error("检测到疑似私密字面量，拒绝使用此源码片段");
  return text;
}
export type Site = {
  file: string;
  digest: string;
  line: number;
  start: number;
  end: number;
  jsx: string;
  insert: number | null;
  importsAt: number;
  owner: string;
  bindings: string[];
  attribute: string;
  styles: string;
  important: string[];
  styleFile?: string;
  marker?: string;
  helpers?: string;
  score: number;
  earlyExit: boolean;
};
function anchor(selector: string) {
  const [head] = selector.split(" > ");
  const id = head?.startsWith("#") ? head.slice(1) : "";
  const cls = head?.split(".")[1] ?? "";
  const mod = cls.match(/_([a-zA-Z][\w-]*?)__[a-zA-Z0-9_-]{5,}$/)?.[1];
  return { id, cls, mod, tag: head?.split(".")[0]?.toLowerCase() ?? "" };
}
function containsAnchor(value: unknown, keys: string[]): boolean {
  if (Array.isArray(value))
    return value.some((part) => containsAnchor(part, keys));
  if (!value || typeof value !== "object") return false;
  const node = value as Record<string, unknown>;
  if (node.type === "class" || node.type === "id")
    return keys.includes(String(node.name));
  return (
    ["is", "where"].includes(String(node.kind)) &&
    containsAnchor(node.selectors, keys)
  );
}
function styleContext(
  dir: string,
  files: string[],
  keys: string[],
  important: string[],
) {
  const selected: string[] = [];
  const priorities = new Set<string>();
  for (const name of files) {
    const full = path.join(dir, name);
    if (fs.statSync(full).size > 520000) continue;
    const code = fs.readFileSync(full);
    if (!keys.some((key) => code.includes(key))) continue;
    try {
      const result = transform({
        filename: name,
        code,
        visitor: {
          Rule: {
            style(rule) {
              if (!containsAnchor(rule.value.selectors, keys)) return [];
              for (const decl of rule.value.declarations
                ?.importantDeclarations ?? []) {
                const key =
                  decl.property === "unparsed"
                    ? decl.value.propertyId.property
                    : decl.property;
                if (key !== "custom") priorities.add(key);
              }
              return rule;
            },
            media: () => [],
            import: () => [],
            "font-face": () => [],
            keyframes: () => [],
          },
        },
      });
      const text = result.code.toString();
      if (text.trim() && !/url\s*\(|@import|\/\*/i.test(text))
        selected.push(checkPublic(text.slice(0, 2200)));
    } catch {
      /* Keep real computed style when an unrelated preprocessor is not parseable. */
    }
    if (selected.length >= 3) break;
  }
  important.push(...priorities);
  return selected.join("\n").slice(0, 3600);
}
// React fragments and conditional wrappers do not introduce DOM levels.
// Do not descend through another HTML element or guess a map iteration.
function directChildren(node: NodeData, tag: string): NodeData[] {
  const result: NodeData[] = [];
  function collect(value: unknown) {
    if (!isNode(value)) return;
    if (value.type === "JSXElement") {
      if (nameOf(value.openingElement) === tag) result.push(value);
    } else if (value.type === "JSXFragment" && Array.isArray(value.children))
      value.children.forEach(collect);
    else if (
      value.type === "JSXExpressionContainer" ||
      value.type === "ParenthesizedExpression"
    )
      collect(value.expression);
    else if (value.type === "LogicalExpression" && value.operator === "&&")
      collect(value.right);
    else if (value.type === "ConditionalExpression") {
      collect(value.consequent);
      collect(value.alternate);
    }
  }
  if (Array.isArray(node.children)) node.children.forEach(collect);
  return result;
}
export function managedLogic(code: string, scope: string) {
  if (!/^u[a-f0-9]{10}$/.test(scope)) return;
  const open = "/* UI-LAB " + scope + " START */",
    end = "/* UI-LAB " + scope + " END */";
  const i = code.indexOf(open),
    j = code.indexOf(end);
  if (i < 0 && j < 0) return;
  if (
    i < 0 ||
    j < i ||
    code.lastIndexOf(open) !== i ||
    code.lastIndexOf(end) !== j
  )
    throw Error("交互声明标记冲突");
  return {
    start: i,
    end: j + end.length,
    body: checkPublic(code.slice(i + open.length, j).trim()),
  };
}
function candidates(
  file: string,
  code: string,
  target: Target,
  surface = false,
): Site[] {
  const { id, cls, mod, tag } = anchor(target.selector);
  const keys = [id, cls, mod].filter((key): key is string => !!key);
  if (keys.length && !keys.some((key) => code.includes(key))) return [];
  const tree = program(code),
    found: Site[] = [];
  const importsAt =
    tree.body.filter((node) => node.type === "ImportDeclaration").at(-1)?.end ??
    tree.directives.at(-1)?.end ??
    0;
  visit(tree, (node, parents) => {
    if (node.type !== "JSXElement" || !isNode(node.openingElement)) return;
    const actualTag = nameOf(node.openingElement);
    const observed = target.selector.includes(" > ") ? tag : target.tag;
    if (!id && observed && actualTag !== observed) return;
    const attr =
      attribute(node, id ? "id" : "className") ?? attribute(node, "class");
    const literals = new Set<string>();
    if (attr)
      visit(attr.value, (leaf) => {
        if (leaf.type === "StringLiteral" || leaf.type === "Identifier")
          nameOf(leaf)
            .split(/\s+/)
            .forEach((v) => literals.add(v));
        if (
          leaf.type === "TemplateElement" &&
          typeof leaf.value === "object" &&
          leaf.value &&
          "raw" in leaf.value
        )
          String(leaf.value.raw)
            .split(/\s+/)
            .forEach((v) => literals.add(v));
      });
    if (keys.length && !keys.some((key) => literals.has(key))) return;
    // The first unique CSS class anchors a path, but is not necessarily the
    // picked node. Never widen a single-button edit to its whole container.
    for (const step of target.selector.split(" > ").slice(1)) {
      const segment = step.match(
        /^([a-z][\w-]*)(?::nth-of-type\(([1-9]\d*)\))?$/,
      );
      if (!segment || !Array.isArray(node.children)) return;
      const children = directChildren(node, segment[1]!);
      if (!segment[2] && children.length !== 1) return;
      const child = children[Number(segment[2] ?? 1) - 1];
      if (!child) return; // Repeated mapped items require a deliberate group pick.
      node = child;
    }
    if (nameOf(node.openingElement) !== target.tag) return;
    const jsx = code.slice(node.start, node.end);
    if (
      jsx.length > 14500 ||
      (!surface &&
        /\b(?:dangerouslySetInnerHTML|contentEditable|defaultValue|onSubmit)\b|<(?:textarea|input|form|script|iframe)\b/i.test(
          jsx,
        ))
    )
      return;
    const owner = parents.findLast(
      (item) =>
        [
          "FunctionDeclaration",
          "ArrowFunctionExpression",
          "FunctionExpression",
        ].includes(item.type) &&
        isNode(item.body) &&
        (item.body.type === "BlockStatement" ||
          item.type === "ArrowFunctionExpression"),
    );
    if (!owner || !isNode(owner.body)) return;
    const exit = parents.findLast(
      (parent) =>
        parent.type === "ReturnStatement" && parent.start > owner.start,
    );
    const statements = Array.isArray(owner.body.body)
      ? owner.body.body.filter(isNode)
      : [];
    const rootExit = statements.find((item) => item === exit);
    const earlyExit = statements.some(
      (item) =>
        item.start < (exit?.start ?? 0) &&
        ["ReturnStatement", "IfStatement", "SwitchStatement"].includes(
          item.type,
        ),
    );
    const used = new Set<string>();
    visit(node, (sub, parent) => {
      if (
        sub.type === "Identifier" &&
        !["JSXAttribute", "ObjectProperty", "MemberExpression"].includes(
          parent.at(-1)?.type ?? "",
        )
      )
        used.add(nameOf(sub));
    });
    const variable = parents.findLast(
      (parent) => parent.type === "VariableDeclarator" && parent.init === owner,
    );
    const ownerName = nameOf(owner.id) || nameOf(variable?.id) || "default";
    const score =
      (keys.length ? 50 : 0) +
      (actualTag === target.tag ? 5 : 0) +
      (cls && literals.has(cls) ? 18 : 0) +
      (rootExit ? 4 : 0) +
      (target.groupKind === "segments" && jsx.includes("aria-pressed") ? 8 : 0);
    const marker = nameOf(attribute(node, "data-uil-scope")?.value);
    found.push({
      marker: /^u[a-f0-9]{10}$/.test(marker) ? marker : undefined,
      helpers: marker ? managedLogic(code, marker)?.body : undefined,
      file,
      digest: sha(code),
      start: node.start,
      end: node.end,
      line: code.slice(0, node.start).split("\n").length,
      jsx: checkPublic(jsx),
      insert: rootExit?.start ?? null,
      importsAt,
      owner: ownerName,
      bindings: [...used].slice(0, 60),
      attribute: attr ? code.slice(attr.start, attr.end) : "",
      styles: "",
      important: [],
      score,
      earlyExit,
    });
  });
  return found;
}
export function locate(
  projectDir: string,
  target: Target,
  route: string,
  surface = false,
) {
  if (
    /:has\(|\[data-(?:review-id|studio-id|row-key|item-id|key)=/.test(
      target.selector,
    )
  )
    throw Error(
      "这是动态实例，可原位讨论。修改共用模板请明确选择所属组件或列表。",
    );
  const files = sourceFiles(projectDir);
  const routeParts = route.split("/").filter(Boolean);
  const matches: Site[] = [];
  for (const name of files) {
    if (
      !/\.[jt]sx?$/.test(name) ||
      /\b(?:tests?|stories|mocks?|fixtures?|dist|vendor|__tests__|generated|server)\b|\.d\.ts$|(?:secret|password|credential|token|auth)[-.]/i.test(
        name,
      )
    )
      continue;
    const full = path.join(projectDir, name);
    if (fs.statSync(full).size > 400000) continue;
    const code = fs.readFileSync(full, "utf8");
    if (!code.includes("<") || privateMaterial.test(code)) continue;
    try {
      for (const site of candidates(name, code, target, surface)) {
        site.score +=
          routeParts.filter((part) => name.split("/").includes(part)).length *
          7;
        if (/(^|\/)src\//.test(name)) site.score += 2;
        matches.push(site);
      }
    } catch {
      /* Skip non-JSX sources such as loader scripts. */
    }
  }
  // A class may be unique in the mounted route but repeated in the source.
  // Disambiguate only if an independent parent path reaches the exact same AST node.
  if (
    matches.length > 1 &&
    target.parentPath &&
    target.parentPath !== target.selector
  ) {
    const viaParent = { ...target, selector: target.parentPath };
    for (const file of new Set(matches.map((s) => s.file))) {
      const body = fs.readFileSync(path.join(projectDir, file), "utf8");
      const resolved = candidates(file, body, viaParent, surface);
      for (const match of matches)
        if (
          match.file === file &&
          resolved.some(
            (other) => other.start === match.start && other.end === match.end,
          )
        )
          match.score += 60;
    }
  }
  const [site, second] = matches.sort((a, b) => b.score - a.score);
  if (!site) throw Error("未能安全定位 JSX。请拾取带唯一类名的组件或其分组");
  if (second?.score === site.score)
    throw Error("有多个相同的 JSX 位置，请选取更具体的父级");
  const { id, cls, mod } = anchor(target.selector);
  const keys = [id, cls, mod].filter((key): key is string => !!key);
  site.styles = styleContext(
    projectDir,
    files.filter(
      (file) =>
        file.endsWith(".css") &&
        (path.dirname(file) === path.dirname(site.file) ||
          /globals?\.css$/.test(file)),
    ),
    keys,
    site.important,
  );
  // Next App Router can hot-reload JSX without attaching a new CSS
  // import until navigation. Prefer a nearby sheet already imported by the
  // route, only when it has a rule for the selected class.
  const siblings = files.filter(
    (file) => path.dirname(file) === path.dirname(site.file),
  );
  const routeModule = siblings.find((file) =>
    /^page\.[jt]sx?$/.test(path.basename(file)),
  );
  if (routeModule) {
    const imports = new Set<string>();
    for (const file of [routeModule, site.file]) {
      for (const statement of program(
        fs.readFileSync(path.join(projectDir, file), "utf8"),
      ).body) {
        if (
          statement.type === "ImportDeclaration" &&
          statement.source.value.startsWith("./")
        )
          imports.add(path.join(path.dirname(file), statement.source.value));
      }
    }
    const local = siblings.filter(
      (file) =>
        imports.has(file) &&
        file.endsWith(".css") &&
        !/(?:module|globals?)\.css$/i.test(file),
    );
    const matching = local.filter((file) =>
      styleContext(projectDir, [file], keys, []).includes("{"),
    );
    if (matching.length === 1) site.styleFile = matching[0];
  }
  return site;
}
