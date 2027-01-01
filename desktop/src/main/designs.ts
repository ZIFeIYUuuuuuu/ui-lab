import type { BrowserWindow } from "electron";
import type { State, Target } from "../shared/contracts";
import type { DesignAction } from "../shared/designs";
import type { Stage } from "./stage";
import type { SourceEngine } from "./source";
import type { ReviewBoard } from "./review";
import type { NotesRoom } from "./notes-room";
import type { KeptVersions } from "./kept";
import type { LockBook } from "./locks";
import type { QuickDeck } from "./quick-deck";
import type { ProjectList } from "./projects";
import { Framing, resolveScope } from "./framing";
import { assemble } from "./composition";
import { byIdScope } from "./scope";
import { assertClean } from "./trees";

export class Designs {
  readonly framing: Framing;
  constructor(
    window: BrowserWindow,
    private state: State,
    private stage: Stage,
    private source: SourceEngine,
    private reviews: ReviewBoard,
    private notes: NotesRoom,
    private kept: KeptVersions,
    private lockBook: LockBook,
    private quick: QuickDeck,
    private projects: ProjectList,
    private picked: (target: Target) => Promise<void>,
    private choose: (id: string) => Promise<void>,
    private clearSelection: () => void,
    private notify: (line: string) => void,
    dispatch: (action: DesignAction) => void,
  ) {
    this.framing = new Framing(window, stage, state, dispatch);
  }
  private async restore(id?: string, align = false) {
    const s = this.state;
    if (!s.active || this.source.busy || s.server !== "ready")
      throw Error("当前无法打开留用版本");
    const project = this.projects.byId(s.active);
    if (align && id) {
      const source = s.versions.find((v) => v.id === id);
      this.notes.guard();
      if (source?.sourceKey && this.notes.unreviewed(source.sourceKey))
        throw Error("来源版本仍有待复查意见");
    }
    if (id && id === s.appliedVersion) return this.choose("original");
    const { choice, patch } = this.kept.open(project, id, align);
    const live = s.cards.find((c) =>
      id ? c.versionId === id : c.id === s.kept,
    );
    if (
      live &&
      JSON.stringify(s.locks.map((l) => l.selector)) ===
        JSON.stringify(choice.protected) &&
      JSON.stringify(s.properties) === JSON.stringify(choice.properties)
    ) {
      await this.choose(live.id);
      s.scope = undefined;
      return;
    }
    const original = this.stage.get("original");
    const target = await original.pick(choice.selector);
    const locks = await Promise.all(
      choice.protected.map((selector) => original.pick(selector)),
    );
    await this.source.dispose();
    this.stage.reset(true);
    await original.clear();
    this.reviews.discard();
    this.clearSelection();
    s.properties = choice.properties;
    s.references = choice.refs;
    s.track = choice.track;
    for (const item of locks) {
      const seals = choice.source?.parentLocks;
      if (seals) {
        this.lockBook.restore(item, seals);
      } else await this.lockBook.remember(original, item);
    }
    await this.picked(target);
    s.methods = choice.source?.steps?.at(-1)?.methods ?? [];
    s.saved = this.kept.summary(project);
    if (patch) {
      await this.source.generate(
        project,
        {
          projectId: project.id,
          target,
          selector: target.selector,
          methods: choice.source?.steps?.at(-1)?.methods,
          tune: choice.source?.tune,
          refs: choice.refs,
          locks,
          properties: choice.properties,
          route: choice.route,
          count: 1,
          model: "",
          effort: "",
          intent: "",
        },
        undefined,
        { choice, patch, pinned: !id, aligned: align },
      );
    } else {
      await this.quick.draw(1);
      s.kept = s.current;
      const preview = s.cards.find((row) => row.id === s.current);
      if (preview && id) {
        preview.versionId = id;
        preview.name = choice.name;
      }
    }
  }

