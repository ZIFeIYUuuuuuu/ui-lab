import type { Stage } from "./stage";
import type { SourceEngine } from "./source";
import type { QuickDeck } from "./quick-deck";
import type { LockBook } from "./locks";
import type { State, Project, Command } from "../shared/contracts";
import { safeRoute, type ProjectList } from "./projects";
import type { NotesRoom } from "./notes-room";
import type { KeptVersions } from "./kept";
import type { Studio } from "./studio";
import type { ReviewBoard } from "./review";
import { ground } from "./ground";
import { storage, writeJson } from "./paths";
import fs from "node:fs";
import path from "node:path";
type Shelf = {
  views: ReturnType<Stage["stash"]>;
  source: ReturnType<SourceEngine["park"]>;
  locks: ReturnType<LockBook["save"]>;
  quick: ReturnType<QuickDeck["save"]>;
  selection: Partial<State>;
};
type Index = Record<string, { version?: string }>;
function file(p: Project) {
  return path.join(storage, "pages", p.id + ".json");
}
function locationOf(url: string) {
  const value = new URL(url);
  if (value.search)
    throw Error("含查询参数的地址需先手动选择无敏感信息的本机路由");
  return safeRoute(
    value.pathname + (value.hash.startsWith("#/") ? value.hash : ""),
  );
}
const keep = (s: State) => ({
  current: s.current,
  cards: s.cards,
  steps: s.steps,
  kept: s.kept,
  metrics: s.metrics,
  task: s.task,
  references: s.references,
  track: s.track,
  methods: s.methods,
  properties: s.properties,
  locks: s.locks,
  compatible: s.compatible,
  target: s.target,
  scope: s.scope,
  parentView: s.parentView,
  advice: s.advice,
});
export class Pages {
  private shelf = new Map<string, Shelf>();
  private routes: Index = {};
  private timer?: NodeJS.Timeout;
  private checking = false;
  private requested = "";
  private history: string[] = [];
  private index = 0;

