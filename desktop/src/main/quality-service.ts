import path from "node:path";
import fs from "node:fs";
import { shell } from "electron";
import {
  briefSchema,
  newBrief,
  type LoopRun,
  type QualityAction,
  type QualityState,
  type VisualBrief,
} from "../shared/quality";
import type { Controller } from "./controller";
import { writeJson, sha, message } from "./paths";
import {
  captureReview,
  currentVersion,
  folder,
  qualityRoot,
  readFrame,
} from "./quality-capture";
import {
  ready,
  createRun,
  iterate,
  manualFix,
  verifyContext,
  persist,
  finish,
} from "./quality-loop";
import { ReadonlyMcp } from "./readonly-mcp";
import type { EvidenceGraph } from "./evidence-graph";
import { checkText } from "./notes-store";

type Book = { brief: VisualBrief; history: QualityState["history"] };
export class QualityService {
  readonly mcp: ReadonlyMcp;
  private run?: LoopRun;
  private busy?: AbortController;
  private work?: Promise<void>;
  private approved?: string;
  private status = "就绪";
  private error?: string;
  private tokens = 0;
  private key = "";
  private book: Book = { brief: newBrief(), history: [] };
  constructor(
    private app: Controller,
    graph: EvidenceGraph,
  ) {
    this.mcp = new ReadonlyMcp(app, graph);
  }
  changed() {
    this.mcp.refresh();
    if (
      this.busy &&
      this.run &&
      (this.app.state.active !== this.run.project ||
        this.app.projects.byId(this.run.project).route !== this.run.route)
    )
      this.busy.abort();
  }
  private scope() {
    const s = this.app.state;
    const route = s.active ? this.app.projects.byId(s.active).route : "";
    const key = sha(JSON.stringify([s.active, route]));
    if (!this.busy && this.key !== key) {
      this.key = key;
      this.status = "就绪";
      this.run = undefined;
      this.approved = undefined;
      this.error = undefined;
      this.tokens = 0;
      this.book = { brief: newBrief(), history: [] };
      const file = this.file();
      if (fs.existsSync(file) && fs.realpathSync(file) === file) {
        const data = JSON.parse(fs.readFileSync(file, "utf8"));
        this.book = {
          brief: briefSchema.parse(data.brief),
          history: data.history.slice(0, 50),
        };
      }
    }
  }
  private file() {
    return path.join(qualityRoot, "books", this.key + ".json");
  }
  private save() {
    const r = this.run;
    if (r)
      this.book.history = [
        {
          id: r.id,
          created: r.created,
          task: r.brief.task,
          count: r.rounds.length,
          stop: r.stop,
        },
        ...this.book.history.filter((h) => h.id !== r.id),
      ].slice(0, 50);
    writeJson(this.file(), this.book);
  }
  private view(): QualityState {
    return {
      busy: !!this.busy,
      canReview:
        !!this.run &&
        this.approved === this.run.id &&
        this.run.rounds.at(-1)?.version === currentVersion(this.app),
      status: this.status,
      error: this.error,
      tokens: this.tokens,
      history: this.book.history,
      brief: this.book.brief,
      run: this.run,
      controller: this.key,
      mcp: this.mcp.status(),
    };
  }
  private current(id: string) {
    const r = this.run;
    if (
      !r ||
      r.id !== id ||
      this.app.state.active !== r.project ||
      this.app.projects.byId(r.project).route !== r.route
    )
      throw Error("评审与当前项目或页面不符");
    return r;
  }
  still(id: string, round: string, frame: string) {
    return readFrame(this.current(id), round, frame);
  }
  private start(work: (signal: AbortSignal) => Promise<void>) {
    const abort = new AbortController();
    this.busy = abort;
    this.app.qualityLocked = true;
    this.error = undefined;
    this.tokens = 0;
    this.work = work(abort.signal)
      .catch((e) => {
        this.error = abort.signal.aborted ? "已停止，未写回" : message(e);
        this.status = "已停止";
        if (this.run && !this.run.end)
          finish(
            this.run,
            abort.signal.aborted ? "cancelled" : "failed",
            this.error,
          );
      })
      .finally(() => {
        this.busy = undefined;
        this.app.qualityLocked = false;
        this.save();
        this.app.emit();
      });
  }
  private stop() {
    this.busy?.abort();
    if (this.busy) {
      this.status = "正在停止";
      void this.app.source.cancel();
    }
  }
  async close() {
    this.stop();
    this.mcp.close();
    await this.work;
  }
  async handle(a: QualityAction) {
    this.scope();
    if (a.op === "status") return this.view();
    if (a.op === "stop") {
      this.stop();
      return this.view();
    }
    if (a.op === "disable") {
      this.mcp.close();
      return this.view();
    }
    if (a.op === "copy") {
      this.mcp.copy(a.format);
      return this.view();
    }
    if (this.busy) throw Error("评审任务运行中");
    this.error = undefined;
    if (a.op === "enable") {
      await this.mcp.enable(a.source);
      return this.view();
    }
    if (a.op === "open") {
      if (!this.book.history.some((x) => x.id === a.run))
        throw Error("不属于当前项目");
      const file = path.join(folder(a.run), "run.json");
      if (fs.realpathSync(file) !== file) throw Error("评审记录路径无效");
      const r = JSON.parse(fs.readFileSync(file, "utf8")) as LoopRun;
      if (
        r.id !== a.run ||
        r.project !== this.app.state.active ||
        r.route !== this.app.projects.byId(r.project).route ||
        r.briefId !== sha(JSON.stringify(r.brief))
      )
        throw Error("评审记录版本不符");
      this.run = r;
      this.approved = undefined;
      this.book.brief = r.brief;
      this.status = r.reason ?? "历史记录，重新送审前请采集当前画面";
      this.tokens = r.rounds.reduce(
        (v, k) => v + (k.critique?.tokens ?? 0) + (k.generation?.tokens ?? 0),
        0,
      );
      return this.view();
    }
    if (a.op === "export") {
      const run = this.current(a.run);
      shell.showItemInFolder(path.join(folder(run.id), "评审记录.md"));
      return this.view();
    }
    ready(this.app);
    if (a.op === "save" || a.op === "capture") {
      checkText(JSON.stringify(a.brief));
      this.book.brief = a.brief;
      this.save();
      if (a.op === "save") {
        this.status = "简报已保存";
        return this.view();
      }
      const r = createRun(this.app, a.brief);
      this.run = r;
      this.approved = undefined;
      this.status = "采集基线并遮蔽私密区域";
      this.start(async (signal) => {
        const frame = await captureReview(this.app, r, signal);
        signal.throwIfAborted();
        r.rounds.push(frame);
        persist(r);
        this.approved = r.id;
        this.status = "基线已采集，请核对画面";
      });
    } else if (a.op === "review") {
      const r = this.current(a.run);
      if (
        r.id !== this.approved ||
        !r.rounds.length ||
        (r.stop && !(r.stop === "review" && a.auto))
      )
        throw Error("请先重新采集本轮基线");
      if (this.app.state.connection.phase !== "online")
        throw Error("请连接本机 Codex");
      verifyContext(this.app, r, r.rounds.at(-1)!.version);
      if (a.auto) this.app.notes.guard();
      this.mcp.close();
      this.status = "等待独立视觉评审";
      delete r.end;
      delete r.stop;
      delete r.reason;
      this.start(async (signal) => {
        await iterate(this.app, r, a.auto, signal, (status, tokens) => {
          this.status = status;
          if (tokens !== undefined) this.tokens = tokens;
        });
        this.status = r.reason ?? "本轮已结束";
        if (["failed", "restore"].includes(r.stop ?? ""))
          this.error = this.status;
      });
    } else if (a.op === "focusFix") {
      const r = this.current(a.run),
        frame = r.rounds.find((v) => v.id === a.round);
      if (!frame?.critique?.issues[a.issue] || frame.rejected)
        throw Error("请选择未退回版本中的真实评审意见");
      this.app.notes.guard();
      if (this.app.state.connection.phase !== "online")
        throw Error("请先连接本机 Codex");
      verifyContext(this.app, r, frame.version);
      this.mcp.close();
      this.start(async (signal) => {
        const result = await manualFix(
          this.app,
          r,
          frame,
          a.issue,
          signal,
          (text) => (this.status = text),
        );
        this.tokens = result.tokens;
        this.status = "单项修正已复核 · 请在 Diff 中作决定，本次未发送画面";
      });
    } else if (a.op === "sendToNotes") {
      const r = this.current(a.run),
        row = r.rounds.find((f) => f.id === a.round);
      if (!row?.critique || row.version !== currentVersion(this.app))
        throw Error("请先恢复对应版本再将发现送到走查");
      verifyContext(this.app, r, row.version);
      const issueRows = [...new Set(a.issues)].map((index) => {
        const issue = row.critique!.issues[index];
        if (!issue) throw Error("发现已失效");
        const area = row.scope.find((z) => z.key === issue.area);
        if (!area) throw Error("区域已变化");
        const marker =
          r.id.slice(0, 8) + "/" + row.id.slice(0, 8) + "/" + (index + 1);
        const body = checkText(
          (
            "视觉评审 " +
            marker +
            " · " +
            issue.priority +
            " · " +
            issue.region +
            "\n" +
            issue.issue +
            "\n" +
            issue.impact +
            "\n建议 " +
            issue.change
          ).slice(0, 780),
        );
        return {
          index,
          target: area.selector,
          body,
          marker,
          expect: checkText(issue.verify.slice(0, 230)),
          image: readFrame(r, row.id, issue.frame),
        };
      });
      const notes = await this.app.notes.addCritique(issueRows);
      row.notes = [
        ...(row.notes ?? []).filter(
          (n) => !notes.some((k) => k.index === n.index),
        ),
        ...notes,
      ];
      persist(r);
      this.status = "已加入走查，默认未勾选";
      this.app.emit();
    }
    return this.view();
  }
}
