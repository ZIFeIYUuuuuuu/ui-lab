import type { State, Command } from "../shared/contracts";
import type { Batch } from "./note-batch";
import type { NotesRoom } from "./notes-room";
import type { Stage } from "./stage";
import type { LockBook } from "./locks";
import type { ProjectList } from "./projects";
import type { SourceEngine } from "./source";
import type { ReviewBoard } from "./review";
import type { KeptVersions } from "./kept";
import type { AdjustmentPreview } from "./adjust";
import type { QuickDeck } from "./quick-deck";
import { selectedAdvice } from "./decisions";
export class Creator {
  constructor(
    private notes: NotesRoom,
    private adjusting: AdjustmentPreview,
    private stage: Stage,
    private lockBook: LockBook,
    private source: SourceEngine,
    private reviews: ReviewBoard,
    private quick: QuickDeck,
    private projects: ProjectList,
    private kept: KeptVersions,
  ) {}
  async run(
    s: State,
    command:
      Extract<Command, { type: "generate" }> | { type: "saveAdjustments" },
    batch?: Batch,
    correctionEvidence?: import("./brief").DrawOptions["correctionEvidence"],
  ) {
    if (s.unavailable) throw Error(s.unavailable);
    if (s.target) {
      const live = await this.stage.selected.pick(s.target.selector);
      if (live.selector !== s.target.selector)
        throw Error("选区身份变化，请重新拾取");
    }

    if (!batch) this.notes.guard();
    const adjust =
      command.type === "saveAdjustments" ? s.adjustments : undefined;
    if (adjust) {
      if (!Object.keys(adjust).length) throw Error("请先调整参数");
      await this.adjusting.reset();
    }
    const draftView = adjust ? this.stage.selected : undefined;
    try {
      const input =
        command.type === "generate"
          ? command
          : {
              tune: true,
              count: 1,
              model: "",
              effort: "",
              intent: "手动调整",
            };
      await this.lockBook.check(this.stage.selected);
      if (this.source.busy) throw Error("已有生成任务进行中");
      this.reviews.discard();
      if (s.track === "quick") {
        if (this.source.round) {
          await this.source.dispose();
          this.stage.reset(true);
          s.steps = [];
          s.review = null;
          s.task = null;
        }
        await this.quick.draw(input.count);
      } else {
        if (!s.active || !s.target || s.server !== "ready")
          throw Error("请先选取目标");
        const project = this.projects.byId(s.active);
        const parent = this.source.active;
        if (parent) {
          const live = await this.stage.selected.pick(s.target.selector);
          if (live.selector !== s.target.selector || live.tag !== s.target.tag)
            throw Error("当前版的选区已变化，请重新拾取");
          s.target = live;
        }
        if (parent && s.kept !== parent.card.id) {
          this.kept.save(project, s, parent.card, this.source);
          s.saved = this.kept.summary(project);
          s.kept = parent.card.id;
        }
        await this.source.generate(
          project,
          structuredClone({
            correctionEvidence,
            skillAdvice: correctionEvidence ? [] : selectedAdvice(s),
            projectId: s.active,
            target: s.target,
            selector: s.target.selector,
            batch,
            tune: input.tune,
            adjust,
            methods: adjust || correctionEvidence ? [] : s.methods,
            advice: adjust || correctionEvidence ? "" : s.advice,
            refs: input.tune ? [] : s.references,
            locks: s.locks,
            properties: s.properties,
            route: project.route,
            count: input.count,
            model: input.model,
            effort: input.effort,
            intent: input.intent,
          }),
        );
      }
      if (adjust) s.adjustments = {};
    } catch (error) {
      // Keep the preview editable if eligibility checks rejected this version.
      if (
        adjust &&
        draftView &&
        s.target &&
        !draftView.wc.isDestroyed() &&
        this.stage.selected === draftView
      ) {
        await this.adjusting.update(draftView, s.target.selector, adjust);
      }
      throw error;
    }
  }
}
