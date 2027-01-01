import { Recording } from "./recording";
import { clipboard } from "electron";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import {
  freshStudio,
  type StudioAction,
  type Feedback,
  type Clip,
} from "../shared/studio";
import type { State, Project } from "../shared/contracts";
import type { Stage } from "./stage";
import { KeptVersions } from "./kept";
import type { Lab } from "./lab";
import type { SourceEngine, Candidate } from "./source";
import type { NotesRoom } from "./notes-room";
import type { LockBook } from "./locks";
import type { ReviewBoard } from "./review";
import { assertClean } from "./trees";
import { mkdir, storage, writeJson } from "./paths";
import { checkPublic } from "./structure";
import { materials } from "./materials";
import { safeRoute } from "./projects";
import { resolveScope } from "./framing";
import { docs, validateTheme, verifyTheme } from "./system-theme";
import {
  captureStill,
  captureWebsite,
  frameUrl,
  importMedia,
  StudyRecording,
} from "./motion-study";
import { analyze, observed } from "./studio-analysis";
const preview = "studio-preview";
const now = () => new Date().toISOString();
export class Studio {
  private recorder?: Recording;
  async toggleRecorder() {
    if (this.studying) return this.finish();
    if (this.recorder) {
      const current = this.recorder;
      this.recorder = undefined;
      this.s.recording = false;
      this.notify("正在保存录屏…");
      const file = await current.stop();
      this.notify("已保存无损录屏与 MP4", file);
      return;
    }
    const recorder = new Recording(this.stage.selected, () => {
      if (this.recorder === recorder)
        void this.toggleRecorder().catch(() =>
          this.notify("录制结束，编码未完成"),
        );
    });
    await recorder.start();
    this.recorder = recorder;
    this.s.recording = true;
    this.notify("正在录制当前预览，最多两分钟");
  }
  private inserted?: string;
  private project?: Project;
  private abort?: AbortController;
  private recording?: StudyRecording;
  private pending?: Clip;
  constructor(
    private s: State,
    private stage: Stage,
    private lab: Lab,
    private source: SourceEngine,
    private reviews: ReviewBoard,
    private notes: NotesRoom,
    private locks: LockBook,
    private emit: () => void,
    private notify: (v: string, file?: string) => void,
  ) {}
  private get data() {
    return this.s.studio;
  }
  private file() {
    return path.join(storage, "studio", this.project!.id + ".json");
  }
  private save() {
    if (!this.project) return;
    const { themes, activeTheme, clips, clip, feedback } = this.data;
    writeJson(this.file(), { themes, activeTheme, clips, clip, feedback });
    this.refreshDraft();
  }
  refreshDraft() {
    const { activeTheme, themes, feedback } = this.data;
    const selected = themes.find((v) => v.name === activeTheme);
    if (!this.project || !selected) return;
    const active = this.source.active;
    const steps = active?.patch ? this.source.steps(active) : [];
    const refs = [...new Set(steps.flatMap((v) => v.refs))];
    const rules = [
      ...new Set(
        steps.flatMap((v) => [
          ...(v.methods ?? []),
          ...materials(v.refs, v.methods).provenance.rules.map((x) => x.id),
        ]),
      ),
    ];
    const body = docs(
      selected,
      feedback,
      this.project.route,
      active?.card.versionId ?? "原版",
      refs,
      rules,
    );
    const target = mkdir(
      path.join(storage, "studio", this.project.id, "current"),
    );
    for (const [name, value] of Object.entries(body)) {
      const file = path.join(target, name);
      mkdir(path.dirname(file));
      if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === value)
        continue;
      const out = file + "." + randomUUID();
      fs.writeFileSync(out, value, { flag: "wx", mode: 0o600 });
      fs.renameSync(out, file);
    }
    this.data.draft = target;
  }
  async mount(project: Project) {
    this.project = project;
    const file = this.file();
    this.s.studio = {
      ...freshStudio(),
      ...(fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {}),
    };
    if (this.pending) {
      this.add(this.pending);
      this.pending = undefined;
    }
    this.refreshDraft();
    await this.routes();
  }
  private async routes() {
    const addresses: string[] = await this.stage.selected.wc
      .executeJavaScriptInIsolatedWorld(1002, [
        {
          code: "Array.from(document.links).filter(a=>a.origin===location.origin&&!a.search&&!a.username&&!a.password).map(a=>a.pathname+a.hash).slice(0,160)",
        },
      ])
      .catch(() => []);
    this.data.routes = [
      ...new Set([
        this.project!.route,
        ...addresses.filter((route) => {
          try {
            return (
              !!safeRoute(route) &&
              !route.includes(".") &&
              route.length <= 260 &&
              !/logout|signout/i.test(route)
            );
          } catch {
            return false;
          }
        }),
      ]),
    ].slice(0, 48);
  }
  reset() {
    if (!this.data.preview && !this.stage.has(preview)) return;
    this.inserted = undefined;
    delete this.data.preview;
    delete this.data.previewTheme;
    this.stage.remove(preview);
    this.stage.layout();
  }
  cancel() {
    this.abort?.abort();
  }
  get studying() {
    return !!this.recording;
  }
  async close() {
    this.cancel();
    this.reset();
    if (this.recording) await this.finish();
    if (this.recorder) await this.toggleRecorder();
    this.project = undefined;
    this.s.studio = freshStudio();
  }
  private add(clip: Clip) {
    this.data.clips.unshift(clip);
    this.data.clip = clip.id;
    if (!this.project) this.pending = clip;
    this.save();
  }
  private async finish() {
    const player = this.recording;
    if (!player) throw Error("没有进行中的操作录制");
    this.recording = undefined;
    this.s.recording = false;
    this.data.busy = "正在处理脱敏帧";
    this.emit();
    try {
      const clip = await player.end();
      clip.route = this.project?.route;
      clip.target = this.s.target?.selector;
      clip.version =
        this.s.cards.find((c) => c.id === this.s.current)?.versionId ??
        this.s.appliedVersion;
      this.add(clip);
      this.notify("已保存实测时间轴和本机录屏", clip.source);
    } finally {
      delete this.data.busy;
    }
  }
  private clip(id: string) {
    const c = this.data.clips.find((c) => c.id === id);
    if (!c) throw Error("找不到此项目的素材");
    return c;
  }
  frame(id: string, index: number) {
    return frameUrl(this.clip(id), index);
  }
  recordDecision(
    record: import("../shared/knowledge").DecisionRecord,
    choice: string,
    reason: string,
  ) {
    if (!this.project) return;
    const d = record.decision;
    const run = "ddr/" + record.id;
    this.data.feedback = this.data.feedback.filter((row) => row.run !== run);
    this.learn({
      run,
      version: record.id,
      id: randomUUID(),
      kind: choice === "采纳" ? "采纳" : "放弃",
      label: record.title,
      reason: checkPublic(reason),
      time: now(),
      enabled: true,
      route: this.project.route,
      refs: d.chosen.filter((id) => this.lab.catalog.some((c) => c.id === id)),
      rules: [
        ...new Set([
          ...d.rules,
          ...d.chosen.filter(
            (id) => !this.lab.catalog.some((c) => c.id === id),
          ),
        ]),
      ],
    });
  }
  private learn(entry: Feedback) {
    this.data.feedback.push(entry);
    delete this.data.documents;
    this.save();
  }
  failed(project: Project, c: Candidate, reason: string) {
    if (this.project?.id !== project.id || !c.options || !reason) return;
    const opts = c.options;
    const rules = materials(opts.refs, opts.methods).provenance.rules.map(
      (v) => v.id,
    );
    const message = reason
      .replaceAll(project.dir, "当前项目")
      .replace(/\/Users\/[^\s]+/g, "本机路径")
      .slice(0, 260);
    this.learn({
      id: randomUUID(),
      run: c.card.id,
      time: now(),
      kind: "失败",
      label: c.card.name || "未通过的候选",
      reason: checkPublic(message),
      auto: true,
      enabled: false,
      route: project.route,
      refs: opts.refs,
      rules: [...new Set([...(opts.methods ?? []), ...rules])],
    });
  }
  async handle(a: StudioAction) {
    const s = this.s,
      data = this.data,
      p = this.project;
    if (a.op === "cancelAnalysis") {
      this.cancel();
      return;
    }
    if (a.op === "reset") {
      this.reset();
      return;
    }
    if (a.op === "finish")
      return this.recorder ? this.toggleRecorder() : this.finish();
    if (this.recording || s.recording) throw Error("请先结束录制");
    if (a.op === "file" || a.op === "site" || a.op === "shot") {
      data.busy = "正在读取参考画面";
      this.emit();
      try {
        if (a.op === "shot" && !p) throw Error("需要先挂载项目");
        const clip =
          a.op === "file"
            ? await importMedia(a.file, a.offset)
            : a.op === "site"
              ? await captureWebsite(
                  a.url,
                  p ? this.stage.selected : undefined,
                  this.stage,
                )
              : await captureStill(this.stage.selected);
        clip.route = p?.route;
        clip.version =
          s.cards.find((c) => c.id === s.current)?.versionId ??
          s.appliedVersion;
        this.add(clip);
        this.notify("已保存 " + clip.frames.length + " 帧，素材留在本机");
      } finally {
        delete data.busy;
      }
      return;
    }
    if (a.op === "clip" || a.op === "forgetClip") {
      this.clip(a.id);
      if (a.op === "clip") data.clip = a.id;
      else {
        data.clips = data.clips.filter((c) => c.id !== a.id);
        if (data.clip === a.id) data.clip = data.clips[0]?.id;
        if (this.pending?.id === a.id) this.pending = undefined;
      }
      this.save();
      return;
    }
    if (a.op === "comment" || a.op === "removeNote") {
      const c = this.clip(a.id);
      if (a.op === "comment") {
        if (!c.frames[a.index]) throw Error("选中的帧已失效");
        c.notes.push({
          id: randomUUID(),
          index: a.index,
          body: checkPublic(a.body),
        });
      } else c.notes = c.notes.filter((n) => n.id !== a.note);
      delete c.insight;
      this.save();
      return;
    }
    if (!p || s.server !== "ready" || s.active !== p.id)
      throw Error("请先打开项目");
    if (a.op === "feedback") {
      const v = s.versions.find((v) => v.id === a.version);
      if (!v) throw Error("该版本不属于当前路由");
      const details =
        this.source.active?.card.versionId === v.id
          ? this.source.steps(this.source.active)
          : [];
      const steps = details.length
        ? details
        : (new KeptVersions().open(p, v.id).choice.source?.steps ?? []);
      const refs = [...new Set(steps.flatMap((t) => t.refs))];
      const rules = [
        ...new Set(
          steps.flatMap((t) => [
            ...(t.methods ?? []),
            ...materials(t.refs, t.methods).provenance.rules.map((r) => r.id),
          ]),
        ),
      ];
      this.learn({
        id: randomUUID(),
        version: v.id,
        time: now(),
        label: v.name,
        kind: a.kind,
        reason: checkPublic(a.reason),
        enabled: true,
        route: p.route,
        refs,
        rules,
      });
      return;
    }
    if (a.op === "edit" || a.op === "enable" || a.op === "dropFeedback") {
      const row = data.feedback.find((v) => v.id === a.id);
      if (!row) throw Error("没有这条经验");
      if (a.op === "dropFeedback")
        data.feedback = data.feedback.filter((v) => v !== row);
      if (a.op === "edit") {
        row.reason = checkPublic(a.reason);
        row.kind = a.kind;
      }
      if (a.op === "enable") row.enabled = !row.enabled;
      delete data.documents;
      this.save();
      return;
    }
    if (this.source.busy || s.picking)
      throw Error("请先完成当前任务或退出拾取");
    if (a.op === "preview") {
      // Electron can place inserted author styles before the project's existing
      // managed theme. Increase specificity only on this transient preview.
      const css = validateTheme(a.value)
          .replaceAll(":root", ":root:root")
          .replace(/(^|\{\s*)(?:html )?body /gm, "$1:root:root body "),
        route = safeRoute(a.route);
      if (s.compare) throw Error("请先退出并排比较");
      if (data.preview === route && this.stage.has(preview)) {
        const current = this.stage.get(preview);
        const inserted = await current.wc.insertCSS(css);
        if (this.inserted) await current.wc.removeInsertedCSS(this.inserted);
        this.inserted = inserted;
        await current.settle();
        await verifyTheme(current, a.value);
        data.previewTheme = a.value;
        return;
      }
      this.reset();
      data.busy = "正在加载主题预览";
      this.emit();
      try {
        const url = new URL(route, this.stage.selected.site.origin);
        const view = await this.stage.add(preview, url.href);
        const actual = new URL(view.wc.getURL());
        if (actual.pathname + actual.hash !== route)
          throw Error("页面发生了跳转，无法预览此路由");
        this.inserted = await view.wc.insertCSS(css);
        await view.settle();
        await verifyTheme(view, a.value);
        data.preview = route;
        data.previewTheme = a.value;
        this.stage.layout();
      } catch (e) {
        this.reset();
        throw e;
      } finally {
        delete data.busy;
      }
      return;
    }
    if (a.op === "saveTheme") {
      validateTheme(a.value);
      data.themes = [
        a.value,
        ...data.themes.filter((v) => v.name !== a.value.name),
      ];
      data.activeTheme = a.value.name;
      delete data.documents;
      this.save();
      this.notify("主题已保存到本项目，可跨路由使用");
      return;
    }
    if (a.op === "tokens") {
      clipboard.writeText(validateTheme(a.value));
      this.notify("完整主题 CSS 已复制");
      return;
    }
    if (a.op === "start") {
      this.reset();
      if (s.compare) throw Error("请退出并排再录制");
      const rec = new StudyRecording(
        this.stage.selected,
        s.target?.selector ?? "",
        () => {
          if (this.recording === rec)
            void this.finish()
              .catch(() => this.notify("录制中断"))
              .finally(() => this.emit());
        },
      );
      await rec.start();
      this.recording = rec;
      s.recording = true;
      this.notify("正在采样，请在网页上操作");
      return;
    }
    if (a.op === "analyze") {
      this.reset();
      const c = this.clip(a.id);
      const controller = (this.abort = new AbortController());
      data.busy = "Codex 正在分析测量结果";
      this.emit();
      try {
        c.insight = await analyze(this.lab, s, c, a, controller.signal);
        this.save();
        this.notify("已关联动效词条、规则与组件");
      } finally {
        delete data.busy;
        this.abort = undefined;
      }
      return;
    }
    const parent = this.source.active;
    if (a.op === "publish" || a.op === "docs" || a.op === "export") {
      const steps = parent ? this.source.steps(parent) : [];
      const refs = [...new Set(steps.flatMap((v) => v.refs))];
      const rules = [
        ...new Set(
          steps.flatMap((v) => [
            ...(v.methods ?? []),
            ...materials(v.refs, v.methods).provenance.rules.map((x) => x.id),
          ]),
        ),
      ];
      const documents = docs(
        a.value,
        data.feedback,
        p.route,
        parent?.card.versionId ?? "原版",
        refs,
        rules,
      );
      data.documents = documents;
      if (a.op === "docs") return;
      if (a.op === "export") {
        const dir = mkdir(path.join(storage, "exports", p.id, randomUUID()));
        for (const [key, body] of Object.entries(documents)) {
          const file = path.join(dir, key);
          mkdir(path.dirname(file));
          fs.writeFileSync(file, body, { flag: "wx", mode: 0o600 });
        }
        data.lastExport = dir;
        this.notify("已导出主题、Design.md、Rules.md 与 Skill", dir);
        return;
      }
      this.reset();
      await this.guard(p);
      const view = this.stage.selected;
      const selector =
        s.target?.selector ??
        (await resolveScope(view, parent?.lease.dir ?? p.dir, p)).zones[0]!
          .selector;
      const target = await view.pick(selector);
      if (s.properties.length)
        throw Error("项目主题需调整全局属性，请解除属性锁或仅导出规范包");
      s.target = target;
      s.scope = undefined;
      s.track = "source";
      await this.source.generate(p, {
        projectId: p.id,
        route: p.route,
        target,
        selector,
        locks: s.locks,
        properties: s.properties,
        count: 1,
        model: "",
        effort: "",
        tune: true,
        refs: [],
        methods: [],
        intent: "发布主题与项目规范",
        system: { theme: a.value, documents },
      });
      return;
    }
    if (a.op === "create") {
      this.reset();
      await this.guard(p);
      const clip = this.clip(a.id),
        insight = clip.insight;
      if (
        !s.target ||
        !insight ||
        insight.target !== s.target.selector ||
        a.mode !== insight.mode ||
        a.intent !== insight.intent ||
        insight.range[0] !== a.start ||
        insight.range[1] !== a.end
      )
        throw Error("目标、意图或片段已变，请重新分析");
      if (
        !this.lab.catalog.some((c) => c.id === a.ref) ||
        a.rules.some((r) => !insight.rules.includes(r))
      )
        throw Error("请从实际参考与分析中选择");
      const model =
        s.connection.models.find((m) =>
          a.model ? m.id === a.model : m.default,
        ) ?? s.connection.models[0];
      const target = await this.stage.selected.pick(s.target.selector);
      if (target.selector !== s.target.selector) throw Error("请重新拾取部件");
      s.scope = undefined;
      s.track = "source";
      s.methods = a.rules;
      s.references = [a.ref];
      await this.source.generate(
        p,
        structuredClone({
          projectId: p.id,
          route: p.route,
          target,
          selector: target.selector,
          locks: s.locks,
          properties: s.properties,
          count: 1,
          model: model?.id ?? "",
          effort: model?.levels.includes("low") ? "low" : "",
          intent: a.mode + " · " + a.intent,
          refs: [a.ref],
          methods: a.rules,
          insight: {
            ...observed(clip, a),
            diagnosis: {
              observed: insight.observed,
              inferred: insight.inferred,
              steps: insight.steps,
              risks: insight.risks,
            },
          },
        }),
      );
    }
  }
  private async guard(p: Project) {
    if (this.s.cards.find((c) => c.id === this.s.current)?.track === "quick")
      throw Error("请先选择源码候选或原版");
    this.notes.guard();
    assertClean(p);
    await this.locks.check(this.stage.selected);
    this.reviews.discard();
  }
}
