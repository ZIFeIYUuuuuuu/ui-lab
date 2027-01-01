import { readPaint, confirmEffect } from "./quality-effect";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import type { Controller } from "./controller";
import type { LoopRun, FrameSet, VisualBrief } from "../shared/quality";
import { instruction } from "./resources";
import { captureReview, currentVersion, folder } from "./quality-capture";
import { critique } from "./visual-critic";
import { assertClean } from "./trees";
import { mkdir, sha, writeJson, message } from "./paths";
import { checkText } from "./notes-store";

export function verifyContext(app: Controller, run: LoopRun, version?: string) {
  const s = app.state;
  if (
    s.active !== run.project ||
    app.projects.byId(run.project).route !== run.route ||
    s.server !== "ready"
  )
    throw Error("当前项目或页面已变化，请重新采集");
  if (version && currentVersion(app) !== version)
    throw Error("当前版本与画面不一致，请先恢复对应版本");
  assertClean(app.projects.byId(run.project), run.revision);
}
export function ready(app: Controller) {
  const s = app.state;
  if (
    !s.active ||
    s.server !== "ready" ||
    app.source.busy ||
    s.board ||
    s.compare ||
    s.picking ||
    s.recording ||
    s.demo ||
    s.framing ||
    s.studio.busy ||
    s.studio.preview ||
    s.diagnosis?.running ||
    s.review?.stage === "verifying" ||
    Object.keys(s.adjustments).length
  )
    throw Error("请在单页预览中结束其他任务，再采集或评审");
  if (!currentVersion(app)) throw Error("需要原版或已通过预检的源码候选");
  return app.projects.byId(s.active);
}
export function createRun(app: Controller, brief: VisualBrief): LoopRun {
  const p = ready(app);
  if (brief.range === "component" && !app.state.target)
    throw Error("请先拾取目标部件");
  checkText(JSON.stringify(brief));
  const revision = assertClean(p);
  const run: LoopRun = {
    id: randomUUID(),
    project: p.id,
    branch: p.branch,
    route: p.route,
    revision,
    created: new Date().toISOString(),
    brief,
    briefId: sha(JSON.stringify(brief)),
    rounds: [],
    attempts: 0,
    selected: brief.range === "component" ? app.state.target!.selector : "",
    approval: "未人工确认",
    browser:
      "Electron " +
      process.versions.electron +
      " · Chromium " +
      process.versions.chrome,
  };
  const project = instruction("art-direction");
  writeJson(path.join(mkdir(folder(run.id)), "brief.json"), {
    brief,
    revision,
    scope: run.selected,
    version: run.briefId,
    guide: project.version,
    dependencies: project.dependencies,
  });
  return run;
}
export function persist(run: LoopRun) {
  const root = folder(run.id);
  writeJson(path.join(root, "run.json"), run);
  const brief = run.brief;
  const md = [
    "# UI Lab · 独立视觉评审",
    run.route + " · " + run.branch + " · " + run.revision,
    run.browser,
    "## 设计简报",
    brief.task,
    brief.audience,
    brief.anchor,
    brief.direction,
    brief.preserve,
    brief.interaction,
    "版本 " + run.briefId,
    "## 执行边界",
    "桌面端。评审仅接收遮蔽后的画面、测量、简报与上轮评审。生成和评审使用独立的临时线程。组件与页面均在隔离工作树调整。没有自动采纳或写回。",
  ];
  for (const [i, r] of run.rounds.entries()) {
    const c = r.critique;
    md.push(
      "## " +
        (i ? "第 " + i + " 轮" : "基线") +
        " · " +
        (c?.verdict ?? "待评审"),
      "版本 " + r.version + (r.rejected ? " · 已拒绝" : ""),
      ...r.frames.map((f) => "[" + f.title + "](" + r.id + "/" + f.image + ")"),
      ...r.facts.map(
        (f) =>
          f.width +
          " × " +
          f.height +
          " · 溢出 " +
          f.overflow +
          "px · 遮蔽 " +
          f.masked +
          " 项 · 可见焦点 " +
          (f.focused ? "已观察" : "未确认") +
          " · 采样耗时 " +
          f.ms +
          "ms",
      ),
      ...r.warnings,
    );
    if (r.generation)
      md.push(
        "生成线程 " +
          r.generation.thread +
          " · 回合 " +
          r.generation.turn +
          " · " +
          r.generation.model,
      );
    if (r.checks)
      md.push(
        ...r.checks.map(
          (g) =>
            g.width +
            " · " +
            g.mode +
            " · 已测 " +
            g.tested +
            " · 未知 " +
            g.unknown +
            " · " +
            (g.issues.join("、") || "未发现阻断项"),
        ),
      );
    if (!c) continue;
    md.push(
      "评审线程 " + c.thread + " · 回合 " + c.turn + " · " + c.model,
      c.summary,
      "### 保留",
      ...c.preserve,
      "### 评审发现",
      ...c.issues.map((f, j) =>
        [
          j + 1,
          f.priority,
          f.frame,
          f.area,
          f.region,
          f.issue,
          f.impact,
          f.change,
          f.verify,
        ].join(" · "),
      ),
      "### 逐项复验",
      ...c.previous.map(
        (step) => step.index + " · " + step.status + " · " + step.evidence,
      ),
      "### 硬门槛与证据缺口",
      ...Object.entries(c.gates).map(([k, v]) => k + " · " + v),
      ...c.gaps,
      ...(r.notes ?? []).map(
        (n) => "发现 " + (n.index + 1) + " 已转为待选意见 #" + n.no,
      ),
    );
  }
  md.push(
    "## 当前状态",
    run.reason ?? "正在采集或评审",
    run.approval,
    "独立模型结论不代替功能、性能、业务和人工验收。",
  );
  fs.writeFileSync(path.join(root, "评审记录.md"), md.join("\n\n") + "\n", {
    mode: 0o600,
  });
}
export function finish(run: LoopRun, stop: string, reason: string) {
  run.end = new Date().toISOString();
  run.stop = stop;
  run.reason = reason;
  persist(run);
}
async function waitSource(app: Controller) {
  await app.source.completed();
  const current = app.source.active;
  if (
    !current ||
    current.card.stage !== "ready" ||
    !current.card.versionId ||
    !current.options
  )
    throw Error(
      app.state.cards.find((c) => c.reason)?.reason ??
        "候选没有通过源码或浏览器预检",
    );
  return current;
}
async function recover(app: Controller, run: LoopRun, version: string) {
  verifyContext(app, run);
  if (currentVersion(app) !== version) {
    if (version === "original" || version === app.state.appliedVersion) {
      await app.designs.handle({ op: "root" });
    } else {
      await app.designs.handle({ op: "restore", id: version });
      await waitSource(app);
    }
  }
  app.reviews.discard();
  verifyContext(app, run, version);
  run.restore = version;
  app.emit();
}
function goal(
  run: LoopRun,
  previous: FrameSet,
  areaKey: string,
  manual?: number,
) {
  const findings = previous.critique!.issues.filter(
    (i, k) => i.area === areaKey && (manual === undefined || manual === k),
  );
  const b = run.brief;
  return checkText(
    [
      (manual === undefined ? "视觉迭代 " + run.attempts : "单项修正") +
        "。仅修改评审所指的样式。幅度 " +
        b.amount +
        "%，明确尺寸优先。",
      b.task.slice(0, 94),
      b.direction.slice(0, 68),
      b.preserve.slice(0, 62),
      ...findings.map(
        (f) =>
          f.priority +
          " · " +
          f.region +
          " · " +
          f.change +
          " 复验 " +
          f.verify,
      ),
      "保留 " + previous.critique!.preserve.join("、"),
    ]
      .join("\n")
      .slice(0, 600),
  );
}
async function generateFix(
  app: Controller,
  run: LoopRun,
  before: FrameSet,
  signal: AbortSignal,
  stage: (s: string) => void,
  manual?: number,
) {
  verifyContext(app, run, before.version);
  const b = run.brief;
  const issue =
    manual !== undefined
      ? before.critique!.issues[manual]!
      : [...before.critique!.issues].sort((a, b) =>
          a.priority.localeCompare(b.priority),
        )[0]!;
  const focus = before.scope.find((z) => z.key === issue.area)!;
  const s = app.state;
  const current = await app.stage.selected.layoutAreas(
    undefined,
    focus.selector,
  );
  const zone = current.areas.find(
    (z) => z.selector === focus.selector && z.tag === focus.tag,
  );
  if (!zone) throw Error("找不到对应源码区域，不能自动修正");
  const live = await app.stage.selected.pick(zone.selector);
  if (live.selector !== zone.selector || live.tag !== zone.tag)
    throw Error("修正对象已变化");
  s.scope = undefined;
  s.target = live;
  s.track = "source";
  app.refreshFit();
  const title =
    manual === undefined ? "第 " + run.attempts + " 轮" : "单项修正";
  signal.throwIfAborted();
  const intent = goal(run, before, focus.key, manual);
  const initialPaint = await readPaint(app.stage.selected, focus.selector);
  stage(title + " · Codex 调整" + focus.kind);
  // Use the host-owned style-only path. The coarse layout palette controls only
  // inline inset and cannot address block spacing or the selected descendant.
  await app.creator.run(
    s,
    {
      type: "generate",
      tune: true,
      model: b.model,
      effort: b.effort,
      count: 1,
      intent,
    },
    undefined,
    {
      run: run.id,
      critic: before.critique!.turn,
      brief: run.briefId,
      zone: focus.key,
      related: before.critique!.issues.filter(
        (v, j) =>
          v.area === focus.key && (manual === undefined || j === manual),
      ),
      preserved: before.critique!.preserve,
      interaction: b.interaction,
      measurements: {
        width: live.bounds.width,
        height: live.bounds.height,
        buttons: live.controls.buttons,
        selected: live.pressed ?? 0,
        slots: live.observed?.activeSlots ?? [],
        initialPaint,
      },
    },
  );
  if (signal.aborted) await app.source.cancel();
  const chosen = await waitSource(app);
  signal.throwIfAborted();
  const version = chosen.card.versionId!;
  const receipt = JSON.parse(
    fs.readFileSync(path.join(chosen.directory, "run.json"), "utf8"),
  );
  if (
    !receipt.threadId ||
    run.rounds.some((r) => r.critique?.thread === receipt.threadId)
  )
    throw Error("生成线程与评审上下文没有隔离");
  const generation = {
    version,
    parent: before.version,
    task: s.task!.id,
    thread: receipt.threadId,
    turn: receipt.turnId,
    model: receipt.model,
    tokens: receipt.tokens ?? 0,
  };
  const dir = mkdir(
    path.join(
      folder(run.id),
      manual !== undefined ? "manual-" + version : "attempt-" + run.attempts,
    ),
  );
  writeJson(path.join(dir, "generation.json"), {
    generation,
    area: focus.key,
    intent,
    briefId: run.briefId,
    critic: before.critique!.turn,
  });
  stage(title + " · 复核差异、锁与两种动态模式");
  app.reviews.prepare();
  await app.reviews.verify();
  const review = s.review;
  if (
    !review ||
    review.stage !== "verified" ||
    review.checks.length !== 4 ||
    review.checks.some((x) => x.issues.length)
  )
    throw Error(review?.error ?? "复核未完成");
  const paint = await readPaint(app.stage.selected, focus.selector);
  const effect = confirmEffect(
    initialPaint,
    paint,
    chosen.options!.correctionEvidence!.related,
  );
  writeJson(path.join(dir, "verification.json"), {
    initialPaint,
    paint,
    effect,
    id: review.id,
    checks: review.checks,
    files: review.files.map((f) => ({
      file: f.path,
      before: f.before,
      after: f.after,
    })),
  });
  verifyContext(app, run, version);
  signal.throwIfAborted();
  return { generation, checks: review.checks };
}
export async function manualFix(
  app: Controller,
  run: LoopRun,
  before: FrameSet,
  index: number,
  signal: AbortSignal,
  stage: (s: string) => void,
) {
  try {
    const out = await generateFix(app, run, before, signal, stage, index);
    return out.generation;
  } catch (error) {
    if (
      app.state.active === run.project &&
      currentVersion(app) !== before.version
    )
      await recover(app, run, before.version);
    throw error;
  }
}
async function improve(
  app: Controller,
  run: LoopRun,
  before: FrameSet,
  signal: AbortSignal,
  stage: (s: string) => void,
) {
  const { generation, checks } = await generateFix(
    app,
    run,
    before,
    signal,
    stage,
  );
  stage("第 " + run.attempts + " 轮 · 采集同视口对照");
  const after = await captureReview(app, run, signal, before.scope);
  after.generation = generation;
  after.checks = checks;
  return after;
}
function regression(prev: FrameSet, next: FrameSet) {
  if (next.warnings.some((w) => w.includes("不一致")))
    return "控件结构或选中状态发生变化，画面无法同态比较";
  for (const [i, f] of next.facts.entries()) {
    const b = prev.facts[i]!;
    if (
      f.overflow > b.overflow + 1 ||
      f.broken > b.broken ||
      f.errors > b.errors ||
      f.blockedWrites > b.blockedWrites ||
      (b.focused && !f.focused)
    )
      return "浏览器检查发现溢出、资源、焦点或运行状态退化";
  }
  return "";
}
export async function iterate(
  app: Controller,
  run: LoopRun,
  auto: boolean,
  signal: AbortSignal,
  stage: (s: string, tokens?: number) => void,
) {
  let previous: FrameSet | undefined,
    flat = 0;
  let frame = run.rounds.at(-1)!;
  let safe = frame.version,
    priorTokens = 0,
    advanced = false;
  const rollback = async () => {
    if (!advanced) return;
    if (frame.version !== safe) frame.rejected = true;
    stage("恢复上一个可用版本");
    await recover(app, run, safe);
    advanced = false;
  };
  try {
    while (true) {
      signal.throwIfAborted();
      verifyContext(app, run, frame.version);
      if (!frame.critique) {
        stage("第 " + (run.rounds.length - 1) + " 轮 · 等待独立评审");
        frame.critique = await critique(app, run, frame, signal, (s, tokens) =>
          stage(s, priorTokens + tokens),
        );
        priorTokens += frame.critique.tokens;
        persist(run);
      }
      const c = frame.critique;
      signal.throwIfAborted();
      if (!auto) return finish(run, "review", "独立评审已完成，等待人工决定");
      const regressionIssue = previous ? regression(previous, frame) : "";
      const failedGate = Object.values(c.gates).includes("FAIL");
      if (
        regressionIssue ||
        failedGate ||
        ["BLOCKED", "INSUFFICIENT_EVIDENCE", "REWORK"].includes(c.verdict) ||
        c.progress === "regressed"
      ) {
        await rollback();
        return finish(
          run,
          "gate",
          regressionIssue ||
            (c.progress === "regressed"
              ? "检测到退化，已恢复前版 · "
              : failedGate
                ? "评审门槛未通过 · "
                : "评审要求停止 · ") + c.summary,
        );
      }
      if (previous) {
        const progress =
          c.progress === "better" &&
          c.previous.some(
            (p) => p.status === "fixed" || p.status === "partial",
          );
        flat = progress ? 0 : flat + 1;
        if (flat >= 2 || (!progress && run.attempts > 3)) {
          await rollback();
          return finish(run, "plateau", "未取得足够改善，已停止并恢复前版");
        }
        safe = frame.version;
        advanced = false;
      }
      if (c.verdict === "KEEP" || !c.issues.length)
        return finish(
          run,
          "resolved",
          "没有进一步可执行的视觉问题，等待人工复核",
        );
      if (
        run.attempts >= run.brief.budget ||
        run.attempts >= 5 ||
        (run.attempts >= 3 && flat)
      )
        return finish(
          run,
          "budget",
          "达到迭代上限或不满足延长条件，仍有 " + c.issues.length + " 项待判断",
        );
      previous = frame;
      run.attempts++;
      advanced = true;
      persist(run);
      frame = await improve(app, run, previous, signal, stage);
      run.rounds.push(frame);
      priorTokens += frame.generation!.tokens;
      persist(run);
      stage("候选已生成，准备独立复查", priorTokens);
      await wait(15, undefined, { signal });
    }
  } catch (e) {
    const reason = signal.aborted ? "已停止，未写回" : message(e);
    try {
      await rollback();
    } catch (error) {
      return finish(
        run,
        "restore",
        "本轮未写回。" + reason + "。未能恢复前版 · " + message(error),
      );
    }
    finish(run, signal.aborted ? "cancelled" : "failed", reason);
  }
}
