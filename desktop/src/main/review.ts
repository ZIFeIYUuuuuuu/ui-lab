import { verifyFiles } from "./project-scan";
import { verifyTheme } from "./system-theme";
import fs from "node:fs";
import path from "node:path";
import type { Project, State } from "../shared/contracts";
import { materials } from "./materials";
import { message, sha, writeJson } from "./paths";
import { type Candidate, type Round, type SourceEngine } from "./source";
import { freeze, Ledger, unchanged, type FrozenPlan } from "./transaction";
import { inspectPair, typeCheckCandidate } from "./verify";
import type { Stage } from "./stage";

import { instruction, checked } from "./resources";
import { decisionRecord, reviewed } from "./decisions";
export class ReviewBoard {
  private plan?: FrozenPlan;
  private ledger?: Ledger;
  constructor(
    private state: State,
    private stage: Stage,
    private source: SourceEngine,
    private emit: () => void,
  ) {}
  restore(project: Project) {
    this.ledger = new Ledger(project);
    this.ledger.recover();
    this.state.history = this.ledger.history();
    this.discard();
  }
  discard() {
    this.plan = undefined;
    this.state.review = null;
  }
  private validated() {
    const round = this.source.round;
    const candidate = this.source.active;
    if (
      !round ||
      !candidate ||
      candidate.card.stage !== "ready" ||
      !candidate.server?.alive ||
      this.state.active !== round.project.id
    )
      throw Error("请选择通过预检的源码版本");
    this.provenance(candidate, round);
    candidate.lease.inspect();
    return { round, candidate };
  }
  private provenance(candidate: Candidate, round: Round) {
    const stamps = (candidate.options ?? round.opts).scanFiles;
    if (stamps) verifyFiles(round.project.dir, stamps);
    const guide = candidate.card.decision?.guide;
    if (guide && instruction(guide.id).version !== guide.hash)
      throw Error("设计规范或 Skill 版本已变化");
    for (const file of [
      "catalog/decision/recipes.json",
      "catalog/decision/components.json",
      "catalog/decision/registry.json",
      "workbench/terms/index.json",
      "catalog/knowledge-index.json",
      "components/registry.json",
    ])
      checked(file);
    const manifest = candidate.card.manifest;
    if (
      !manifest ||
      sha(fs.readFileSync(manifest)) !== candidate.manifestDigest
    )
      throw Error("冻结的候选清单已改变");
    if (
      (candidate.options ?? round.opts).steps?.some(
        (step) =>
          materials(step.refs, step.methods).provenance.digest !== step.digest,
      ) ||
      materials(round.opts.refs, round.opts.methods).provenance.digest !==
        round.sources.provenance.digest
    )
      throw Error("组件参考或规则已漂移，请重新生成");
    if (
      JSON.stringify(round.opts.properties) !==
        JSON.stringify(this.state.properties) ||
      JSON.stringify(round.opts.locks.map((item) => item.selector)) !==
        JSON.stringify(this.state.locks.map((item) => item.selector))
    )
      throw Error("锁定配置与本轮生成不一致，请重新抽卡");
  }
  prepare() {
    const { round, candidate } = this.validated();
    this.discard();
    this.plan = freeze(
      round.project,
      round.base,
      candidate.lease.dir,
      candidate.card.id,
      candidate.card.name,
      candidate.lease.files,
      candidate.directory,
    );
    this.plan.version = candidate.card.versionId;
    this.state.review = this.plan.review;
    writeJson(path.join(this.plan.folder, "acceptance.json"), {
      id: this.plan.review.id,
      version: candidate.card.versionId,
      route: round.project.route,
      base: round.base,
      parent: candidate.options?.parentId,
      locks: candidate.options?.locks.map((t) => t.selector),
      items: this.state.reviewItems,
    });
    this.emit();
  }
  async verify() {
    const plan = this.plan;
    if (!plan || plan.review.candidate !== this.state.current)
      throw Error("请先审阅当前候选的差异");
    const id = plan.review.id;
    plan.review.stage = "verifying";
    plan.review.checks = [];
    delete plan.review.error;
    this.emit();
    const key = "verify-" + id;
    try {
      const { round, candidate } = this.validated();
      unchanged(plan, candidate.lease.dir);
      const original = await this.stage.add(
        key + "-original",
        this.stage.get("original").site.href,
      );
      const pending = await this.stage.add(key, candidate.server!.url);
      await typeCheckCandidate(
        candidate.lease.dir,
        round.site.file,
        plan.folder,
      );
      const checks = await inspectPair(
        original,
        pending,
        candidate.options ?? round.opts,
        path.join(plan.folder, "verify"),
        this.state.motion,
        true,
        candidate.patch!.revision,
      );
      if (candidate.options?.system)
        await verifyTheme(pending, candidate.options.system.theme);
      plan.review.checks = checks;
      candidate.lease.inspect();
      unchanged(plan, candidate.lease.dir);
      const rejected = checks.flatMap((row) => row.issues);
      if (checks.length !== 4 || rejected.length)
        throw Error([...new Set(rejected)].join("、") || "检查不完整");
      plan.review.stage = "verified";
    } catch (error) {
      plan.review.stage = "blocked";
      plan.review.error = message(error);
    } finally {
      this.stage.remove(key);
      this.stage.remove(key + "-original");
      reviewed(plan.version, plan.review);
      writeJson(path.join(plan.folder, "verdict.json"), {
        stage: plan.review.stage,
        checks: plan.review.checks,
        error: plan.review.error,
        digest: plan.digest,
      });
      this.emit();
    }
  }
  private updateRecord(id?: string) {
    if (!id || !this.state.versions.some((v) => v.id === id && v.hasDecision))
      return;
    // The transaction ledger remains authoritative if the report directory is unavailable.
    try {
      decisionRecord(this.state, id);
    } catch {
      console.warn("决策记录暂未同步，可从版本详情重新读取事务。");
    }
  }
  commit(id: string) {
    const plan = this.plan;
    if (this.source.busy) throw Error("还有候选正在生成，请稍后写回");
    if (
      !plan ||
      !this.ledger ||
      plan.review.id !== id ||
      plan.review.candidate !== this.state.current ||
      plan.review.stage !== "verified"
    )
      throw Error("验收或差异已过期");
    const { candidate } = this.validated();
    const transaction = this.ledger.commit(plan, candidate.lease.dir);
    this.state.history = this.ledger.history();
    this.updateRecord(plan.version);
    this.discard();
    return transaction;
  }
  undo() {
    if (this.source.busy || !this.ledger) throw Error("请先结束当前任务");
    const transaction = this.ledger.undo();
    this.discard();
    this.state.history = this.ledger.history();
    this.updateRecord(
      this.state.history.find((h) => h.id === transaction)?.version,
    );
  }
}
