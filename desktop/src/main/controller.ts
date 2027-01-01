import { resetSelection } from "./reset-selection";
import { warmProject, forgetScan } from "./project-scan";
import { attachMeaning } from "./scan-context";
import { Pages } from "./pages";
import { Creator } from "./create";
import { Studio } from "./studio";
import { Designs } from "./designs";
import { NotesRoom } from "./notes-room";
import type { Batch } from "./note-batch";
import { diagnose } from "./diagnosis";
import { blocked } from "./decisions";
import { methods } from "./materials";
import { AdjustmentPreview } from "./adjust";
import { KeptVersions } from "./kept";
import { ReviewBoard } from "./review";
import { SourceEngine } from "./source";
import { LockBook } from "./locks";
import { clipboard, dialog, nativeTheme, type BrowserWindow } from "electron";
import fs from "node:fs";
import path from "node:path";
import {
  emptyState,
  type Command,
  type State,
  type Project,
  type Target,
  type Bootstrap,
} from "../shared/contracts";
import { ProjectList } from "./projects";
import type { Lab } from "./lab";
import { openDemo } from "./demo-preview";
import { Stage } from "./stage";
import { message, storage, writeJson } from "./paths";
import { PreviewServer } from "./preview-server";
import { summary } from "./host-view";
import { QuickDeck, checkFor } from "./quick-deck";
import { screenshot } from "./recording";

