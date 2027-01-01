import {
  attribute,
  isNode,
  nameOf,
  program,
  visit,
  type NodeData,
} from "./structure";
import type {
  Definition,
  NodeSite,
  Prop,
  Family,
  RouteEntry,
  Origin,
} from "../shared/scan";
export const dedup = <T>(items: T[]) => [...new Set(items)];
const clean = (v: string) =>
  /^[a-zA-Z_$][\w$.-]{0,72}$/.test(v) &&
  !/(password|passcode|secret|credential|token|sessionkey|privatekey|apikey|authorization)/i.test(
    v,
  )
    ? v
    : "";
const identifier = (v: unknown) => clean(nameOf(v));
const nodes = (value: unknown) =>
  Array.isArray(value) ? value.filter(isNode) : [];
const expression = (value: unknown) =>
  isNode(value) && value.type === "JSXExpressionContainer"
    ? value.expression
    : value;
const literal = (n: unknown) =>
  isNode(n) && n.type === "StringLiteral" ? nameOf(n) : "";
const sourceNames = (value: unknown) => {
  const keys: string[] = [];
  visit(value, (n) => {
    if (n.type === "StringLiteral" || n.type === "Identifier")
      keys.push(...nameOf(n).split(/\s+/));
    if (n.type === "TemplateElement" && isNodeValue(n.value))
      keys.push(...String(n.value.raw ?? "").split(/\s+/));
  });
  return dedup(keys.map(clean).filter(Boolean)).slice(0, 16);
};
function isNodeValue(x: unknown): x is { raw: string } {
  return typeof x === "object" && x !== null && "raw" in x;
}
export function familyOf(tag: string, role: string, keys: string[]): Family {
  const hints = keys
    .join(" ")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .toLowerCase();
  if (/^(dialog|alertdialog)$/.test(role) || tag === "dialog")
    return /drawer|sheet|offcanvas/.test(hints) ? "抽屉" : "对话框";
  if (tag === "button" || role === "button") return "按钮";
  if (tag === "a" || role === "link") return "链接";
  if (role === "toolbar") return "工具栏";
  if (role === "tablist" || role === "tab") return "标签页";
  if (["form", "textarea", "input", "select"].includes(tag)) return "表单";
  if (tag === "article" || role === "listitem") return "卡片";
  if (["ul", "ol"].includes(tag) || /^(list|listbox|grid)$/.test(role))
    return "列表";
  if (/(^|[-._ ])(drawer|sheet|offcanvas)([ ._-]|$)/.test(hints)) return "抽屉";
  if (/(^|[-._ ])(dialog|modal)([ ._-]|$)/.test(hints)) return "对话框";
  if (/(^|[-._ ])(toolbar|tools|actions)([ ._-]|$)/.test(hints))
    return "工具栏";
  if (
    /(^|[-._ ])(segmented|segments|tabs|tablist|methods)([ ._-]|$)/.test(hints)
  )
    return "分段选择";
  if (/(^|[-._ ])(list|grid|collection|gallery)([ ._-]|$)/.test(hints))
    return "列表";
  if (/(^|[-._ ])(card|tile|row)([ ._-]|$)/.test(hints)) return "卡片";
  if (/(^|[-._ ])(button|btn)([ ._-]|$)/.test(hints)) return "按钮";
  if (tag === "nav" || role === "navigation") return "导航";
  if (/^(p|h[1-6]|span|output|label)$/.test(tag)) return "文本";
  return "其他";
}
function propsOf(fn: NodeData, types: Map<string, NodeData>): Prop[] {
  const arg = nodes(fn.params)[0];
  if (!arg) return [];
  const params = new Map<string, Prop>();
  for (const item of nodes(arg.properties)) {
    const key = identifier(item.key);
    if (key)
      params.set(key, {
        name: key,
        required:
          isNode(item.value) && item.value.type === "AssignmentPattern"
            ? false
            : null,
        type: "推断",
        options: [],
      });
  }
  function parseType(node: unknown, depth: number) {
    if (!isNode(node) || depth > 4) return;
    if (node.type === "TSTypeReference")
      return parseType(types.get(nameOf(node.typeName)), depth + 1);
    if (node.type === "TSIntersectionType")
      for (const item of nodes(node.types)) parseType(item, depth + 1);
    const list =
      node.type === "TSInterfaceDeclaration" && isNode(node.body)
        ? node.body.body
        : node.members;
    for (const field of nodes(list)) {
      const name = identifier(field.key);
      if (!name || !isNode(field.typeAnnotation)) continue;
      const value = field.typeAnnotation.typeAnnotation;
      if (!isNode(value)) continue;
      const options = nodes(value.types)
        .map((n) => clean(literal(n.literal)))
        .filter(Boolean)
        .slice(0, 15);
      const tip =
        value.type === "TSTypeReference"
          ? identifier(value.typeName)
          : value.type.replace(/^TS|Keyword$/g, "");
      params.set(name, {
        name,
        required: !field.optional,
        type: tip || "类型引用",
        options,
      });
    }
  }
  if (isNode(arg.typeAnnotation))
    parseType(arg.typeAnnotation.typeAnnotation, 0);
  return [...params.values()].slice(0, 45);
}
type Ref = { local: string; imported: string; from: string };
export type ModuleFacts = {
  file: string;
  imports: Ref[];
  uses: { tag: string; caller: string; line: number }[];
  defs: Definition[];
  sites: NodeSite[];
  routes: RouteEntry[];
  providers: string[];
};
const isFn = (n: NodeData) =>
  [
    "FunctionDeclaration",
    "ArrowFunctionExpression",
    "FunctionExpression",
  ].includes(n.type);
