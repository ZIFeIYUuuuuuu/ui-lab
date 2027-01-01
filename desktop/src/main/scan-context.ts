import type { Controller } from "./controller";
import type { DrawOptions } from "./brief";
import type { Site } from "./structure";
import type { Project, Target } from "../shared/contracts";
import type { ScanView, Snapshot, Analysis } from "../shared/scan";
import { scanProject, publicReport, identify } from "./project-scan";
import { analysisOf, guard } from "./compatibility";
import { scoped } from "./note-batch";
import { locate } from "./structure";
import { dedup } from "./component-scan";

export async function currentScan(
  app: Controller,
  force = false,
): Promise<ScanView> {
  const { state: s } = app;
  if (!s.active || s.server !== "ready") throw Error("挂载本地项目前无法扫描");
  const project = app.projects.byId(s.active);
  const route = project.route,
    view = s.current,
    dir = app.workingDirectory();
  const { snapshot, cached } = await scanProject(project, dir, force);
  if (
    s.active !== project.id ||
    s.current !== view ||
    app.workingDirectory() !== dir ||
    s.server !== "ready" ||
    app.projects.byId(project.id).route !== route
  )
    throw Error("页面已切换，请重新扫描");
  const original = s.target;
  let selection: Analysis | undefined;
  if (original && !s.demo && !s.board && !s.studio.preview) {
    const fresh = await app.stage.selected
      .pick(original.selector)
      .catch(() => undefined);
    if (
      fresh &&
      fresh.selector === original.selector &&
      s.target === original &&
      s.current === view &&
      s.active === project.id
    ) {
      fresh.meaning = identify(snapshot, fresh, route);
      selection = analysisOf(fresh, s.locks, s.properties, s.methods);
      if (
        force ||
        !original.meaning ||
        original.meaning.scanKey !== snapshot.key ||
        JSON.stringify(original.observed) !== JSON.stringify(fresh.observed)
      ) {
        s.target = fresh;
        app.refreshFit();
        app.emit();
      }
    } else if (!fresh && s.target === original && s.current === view)
      throw Error("选区已变化，请重新拾取");
  }
  return {
    report: publicReport(snapshot),
    selection,
    cache: cached,
    context:
      view === "original" || dir === project.dir ? "项目工作树" : "隔离候选",
  };
}
export async function attachMeaning(project: Project, dir: string, t: Target) {
  const { snapshot } = await scanProject(project, dir);
  t.meaning = identify(snapshot, t, project.route);
  return t;
}
function evidenceFiles(snapshot: Snapshot, targets: Target[]) {
  const files = dedup([
    "package.json",
    ...targets.flatMap((t) => {
      const m = t.meaning!;
      return [
        m.definition?.file ?? "",
        ...m.usages.map((u) => u.file),
        ...m.imports,
        ...m.tokens.flatMap((v) => [
          v.source?.split(" · ")[0] ?? "",
          ...snapshot.tokens
            .filter((t) => t.name === v.token)
            .map((t) => t.file),
        ]),
      ];
    }),
  ]);
  return Object.fromEntries(
    files.flatMap((f) =>
      snapshot.hashes[f] ? [[f, snapshot.hashes[f]!]] : [],
    ),
  );
}
export async function bindScan(
  project: Project,
  dir: string,
  opts: DrawOptions,
  site: Site,
) {
  const base = (await scanProject(project, project.dir, true)).snapshot;
  const snapshot =
    dir === project.dir
      ? base
      : (await scanProject(project, dir, true)).snapshot;
  const targets = [
    opts.target,
    ...(opts.batch?.targets ?? []),
    ...(opts.zoneTargets ?? []),
  ];
  for (const t of targets) {
    const source =
      t === opts.target
        ? site
        : opts.batch
          ? locate(dir, t, opts.route, true)
          : undefined;
    if (source && snapshot.hashes[source.file] !== source.digest)
      throw Error("选区源码不在安全扫描范围，或已发生变化。请重新扫描。");
    t.meaning = identify(snapshot, t, opts.route, source);
    if (opts.batch?.targets.includes(t)) {
      const step = scoped(opts, t);
      for (const id of step.refs) {
        const why = guard(id, t, opts.locks, opts.properties, []);
        if (why) throw Error("走查目标不兼容 · " + why);
      }
    }
  }
  opts.scanFiles = evidenceFiles(base, targets);
  opts.scanKey = base.key;
}
export function modelScope(a?: Analysis) {
  if (!a) return;
  const m = a.meaning;
  return {
    scan: m.scanKey,
    component: m.family,
    definition: m.definition,
    confidence: m.confidence,
    shared: m.shared,
    routes: m.routes.slice(0, 16),
    uses: m.usages.slice(0, 8),
    props: m.props.map((p) => p.name),
    states: m.states,
    slots: m.slots,
    events: m.events,
    facts: m.evidence,
    assumptions: m.inferences,
    unknown: m.unknown,
    tokens: m.tokens,
    actions: a.observed?.events,
    compatibility: a.matches.map((v) => [v.id, v.verdict, v.plan]),
  };
}
