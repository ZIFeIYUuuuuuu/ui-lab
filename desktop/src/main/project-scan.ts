import path from "node:path";
import fs from "node:fs";
import { Worker } from "node:worker_threads";
import {
  bundle,
  storage,
  processEnvironment,
  writeJson,
  sha,
  safeRelative,
  inside,
} from "./paths";
import type { Project, Target } from "../shared/contracts";
import type {
  Snapshot,
  ScanInfo,
  Meaning,
  NodeSite,
  Drift,
  Family,
} from "../shared/scan";
import { dedup, familyOf } from "./component-scan";
import type { Site } from "./structure";

const cache = new Map<string, Snapshot>();
const active = new Map<string, Promise<Snapshot>>();
function worker(project: Project, dir: string) {
  return new Promise<Snapshot>((resolve, reject) => {
    const thread = new Worker(path.join(bundle, "scan-worker.js"), {
      workerData: {
        dir,
        project: project.id,
        framework: project.framework,
        repository: !!project.repository,
      },
      env: processEnvironment(),
      execArgv: [],
      resourceLimits: { maxOldGenerationSizeMb: 384 },
    });
    const timeout = setTimeout(() => {
      void thread.terminate();
      reject(Error("扫描超时，当前选区仅供查看"));
    }, 45000);
    thread.once("exit", (code) => {
      clearTimeout(timeout);
      if (code !== 0) reject(Error("扫描未完成，请检查工作树"));
    });
    thread.once("error", () =>
      reject(Error("无法完成只读扫描，请检查项目文件与权限")),
    );
    thread.once("message", (value: Snapshot) => {
      clearTimeout(timeout);
      resolve(value);
    });
  });
}
export function publicReport(snapshot: Snapshot): ScanInfo {
  const { elements, styles, hashes, ...report } = snapshot;
  return report;
}
export async function scanProject(
  project: Project,
  dir = project.dir,
  force = false,
) {
  const key = project.id + ":" + dir;
  const old = cache.get(key);
  if (!force && old) return { snapshot: old, cached: true };
  let pending = active.get(key);
  if (!pending) {
    pending = worker(project, dir)
      .then((result) => {
        if (cache.size >= 4 && !cache.has(key))
          cache.delete(cache.keys().next().value!);
        cache.set(key, result);
        const folder = path.join(storage, "scans", project.id);
        if (project.dir === dir)
          writeJson(path.join(folder, "index.json"), publicReport(result));
        return result;
      })
      .finally(() => active.delete(key));
    active.set(key, pending);
  }
  return { snapshot: await pending, cached: false };
}
export function forgetScan() {
  cache.clear();
}
export function warmProject(p: Project) {
  void scanProject(p, p.dir, true).catch(() => {});
}
export function verifyFiles(dir: string, sources: Record<string, string>) {
  for (const [file, digest] of Object.entries(sources)) {
    const resolved = path.resolve(dir, file);
    if (
      !safeRelative(file) ||
      !inside(dir, resolved) ||
      !fs.lstatSync(resolved, { throwIfNoEntry: false })?.isFile() ||
      fs.realpathSync(resolved) !== resolved ||
      sha(fs.readFileSync(resolved)) !== digest
    )
      throw Error("项目依据已变化，请重新扫描并生成 · " + file);
  }
}
function normalized(cls: string) {
  return cls.match(/_([a-zA-Z][\w-]*?)__[a-zA-Z0-9_-]{5,}$/)?.[1] ?? cls;
}
function pathEvidence(n: NodeSite, selector: string) {
  if (!selector.includes(" > ") || selector.includes(":has(") || n.repeated)
    return false;
  const parts = selector.split(" > ");
  const trail = n.path.slice(-parts.length);
  if (trail.length !== parts.length || !/[.#]/.test(parts[0]!)) return false;
  return parts.every((part, i) => {
    const step = trail[i]!;
    const match = part.match(
      /^([\w-]*)(?:[.#]([\w-]+))?(?::nth-of-type\((\d+)\))?$/,
    );
    return (
      !!match &&
      (!match[1] || match[1] === step.tag) &&
      (!match[2] || step.keys.includes(normalized(match[2]))) &&
      (!match[3] || step.nth === Number(match[3]))
    );
  });
}
function matchSites(report: Snapshot, t: Target, route: string, site?: Site) {
  const o = t.observed;
  const keys = dedup(
    [
      ...(o?.classes ?? []),
      ...Array.from(t.selector.matchAll(/[.#]([\w-]+)/g), (m) => m[1]!),
    ].map(normalized),
  );
  const root = t.selector.split(" > ")[0]!;
  const list = report.elements.filter((n) => n.tag === t.tag);
  const focused = site
    ? list.filter((n) => n.file === site.file && n.line === site.line)
    : [];
  const routes = report.routes
    .filter((r) => r.route === route && r.source === "页面文件")
    .map((r) => r.file);
  const candidates = (focused.length ? focused : list)
    .flatMap((n) => {
      const direct = keys.filter((k) => n.keys.includes(k));
      const parent = keys.filter((k) => n.ancestors.includes(k));
      const routed = routes.includes(n.file);
      if (
        !direct.length &&
        !parent.length &&
        !focused.length &&
        !(routed && /^h[1-6]$/.test(t.tag))
      )
        return [];
      const routeScore = n.file
        .split("/")
        .some((part) => route.split("/").includes(part) && part.length > 2)
        ? 4
        : 0;
      return [
        {
          n,
          score:
            (pathEvidence(n, t.selector) ? 80 : 0) +
            (routed ? 9 : 0) +
            direct.length * 40 +
            parent.length * 8 +
            Number(n.role !== "" && n.role === o?.role) * 4 +
            Number(n.keys.some((k) => root === "#" + k)) * 14 +
            routeScore,
        },
      ];
    })
    .sort((a, b) => b.score - a.score);
  const best = candidates[0];
  const tied = best ? candidates.filter((row) => row.score === best.score) : [];
  const resolved = tied.length === 1 ? best!.n : undefined;
  return {
    keys,
    node: resolved,
    alternatives: tied.slice(0, 6).map(({ n }) => ({
      file: n.file,
      line: n.line,
      owner: n.owner.split("#")[1]?.split("@")[0] ?? n.tag,
    })),
    count: tied.length,
  };
}
function tokenDrift(
  report: Snapshot,
  n: NodeSite | undefined,
  t: Target,
): Drift[] {
  if (!n) return [];
  const keySet = new Set(n.keys);
  const rows = report.styles.filter((r) => keySet.has(r.anchor));
  const styles: Record<string, string | undefined> = {
    color: t.computed.color,
    background: t.computed.background,
    "background-color": t.computed.background,
    "font-size": t.computed.font,
    "border-radius": t.computed.radius,
    gap: t.computed.gap,
    padding: t.computed.padding,
  };
  const normalize = (raw: string) =>
    raw
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(
        /^rgb\((\d+),(\d+),(\d+)\)$/,
        (_, a, b, c) =>
          "#" +
          [a, b, c]
            .map((k) => Number(k).toString(16).padStart(2, "0"))
            .join(""),
      )
      .replace(/^#(\w)(\w)(\w)$/, "#$1$1$2$2$3$3");
  const out: Drift[] = [];
  for (const rule of rows) {
    const current = styles[rule.property];
    if (!current) continue;
    const known = report.tokens.filter((k) => k.name === rule.alias);
    const same = report.tokens.find(
      (k) => normalize(k.value) === normalize(current),
    );
    const basis = rule.file + " · " + rule.line;
    if (rule.alias) {
      const match = known.some(
        (k) => normalize(k.value) === normalize(current),
      );
      out.push({
        name: rule.property,
        current,
        token: rule.alias,
        source: basis,
        reason: match
          ? "与已声明变量一致"
          : known.length
            ? "值不同，复核主题、覆盖或继承"
            : "变量定义未解析，待核实",
      });
    } else if (normalize(current) === normalize(rule.value)) {
      out.push({
        name: rule.property,
        current,
        token: same?.name,
        source: basis,
        reason: same ? "与变量同值，考虑复用" : "局部字面量，未找到同值变量",
      });
    }
  }
  return out
    .filter((r, i) => i === out.findIndex((x) => x.name === r.name))
    .slice(0, 8);
}
function classify(t: Target, node?: NodeSite): Family {
  const o = t.observed;
  if (o?.modal) return node?.family === "抽屉" ? "抽屉" : "对话框";
  if (t.tag === "button" || t.tag === "a")
    return t.tag === "button" ? "按钮" : "链接";
  if (
    o?.role === "toolbar" ||
    t.groupKind === "tools" ||
    (!!o && o.buttons >= 2 && o.marked < o.buttons)
  )
    return "工具栏";
  if (o?.role === "tablist") return "标签页";
  if (
    t.groupKind === "segments" ||
    t.role === "methods" ||
    (o && o.buttons > 1 && o.marked === o.buttons)
  )
    return "分段选择";
  if (t.groupKind === "cards" || t.role === "list") return "列表";
  if (t.tag === "article" || t.role === "card") return "卡片";
  return node?.family ?? familyOf(t.tag, o?.role ?? "", o?.classes ?? []);
}
export function identify(
  report: Snapshot,
  t: Target,
  route: string,
  site?: Site,
): Meaning {
  const { node: n, alternatives, count } = matchSites(report, t, route, site);
  const def = report.definitions.find((d) => d.id === n?.owner);
  const o = t.observed,
    family = classify(t, n);
  const routes = def?.routes ?? [],
    repeated = !!n?.repeated;
  const evidence: string[] = [],
    inferences: string[] = [],
    unknown: string[] = [];
  const owner = def?.name ?? site?.owner ?? "未解析";
  const definition = n
    ? { owner, file: n.file, line: n.line, digest: n.digest }
    : undefined;
  const unambiguous =
    !!n &&
    (!!site ||
      pathEvidence(n, t.selector) ||
      n.keys.some(
        (k) =>
          o?.classes.map(normalized).includes(k) ||
          t.selector.startsWith("#" + k),
      ));
  if (n) evidence.push(owner + " · " + n.file + ":" + n.line);
  if (n && pathEvidence(n, t.selector))
    evidence.push("已核对 JSX 父级路径和同类节点序号");
  if (n && !unambiguous && !repeated)
    inferences.push("定义仅由路由、标签或祖先特征推断，请在调整前确认");
  if (!n)
    unknown.push(
      count
        ? "有 " + count + " 个同分定义，改选具体父级后再迁移"
        : "没有唯一的源码定义，建议拾取带稳定类名的父级",
    );
  const states = dedup([
    ...(n?.states ?? []),
    ...(n?.binding ? [n.binding] : []),
  ]);
  const events = dedup(n?.events ?? []);
  const slots = dedup([...(n?.slots ?? []), ...(o?.activeSlots ?? [])]);
  if (o) {
    evidence.push(
      "DOM · " +
        t.tag +
        " / " +
        (o.role || "原生语义") +
        "，" +
        o.buttons +
        " 个直接按钮，" +
        o.marked +
        " 项声明选择状态，" +
        o.selected +
        " 项选中",
    );
    const observed = o.events;
    if (observed.click + observed.drag + observed.keyboard > 0)
      evidence.push(
        "实际操作 · 点击 " +
          observed.click +
          " 次，键盘 " +
          observed.keyboard +
          " 次，拖动 " +
          observed.drag +
          " 次，状态变化 " +
          observed.changes +
          " 次",
      );
    else unknown.push("尚无本页操作记录，可实际切换后刷新观察");
    if (o.wraps) unknown.push("按钮跨行，不能假定横向移动连续");
    if (o.nested) inferences.push("内部存在独立操作，避免整卡接管");
  }
  if (repeated) inferences.push("列表循环渲染，修改定义可能同时改变其他实例");
  if (routes.length > 1)
    inferences.push(
      "按模块依赖可能影响 " + routes.length + " 条路径，需复核实际分支",
    );
  if (!routes.length) unknown.push("无法静态确认其他页面的引用");
  const facts = [
    ...(n?.action && n.binding ? ["shared-owner"] : []),
    ...(n?.binding ? ["comparison"] : []),
    ...(repeated ? ["repeated"] : []),
    ...(unambiguous ? ["unique"] : []),
  ];
  if (n?.binding && n.action)
    evidence.push("源码 · " + n.binding + " 同时控制选中表达式与选择回调");
  if (
    ["分段选择", "标签页"].includes(family) &&
    !facts.includes("shared-owner")
  )
    unknown.push("未确认选中状态与回调由同一变量控制");
  const confidence = !n ? "低" : unambiguous && !repeated ? "高" : "中";
  const imports = dedup([
    ...(def?.imports ?? []),
    ...(n
      ? report.links.filter((l) => l.from === n.file).map((l) => l.to)
      : []),
  ]).slice(0, 18);
  return {
    family,
    confidence,
    definition,
    alternatives: count > 1 ? alternatives : [],
    scanKey: report.key,
    revision: report.revision,
    route,
    routes,
    shared: routes.length > 1 || repeated || (!!def && def.usages.length > 1),
    usages: def?.usages.slice(0, 20) ?? [],
    props: def?.props ?? [],
    slots,
    states,
    events,
    bindings: n?.binding ? [n.binding] : [],
    imports,
    evidence,
    inferences,
    unknown,
    tokens: tokenDrift(report, n, t),
    repeated,
    technologies: report.dependencies
      .filter((v) => v.kind !== "工具")
      .map((v) => v.name),
    facts,
  };
}
