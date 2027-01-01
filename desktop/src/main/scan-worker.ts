import fs from "node:fs";
import path from "node:path";
import { parentPort, workerData } from "node:worker_threads";
import postcss from "postcss";
import { analyzeModule, dedup, type ModuleFacts } from "./component-scan";
import { git, safeRelative, inside, sha } from "./paths";
import { checkPublic } from "./structure";
import type {
  Snapshot,
  Token,
  StyleSite,
  RouteEntry,
  FileLink,
} from "../shared/scan";

const ignored =
  /(?:^|\/)(?:\.|node_modules\/|dist\/|build\/|out\/|test(?:s|_ui)?\/|vendor\/|coverage\/|__tests__\/|__mocks__\/|stories\/|fixtures?\/|mocks?\/|generated\/|scripts\/|server\/|api\/|auth\/|secrets?\/)|(?:^|[./_-])(?:password|credentials?|secret|tokens?|auth|session|\.?env|api[-_]?key|private[-_]?key|spec|test|stories|server)(?:[./_-]|$)|\.d\.ts$/i;
const code = /\.[cm]?[jt]sx?$/;
const allow = (f: string) =>
  safeRelative(f) &&
  !ignored.test(f) &&
  (code.test(f) || f.endsWith(".css") || f === "package.json");
const rank = (f: string) =>
  f === "package.json" ? 0 : /(^|\/)(src|app|pages)\//.test(f) ? 1 : 2;