export class Controller {
  readonly state: State = emptyState();
  readonly projects = new ProjectList();
  readonly lockBook = new LockBook(this.state);
  readonly stage: Stage;
  private server?: PreviewServer;
  private quick: QuickDeck;
  readonly source: SourceEngine;
  qualityLocked = false;
  onContextChange?: () => void;
  private pages: Pages;
  readonly creator: Creator;
  readonly reviews: ReviewBoard;
  readonly notes: NotesRoom;
  readonly studio: Studio;
  readonly designs: Designs;
  private kept = new KeptVersions();
  private demo?: { url: string; close(): void };
  private endDemo() {
    this.state.demo = null;
    this.stage.remove("demo");
    this.demo?.close();
    this.demo = undefined;
    this.stage.layout();
  }
  private adjusting = new AdjustmentPreview();
  private analysis?: AbortController;
  private invalidate() {
    this.analysis?.abort();
    this.analysis = undefined;
    this.state.diagnosis = null;
  }
  private async clearParameters() {
    await this.adjusting.reset();
    this.state.adjustments = {};
  }
  private queue = Promise.resolve();
  private disposed = false;
  private evidence?: string;
  private phaseTimer?: NodeJS.Timeout;
  constructor(
    private window: BrowserWindow,
    readonly lab: Lab,
  ) {
    this.state.projects = this.projects.all;
    this.stage = new Stage(window, this.state, {
      pick: (target, source) => {
        if (
          !this.state.active ||
          this.state.server !== "ready" ||
          this.state.demo ||
          this.state.board ||
          this.state.studio.preview ||
          this.qualityLocked ||
          this.source.busy ||
          this.stage.selected !== source
        )
          return;
        void this.picked(target).catch((error) => this.error(message(error)));
      },
      freezeFrame: (source) => {
        if (
          !this.state.demo &&
          !this.state.board &&
          this.state.server === "ready" &&
          !this.state.compare &&
          this.stage.selected === source
        )
          void this.send({ type: "notes", action: { op: "snapshot" } });
      },
      togglePick: () => {
        void this.send({ type: "pick" });
      },
      cancel: () => {
        this.state.picking = false;
        this.emit();
      },
      error: (text) => this.error(text),
      flip: (step) => void this.send({ type: "flip", step }),
      palette: () => {
        if (!this.window.isDestroyed()) {
          this.window.webContents.focus();
          this.window.webContents.send("lab:palette");
        }
      },
    });
    this.quick = new QuickDeck(this.state, this.stage, lab);
    this.source = new SourceEngine(this.state, this.stage, lab, () =>
      this.emit(),
    );
    this.notes = new NotesRoom(
      window,
      this.state,
      this.stage,
      this.source,
      () => this.emit(),
      (action) => this.send({ type: "notes", action }),
      (s, file) => this.notify(s, file),
    );
    this.reviews = new ReviewBoard(this.state, this.stage, this.source, () =>
      this.emit(),
    );
    this.designs = new Designs(
      window,
      this.state,
      this.stage,
      this.source,
      this.reviews,
      this.notes,
      this.kept,
      this.lockBook,
      this.quick,
      this.projects,
      (t) => this.picked(t),
      (id) => this.choose(id),
      () => this.clearSelection(),
      (v) => this.notify(v),
      (action) => {
        void this.send({ type: "design", action });
      },
    );
    this.studio = new Studio(
      this.state,
      this.stage,
      lab,
      this.source,
      this.reviews,
      this.notes,
      this.lockBook,
      () => this.emit(),
      (msg, file) => this.notify(msg, file),
    );
    this.stage.changed = () => this.emit();
    this.pages = new Pages(
      this.state,
      this.stage,
      this.source,
      this.lockBook,
      this.quick,
      this.projects,
      this.notes,
      this.kept,
      this.studio,
      this.reviews,
      () => this.clearSelection(),
      () => this.emit(),
      (c) => this.send(c),
    );
    this.creator = new Creator(
      this.notes,
      this.adjusting,
      this.stage,
      this.lockBook,
      this.source,
      this.reviews,
      this.quick,
      this.projects,
      this.kept,
    );
    this.source.failure = (p, c, r) => this.studio.failed(p, c, r);
    this.source.archive = (project, candidate) =>
      this.kept.archive(
        project,
        this.state,
        candidate.card,
        this.source,
        candidate,
      );
  }
  bootstrap(): Bootstrap {
    return {
      methods,
      catalog: this.lab.catalog,
      knowledge: this.lab.knowledge,
      state: this.state,
    };
  }
  emit() {
    if (this.disposed || this.window.isDestroyed()) return;
    this.notes?.changed();
    this.onContextChange?.();
    this.window.webContents.send("lab:state", this.state);
  }
  notify(text: string, file?: string) {
    if (file) this.evidence = file;
    this.state.notice = {
      level: file ? "success" : "info",
      message: text,
      path: file,
    };
    this.emit();
  }
  error(text: string) {
    this.state.notice = { level: "error", message: text };
    this.state.picking = false;
    this.emit();
  }
  async connect() {
    if (this.state.connection.phase === "connecting") return;
    this.state.connection.phase = "connecting";
    this.state.connection.message = "连接本机 Codex…";
    this.emit();
    try {
      const status = await this.lab.client.discover();
      const models =
        status.phase === "online"
          ? (await this.lab.client.models()).models
          : [];
      this.state.connection = {
        phase: status.phase,
        message: status.message,
        projects: status.projects,
        account: status.account,
        models,
      };
    } catch (error) {
      this.state.connection = {
        phase: "error",
        message: /time.?out|timed out|超时/i.test(message(error))
          ? "Codex 网络连接超时，请重连"
          : "Codex 连接失败，请检查本机登录并重试",
        account: null,
        models: [],
        projects: [],
      };
    }
    this.emit();
  }
  start() {
    for (const value of process.argv.filter((arg) =>
      arg.startsWith("--register="),
    )) {
      try {
        this.projects.register(value.slice("--register=".length));
      } catch (error) {
        this.error(message(error));
      }
    }
    this.state.projects = this.projects.all;
    this.phaseTimer = setInterval(() => {
      if (this.server && !this.server.alive && this.state.server === "ready") {
        this.state.server = "error";
        this.error("预览服务已退出，请重新挂载");
      }
      if (
        this.state.connection.phase === "online" &&
        this.lab.client.get().phase === "offline"
      ) {
        this.state.connection = {
          phase: "offline",
          message: "Codex 已断开",
          projects: [],
          models: [],
          account: null,
        };
        this.emit();
      }
    }, 2000);
    void this.connect();
  }
  send(command: Command): Promise<void> {
    if (this.disposed) return Promise.resolve();
    if (
      this.qualityLocked &&
      !["bounds", "dismiss", "copy", "overlay", "theme"].includes(command.type)
    ) {
      this.notify("评审中，请先停止任务再操作项目");
      return Promise.resolve();
    }
    if (command.type === "overlay") {
      this.stage.setSuspended(command.open);
      return Promise.resolve();
    }
    if (command.type === "theme") {
      nativeTheme.themeSource = command.theme;
      try {
        writeJson(path.join(storage, "theme.json"), { theme: command.theme });
      } catch {
        /* ignore persistence failure */
      }
      if (!this.window.isDestroyed()) {
        this.window.setBackgroundColor(
          nativeTheme.shouldUseDarkColors ? "#111318" : "#f5f6f5",
        );
      }
      return Promise.resolve();
    }
    if (command.type === "studio" && command.action.op === "cancelAnalysis") {
      this.studio.cancel();
      return Promise.resolve();
    }
    if (command.type === "bounds") {
      this.stage.layout(command);
      return Promise.resolve();
    }
    if (command.type === "reconnect") return this.connect();
    const next = this.queue.then(async () => {
      if (!this.disposed) await this.handle(command);
    });
    this.queue = next
      .catch((error) => this.error(message(error)))
      .finally(() => this.emit());
    return this.queue;
  }
  private clearSelection() {
    resetSelection(this.state);
    this.quick.clear();
    this.lockBook.reset();
  }
  workingDirectory() {
    if (!this.state.active) throw Error("未挂载本机项目");
    return (
      this.source.active?.lease.dir ?? this.projects.byId(this.state.active).dir
    );
  }
  refreshFit() {
    this.compatible();
  }
  private compatible() {
    this.quick.refreshFit();
  }
  private async picked(target: Target) {
    if (!this.state.active) return;
    const project = this.projects.byId(this.state.active),
      current = this.state.current;
    await attachMeaning(project, this.workingDirectory(), target);
    if (project.id !== this.state.active || current !== this.state.current)
      return;
    this.state.picking = false;
    if (
      this.state.target &&
      this.state.target.selector !== target.selector &&
      this.source.active
    ) {
      this.state.references = [];
    }
    if (this.state.target?.selector !== target.selector) {
      this.state.methods = [];
      this.state.advice = "";
    }
    this.state.scope = undefined;
    this.state.unavailable = undefined;
    this.state.target = target;
    this.compatible();
    this.state.metrics = summary(
      await this.stage.selected.measure(
        checkFor(target, this.state.locks, this.state.properties),
      ),
    );
    this.state.notice = null;
    this.emit();
  }
  private async mount(project: Project) {
    this.state.server = "starting";
    this.emit();
    await this.stop(true);
    this.state.projects = this.projects.all;
    this.state.active = project.id;
    this.state.server = "starting";
    this.state.notice = null;
    this.emit();
    try {
      warmProject(project);
      this.reviews.restore(project);
      this.notes.mount(project);
      this.state.versions = this.kept.history(project);
      this.state.saved = this.kept.summary(project);
      const server = await PreviewServer.start(project);
      this.server = server;
      const host = await this.stage.add("original", server.url);
      this.state.url = server.url;
      this.stage.layout();
      await host.settle();
      await this.studio.mount(project);
      this.pages.mount(project);
      await this.pages.inherit(project);
      this.state.server = "ready";
      this.emit();
    } catch (error) {
      this.state.server = "error";
      await this.server?.stop();
      this.server = undefined;
      this.stage.reset();
      throw error;
    }
  }
  private async stop(replacing = false) {
    await this.pages.stop();
    await this.studio.close();
    this.designs.framing.stop();
    forgetScan();
    this.state.versions = [];
    this.invalidate();
    await this.clearParameters();
    await this.notes.leave();
    this.notes.reset();
    await this.source.dispose();
    this.reviews.discard();
    this.stage.reset();
    this.quick.clear();
    this.clearSelection();
    this.state.url = null;
    this.state.server = replacing ? "starting" : "offline";
    if (!replacing) this.state.active = null;
    this.state.history = [];
    this.emit();
    await this.server?.stop();
    this.server = undefined;
  }
  private async choose(id: string) {
    const card = this.state.cards.find((entry) => entry.id === id);
    if (this.state.current !== id) this.reviews.discard();
    if (id === "original") {
      await this.stage.get("original").clear();
      this.state.steps = [];
      this.state.current = id;
      this.stage.layout();
      const target = this.state.target;
      if (target)
        this.state.target = await this.stage.selected
          .pick(target.selector)
          .then((t) =>
            attachMeaning(
              this.projects.byId(this.state.active!),
              this.workingDirectory(),
              t,
            ),
          )
          .catch(() => target);
      this.state.metrics = target
        ? summary(
            await this.stage.selected.measure(
              checkFor(target, this.state.locks, this.state.properties),
            ),
          )
        : null;
    } else if (card?.track === "quick") await this.quick.show(card);
    else if (card?.track === "source") this.source.select(card);
    else throw Error("该版本尚未就绪");
  }
  private async handle(command: Command, batch?: Batch) {
    const s = this.state;
    if (
      s.studio.preview &&
      ![
        "studio",
        "dismiss",
        "screenshot",
        "copy",
        "viewport",
        "motion",
      ].includes(command.type)
    )
      this.studio.reset();
    if (s.framing) {
      this.designs.framing.stop();
      if (command.type === "escape") return;
    }
    if (
      [
        "mount",
        "reload",
        "stop",
        "discover",
        "directory",
        "select",
        "flip",
        "reopen",
        "design",
        "generate",
        "retry",
        "saveAdjustments",
        "commit",
        "undo",
      ].includes(command.type)
    )
      this.invalidate();
    if (
      Object.keys(s.adjustments).length &&
      ![
        "adjust",
        "saveAdjustments",
        "resetAdjustments",
        "locateTarget",
        "dismiss",
        "screenshot",
        "viewport",
        "motion",
        "copy",
      ].includes(command.type)
    ) {
      throw Error("请先保存或重置手调参数");
    }
    if (command.type !== "dismiss" && command.type !== "copy") s.notice = null;
    if (
      s.recording &&
      !(command.type === "studio" && command.action.op === "finish") &&
      !["record", "screenshot", "dismiss", "stop", "copy"].includes(
        command.type,
      )
    )
      throw Error("请先停止当前录屏");
    if (
      s.demo &&
      ![
        "reference",
        "motion",
        "dismiss",
        "copy",
        "screenshot",
        "viewport",
      ].includes(command.type)
    )
      this.endDemo();
    if (command.type === "studio") {
      if (s.board) await this.notes.leave();
      return this.studio.handle(command.action);
    }
    if (command.type === "notes") {
      if (command.action.op !== "batch")
        return this.notes.command(command.action);
      if (!s.active || s.connection.phase !== "online")
        throw Error("请先连接本机 Codex");
      if (s.cards.find((c) => c.id === s.current)?.track === "quick")
        throw Error("批量修改请先选择原版或源码候选");
      const proposal = await this.notes.batch(
        command.action.ids,
        command.action.revision,
      );
      const target = proposal.targets[0]!;
      await this.notes.leave();
      s.track = "source";
      await this.picked(target);
      const model =
        s.connection.models.find((m) => m.default) ?? s.connection.models[0];
      await this.handle(
        {
          type: "generate",
          tune: true,
          count: 1,
          intent:
            "根据选中意见和验收动作批量修改 " +
            [
              ...new Set(proposal.rows.map((row) => row.purpose ?? "样式")),
            ].join("、"),
          model: model?.id ?? "",
          effort: model?.levels.includes("low") ? "low" : "",
        },
        proposal,
      );
      return;
    }
    if (s.board && !["dismiss", "copy", "refresh"].includes(command.type))
      await this.notes.leave();
    switch (command.type) {
      case "diagnose": {
        if (
          !s.active ||
          s.server !== "ready" ||
          this.source.busy ||
          s.picking ||
          (s.track === "quick" && s.current !== "original")
        )
          throw Error("请先返回就绪的原版或源码版");
        if (s.connection.phase !== "online") throw Error("请先连接 Codex");
        this.invalidate();
        const signal = (this.analysis = new AbortController()).signal;
        s.diagnosis = { running: true, rows: [], tokens: 0 };
        void diagnose(
          this.stage.selected,
          this.lab,
          s,
          signal,
          () => this.emit(),
          this.workingDirectory(),
        )
          .catch((error) => {
            if (!signal.aborted && s.diagnosis)
              s.diagnosis.error = message(error).slice(0, 180);
          })
          .finally(() => {
            if (!signal.aborted && s.diagnosis) {
              s.diagnosis.running = false;
              this.emit();
            }
          });
        break;
      }
      case "stopDiagnosis":
        this.invalidate();
        break;
      case "finding": {
        const row = s.diagnosis?.rows[command.index];
        if (!row || this.source.busy) throw Error("请重新诊断");
        const host = this.stage.selected;
        const target = await host.pick(row.selector);
        if (target.selector !== row.selector)
          throw Error("目标已变化，请重新诊断");
        await host.reveal(row.selector);
        await this.picked(target);
        s.track = "source";
        s.methods = row.methods.filter(
          (key, i) =>
            !blocked(
              key,
              target,
              s.locks,
              s.properties,
              row.methods.slice(0, i),
            ),
        );
        s.references = row.refs.filter(
          (key) => !blocked(key, target, s.locks, s.properties, s.methods),
        );
        s.advice = row.suggestion.replace(/[。\s]+$/, "") + "。" + row.avoid;
        break;
      }
      case "method": {
        if (!s.target || !methods.some((m) => m.id === command.id))
          throw Error("请先选择部件与有效方法");
        const problem = blocked(
          command.id,
          s.target,
          s.locks,
          s.properties,
          s.methods,
        );
        if (problem && !s.methods.includes(command.id)) throw Error(problem);
        if (s.methods.includes(command.id))
          s.methods = s.methods.filter((id) => id !== command.id);
        else if (s.methods.length < 6) s.methods = [...s.methods, command.id];
        else throw Error("每轮最多选 6 个方法");
        break;
      }
      case "adjust": {
        if (
          !s.target ||
          s.track !== "source" ||
          this.source.busy ||
          s.picking ||
          s.locks.some((lock) => lock.selector === s.target?.selector)
        )
          throw Error("请先选择未锁定的源码部件");
        if (!Object.keys(s.adjustments).length) {
          if (
            (await this.stage.selected.pick(s.target.selector)).selector !==
            s.target.selector
          )
            throw Error("请重新拾取");
          this.reviews.discard();
          this.invalidate();
        }
        await this.adjusting.update(
          this.stage.selected,
          s.target.selector,
          command.values,
        );
        s.adjustments = command.values;
        break;
      }
      case "resetAdjustments":
        await this.clearParameters();
        break;
      case "endDemo":
        break;
      case "demo":
        this.demo = await openDemo(
          command.id,
          s,
          this.lab,
          this.stage,
          this.source.busy,
          (text) => this.notify(text),
        );
        break;
      case "directory": {
        const choice = await dialog.showOpenDialog(this.window, {
          title: "打开可信的本机前端目录",
          properties: ["openDirectory"],
        });
        if (!choice.canceled && choice.filePaths[0])
          await this.mount(this.projects.register(choice.filePaths[0]));
        break;
      }
      case "discover": {
        const dir = s.connection.projects.find((row) => row.id === command.id)
          ?.roots[command.index];
        if (!dir) throw Error("项目清单已更新，请重新选择");
        await this.mount(this.projects.register(dir));
        break;
      }
      case "route":
        this.invalidate();
        return this.pages.open(command.route);
      case "goBack":
        return this.pages.hop(-1);
      case "goForward":
        return this.pages.hop(1);
      case "align":
        s.linkViews = true;
        this.stage.sync();
        return;
      case "linkViews":
        s.linkViews = !s.linkViews;
        this.stage.sync();
        return;
      case "mount": {
        if (
          s.active === command.id &&
          s.server === "ready" &&
          command.route &&
          command.route !== this.projects.byId(command.id).route
        )
          return this.pages.open(command.route);
        const row = this.projects.byId(command.id);
        await this.mount(
          this.projects.register(row.dir, command.route ?? row.route),
        );
        break;
      }
      case "reload": {
        if (!s.active) throw Error("请先打开项目");
        await this.mount(this.projects.byId(s.active));
        break;
      }
      case "stop":
        await this.stop();
        break;
      case "refresh":
        this.projects.refresh();
        if (s.active)
          s.versions = this.kept.history(this.projects.byId(s.active));
        s.projects = this.projects.all;
        break;
      case "clearTarget":
        s.scope = undefined;
        s.target = null;
        s.metrics = null;
        s.compatible = [];
        break;
      case "locateTarget":
        if (!s.target || s.server !== "ready") throw Error("请先拾取部件");
        await this.stage.selected.reveal(s.target.selector);
        break;
      case "parent": {
        if (
          !s.target?.parentGroups.some((group) => group.selector === command.id)
        )
          throw Error("找不到所在分组");
        await this.picked(await this.stage.selected.pick(command.id));
        await this.stage.selected.reveal(command.id);
        break;
      }
      case "pick":
        if (s.picking) {
          await this.stage.selected.cancelInspect();
          break;
        }
        await this.stage.selected.startInspect();
        s.picking = true;
        break;
      case "escape":
        await this.stage.selected.cancelInspect();
        s.picking = false;
        break;
      case "viewport":
        s.viewport = command.width;
        this.stage.layout();
        break;
      case "compare":
        await this.stage.toggleCompare();
        break;
      case "compareTo":
        this.stage.compareTo(command.id);
        break;
      case "motion":
        await this.stage.media(command.mode);
        s.motion = command.mode;
        break;
      case "lock": {
        if (s.unavailable) throw Error(s.unavailable);
        this.reviews.discard();
        if (!s.target) throw Error("先拾取要锁定的部件");
        if (s.locks.some((item) => item.selector === s.target?.selector))
          this.lockBook.forget(s.target.selector);
        else if (s.locks.length < 12)
          await this.lockBook.remember(this.stage.selected, s.target);
        else throw Error("最多同时保护 12 个部件");
        this.compatible();
        break;
      }
      case "unlock":
        this.reviews.discard();
        this.lockBook.forget(command.id);
        this.compatible();
        break;
      case "property":
        this.reviews.discard();
        s.properties = s.properties.includes(command.property)
          ? s.properties.filter((item) => item !== command.property)
          : [...s.properties, command.property];
        this.compatible();
        break;
      case "reference": {
        const reference = this.lab.catalog.find(
          (entry) => entry.id === command.id,
        );
        if (!reference) throw Error("组件已失效");
        const problem =
          s.target &&
          blocked(command.id, s.target, s.locks, s.properties, s.methods);
        if (problem && !s.references.includes(command.id)) throw Error(problem);
        if (s.references.includes(command.id))
          s.references = s.references.filter((id) => id !== command.id);
        else {
          if (s.track === "quick" && !s.compatible.includes(command.id)) {
            s.track = "source";
            s.references = [];
            this.notify("此组件需要源码迁移，已切换到源码抽卡");
          }
          s.references = [command.id, ...s.references].slice(0, 3);
        }
        break;
      }
      case "track":
        s.track = command.track;
        if (s.track === "quick")
          s.references = s.references.filter((ref) =>
            s.compatible.includes(ref),
          );
        break;
      case "saveAdjustments":
      case "generate":
        return this.creator.run(
          s,
          command.type === "generate" ? command : { type: "saveAdjustments" },
          batch,
        );
      case "prepare":
        this.reviews.prepare();
        break;
      case "verify":
        await this.reviews.verify();
        break;
      case "commit":
      case "undo": {
        if (!s.active) throw Error("请先打开项目");
        const mounted = this.projects.byId(s.active);
        if (command.type === "commit") {
          this.notes.guard();
          this.notes.committed(this.reviews.commit(command.id));
        } else this.reviews.undo();
        const outcome =
          command.type === "commit" ? "已写回" : "已回滚，源码摘要已核对";
        s.server = "starting";
        this.notify(outcome + "，正在重开宿主…");
        try {
          await this.mount(this.projects.register(mounted.dir, mounted.route));
        } catch (error) {
          throw Error(outcome + "，重开预览失败 · " + message(error));
        }
        this.notify(outcome + " · 已重新加载宿主");
        break;
      }
      case "cancel":
        await this.source.cancel();
        break;
      case "retry":
        if (s.active) await this.source.retry(this.projects.byId(s.active));
        break;
      case "select":
        await this.choose(command.id);
        break;
      case "flip": {
        const ids = [
          "original",
          ...s.cards
            .filter((row) => row.stage === "ready")
            .map((row) => row.id),
        ];
        if (ids.length > 1)
          await this.choose(
            ids[
              (Math.max(0, ids.indexOf(s.current)) +
                command.step +
                ids.length) %
                ids.length
            ]!,
          );
        break;
      }
      case "pin": {
        const card = s.cards.find(
          (row) => row.id === s.current && row.stage === "ready",
        );
        if (!card) throw Error("请先选择通过预检的候选");
        const project = this.projects.byId(s.active!);
        this.kept.save(project, s, card, this.source);
        s.saved = this.kept.summary(project);
        s.kept = card.id;
        this.notify("已留用「" + card.name + "」，宿主文件尚未更改");
        break;
      }
      case "reopen":
        await this.designs.handle({ op: "reopen" });
        break;
      case "design":
        await this.designs.handle(command.action);
        break;
      case "record":
        await this.studio.toggleRecorder();
        break;
      case "screenshot":
        this.notify("已保存 PNG 截图", await screenshot(this.stage.selected));
        break;
      case "copy": {
        if (command.kind !== "evidence") {
          const current = this.source.active;
          if (
            !current?.card.manifest ||
            !current.card.tree ||
            current.card.stage !== "ready"
          )
            throw Error("请先选中源码候选");
          current.lease.inspect();
          const { manifest, tree } = current.card;
          const text =
            command.kind === "handoff"
              ? [
                  "继续 UI Lab 设计候选「" + current.card.name + "」",
                  "隔离工作树 " + tree,
                  "冻结清单 " + manifest,
                  "仅在候选中编辑受选部件，保留业务事件。请回到 UI Lab 重新审查差异。",
                ].join("\n")
              : command.kind === "tree"
                ? tree
                : manifest;
          current.lease.retain();
          clipboard.writeText(text);
          this.notify("已复制，退出后将保留该工作树");
          break;
        }
        if (!this.evidence || !fs.existsSync(this.evidence))
          throw Error("暂无可复制的记录");
        clipboard.writeText(this.evidence);
        this.notify("路径已复制");
        break;
      }
      case "dismiss":
        s.notice = null;
        break;
      default:
        throw Error("当前没有待处理的源码任务");
    }
  }
  async dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.studio.cancel();
    this.designs.framing.stop();
    await this.notes.leave();
    this.invalidate();
    clearInterval(this.phaseTimer);
    await this.source.cancel();
    this.lab.client.disconnect();
    if (!this.state.recording) this.stage.reset();
    await this.queue;
    if (this.demo) this.endDemo();
    await this.stop();
  }
}
