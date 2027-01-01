import { quickDecision, blocked } from "./decisions";
import type { AuditInput } from "./host-view";
import { summary } from "./host-view";
import type { State, Mode, Target, Card } from "../shared/contracts";
import type { Stage } from "./stage";
import type { Lab, QuickDesign } from "./lab";

export const checkFor = (
  target: Target,
  locks: Target[],
  properties: string[],
): AuditInput => ({
  selector: target.selector,
  parts: [...new Set(Object.values(target.parts))],
  locks: properties,
  protectedTargets: locks.map((lock) => lock.selector),
});
export class QuickDeck {
  private recipes = new Map<string, QuickDesign>();
  private input?: AuditInput;
  constructor(
    private state: State,
    private stage: Stage,
    private lab: Lab,
  ) {}
  refreshFit() {
    const { target, properties, locks } = this.state;
    this.state.restrictions = target
      ? Object.fromEntries(
          this.lab.catalog
            .filter((c) => c.kind)
            .flatMap((c) => {
              const reason = blocked(c.id, target, locks, properties);
              return reason ? [[c.id, reason]] : [];
            }),
        )
      : {};
    this.state.compatible = target
      ? this.lab
          .compatible(target, [], properties, locks)
          .filter((item) => !blocked(item.id, target, locks, properties))
          .map((item) => item.id)
      : [];
    // The quick picker renders only compatible rows. Do not keep hidden, stale ids
    // after a new pick or lock change, otherwise the next draw has no eligible refs.
    if (this.state.track === "quick")
      this.state.references = this.state.references.filter((id) =>
        this.state.compatible.includes(id),
      );
  }
  save() {
    return { recipes: new Map(this.recipes), input: this.input };
  }
  load(v: ReturnType<QuickDeck["save"]>) {
    this.recipes = v.recipes;
    this.input = v.input;
  }
  clear() {
    this.recipes.clear();
    this.input = undefined;
  }
  async draw(count: number) {
    const { target, compatible, references, locks, properties } = this.state;
    if (!target) throw Error("请先拾取一个控件");
    const refs = (
      references.length
        ? references.filter((ref) => compatible.includes(ref))
        : compatible
    )
      .filter((id) => !blocked(id, target, locks, properties))
      .slice(0, count);
    if (!refs.length)
      throw Error("当前控件没有兼容的预览，请更换选区或使用源码抽卡");
    const next = new Map<string, QuickDesign>();
    const cards: Card[] = refs.map((ref) => {
      const recipe = this.lab.quickCandidate(target, ref, properties, locks);
      next.set(ref, recipe);
      const info = this.lab.catalog.find((entry) => entry.id === ref);
      return {
        id: ref,
        decision: quickDecision(this.state, target, ref, recipe.digest),
        name: recipe.name,
        track: "quick",
        ref,
        summary: info?.summary ?? recipe.name,
        stage: "ready",
        audit: [],
      };
    });
    this.input = checkFor(target, locks, properties);
    this.recipes = next;
    this.state.cards = cards;
    this.state.kept = null;
    await this.show(cards[0]!);
  }
  async show(card: Card) {
    const view = this.stage.get("original");
    const design = this.recipes.get(card.id);
    if (!design || !this.input) throw Error("已更换目标，请重新抽卡");
    const original = this.state.motion;
    const modes: Mode[] =
      original === "reduce"
        ? ["no-preference", "reduce"]
        : ["reduce", "no-preference"];
    card.audit = [];
    try {
      for (const mode of modes) {
        await view.clear();
        await view.media(mode);
        const quality = await view.apply(this.input, design);
        const sample = await view.measure(this.input);
        if (sample.motion !== mode) throw Error("未能启用指定的动效偏好");
        card.audit.push(summary(sample, quality.issues));
        if (quality.issues.length) throw Error(quality.issues.join("、"));
      }
      this.state.current = card.id;
      card.stage = "ready";
      delete card.reason;
      this.state.metrics = card.audit.at(-1) ?? null;
    } catch (error) {
      await view.clear();
      await view.media(original);
      this.state.current = "original";
      card.stage = "blocked";
      card.reason = error instanceof Error ? error.message : "预检失败";
      this.state.metrics = summary(await view.measure(this.input));
      throw Error("已拦截「" + card.name + "」，已恢复原版。" + card.reason);
    } finally {
      this.stage.layout();
    }
  }
}
