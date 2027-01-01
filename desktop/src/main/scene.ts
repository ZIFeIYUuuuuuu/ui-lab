import type { HostView } from "./host-view";
type Scene = {
  path: string;
  tabs: Record<string, string>;
  expanded: Record<string, boolean>;
  scroll: [number, number];
  unsupported: number;
  dialogs: number;
};
// Runs in an isolated world. Replay only non-submitting selection controls,
// native disclosures and explicitly linked expansion triggers.
function stateOfPage(next?: Scene) {
  const path = location.pathname + location.hash;
  const scene: Scene = {
    path,
    tabs: {},
    expanded: {},
    scroll: [Math.round(scrollX), Math.round(scrollY)],
    unsupported: 0,
    dialogs: document.querySelectorAll(
      "dialog[open],[role=dialog]:not([hidden]),[aria-modal=true]",
    ).length,
  };
  const skip =
    "input,textarea,select,[role=textbox],[contenteditable],[data-private],form,[inert]";
  const key = (el: Element) => {
    if (
      el.id &&
      /^[a-zA-Z][\w-]{0,64}$/.test(el.id) &&
      document.querySelectorAll("#" + el.id).length === 1
    )
      return "#" + el.id;
    for (const c of el.classList)
      if (
        /^[a-zA-Z][\w-]{0,64}$/.test(c) &&
        !/(^is-|selected|active|open)/.test(c) &&
        document.querySelectorAll(el.localName + "." + c).length === 1
      )
        return el.localName + "." + c;
    return "";
  };
  const groups = new Set<Element>();
  for (const btn of document.querySelectorAll(
    "button[aria-pressed=true],button[role=tab][aria-selected=true]",
  )) {
    const group =
      btn.closest("[role=tablist],[role=group]") ?? btn.parentElement;
    if (!group || group.closest(skip) || groups.has(group)) continue;
    groups.add(group);
    const buttons = Array.from(
      group.querySelectorAll<HTMLButtonElement>(
        ":scope>button[aria-pressed],:scope>button[role=tab][aria-selected]",
      ),
    );
    const id = key(group);
    if (
      !id ||
      buttons.length < 2 ||
      buttons.length > 32 ||
      buttons.some((b) => b.form || b.closest(skip)) ||
      buttons.filter((b) =>
        b.matches("[aria-pressed=true],[aria-selected=true]"),
      ).length !== 1 ||
      !buttons.includes(btn as HTMLButtonElement)
    ) {
      scene.unsupported++;
      continue;
    }
    const identity = (b: HTMLButtonElement, i: number) => {
      const val =
        b.getAttribute("aria-controls") || b.getAttribute("data-review-id");
      return val && /^[a-zA-Z0-9_-]{1,64}$/.test(val)
        ? val
        : "@" + i + "/" + buttons.length;
    };
    const selected = buttons.indexOf(btn as HTMLButtonElement);
    scene.tabs[id] = identity(buttons[selected]!, selected);
    const wanted = next?.tabs[id];
    if (wanted && wanted !== scene.tabs[id] && next?.path === path) {
      const valid = buttons.filter(
        (b, i) =>
          identity(b, i) === wanted &&
          !b.disabled &&
          b.getAttribute("aria-disabled") !== "true" &&
          b.checkVisibility(),
      );
      if (valid.length === 1) valid[0]!.click();
    }
  }
  for (const el of document.querySelectorAll<HTMLElement>(
    "details,button[aria-expanded][aria-controls]",
  )) {
    if (el.closest(skip)) continue;
    const id = key(el);
    if (!id) continue;
    const open =
      el instanceof HTMLDetailsElement
        ? el.open
        : el.getAttribute("aria-expanded") === "true";
    scene.expanded[id] = open;
    const want = next?.expanded[id];
    if (next?.path === path && want !== undefined && want !== open) {
      if (el instanceof HTMLDetailsElement) el.open = want;
      else if (
        el instanceof HTMLButtonElement &&
        !el.form &&
        !el.disabled &&
        el.type === "button" &&
        el.checkVisibility() &&
        document.getElementById(el.getAttribute("aria-controls")!)
      )
        el.click();
    }
  }
  if (next?.path === path)
    window.scrollTo({
      left: next.scroll[0],
      top: next.scroll[1],
      behavior: "instant",
    });
  return scene;
}
export async function readScene(view: HostView, next?: Scene): Promise<Scene> {
  const code =
    "(" +
    stateOfPage.toString() +
    ")(" +
    (next ? JSON.stringify(next) : "") +
    ")";
  return view.wc.executeJavaScriptInIsolatedWorld(1024, [{ code }]);
}
const key = (s: Scene) => JSON.stringify(s);
export class Pairing {
  private timer?: NodeJS.Timeout;
  private epoch = 0;
  private last?: [Scene, Scene];
  private cache = new WeakMap<HostView, Scene>();
  private running = false;
  constructor(private signal: (msg: string) => void) {}
  remember(host: HostView) {
    return this.cache.get(host);
  }
  capture(view: HostView) {
    void readScene(view)
      .then((s) => {
        if (s.path === view.site.pathname + view.site.hash)
          this.cache.set(view, s);
      })
      .catch(() => {});
  }
  async restore(view: HostView, s?: Scene) {
    if (s) {
      await readScene(view, s);
      await view.settle();
      await readScene(view, s);
    }
  }
  stop() {
    this.epoch++;
    clearInterval(this.timer);
    this.timer = undefined;
    this.last = undefined;
  }
  async pair(primary: HostView, secondary: HostView) {
    this.stop();
    const epoch = this.epoch;
    const tick = async () => {
      if (this.running || this.epoch !== epoch) return;
      this.running = true;
      try {
        const [a, b] = await Promise.all([
          readScene(primary),
          readScene(secondary),
        ]);
        if (epoch !== this.epoch) return;
        if (a.path !== b.path) {
          this.signal("页面不同，已暂停联动");
          return;
        }
        const lead =
          this.last &&
          key(a) === key(this.last[0]) &&
          key(b) !== key(this.last[1])
            ? 1
            : 0;
        if (
          this.last &&
          key(a) === key(this.last[0]) &&
          key(b) === key(this.last[1])
        )
          return;
        if (key(a) !== key(b)) {
          const target = lead === 0 ? secondary : primary,
            from = lead === 0 ? a : b;
          await readScene(target, from);
          await new Promise((resolve) => setTimeout(resolve, 95));
          if (this.epoch !== epoch) return;
          await target.wc.executeJavaScriptInIsolatedWorld(1024, [
            {
              code:
                "window.scrollTo({top:" +
                from.scroll[1] +
                ",left:" +
                from.scroll[0] +
                ",behavior:'instant'})",
            },
          ]);
        }
        const both = await Promise.all([
          readScene(primary),
          readScene(secondary),
        ]);
        if (this.epoch !== epoch) return;
        this.last = both;
        this.signal(
          key(both[0]) === key(both[1]) &&
            !both[0].unsupported &&
            !both[0].dialogs
            ? "已对齐可同步状态"
            : "部分状态未对齐，请核对",
        );
      } catch {
        if (epoch === this.epoch) this.signal("页面切换中，等待对齐");
      } finally {
        this.running = false;
      }
    };
    this.timer = setInterval(() => void tick(), 270);
    await tick();
  }
}