  constructor(
    private s: State,
    private stage: Stage,
    private source: SourceEngine,
    private locks: LockBook,
    private quick: QuickDeck,
    private projects: ProjectList,
    private notes: NotesRoom,
    private kept: KeptVersions,
    private studio: Studio,
    private reviews: ReviewBoard,
    private clear: () => void,
    private emit: () => void,
    private send: (a: Command) => Promise<void>,
  ) {}
  private enter(p: Project) {
    this.s.pages = Object.keys(this.routes);
    this.s.lastDesign = this.routes[p.route]?.version;
    this.s.appliedVersion = undefined;
    this.s.appliedCount = 0;
    this.s.unavailable = undefined;
    try {
      const base = ground(p);
      this.s.appliedVersion = this.s.versions.find(
        (v) => v.id === base.version,
      )?.id;
      this.s.appliedCount = base.depth;
    } catch {
      /* a dirty tree may still be previewed */
    }
  }
  mount(p: Project) {
    this.routes = fs.existsSync(file(p))
      ? JSON.parse(fs.readFileSync(file(p), "utf8"))
      : {};
    this.routes[p.route] ??= {};
    this.enter(p);
    this.history = [p.route];
    this.index = 0;
    clearInterval(this.timer);
    this.timer = setInterval(() => void this.tick(), 330);
  }
  private remember(p: Project) {
    const frozen = this.s.cards.find(
      (c) => c.id === this.s.current && c.stage === "ready",
    )?.versionId;
    if (!frozen) return;
    if (this.routes[p.route]?.version === frozen) return;
    this.routes[p.route] = { version: frozen };
    writeJson(file(p), this.routes);
  }
  private async tick() {
    const s = this.s;
    if (
      !s.active ||
      s.server !== "ready" ||
      s.demo ||
      s.studio.preview ||
      s.board ||
      s.recording ||
      s.picking ||
      this.checking ||
      this.requested ||
      this.source.busy ||
      s.review?.stage === "verifying"
    )
      return;
    this.checking = true;
    try {
      const p = this.projects.byId(s.active),
        view = this.stage.selected;
      this.remember(p);
      const url = view.wc.getURL();
      if (!url || url === "about:blank" || view.wc.isLoadingMainFrame()) return;
      const route = locationOf(url);
      if (route !== p.route) {
        if (Object.keys(s.adjustments).length) {
          this.warn("请保存或重置当前调参再跟随页面");
          return;
        }
        this.requested = route;
        try {
          await this.send({ type: "route", route });
        } finally {
          this.requested = "";
        }
        return;
      }
      if (!s.compare) this.stage.pairing.capture(view);
      const selector = s.target?.selector;
      if (selector && s.target) {
        const ok = await view.wc.executeJavaScriptInIsolatedWorld(1024, [
          {
            code:
              "document.querySelectorAll(" +
              JSON.stringify(selector) +
              ").length===1",
          },
        ]);
        if (s.target?.selector === selector)
          this.warn(ok ? undefined : "当前对象已不在页面，恢复筛选或重新拾取");
      } else this.warn();
    } catch (e) {
      if (e instanceof Error && /路由|查询参数/.test(e.message))
        this.warn(e.message);
    } finally {
      this.checking = false;
    }
  }
  private warn(text?: string) {
    if (text !== this.s.unavailable) {
      this.s.unavailable = text;
      this.emit();
    }
  }
  async inherit(p: Project) {
    const id = this.s.appliedVersion;
    if (!id || this.s.current !== "original") return;
    const choice = this.kept.constraints(p, id);
    if (!choice) return;
    const view = this.stage.selected;
    this.s.properties = [...choice.properties];
    for (const selector of choice.protected) {
      try {
        const hit = await view.pick(selector);
        if (hit.selector !== selector) throw Error("锁定目标变化");
        await this.locks.remember(view, hit);
      } catch {
        this.s.notice = {
          level: "error",
          message: "写回已完成，未能重建部件锁，请复核 · " + selector,
        };
      }
    }
  }
  async hop(delta: number) {
    const route = this.history[this.index + delta];
    if (!route) throw Error("没有更多访问记录");
    await this.open(route, true);
    this.index += delta;
  }
  async open(route: string, travel = false) {
    const s = this.s;
    if (!s.active || s.server !== "ready" || this.source.busy || s.recording)
      throw Error("请等待当前页面就绪");
    safeRoute(route);
    const current = this.projects.byId(s.active);
    if (current.route === route) return;
    if (
      this.requested &&
      this.requested === route &&
      locationOf(this.stage.selected.wc.getURL()) !== route
    )
      return;
    s.server = "starting";
    this.emit();
    await this.notes.leave();
    this.notes.reset();
    this.reviews.discard();
    this.studio.reset();
    this.remember(current);
    this.shelf.set(current.route, {
      views: this.stage.stash(),
      source: this.source.park(),
      locks: this.locks.save(),
      quick: this.quick.save(),
      selection: keep(s),
    });
    this.clear();
    const p = this.projects.register(current.dir, route);
    this.routes[route] ??= {};
    s.projects = this.projects.all;
    const cache = this.shelf.get(route);
    this.shelf.delete(route);
    const href = new URL(route, s.url!).href;
    s.url = href;
    s.versions = this.kept.history(p);
    s.saved = this.kept.summary(p);
    this.enter(p);
    try {
      if (cache) {
        this.source.resume(cache.source);
        this.locks.load(cache.locks);
        this.quick.load(cache.quick);
        Object.assign(s, cache.selection);
        this.stage.resume(cache.views);
        for (const view of cache.views.values()) {
          if (locationOf(view.wc.getURL()) !== route) {
            await view.wc.loadURL(view.site.href);
            await view.settle();
            await this.stage.pairing.restore(
              view,
              this.stage.pairing.remember(view),
            );
          }
        }
        if (this.source.active)
          this.stage.selected.watchActions(
            this.source.steps(this.source.active).map((row) => row.selector),
          );
      } else {
        await this.stage.add("original", href);
        this.stage.layout();
      }
      await this.stage.media(s.motion);
      this.notes.mount(p);
      await this.studio.mount(p);
      if (!cache) await this.inherit(p);
      if (!travel) {
        this.history = this.history.slice(0, this.index + 1);
        this.history.push(route);
        this.index++;
      }

      writeJson(file(p), this.routes);
      s.server = "ready";
      this.stage.layout();
      while (this.shelf.size > 3) {
        const first = this.shelf.keys().next().value!;
        await this.release(this.shelf.get(first)!);
        this.shelf.delete(first);
      }
    } catch (e) {
      s.server = "error";
      throw e;
    }
  }
  private async release(row: Shelf) {
    for (const view of row.views.values()) view.close();
    for (const c of row.source.round?.candidates ?? []) {
      await c.server?.stop();
      c.lease.cleanup();
    }
  }
  async stop() {
    clearInterval(this.timer);
    if (this.s.active && this.s.server !== "offline" && this.s.pages.length)
      this.remember(this.projects.byId(this.s.active));
    for (const row of this.shelf.values()) await this.release(row);
    this.shelf.clear();
    this.s.pages = [];
    this.s.appliedCount = 0;
    this.s.appliedVersion = undefined;
    this.s.lastDesign = undefined;
    this.s.unavailable = undefined;
  }
}
