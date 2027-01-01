import type { Target } from "../shared/contracts";
import type { Recipe, Assembly } from "../shared/designs";
import type { Project } from "../shared/contracts";
import type { DrawOptions, Step } from "./brief";
import type { CandidateTree } from "./trees";
import type { KeptVersions } from "./kept";
import type { HostView } from "./host-view";
import { locate } from "./structure";
import { materialize, type Patch } from "./patch";
import { makeLayout } from "./layout";
import { materials } from "./materials";
import { sha } from "./paths";

export async function assemble(
  project: Project,
  archive: KeptVersions,
  view: HostView,
  parent: string | undefined,
  sources: Assembly["sources"],
  locked: Target[],
) {
  const selectors = new Set(sources.map((s) => s.selector));
  if (selectors.size !== sources.length) throw Error("同一部件只能选一个来源");
  const cache = new Map<string, Recipe[]>();
  function load(id: string) {
    if (!cache.has(id)) {
      const version = archive.open(project, id).choice.source;
      if (!version?.portable || !version.recipes?.length)
        throw Error("此版本缺少独立部件记录，只能整版打开");
      cache.set(id, version.recipes);
    }
    return cache.get(id)!;
  }
  let layers = parent ? [...load(parent)] : [];
  const contents = (items: Recipe[], selector: string) =>
    sha(
      JSON.stringify(
        items.filter((l) => l.selector === selector).map((l) => l.proposal),
      ),
    );
  for (const pick of sources) {
    const incoming = load(pick.id).filter(
      (op) => op.selector === pick.selector,
    );
    if (!incoming.length) throw Error("来源中没有所选部件");
    if (
      locked.some(
        (lock) =>
          lock.selector === pick.selector ||
          lock.inside.includes(pick.selector),
      )
    )
      throw Error("要替换的部件已锁定");
    const target = await view.pick(pick.selector);
    if (
      target.selector !== pick.selector ||
      target.ancestors.some((s) => locked.some((lock) => lock.selector === s))
    )
      throw Error("部件已经变化或位于锁定区内");
    const keepInteraction = incoming.every((op) => op.tune);
    layers = layers.filter(
      (op) => op.selector !== pick.selector || (!op.tune && keepInteraction),
    );
    const behavior = layers.find(
      (op) => op.selector === pick.selector && !op.tune,
    );
    for (const step of incoming) {
      if (behavior && step.scope !== behavior.scope) {
        const css = step.proposal.css.replaceAll(step.scope, behavior.scope);
        layers.push({
          ...step,
          scope: behavior.scope,
          proposal: { ...step.proposal, css },
        });
      } else layers.push(step);
    }
  }
  if (!layers.length) throw Error("没有可合入的部件");
  if (
    parent &&
    sources.every(
      (pick) =>
        contents(layers, pick.selector) ===
        contents(load(parent), pick.selector),
    )
  )
    throw Error("当前版已包含这些设计");
  const parts: Assembly["parts"] = [];
  for (const recipe of layers) {
    if (
      materials(recipe.refs, recipe.methods).provenance.digest !== recipe.digest
    )
      throw Error("来源规则或组件已变化，请重新生成");
    const target = await view.pick(recipe.selector);
    if (target.selector !== recipe.selector)
      throw Error("当前页面无法匹配 " + recipe.selector);
    locate(project.dir, target, project.route, recipe.tune);
    parts.push({ target, recipe });
  }
  return { parts, sources };
}

type Operation = {
  target: Target;
  scope: string;
  tune: boolean;
  refs: string[];
  methods?: string[];
  proposal: Recipe["proposal"];
  from?: string;
  role?: string;
  digest?: string;
};
export function applyComposition(
  lease: CandidateTree,
  opts: DrawOptions,
  index: number,
  turn: number,
  raw?: unknown,
): Patch {
  const assembly = opts.assembly;
  const layout = opts.plan
    ? makeLayout(opts, opts.zoneTargets!, index, turn, raw)
    : undefined;
  const operations: Operation[] = assembly
    ? assembly.parts.map(({ target, recipe }) => ({ ...recipe, target }))
    : layout!;
  if (!operations.length) throw Error("当前没有可修改的区域");
  const files: Record<string, string> = {},
    steps: Step[] = [],
    fingerprints: string[] = [];
  let last: Patch | undefined;
  const properties = new Map<string, string>();
  for (const [i, op] of operations.entries()) {
    const { target, scope, tune, refs, methods, proposal } = op;
    const selector = target.selector;
    const digest = op.digest ?? opts.sourceDigest!;
    const site = locate(lease.dir, target, opts.route, tune);
    const options = {
      ...opts,
      nodeId: op.from ?? opts.nodeId,
      sourceDigest: digest,
      target,
      selector,
      scope,
      tune,
      refs,
      methods,
    };
    const patch = materialize(lease.dir, site, options, proposal);
    if (op.role && opts.recipes?.length)
      opts.recipes[opts.recipes.length - 1]!.role = op.role;
    Object.assign(files, patch.files);
    fingerprints.push(patch.fingerprint);
    patch.properties.forEach((v, k) => properties.set(scope + "|" + k, v));
    if (i === operations.length - 1) last = patch;
    else {
      lease.write(patch.files);
      steps.push({
        selector,
        scope,
        revision: patch.revision,
        name: patch.name,
        refs,
        methods,
        digest,
      });
    }
  }
  if (!last) throw Error("没有选择目标");
  opts.steps = [...(assembly ? [] : (opts.steps ?? [])), ...steps];
  const split = layout?.find((p) => p.layout !== "外观");
  const summary = assembly
    ? "从 " +
      new Set(assembly.sources.map((p) => p.id)).size +
      " 版取用 " +
      assembly.sources.length +
      " 个部件"
    : layout![0]!.summary;
  return {
    ...last,
    files,
    properties,
    fingerprint: sha(fingerprints.join("/")),
    name: layout?.[0]?.name ?? "组合 · " + assembly!.sources.length + " 个部件",
    summary: (
      summary +
      (split ? " · " + split.target.selector + " " + split.layout : "")
    ).slice(0, 470),
  };
}