const keyOf = (file: string, name: string, line: number) =>
  file + "#" + name + "@" + line;
function keysFor(n: NodeData) {
  return dedup(
    ["id", "className", "class", "data-slot"].flatMap((k) =>
      sourceNames(attribute(n, k)?.value),
    ),
  );
}
function selection(node: NodeData) {
  const n = expression(
    (attribute(node, "aria-selected") ?? attribute(node, "aria-pressed"))
      ?.value,
  );
  if (
    !isNode(n) ||
    n.type !== "BinaryExpression" ||
    !["===", "=="].includes(String(n.operator))
  )
    return "";
  return [n.left, n.right].find((v) => isNode(v) && v.type === "Identifier")
    ? identifier(
        [n.left, n.right].find((v) => isNode(v) && v.type === "Identifier"),
      )
    : "";
}
const routePattern = /^\/(?:#\/)?[\w/:.[\]()_-]*$/;
export function analyzeModule(
  file: string,
  source: string,
  digest: string,
): ModuleFacts {
  const tree = program(source);
  const origin = (n: NodeData): Origin => ({
    file,
    line: (n.loc as { start: { line: number } } | undefined)?.start.line ?? 1,
    digest,
  });
  const imports: Ref[] = [],
    uses: ModuleFacts["uses"] = [],
    defs: Definition[] = [],
    sites: NodeSite[] = [],
    routes: RouteEntry[] = [],
    providers: string[] = [];
  const types = new Map<string, NodeData>();
  const owners = new Map<NodeData, Definition>();
  const containers = new Map<NodeData, NodeSite>();
  const calls = new Map<string, Set<string>>();
  const setState = new Map<string, string>();
  const pending: { target: NodeSite; member: NodeSite; fn: string }[] = [];
  const members = new Map<NodeSite, NodeSite[]>();
  const wired = new Set<NodeSite>();
  const anonymous =
    file
      .replace(/\.[jt]sx?$/, "")
      .split("/")
      .at(-1) ?? "Page";
  for (const module of tree.body) {
    if (!isNode(module)) continue;
    const n: NodeData = module;
    const decl = isNode(n.declaration) ? n.declaration : n;
    if (decl.type === "TSTypeAliasDeclaration" && isNode(decl.typeAnnotation))
      types.set(nameOf(decl.id), decl.typeAnnotation);
    if (decl.type === "TSInterfaceDeclaration")
      types.set(nameOf(decl.id), decl);
    if (n.type === "ImportDeclaration" && n.importKind !== "type") {
      const from = literal(n.source);
      if (!/^[\w@./~-]+$/.test(from) || from.includes(".env")) continue;
      for (const spec of nodes(n.specifiers))
        if (spec.importKind !== "type")
          imports.push({
            from,
            local: identifier(spec.local),
            imported:
              spec.type === "ImportDefaultSpecifier"
                ? "default"
                : identifier(spec.imported),
          });
      if (!nodes(n.specifiers).length)
        imports.push({ from, local: "", imported: "" });
    }
  }
  function nameFor(n: NodeData, parents: NodeData[]) {
    const variable = parents.findLast(
      (p) => p.type === "VariableDeclarator" && p.init === n,
    );
    return (
      identifier(n.id) ||
      identifier(variable?.id) ||
      (parents.at(-1)?.type === "ExportDefaultDeclaration"
        ? clean(anonymous)
        : "")
    );
  }
  const ownerOf = (parents: NodeData[]) =>
    owners.get(parents.findLast((p) => owners.has(p))!);
  const route = (raw: string, n: NodeData, kind: RouteEntry["source"]) => {
    const value = raw.startsWith("#/") ? "/" + raw : raw;
    if (
      !routePattern.test(value) ||
      value.includes("..") ||
      /\/(api|auth|graphql)(\/|$)/i.test(value) ||
      value.length > 125
    )
      return;
    if (!routes.some((r) => r.route === value))
      routes.push({ ...origin(n), route: value, source: kind, inferred: true });
  };
  visit(tree, (n, parents) => {
    const owner = ownerOf(parents);
    if (isFn(n)) {
      const name = nameFor(n, parents);
      if (
        (/^[A-Z]/.test(name) ||
          parents.at(-1)?.type === "ExportDefaultDeclaration") &&
        name
      ) {
        const loc = origin(n);
        const def: Definition = {
          ...loc,
          id: keyOf(file, name, loc.line),
          name,
          family: familyOf("", "", [name]),
          props: propsOf(n, types),
          states: [],
          events: [],
          slots: [],
          imports: [],
          usages: [],
          routes: [],
          exported: parents.some((p) => p.type.startsWith("Export")),
        };
        owners.set(n, def);
        defs.push(def);
      }
    }
    if (
      n.type === "VariableDeclarator" &&
      isNode(n.id) &&
      n.id.type === "ArrayPattern" &&
      isNode(n.init) &&
      /(^|\.)use(State|Reducer)$/.test(nameOf(n.init.callee))
    ) {
      const [state, setter] = nodes(n.id.elements).map(identifier);
      if (state && owner) owner.states.push(state);
      if (state && setter)
        setState.set((owner?.id ?? "") + "|" + setter, state);
    }
    if (n.type === "CallExpression" && owner) {
      const handler = parents.findLast((p) => isFn(p) && !!nameFor(p, parents));
      const handlerName = handler ? nameFor(handler, parents) : "";
      const called = identifier(n.callee);
      if (handlerName && called) {
        const key = owner.id + "|" + handlerName;
        if (!calls.has(key)) calls.set(key, new Set());
        calls.get(key)!.add(called);
      }
    }
    if (n.type === "StringLiteral" && literal(n).startsWith("#/")) {
      const raw = literal(n);
      route(
        raw.endsWith("/") && raw.length > 2 ? raw + ":id" : raw,
        n,
        "哈希路径",
      );
    }
    if (n.type === "ObjectProperty" && nameOf(n.key) === "path")
      route(literal(n.value), n, "路由声明");
    if (n.type !== "JSXElement" || !isNode(n.openingElement)) return;
    const tag = identifier(n.openingElement);
    if (!tag) return;
    const attrs = nodes(n.openingElement.attributes);
    const role = clean(literal(attribute(n, "role")?.value));
    const keys = keysFor(n);
    const events = attrs.map(identifier).filter((k) => /^on[A-Z]/.test(k));
    const states = attrs
      .map(identifier)
      .filter((k) =>
        /^(aria-(expanded|selected|pressed|checked|disabled|current)|disabled|open|checked|data-state)$/.test(
          k,
        ),
      );
    const binding = selection(n);
    const repeater = parents.some(
      (p) => p.type === "CallExpression" && /\.map$/.test(nameOf(p.callee)),
    );
    const ancestors = parents.flatMap((p) =>
      containers.has(p) ? [containers.get(p)!] : [],
    );
    if (/ThemeProvider|ConfigProvider/.test(tag)) providers.push(tag);
    if (tag === "Route")
      route(literal(attribute(n, "path")?.value), n, "路由声明");
    if (/^[A-Z]/.test(tag))
      uses.push({ tag, caller: owner?.id ?? "", line: origin(n).line });
    if (owner) {
      owner.events.push(...events);
      if (
        tag === "button" ||
        tag === "a" ||
        /^(children|icon|header|footer|trigger|content)$/i.test(tag)
      )
        owner.slots.push(tag);
    }
    const parent = parents.at(-1);
    const siblings =
      parent?.type === "JSXElement"
        ? nodes(parent.children).filter(
            (child) =>
              child.type === "JSXElement" &&
              nameOf(child.openingElement) === tag,
          )
        : [];
    const nth = siblings.findIndex((child) => child === n) + 1;
    const site: NodeSite = {
      path: [...(ancestors.at(-1)?.path ?? []).slice(-6), { tag, keys, nth }],
      ...origin(n),
      owner: owner?.id ?? "",
      tag,
      role,
      keys,
      ancestors: ancestors.flatMap((a) => a.keys).slice(-10),
      family: familyOf(tag, role, keys),
      states,
      events,
      slots: [],
      binding,
      consumers: [],
      repeated: repeater,
      action: false,
    };
    containers.set(n, site);
    const target = ancestors.at(-1);
    if (target) target.slots.push(tag);
    if ((tag === "button" || role === "tab") && target) {
      target.states.push(...states);
      target.events.push(...events);
      if (!members.has(target)) members.set(target, []);
      members.get(target)!.push(site);
      if (binding) target.consumers.push(binding);
      const listener = expression(attribute(n, "onClick")?.value);
      visit(listener, (sub) => {
        if (sub.type === "CallExpression" && identifier(sub.callee))
          pending.push({ target, member: site, fn: identifier(sub.callee) });
      });
      if (isNode(listener) && listener.type === "Identifier")
        pending.push({ target, member: site, fn: identifier(listener) });
    }
    if (keys.length || events.length || site.family !== "其他" || binding)
      sites.push(site);
  });
  for (const { target, member, fn } of pending) {
    const related = [fn, ...(calls.get(target.owner + "|" + fn) ?? [])];
    const owns = related.some(
      (name) =>
        target.consumers.includes(
          setState.get(target.owner + "|" + name) ?? "",
        ) ||
        target.consumers.some(
          (binding) => name.toLowerCase() === "set" + binding.toLowerCase(),
        ),
    );
    if (owns) wired.add(member);
  }
  for (const s of sites) {
    s.events = dedup(s.events);
    s.states = dedup(s.states);
    s.slots = dedup(s.slots);
    if (s.consumers.length && dedup(s.consumers).length === 1) {
      s.binding = s.consumers[0];
      s.action = !!members
        .get(s)
        ?.every((child) => child.binding === s.binding && wired.has(child));
    }
    if (
      s.binding &&
      s.action &&
      s.slots.includes("button") &&
      s.family === "其他"
    )
      s.family = "分段选择";
  }
  for (const d of defs) {
    const owned = sites.filter((s) => s.owner === d.id);
    if (d.family === "其他")
      d.family =
        owned.find((o) => !o.ancestors.length && o.family !== "其他")?.family ??
        "其他";
    d.slots = dedup([
      ...d.slots,
      ...d.props
        .filter((p) => /children|icon|footer|header|slot/i.test(p.name))
        .map((p) => p.name),
    ]);
    d.events = dedup(d.events);
    d.states = dedup(d.states);
    d.imports = dedup(
      imports
        .filter((r) => uses.some((u) => u.tag === r.local && u.caller === d.id))
        .map((r) => r.from),
    );
  }
  return { file, imports, uses, defs, sites, routes, providers };
}