  async handle(a: DesignAction | { op: "reopen" }) {
    const s = this.state;
    if (!s.active || s.server !== "ready") throw Error("请先挂载项目");
    const project = this.projects.byId(s.active);
    if (a.op === "rename" || a.op === "star") {
      this.kept.annotate(project, a.id, a.op === "rename" ? a.name : undefined);
      s.versions = this.kept.history(project);
      s.saved = this.kept.summary(project);
      const card = s.cards.find((c) => c.versionId === a.id);
      if (card && a.op === "rename") card.name = a.name;
      return;
    }
    if (a.op === "cancelFrame") return;
    if (this.source.busy || s.picking) throw Error("请先完成生成或退出拾取");
    if (a.op === "reopen" || a.op === "restore")
      return this.restore(a.op === "restore" ? a.id : undefined);
    if (a.op === "alignVersion") return this.restore(a.id, true);
    if (a.op === "root") return this.choose("original");
    if (a.op === "previous" || (a.op === "draw" && a.amount === 0)) {
      if (a.op === "draw" && !this.source.active) {
        this.notify("当前已是原版，未请求模型");
        return;
      }
      const parent = this.source.active?.options?.parentId;
      return parent ? this.restore(parent) : this.choose("original");
    }
    if (a.op === "component") {
      s.scope = undefined;
      return;
    }
    if (s.cards.some((card) => card.id === s.current && card.track === "quick"))
      throw Error("请先切回原版或源码候选");
    const view = this.stage.selected;
    if (a.op === "locate") {
      if (
        !s.scope?.zones.some((z) => z.selector === a.selector) &&
        !s.versions.some((node) =>
          node.parts.some((part) => part.selector === a.selector),
        )
      )
        throw Error("未找到该部件");
      await view.reveal(a.selector);
      return;
    }
    if (a.op === "toggle") {
      if (!s.scope?.zones.some((z) => z.selector === a.selector))
        throw Error("范围已失效");
      const keys = s.scope.enabled;
      s.scope.enabled = keys.includes(a.selector)
        ? keys.filter((k) => k !== a.selector)
        : [...keys, a.selector];
      return;
    }
    if (a.op === "frame") {
      if (s.compare) throw Error("请先退出并排");
      await this.framing.start(view);
      return;
    }
    const dir = this.source.active?.lease.dir ?? project.dir;
    if (a.op === "page" || a.op === "region" || a.op === "localPart") {
      if (a.op === "localPart" && !s.target) throw Error("请先拾取部件");
      const plan = await resolveScope(
        view,
        dir,
        project,
        a.op === "region" ? a.rect : undefined,
        a.op === "localPart" ? s.target!.selector : undefined,
      );
      plan.enabled = plan.enabled.filter(
        (key) =>
          !s.locks.some(
            (lock) => lock.selector === key || lock.inside.includes(key),
          ),
      );
      if (a.op === "region") {
        const first = plan.enabled[0] ?? plan.zones[0]!.selector;
        await this.picked(await view.pick(first));
        await view.reveal(first);
      }
      if (plan.kind === "page" && plan.zones.length === 1) {
        plan.kind = "region";
        this.notify("当前页只有一个可编辑区域，已切到单区生成");
      }
      s.scope = plan;
      s.track = "source";
      return;
    }
    if (a.op !== "mix" && a.op !== "draw") return;
    this.notes.guard();
    await this.lockBook.check(view);
    assertClean(project);
    const parent = this.source.active;
    const common = {
      projectId: project.id,
      route: project.route,
      locks: s.locks,
      properties: s.properties,
      count: 1,
      model: "",
      effort: "",
      intent: "",
      refs: [] as string[],
      tune: true,
    };
    this.reviews.discard();
    if (a.op === "mix") {
      const donors = new Set(a.sources.map((v) => v.id));
      for (const id of donors) {
        const rec = s.versions.find((v) => v.id === id);
        if (!rec?.available || !rec.portable)
          throw Error("请更换来源，版本不可用");
        if (rec.sourceKey && this.notes.unreviewed(rec.sourceKey))
          throw Error("来源版本有待复查的评论");
      }
      const assembly = await assemble(
        project,
        this.kept,
        view,
        parent?.card.versionId,
        a.sources,
        s.locks,
      );
      const { target, recipe } = assembly.parts.at(-1)!;
      const rangeSelectors = [
        ...new Set(assembly.parts.map((p) => p.target.selector)),
      ];
      await this.picked(target);
      s.track = "source";
      s.references = recipe.refs;
      s.methods = recipe.methods ?? [];
      await this.source.generate(
        project,
        structuredClone({
          ...common,
          assembly,
          rangeSelectors,
          target,
          selector: target.selector,
          refs: recipe.refs,
          methods: recipe.methods,
          scope: recipe.scope,
          tune: recipe.tune,
          intent: "组合来自不同版本的部件",
        }),
      );
      return;
    }
    const selection = s.scope;
    if (!selection?.enabled.length) throw Error("请勾选至少一个作用区域");
    const zones = await Promise.all(
      selection.zones
        .filter((z) => selection.enabled.includes(z.selector))
        .map(async (selected) => {
          const refreshed = await view.layoutAreas(
            undefined,
            selected.selector,
          );
          const current = refreshed.areas.find(
            (z) => z.selector === selected.selector,
          );
          if (
            !current ||
            refreshed.path.replace(/\/$/, "") !==
              project.route.replace(/\/$/, "")
          )
            throw Error("页面或选区已变化，请重新选取范围");
          return current;
        }),
    );
    if (selection.kind === "page" && zones.length < 2)
      throw Error("整页至少选择两个区域，单区请使用部件模式");
    if (a.amount >= 67 && s.properties.includes("layout"))
      throw Error("布局已锁定，请降低幅度或解除布局锁");
    const zoneTargets: Target[] = [];
    for (const zone of zones) {
      const t = await view.pick(zone.selector);
      if (
        t.selector !== zone.selector ||
        s.locks.some(
          (lock) =>
            t.ancestors.includes(lock.selector) ||
            lock.selector === zone.selector ||
            lock.inside.includes(zone.selector),
        )
      )
        throw Error("范围已变化或区域已锁定 · " + zone.kind);
      zoneTargets.push(t);
    }
    const target = zoneTargets.at(-1)!;
    s.target = target;
    s.track = "source";
    await this.source.generate(
      project,
      structuredClone({
        ...common,
        plan: {
          kind: selection.kind,
          zones,
          engine: a.engine,
          amount: a.amount,
        },
        rangeSelectors: zones.map((z) => z.selector),
        zoneTargets,
        target,
        selector: target.selector,
        scope:
          parent?.options?.recipes?.findLast(
            (r) => r.selector === target.selector,
          )?.scope ?? byIdScope({ selector: target.selector, refs: [] }),
        model: a.engine === "codex" ? a.model : "",
        effort: a.engine === "codex" ? a.effort : "",
        methods: s.methods,
        refs: a.engine === "codex" ? s.references : [],
        intent: a.intent,
        count: a.count,
      }),
    );
  }
}