const pathOptions = [
  "",
  ".tsx",
  ".jsx",
  ".js",
  ".ts",
  ".mjs",
  "/index.tsx",
  "/index.jsx",
  "/index.ts",
  "/index.js",
];
function resolveImport(files: Set<string>, file: string, from: string) {
  const names = from.startsWith(".")
    ? [path.posix.join(path.posix.dirname(file), from)]
    : from.startsWith("@/")
      ? ["src/" + from.slice(2), from.slice(2)]
      : [];
  for (const name of names)
    for (const suffix of pathOptions)
      if (files.has(name + suffix)) return name + suffix;
  return "";
}
function pageRoute(file: string) {
  const m = file.match(/^(?:src\/)?(app|pages)\/(.+)\.[jt]sx?$/);
  if (!m) return;
  const parts = m[2]!.split("/");
  if (m[1] === "app" && parts.pop() !== "page") return;
  if (m[1] === "pages") {
    if (parts[0]?.startsWith("_")) return;
    if (parts.at(-1) === "index") parts.pop();
  }
  return (
    "/" +
    parts.filter((p) => !p.startsWith("(") && !p.startsWith("@")).join("/")
  );
}
const valuePattern =
  /^(?:#[\da-f]{3,8}|(?:rgba?|hsla?|oklch)\([\d.% ,/+-]+\)|-?[\d.]+(?:px|rem|em|%|ms|s)?|var\(--[\w-]+\)|(?:-?[\d.]+(?:px|rem|em)?\s+){1,3}[\d.]+(?:px|rem|em)?)$/i;
function category(k: string, v: string) {
  if (
    /^(?:#|rgba?|hsla?|oklch)/i.test(v) ||
    /color|bg|ink|line|border-color|primary|muted|surface/i.test(k)
  )
    return "颜色";
  if (/radius|round/i.test(k)) return "圆角";
  if (/font|text|leading|type|line-height/i.test(k)) return "字形";
  if (/shadow/i.test(k)) return "阴影";
  if (/duration|ease|motion|transition|ms$/.test(k + v)) return "动效";
  return "间距";
}
function scanCSS(
  file: string,
  text: string,
  digest: string,
  tokens: Token[],
  styles: StyleSite[],
  refs: Map<string, number>,
) {
  const tree = postcss.parse(text, { from: undefined });
  tree.walkDecls((d) => {
    const rule = d.parent;
    if (!rule || rule.type !== "rule") return;
    const value = d.value.trim(),
      property = d.prop;
    const line = d.source?.start?.line ?? 1;
    for (const ref of value.matchAll(/var\((--[\w-]+)/g))
      refs.set(ref[1]!, 1 + (refs.get(ref[1]!) ?? 0));
    const sel = rule.selector;
    if (property.startsWith("--")) {
      if (
        !/^--[\w-]{1,70}$/.test(property) ||
        /secret|password|auth|credential|token|session/i.test(property) ||
        /url\(|['"]|https?:|;/.test(value) ||
        value.length > 110
      )
        return;
      let theme =
        sel.match(/(?:\.|:root|data-theme[= ]+["']?)([\w-]+)/)?.[1] ??
        (sel.includes(":root") ? "全局" : "局部");
      if (
        rule.parent?.type === "atrule" &&
        /prefers-color-scheme: *dark/.test(rule.parent.params)
      )
        theme = "深色";
      const plain =
        valuePattern.test(value) ||
        /^(?:inset )?[-\d.\s%a-fpxrem#(),/]+(?:rgba?\([\d.% ,/]+\))?$/i.test(
          value,
        );
      tokens.push({
        file,
        digest,
        line,
        name: property,
        theme,
        value: plain ? value : "复合值",
        category: category(property, value),
        uses: 0,
      });
      return;
    }
    if (
      !/^(color|background(?:-color)?|gap|border-radius|font-size|font-weight|padding|margin|line-height|border-color|transition-duration)$/.test(
        property,
      ) ||
      !valuePattern.test(value)
    )
      return;
    const alias = value.match(/^var\((--[\w-]+)\)$/)?.[1];
    for (const selector of sel.split(",")) {
      const direct =
        selector
          .trim()
          .split(/[\s>+~]+/)
          .at(-1) ?? "";
      for (const anchor of direct.matchAll(/[.#]([a-zA-Z_][\w-]*)/g)) {
        styles.push({
          file,
          digest,
          line,
          anchor: anchor[1]!,
          value,
          property,
          alias,
        });
      }
    }
  });
}
function connect(
  modules: ModuleFacts[],
  routes: RouteEntry[],
  links: FileLink[],
  paths: Set<string>,
) {
  const defs = modules.flatMap((m) => m.defs);
  const byFile = new Map(modules.map((m) => [m.file, m]));
  const routeMap = new Map<string, Set<string>>();
  const add = (file: string, route: string) => {
    const set = routeMap.get(file) ?? new Set();
    set.add(route);
    routeMap.set(file, set);
  };
  for (const route of routes) {
    add(route.file, route.route);
    if (route.source === "页面文件") {
      let dir = path.posix.dirname(route.file);
      while (dir !== "." && dir !== "/") {
        for (const ext of ["tsx", "jsx", "js", "ts"]) {
          const layout = dir + "/layout." + ext;
          if (paths.has(layout)) add(layout, route.route);
        }
        dir = path.posix.dirname(dir);
      }
    }
  }
  const outgoing = new Map<string, Set<string>>();
  for (const m of modules) {
    for (const r of m.imports) {
      const to = resolveImport(paths, m.file, r.from);
      if (!to) continue;
      const out = outgoing.get(m.file) ?? new Set();
      if (!out.has(to)) links.push({ from: m.file, to });
      out.add(to);
      outgoing.set(m.file, out);
    }
  }
  for (const [entry, rs] of [...routeMap]) {
    const stack = [entry],
      seen = new Set<string>();
    while (stack.length) {
      const file = stack.pop()!;
      if (seen.has(file)) continue;
      seen.add(file);
      for (const r of rs) add(file, r);
      for (const next of outgoing.get(file) ?? []) stack.push(next);
    }
  }
  for (const def of defs)
    def.routes = [...(routeMap.get(def.file) ?? [])].sort();
  for (const m of modules) {
    for (const use of m.uses) {
      const imp = m.imports.find((r) => r.local === use.tag);
      const other = imp
        ? byFile.get(resolveImport(paths, m.file, imp.from))
        : m;
      if (!other) continue;
      const candidates = other.defs.filter(
        (d) =>
          d.name ===
          (imp?.imported === "default" ? use.tag : (imp?.imported ?? use.tag)),
      );
      const def =
        candidates.length === 1
          ? candidates[0]
          : imp?.imported === "default" &&
              other.defs.filter((d) => d.exported).length === 1
            ? other.defs.find((d) => d.exported)
            : undefined;
      if (def)
        def.usages.push({
          file: m.file,
          line: use.line,
          caller: m.defs.find((d) => d.id === use.caller)?.name ?? "模块入口",
          routes: [...(routeMap.get(m.file) ?? [])].sort(),
        });
    }
  }
  return defs;
}
function scan({
  dir,
  project,
  framework,
  repository,
}: {
  dir: string;
  project: string;
  framework: string;
  repository: boolean;
}): Snapshot {
  if (fs.realpathSync(dir) !== dir) throw Error("项目目录已变化");
  const files: string[] = [];
  const warnings: string[] = [];
  let revision = "无 Git 基线";
  if (repository) {
    revision = git(dir, "rev-parse", "HEAD");
    files.push(
      ...git(
        dir,
        "ls-files",
        "--cached",
        "--others",
        "--exclude-standard",
        "-z",
        "--",
        ".",
      )
        .split("\0")
        .filter(Boolean),
    );
  } else {
    function collect(folder: string, depth: number) {
      if (depth > 12 || files.length > 8000) {
        warnings.push("已达到目录扫描上限");
        return;
      }
      for (const e of fs.readdirSync(path.join(dir, folder), {
        withFileTypes: true,
      })) {
        const p = path.join(folder, e.name);
        if (e.isDirectory() && safeRelative(p) && !ignored.test(p + "/"))
          collect(p, depth + 1);
        else if (e.isFile()) files.push(p);
      }
    }
    collect("", 0);
  }
  const paths = dedup(files.filter(allow)).sort(
    (a, b) => rank(a) - rank(b) || a.localeCompare(b),
  );
  const hashes: Record<string, string> = {};
  let bytes = 0;
  const modules: ModuleFacts[] = [],
    tokens: Token[] = [],
    styles: StyleSite[] = [],
    links: FileLink[] = [],
    routes: RouteEntry[] = [];
  const refs = new Map<string, number>(),
    dependencies: Snapshot["dependencies"] = [];
  let parsed = 0;
  const languages = new Set<string>(),
    styling = new Set<string>();
  for (const f of paths) {
    if (parsed >= 1600 || bytes > 24000000) {
      warnings.push("已达到 1600 个文件或 24 MB 的扫描上限");
      break;
    }
    const file = path.resolve(dir, f);
    try {
      const stat = fs.lstatSync(file);
      if (
        !inside(dir, file) ||
        !stat.isFile() ||
        stat.isSymbolicLink() ||
        fs.realpathSync(file) !== file ||
        stat.size > 520000
      ) {
        warnings.push(f + " · 路径或大小不符合范围");
        continue;
      }
      const raw = fs.readFileSync(file);
      if (raw.includes(0)) throw Error();
      const digest = sha(raw);
      hashes[f] = digest;
      bytes += raw.length;
      const text = checkPublic(raw.toString());
      if (f === "package.json") {
        const pkg = JSON.parse(text);
        for (const [name, version] of Object.entries({
          ...pkg.dependencies,
          ...pkg.devDependencies,
        })) {
          if (
            !/^(@[a-z\d-]+\/)?[a-z\d._-]+$/i.test(name) ||
            /token|credential|secret/i.test(name)
          )
            continue;
          const kind = /motion|spring|gsap|anime/.test(name)
            ? "动效"
            : /radix|headless|mui|ariakit|antd|lucide|shadcn|heroicons|mantine/.test(
                  name,
                )
              ? "组件"
              : /tailwind|postcss|sass|emotion|styled/.test(name)
                ? "样式"
                : /^(next|react|react-dom|vue|react-router-dom)$/.test(name)
                  ? "运行时"
                  : "工具";
          dependencies.push({
            name,
            version:
              typeof version === "string" &&
              /^[~^<>=\d.* -]{1,30}$/.test(version)
                ? version
                : "未确认",
            kind,
          });
        }
      } else if (f.endsWith(".css")) {
        styling.add(f.endsWith(".module.css") ? "CSS Modules" : "CSS");
        scanCSS(f, text, digest, tokens, styles, refs);
      } else {
        languages.add(/\.tsx?$/.test(f) ? "TypeScript" : "JavaScript");
        const route = pageRoute(f);
        if (route)
          routes.push({
            file: f,
            digest,
            line: 1,
            route,
            source: "页面文件",
            inferred: false,
          });
        const m = analyzeModule(f, text, digest);
        modules.push(m);
        routes.push(...m.routes);
        if (
          framework === "Vite" &&
          /(^|\/)(main|index)\.[jt]sx?$/.test(f) &&
          /createRoot|ReactDOM\.render/.test(text)
        )
          routes.push({
            file: f,
            line: 1,
            digest,
            route: "/",
            source: "入口文件",
            inferred: true,
          });
      }
      parsed++;
    } catch(error) {
      warnings.push(f + (error instanceof Error&&error.message.includes("私密")?" · 保护规则命中，不读取内容":" · 已跳过，无法安全读取或解析"));
    }
  }
  for (const t of tokens) t.uses = refs.get(t.name) ?? 0;
  const unique = routes.filter(
    (r, i) =>
      i === routes.findIndex((x) => x.file === r.file && x.route === r.route),
  );
  const definitions = connect(
    modules,
    unique,
    links,
    new Set(Object.keys(hashes)),
  );
  const limitations = [
    "仅推断导入、JSX 调用与路由关系，动态导入和运行时分支可能扩大或缩小范围。",
    "跳过凭据、后端、测试、依赖目录和链接。不执行项目代码，不采集输入内容。",
  ];
  if (!unique.length) limitations.push("没有找到可静态解析的路由。");
  const key = sha(JSON.stringify([project, revision, hashes]));
  return {
    schema: 1,
    project,
    framework,
    key,
    revision,
    scannedAt: new Date().toISOString(),
    language: [...languages],
    styling: [
      ...styling,
      ...dependencies.filter((d) => d.kind === "样式").map((d) => d.name),
    ],
    providers: dedup(modules.flatMap((m) => m.providers)),
    tools: dependencies
      .filter((d) =>
        ["typescript", "vite", "next", "esbuild", "webpack", "turbo"].includes(
          d.name,
        ),
      )
      .map((d) => d.name),
    dependencies,
    routes: unique,
    definitions,
    tokens,
    files: parsed,
    eligible: paths.length,
    ignored: files.length - paths.length,
    bytes,
    warnings: warnings.slice(0, 60),
    limitations,
    links,
    coverage: warnings.length ? "部分完成" : "已完成",
    hashes,
    styles,
    elements: modules.flatMap((m) => m.sites),
  };
}
if (parentPort) parentPort.postMessage(scan(workerData));
