import { warmPreview } from "./warm";
import { themePatch, verifyTheme } from "./system-theme";
import {decide,ensureFit} from "./decisions";
import {bindScan,attachMeaning} from "./scan-context";
import { enrich, experiences } from "./studio-analysis";
import { layoutRequest } from "./layout";
import { applyComposition } from "./composition";
import { applyBatch, batchRequest } from "./note-batch";
import { adjustmentCSS } from "./adjust";
import type { Reopened } from "./kept";
import type { Appearance } from "./host-view";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Card, Project, State, Task } from "../shared/contracts";
import type { Stage } from "./stage";
import type { Lab } from "./lab";
import { assertClean, CandidateTree } from "./trees";
import { checkPublic, locate, type Site } from "./structure";
import { materials, type Materials } from "./materials";
import { materialize, distinct, type Patch } from "./patch";
import { byIdScope } from "./scope";
import {
  buildRequest,
  requestReceipt,
  type Step,
  type DrawOptions,
  type TurnEvent,
} from "./brief";
import { PreviewServer } from "./preview-server";
import { captureLocks, inspectPair, typeCheckCandidate } from "./verify";
import { mkdir, storage, writeJson, message, sha } from "./paths";

export type Candidate = {
  appearance?: Appearance;
  options?: DrawOptions;
  visual?: string;
  correction?: string;
  card: Card;
  directory: string;
  lease: CandidateTree;
  server?: PreviewServer;
  patch?: Patch;
  manifestDigest?: string;
};
export type Round = {
  seed?: Record<string, string>;
  reopened?: Reopened;
  id: string;
  folder: string;
  base: string;
  opts: DrawOptions;
  project: Project;
  site: Site;
  sources: Materials;
  candidates: Candidate[];
  abort: AbortController;
  task: Task;
  history: string;
  priorCount: number;
  known: { name: string; fingerprint: string }[];
};
function distinguish(a: Appearance, b: Appearance) {
  const distance = (one: number[] | null, two: number[] | null) =>
    !one || !two
      ? 0
      : Math.hypot(
          ...one.map(
            (channel, index) =>
              (channel - (two[index] ?? 0)) * (index === 3 ? 255 : 1),
          ),
        );
  return (
    distance(a.color, b.color) >= 42 ||
    distance(a.background, b.background) >= 34 ||
    Math.abs(Math.min(32, a.radius) - Math.min(32, b.radius)) >= 5 ||
    [
      a.shadow !== b.shadow,
      a.weight !== b.weight,
      a.border !== b.border,
    ].filter(Boolean).length >= 2
  );
}
const alpha = (index: number) => String.fromCharCode(65 + index);
const label: Record<string, string> = {
  thread: "已建立会话",
  started: "正在编写源码",
  stream: "接收源码",
  usage: "用量更新",
  completed: "收到完整答复",
  interrupting: "正在中断",
  interrupted: "中断已确认",
  cancelled: "已取消",
  failed: "生成失败",
  reconnecting: "正在重连",
  error: "本机服务报告错误",
};
export class SourceEngine {
  round?: Round;
  failure?: (project: Project, candidate: Candidate, reason: string) => void;
  archive?: (project: Project, candidate: Candidate) => void;
  private running?: Promise<void>;
  private retryOptions?: DrawOptions;
  constructor(
    private state: State,
    private stage: Stage,
    private lab: Lab,
    private emit: () => void,
  ) {}
  async completed(){ await this.running }
  get busy() {
    return !!this.running;
  }
  get active() {
    return this.round?.candidates.find(
      (row) => row.card.id === this.state.current,
    );
  }
  private log(round: Round, line: string) {
    const when = new Date().toISOString();
    round.task.logs.push(when.slice(11, 19) + "  " + line);
    if (round.task.logs.length > 80) round.task.logs.shift();
    fs.appendFileSync(
      path.join(round.folder, "log.jsonl"),
      JSON.stringify({ when, line }) + "\n",
      { mode: 0o600 },
    );
    this.emit();
  }
  private async warm(round: Round, candidate: Candidate) {
    const server = await PreviewServer.start(
      round.project,
      candidate.lease.dir,
    );
    candidate.server = server;
    round.abort.signal.throwIfAborted();
    const view = await this.stage.add(candidate.card.id, server.url);
    await view.waitForTarget(round.opts.target.selector);
    return view;
  }
  private async produce(round: Round, candidate: Candidate, index: number) {
    const { card, directory, lease } = candidate;
    const { task, site, sources } = round;
    // Never share mutable layer ledgers between parallel candidates.
    const opts = (candidate.options = structuredClone(round.opts));
    opts.nodeId = round.reopened?.choice.id ?? card.id;
    opts.sourceDigest = sources.provenance.digest;
    if (opts.batch) opts.batch.correction = candidate.correction;
    const signal = round.abort.signal;
    const prefix = alpha(index) + " · ";
    const rawLog = path.join(directory, "codex.jsonl");
    const progress = (event: TurnEvent) => {
      if (
        signal.aborted &&
        !["interrupted", "cancelled", "interrupting"].includes(event.stage)
      )
        return;
      fs.appendFileSync(
        rawLog,
        JSON.stringify({ at: new Date().toISOString(), ...event }) + "\n",
        { mode: 0o600 },
      );
      card.thread = event.threadId;
      if (event.tokens != null) {
        task.tokens += Math.max(
          0,
          event.tokens - (usage.get(event.threadId) ?? 0),
        );
        usage.set(event.threadId, event.tokens);
      }
      if (event.stage === "stream" && Date.now() - lastLog < 4500) return;
      if (event.stage === "stream") lastLog = Date.now();
      this.log(
        round,
        prefix +
          (label[event.stage] ?? event.stage) +
          (event.chars ? " · " + event.chars + " 字符" : "") +
          (event.tokens ? " · " + event.tokens + " tokens" : ""),
      );
    };
    let lastLog = 0;
    const usage = new Map<string, number>();
    const start = warmPreview(async () => {
      signal.throwIfAborted();
      return this.warm(round, candidate).catch(async (error: unknown) => {
        signal.throwIfAborted();
        if (
          !candidate.server?.alive ||
          !message(error).includes("浏览器响应超时")
        )
          throw error;
        this.log(round, prefix + "预览响应超时，保留本次源码并重新连接页面");
        this.stage.remove(card.id);
        const fresh = await this.stage.add(card.id, candidate.server.url);
        await fresh.waitForTarget(opts.selector);
        return fresh;
      });
    });
    start.catch(() => {});
    try {
      const request =
        round.reopened ||
        opts.system ||
        opts.adjust ||
        opts.assembly ||
        opts.plan?.engine === "local"
          ? null
          : opts.plan
            ? layoutRequest(
                opts,
                sources,
                index,
                lease.dir,
                round.known.slice(-8).map((r) => r.name),
                candidate.correction,
              )
            : opts.batch
              ? batchRequest(opts, sources, lease.dir, lease.dir)
              : buildRequest(
                  opts,
                  site,
                  sources,
                  index,
                  lease.dir,
                  round.known.slice(-9).map((item) => item.name),
                  candidate.correction,
                );
      enrich(request, opts);
      card.decision=decide(request,opts,sources,site,round.base);
      const receipt = {
        correctionEvidence:opts.correctionEvidence,
        decision:card.decision,
        system: opts.system?.theme,
        study: opts.insight,
        experience: request ? opts.choices?.map((v) => v.id) : undefined,
        id: card.id,
        task: round.id,
        project: round.project.id,
        revision: round.base,
        branch: lease.branch,
        tree: lease.dir,
        target: {
          file: site.file,
          line: site.line,
          digest: site.digest,
          selector: opts.selector,
          role: opts.target.role,
          component: site.owner,
          hostImportant: site.important,
          stylesheet: site.styleFile,
        },
        protected: opts.locks.map((item) => item.selector),
        locks: opts.properties,
        route: opts.route,
        steps: opts.steps,
        parent: opts.parentId,
        scope: opts.plan?.kind,
        amount: opts.plan?.amount,
        engine: opts.plan?.engine,
        imported: opts.assembly?.sources,
        areas: opts.rangeSelectors,
        feedback: opts.batch,
        tune: opts.tune,
        adjust: opts.adjust,
        advice: opts.advice,
        sources: sources.provenance,
        request: request ? requestReceipt(request) : null,
        reopened: round.reopened?.choice.id,
        model: opts.model,
        effort: opts.effort,
        created: new Date().toISOString(),
        direction: index + 1,
      };
      writeJson(card.manifest!, receipt);
      candidate.manifestDigest = sha(fs.readFileSync(card.manifest!));
      card.stage = "writing";
      this.log(round, prefix + "已锁定 " + site.file + " · " + site.owner);
      let patch: Patch;
      const initialBatch = new Map<string, string | null>();
      if (round.reopened) {
        patch = round.reopened.patch;
        card.thread = round.reopened.choice.source?.thread;
        this.log(round, "正在复核本机留用源码，未请求模型");
      } else if (opts.plan || opts.assembly) {
        const result = request
          ? await this.lab.client.generate(request, signal, progress)
          : undefined;
        if (result) {
          writeJson(path.join(directory, "run.json"), {
            threadId: result.threadId,
            turnId: result.turnId,
            model: result.model,
            tokens: usage.get(result.threadId) ?? null,
          });
          writeJson(path.join(directory, "proposal.json"), result.content);
        } else
          this.log(
            round,
            prefix +
              (opts.assembly ? "从已验收源码组合" : "按页面结构本地排版") +
              "，不调用模型",
          );
        const live = await start;
        signal.throwIfAborted();
        if (opts.plan)
          for (const selector of opts.rangeSelectors ?? []) {
            const mark = await live.measure({
              selector,
              parts: [],
              locks: [],
              protectedTargets: [],
            });
            const zone = opts.plan.zones.find((z) => z.selector === selector);
            if (zone)
              zone.fragile = mark.ratios.some(
                (r) => r.ratio !== null && r.ratio < 5.4,
              );
            initialBatch.set(selector, mark.appearance);
          }
        patch = applyComposition(
          lease,
          opts,
          index,
          round.priorCount,
          result?.content,
        );
        patch.files = { ...round.seed, ...patch.files };
      } else if (opts.system) {
        patch = themePatch(lease.dir, site, opts);
        patch.files = { ...round.seed, ...patch.files };
        this.log(round, prefix + "正在编译主题与项目规范");
      } else if (opts.adjust) {
        const css = adjustmentCSS(
          '[data-uil-scope="' + byIdScope(opts) + '"]',
          opts.adjust,
        );
        patch = materialize(lease.dir, site, opts, {
          name: "手调参数",
          summary: "本机调整 · " + Object.keys(opts.adjust).length + " 项",
          css,
        });
        patch.files = { ...round.seed, ...patch.files };
        writeJson(path.join(directory, "adjustments.json"), opts.adjust);
        this.log(round, "已从参数生成局部样式，未请求模型");
      } else {
        if (!request) throw Error("缺少生成请求");
        const result = await this.lab.client.generate(
          request,
          signal,
          progress,
        );
        signal.throwIfAborted();
        writeJson(path.join(directory, "run.json"), {
          threadId: result.threadId,
          turnId: result.turnId,
          model: result.model,
          tokens: usage.get(result.threadId) ?? null,
        });
        if (opts.batch) {
          const view = await start;
          for (const target of opts.batch.targets) {
            const mark = await view.measure({
              selector: target.selector,
              parts: [],
              locks: [],
              protectedTargets: [],
            });
            if (
              !opts.batch.rows.some(
                (p) =>
                  p.pin.target === target.selector &&
                  p.purpose &&
                  p.purpose !== "样式",
              )
            )
              initialBatch.set(target.selector, mark.appearance);
          }
          signal.throwIfAborted();
          patch = applyBatch(lease, opts, sources, result.content);
          writeJson(path.join(directory, "batch.json"), opts.batch);
        } else patch = materialize(lease.dir, site, opts, result.content);
        patch.files = { ...round.seed, ...patch.files };
        writeJson(path.join(directory, "proposal.json"), result.content);
      }
      if (Object.keys(patch.files).length > 16)
        throw Error("累计修改超过 16 个文件，请分批审查");
      writeJson(path.join(directory, "validation.json"), {
        accepted: true,
        fingerprint: patch.fingerprint,
        properties: patch.properties.size,
      });
      // A CDP timeout during parallel startup must not discard a completed turn.
      const view = await start;
      signal.throwIfAborted();
      const probe = {
        selector: opts.selector,
        locks: [],
        parts: [],
        protectedTargets: [],
      };
      const initial =
        opts.tune && !round.reopened && !opts.assembly
          ? (initialBatch.get(opts.selector) ??
            (await view.measure(probe)).appearance)
          : null;
      const others = round.candidates.flatMap((row) =>
        row.patch && !["blocked", "error"].includes(row.card.stage)
          ? [row.patch]
          : [],
      );
      if (
        !round.reopened &&
        ((!opts.system &&
          !opts.adjust &&
          !opts.assembly &&
          round.known.some((row) => row.fingerprint === patch.fingerprint)) ||
          !distinct(patch, others, opts.tune ? 1 : 2))
      )
        throw Error("与历史方案重复或同批差异不足，请重试");
      candidate.patch = patch;
      card.stage = "checking";
      card.name = patch.name;
      card.summary = patch.summary;
      this.log(round, prefix + "校验源码并启动热更新");
      assertClean(round.project, round.base);
      lease.inspect();
      lease.write(patch.files);
      lease.inspect();
      const hot = await view.waitForChange(byIdScope(opts), patch.revision);
      if (!hot) {
        view.wc.reloadIgnoringCache();
        if (!(await view.waitForChange(byIdScope(opts), patch.revision, 32000)))
          throw Error("页面未加载新组件，请检查编译与交互代码");
      }
      if (opts.system) await verifyTheme(view, opts.system.theme);
      if (opts.tune && !round.reopened && !opts.assembly) {
        await view.settle();
        for (const [selector, prior] of initialBatch) {
          const mark = await view.measure({ ...probe, selector });
          if (!mark.appearance || mark.appearance === prior)
            throw Error("目标未发生可测变化 · " + selector);
        }
        const visual = (await view.measure(probe)).appearance;
        if (
          !visual ||
          (visual === initial &&
            !opts.batch?.rows.some(
              (p) =>
                p.pin.target === opts.selector &&
                p.purpose &&
                p.purpose !== "样式",
            ))
        )
          throw Error("微调未改变实测外观，请检查目标或样式优先级");
        if (!opts.plan && round.candidates.some((row) => row.visual === visual))
          throw Error("同批微调外观重复");
        candidate.visual = visual;
      }
      writeJson(path.join(directory, "changes.json"), {
        files: lease.hashes,
        stylesheet: patch.revision,
        hmr: hot,
        fingerprint: patch.fingerprint,
        name: patch.name,
        summary: patch.summary,
      });
      signal.throwIfAborted();
      await typeCheckCandidate(lease.dir, site.file, directory);
      const key = "preflight-" + card.id;
      this.log(round, prefix + "对照原版检查控件、锁和对比度");
      try {
        const base = await this.stage.add(
          key,
          this.stage.get("original").site.href,
        );
        card.audit = await inspectPair(
          base,
          view,
          opts,
          path.join(directory, "preflight"),
          this.state.motion,
          false,
          patch.revision,
        );
      } finally {
        this.stage.remove(key);
      }
      signal.throwIfAborted();
      const issues = [
        ...new Set(card.audit.flatMap((result) => result.issues)),
      ];
      if (issues.length) {
        card.stage = "blocked";
        throw Error(issues.join("、"));
      }
      assertClean(round.project, round.base);
      lease.inspect();
      const appearance = (
        await view.measure({
          selector: opts.selector,
          parts: [],
          protectedTargets: [],
          locks: [],
        })
      ).selectedStyle;
      if (appearance) {
        writeJson(path.join(directory, "selection.json"), appearance);
        if (
          !opts.tune &&
          opts.refs.includes("tabs/rb-rubber-segment") &&
          round.candidates.some(
            (row) =>
              row.card.stage === "ready" &&
              row.appearance &&
              !distinguish(appearance, row.appearance),
          )
        )
          throw Error("选中态实测差异过小，请调整表面亮度、边线或轮廓");
        candidate.appearance = appearance;
      }
      if (
        round.candidates.some(
          (row) => row.card.stage === "ready" && row.card.name === card.name,
        )
      )
        card.name = card.name + " · " + alpha(index);
      this.archive?.(round.project, candidate);
      card.stage = "ready";
      if (round.reopened) {
        if (round.reopened.pinned) this.state.kept = card.id;
      } else
        round.known.push({ name: card.name, fingerprint: patch.fingerprint });
      writeJson(round.history, round.known.slice(-60));
      if (
        this.state.current === "original" &&
        round.candidates.filter((row) => row.card.stage === "ready").length ===
          1
      )
        this.select(card);
      this.log(round, prefix + "预检通过，已可比较");
    } catch (error) {
      if (signal.aborted) card.stage = "cancelled";
      else if (card.stage !== "blocked") card.stage = "error";
      const detail = signal.aborted ? "已取消" : message(error).slice(0, 200);
      card.reason = detail;
      if (!signal.aborted && !round.reopened) {
        try {
          this.failure?.(round.project, candidate, detail);
        } catch {
          this.log(round, "未能保存失败经验");
        }
      }
      writeJson(path.join(directory, "failure.json"), {
        stage: card.stage,
        reason: detail,
        threadId: card.thread,
      });
      this.log(round, prefix + detail);
      await start.catch(() => {});
      this.stage.remove(card.id);
      await candidate.server?.stop();
      candidate.server = undefined;
      lease.cleanup();
    } finally {
      task.done++;
      task.phase = "已处理 " + task.done + " / " + task.count;
      writeJson(path.join(directory, "status.json"), card);
      this.emit();
    }
  }
  steps(candidate: Candidate): Step[] {
    const round = this.round!;
    const opts = candidate.options ?? round.opts;
    return [
      ...(opts.steps ?? []),
      {
        selector: opts.selector,
        scope: byIdScope(opts),
        revision: candidate.patch!.revision,
        name: candidate.card.name,
        refs: opts.refs,
        methods: opts.methods,
        digest: round.sources.provenance.digest,
      },
    ];
  }
  select(card: Card) {
    const candidate = this.round?.candidates.find(
      (row) => row.card.id === card.id,
    );
    if (
      card.stage !== "ready" ||
      !candidate?.server?.alive ||
      !this.stage.has(card.id)
    )
      throw Error("候选未就绪或预览已停止");
    this.state.steps = this.steps(candidate).map((s) => s.name);
    this.stage
      .get(card.id)
      .watchActions(this.steps(candidate).map((step) => step.selector));
    this.state.current = card.id;
    const target = this.state.target;
    if (target)
      void this.stage
        .get(card.id)
        .pick(target.selector)
        .then(live=>this.round?attachMeaning(this.round.project,candidate.lease.dir,live):live)
        .then((live) => {
          if (
            this.state.current === card.id &&
            this.state.target === target &&
            live.selector === target.selector &&
            !Object.keys(this.state.adjustments).length
          ) {
            this.state.target = live;
            this.emit();
          }
        })
        .catch(() => {
          /* A different selection can disappear across branches. */
        });
    this.state.metrics =
      card.audit.find((entry) => entry.mode === this.state.motion) ?? null;
    this.stage.layout();
    this.emit();
  }
  async generate(
    project: Project,
    opts: DrawOptions,
    previous?: Round,
    reopened?: Reopened,
  ) {
    if (this.running) throw Error("已有生成任务进行中");
    if (
      !reopened &&
      !opts.system &&
      !opts.adjust &&
      !opts.assembly &&
      opts.plan?.engine !== "local" &&
      this.state.connection.phase !== "online"
    )
      throw Error("请先连接本机 Codex");
    if (
      opts.tune &&
      !reopened &&
      !opts.plan &&
      !opts.assembly &&
      !opts.intent.trim()
    )
      throw Error("请输入微调要求");
    if ((!opts.assembly && !opts.tune && !opts.refs.length) || !opts.target)
      throw Error("请选择部件和参考组件");
    const model = this.state.connection.models.find((row) =>
      opts.model ? row.id === opts.model : row.default,
    );
    if (opts.model && !model) throw Error("请选择本机支持的模型");
    if (opts.effort && !model?.levels.includes(opts.effort))
      throw Error("不支持此推理强度");
    if (
      opts.locks.some(
        (item) =>
          item.selector === opts.selector ||
          item.inside.includes(opts.selector),
      )
    )
      throw Error("所选部件已锁定");
    checkPublic(opts.intent);

    if (
      !opts.tune &&
      opts.refs.includes("tabs/rb-rubber-segment") &&
      opts.target.groupKind !== "segments" &&
      opts.target.role !== "methods"
    )
      throw Error("弹性拖选需要互斥选项组，请先点击“选择所在分组”");
    const base = assertClean(project);
    const parent = previous || reopened ? undefined : this.active;
    if (parent) {
      if (
        this.round?.base !== base ||
        this.round.project.id !== project.id ||
        this.round.opts.route !== opts.route
      )
        throw Error("上一轮基线已改变");
      parent.lease.inspect();
      opts.steps = this.steps(parent);
    }
    if (!previous) {
      opts.parentId = reopened
        ? (reopened.choice.parent ?? null)
        : (parent?.card.versionId ?? this.state.appliedVersion ?? null);
      opts.recipes = structuredClone(
        opts.assembly
          ? []
          : (reopened?.choice.source?.recipes ??
              parent?.options?.recipes ??
              []),
      );
      opts.portable = opts.assembly
        ? true
        : reopened
          ? !!reopened.choice.source?.portable
          : parent
            ? !!parent.options?.portable
            : true;
    }
    if (opts.system) opts.portable = false;
    if (!previous) opts.choices = experiences(this.state.studio.feedback);
    const saved = reopened?.choice.source?.steps;
    if (saved?.length) {
      opts.steps = saved.slice(0, -1);
      opts.scope = saved.at(-1)!.scope;
    }
    const seed = opts.assembly
      ? undefined
      : (previous?.seed ?? parent?.patch?.files);
    if (opts.batch) {
      for (const target of opts.batch.targets)
        locate(parent?.lease.dir ?? project.dir, target, opts.route, true);
    }
    const site =
      previous?.site ??
      locate(
        opts.assembly ? project.dir : (parent?.lease.dir ?? project.dir),
        opts.target,
        opts.route,
        opts.tune,
      );
    if(!previous&&!reopened)await bindScan(project,opts.assembly?project.dir:(parent?.lease.dir??project.dir),opts,site)
    if(!reopened)ensureFit(opts)
    const existing = opts.steps?.findLast(
      (step) => step.selector === opts.selector,
    );
    if (existing && !reopened && !opts.assembly) {
      opts.scope = existing.scope;
    }
    if (site.marker && !opts.assembly && !reopened) opts.scope = site.marker;
    if (opts.tune && seed) {
      opts.context = Object.entries(seed)
        .filter(([k]) => k.endsWith(".css"))
        .flatMap(([, body]) =>
          body
            .split("}")
            .filter((rule) => rule.includes(byIdScope(opts)))
            .map((rule) => rule + "}"),
        )
        .join("\n")
        .slice(-3500);
    }
    if (reopened) {
      opts.parentLocks = reopened.choice.source?.parentLocks;
      opts.rangeSelectors = reopened.choice.source?.rangeSelectors;
    }
    if (parent?.server && (opts.properties.length || opts.locks.length)) {
      const key = "locked-" + randomUUID();
      try {
        const baseline = await this.stage.add(key, parent.server.url);
        opts.parentLocks = await captureLocks(baseline, opts);
      } finally {
        this.stage.remove(key);
      }
    }
    const sources = materials(opts.refs, opts.methods);
    if (reopened) {
      if (
        reopened.choice.source?.referenceHash !== sources.provenance.digest ||
        !Object.hasOwn(reopened.patch.files, site.file)
      )
        throw Error("参考实现或源码位置已变，请重新抽卡");
    }
    if (
      previous &&
      (previous.base !== base ||
        previous.sources.provenance.digest !== sources.provenance.digest)
    )
      throw Error("原会话基线已改变，请重新生成");
    if (!previous) {
      await this.dispose();
      await this.stage.get("original").clear();
      this.stage.reset(true);
    }
    const id = randomUUID();
    const folder = mkdir(path.join(storage, "runs", id));
    const key = sha(
      JSON.stringify([
        project.id,
        base,
        opts.route,
        opts.selector,
        opts.steps?.map((s) => s.revision),
        opts.plan?.amount,
        opts.rangeSelectors,
        ...(opts.batch ? [opts.batch.id] : []),
        opts.locks.map((item) => item.selector).sort(),
        opts.properties.slice().sort(),
      ]),
    );
    const history = path.join(storage, "fingerprints", key + ".json");
    const task: Task = {
      id,
      started: Date.now(),
      phase: "正在创建隔离工作树",
      tokens: 0,
      logs: [],
      status: "running",
      count: opts.count,
      done: 0,
      retryable: false,
    };
    const round: Round = {
      seed,
      reopened,
      id,
      folder,
      base,
      opts,
      project,
      site,
      sources,
      candidates: [],
      abort: new AbortController(),
      task,
      history,
      priorCount: 0,
      known: fs.existsSync(history)
        ? JSON.parse(fs.readFileSync(history, "utf8"))
        : [],
    };
    round.priorCount = round.known.length;
    this.round = round;
    this.retryOptions = structuredClone(opts);
    Object.assign(this.state, {
      task,
      steps: [],
      cards: [],
      parentView: opts.parentId,
      review: null,
      kept: null,
      metrics: null,
    });
    try {
      for (let i = 0; i < opts.count; i++) {
        const first = previous?.candidates[i];
        if (first?.card.stage === "ready" && first.server?.alive) {
          first.lease.inspect();
          round.candidates.push(first);
          this.state.cards.push(first.card);
          task.done++;
          continue;
        }
        const key = randomUUID();
        const directory = mkdir(path.join(folder, alpha(i)));
        const lease = CandidateTree.create(
          project,
          base,
          key,
          path.join(directory, "tree.json"),
        );
        const card: Card = {
          id: key,
          stage: "starting",
          track: "source",
          name: "候选 " + alpha(i),
          ref: opts.refs[0] ?? "",
          summary: "准备工作树",
          tree: lease.dir,
          manifest: path.join(directory, "manifest.json"),
          audit: [],
        };
        round.candidates.push({
          card,
          directory,
          lease,
          correction: first?.card.reason?.slice(0, 140),
        });
        if (seed) lease.write(seed);
        this.state.cards.push(card);
      }
    } catch (error) {
      await this.dispose();
      this.state.cards = [];
      task.status = "error";
      task.phase = message(error);
      task.retryable = true;
      task.ended = Date.now();
      throw error;
    }
    task.phase = reopened
      ? "正在打开本机留用版本"
      : opts.plan?.engine === "local" || opts.assembly
        ? "正在编排源码"
        : opts.system
          ? "正在创建项目主题"
          : opts.adjust
            ? "正在验证手调参数"
            : "Codex 正在生成";
    if (opts.batch) writeJson(path.join(folder, "feedback.json"), opts.batch);
    if (previous) {
      writeJson(path.join(folder, "retry.json"), {
        previous: previous.id,
        retained: round.candidates
          .filter((row) => row.card.stage === "ready")
          .map((row) => row.card.id),
      });
      this.log(
        round,
        "保留 " + task.done + " 版，仅重试 " + (task.count - task.done) + " 版",
      );
    }
    this.log(round, "已创建 " + (task.count - task.done) + " 个独立分支");
    this.running = Promise.all(
      round.candidates.map((candidate, index) =>
        candidate.card.stage === "ready"
          ? Promise.resolve()
          : this.produce(round, candidate, index),
      ),
    )
      .then(() => {
        const ready = round.candidates.filter(
          (row) => row.card.stage === "ready",
        ).length;
        task.ended = Date.now();
        task.status = round.abort.signal.aborted
          ? "cancelled"
          : ready
            ? "complete"
            : "error";
        task.retryable = !reopened && ready !== task.count;
        task.phase = round.abort.signal.aborted
          ? "任务已取消"
          : ready
            ? reopened
              ? "已重新打开留用版本"
              : "可比较 " + ready + " 版"
            : "预检未通过";
        this.log(round, task.phase);
        writeJson(path.join(folder, "status.json"), {
          ...task,
          ready,
          revision: base,
        });
      })
      .catch((error) => {
        task.status = "error";
        task.phase = message(error);
        task.retryable = true;
        task.ended = Date.now();
      })
      .finally(() => {
        this.running = undefined;
        this.emit();
      });
  }
  retry(project: Project) {
    if (
      !this.retryOptions ||
      !this.state.task?.retryable ||
      this.retryOptions.projectId !== project.id
    )
      throw Error("此任务不可重试");
    return this.generate(project, this.retryOptions, this.round);
  }
  async cancel() {
    if (!this.running) return;
    this.round?.abort.abort();
    if (this.state.task) this.state.task.phase = "正在中断";
    this.emit();
    await this.running;
  }
  park() {
    const result = { round: this.round, retry: this.retryOptions };
    this.round = undefined;
    this.retryOptions = undefined;
    return result;
  }
  resume(v: ReturnType<SourceEngine["park"]>) {
    this.round = v.round;
    this.retryOptions = v.retry;
  }
  async dispose() {
    await this.cancel();
    const round = this.round;
    if (!round) return;
    for (const candidate of round.candidates) {
      this.stage.remove(candidate.card.id);
      await candidate.server?.stop();
      candidate.lease.cleanup();
    }
    this.round = undefined;
  }
}
