import type { HostView, Snapshot } from "./host-view";
import type { State, Target } from "../shared/contracts";

function key(snapshot: Snapshot) {
  return [
    snapshot.viewport.width,
    snapshot.viewport.height,
    snapshot.motion,
  ].join("/");
}
export class LockBook {
  private seals = new Map<string, Map<string, string>>();
  constructor(private state: State) {}
  forget(selector: string) {
    this.seals.delete(selector);
    this.state.locks = this.state.locks.filter(
      (item) => item.selector !== selector,
    );
  }
  save() {
    return structuredClone(this.seals);
  }
  load(value: Map<string, Map<string, string>>) {
    this.seals = value;
  }
  reset() {
    this.seals.clear();
  }
  restore(
    target: Target,
    saved: Record<string, Record<string, string | null>>,
  ) {
    const values = new Map<string, string>();
    for (const [stamp, entries] of Object.entries(saved)) {
      const [width, mode] = stamp.split("/");
      const value = entries[target.selector];
      if (!value) throw Error("缺少留用版的锁定记录");
      values.set([width, width === "1440" ? 900 : 800, mode].join("/"), value);
    }
    this.seals.set(target.selector, values);
    this.state.locks.push(target);
  }
  async remember(view: HostView, target: Target) {
    const values = new Map<string, string>();
    const { selector } = target;
    try {
      for (const mode of ["no-preference", "reduce"] as const) {
        await view.media(mode);
        await view.settle();
        const snapshot = await view.measure({
          selector,
          parts: [selector],
          locks: [],
          protectedTargets: [selector],
        });
        const value = snapshot.locked[selector];
        if (!value || !snapshot.visible || snapshot.motion !== mode)
          throw Error("此部件无法唯一定位或不可见，请重新拾取");
        values.set(key(snapshot), value);
      }
    } finally {
      await view.media(this.state.motion);
    }
    this.seals.set(selector, values);
    this.state.locks.push(target);
  }
  async check(view: HostView) {
    if (!this.seals.size) return;
    const selectors = [...this.seals.keys()];
    const { motion } = this.state;
    try {
      for (const mode of ["no-preference", "reduce"] as const) {
        await view.media(mode);
        await view.settle();
        const snapshot = await view.measure({
          selector: selectors[0]!,
          parts: [],
          locks: [],
          protectedTargets: selectors,
        });
        for (const [selector, stored] of this.seals) {
          const expected = stored.get(key(snapshot));
          if (
            !snapshot.locked[selector] ||
            (expected && expected !== snapshot.locked[selector])
          )
            throw Error(
              "锁定部件已变化 · " + selector + "，请恢复页面或重新锁定",
            );
          // A different viewport needs a distinct baseline. Only record the
          // original view; a candidate must never become its own baseline.
          if (!expected && this.state.current === "original")
            stored.set(key(snapshot), snapshot.locked[selector]!);
        }
      }
    } finally {
      await view.media(motion);
    }
  }
}
