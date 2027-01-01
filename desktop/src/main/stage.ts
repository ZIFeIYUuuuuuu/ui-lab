import { Pairing } from "./scene";
import type { BrowserWindow } from "electron";
import type { Bounds, Mode, State, Target } from "../shared/contracts";
import { HostView } from "./host-view";

export class Stage {
  public pairing = new Pairing((msg) => {
    if (this.state.align !== msg) {
      this.state.align = msg;
      this.changed?.();
    }
  });
  changed?: () => void;
  private pairId = "";
  private views = new Map<string, HostView>();
  private mounted = new Set<HostView>();
  private suspended = false;
  frameBounds?: (rect?: Bounds) => void;
  overlay?: (host?: HostView) => void;
  private slot: Bounds = { x: 0, y: 0, width: 0, height: 0 };
  constructor(
    private window: BrowserWindow,
    private state: State,
    private hooks: {
      pick: (target: Target, source: HostView) => void;
      togglePick: () => void;
      freezeFrame: (source: HostView) => void;
      cancel: () => void;
      error: (text: string) => void;
      flip: (step: -1 | 1) => void;
      palette: () => void;
    },
  ) {}
  private get primary() {
    if (this.state.studio.preview) return "studio-preview";
    if (this.state.demo) return "demo";
    return this.state.cards.find((card) => card.id === this.state.current)
      ?.track === "quick"
      ? "original"
      : this.state.current;
  }
  get selected() {
    return this.get(this.primary);
  }
  get(id: string) {
    const view = this.views.get(id);
    if (!view) throw Error("请先挂载项目");
    return view;
  }
  has(id: string) {
    return this.views.has(id);
  }
  async add(id: string, url: string) {
    if (this.has(id)) throw Error("视图已存在");
    const host = new HostView(url, this.hooks);
    this.views.set(id, host);
    try {
      const width = this.state.viewport || 1440;
      host.view.setBounds({ x: 0, y: 0, width, height: 900 });
      const limit = setTimeout(() => host.wc.stop(), 45000);
      try {
        await host.load();
      } finally {
        clearTimeout(limit);
      }
      host.setBounds({ x: 0, y: 0, width, height: 900 }, width);
      await host.media(this.state.motion);
      await host.settle();
      return host;
    } catch (error) {
      this.remove(id);
      throw error;
    }
  }
  stash() {
    this.pairing.stop();
    this.pairId = "";
    for (const host of this.mounted)
      this.window.contentView.removeChildView(host.view);
    this.mounted.clear();
    const views = this.views;
    this.views = new Map();
    return views;
  }
  resume(views: Map<string, HostView>) {
    this.views = views;
    this.layout();
  }
  sync(force = true) {
    if (force) this.pairId = "";
    this.layout();
  }
  setSuspended(hidden: boolean) {
    if (this.suspended === hidden) return;
    this.suspended = hidden;
    this.layout();
  }
  async toggleCompare() {
    if (this.state.compare) {
      this.state.compare = false;
      this.layout();
      return;
    }
    this.state.compareId = "original";
    if (
      this.primary === "original" &&
      !this.state.cards.some(
        (card) => card.stage === "ready" && this.has(card.id),
      )
    ) {
      if (!this.has("second"))
        await this.add("second", this.get("original").site.href);
    }
    this.state.compare = true;
    this.layout();
  }
  compareTo(id: string) {
    if (
      !this.state.compare ||
      id === this.primary ||
      !(
        id === "original" ||
        this.state.cards.some(
          (c) => c.id === id && c.stage === "ready" && this.has(id),
        )
      )
    )
      throw Error("请选择其他版本对照");
    this.state.compareId = id;
    this.layout();
  }
  async media(mode: Mode) {
    await Promise.all([...this.views.values()].map((view) => view.media(mode)));
  }
  layout(rect?: Bounds) {
    if (rect) this.slot = rect;
    const size = this.window.getContentBounds();
    // Always intersect the renderer's measured empty slot with the native window.
    const x = Math.max(0, this.slot.x),
      y = Math.max(72, this.slot.y);
    const width = Math.min(this.slot.width, size.width - x);
    const height = Math.min(this.slot.height, size.height - y - 26);
    const active = this.views.get(this.primary);
    if (
      this.state.compare &&
      (this.state.compareId === this.primary || !this.has(this.state.compareId))
    ) {
      this.state.compareId =
        this.primary === "original"
          ? (this.state.cards.find(
              (row) => row.stage === "ready" && this.has(row.id),
            )?.id ?? "original")
          : "original";
    }
    const second =
      this.primary === "original" && this.state.compareId === "original"
        ? "second"
        : this.state.compareId;
    const other = this.state.compare ? this.views.get(second) : undefined;
    const visible =
      !this.suspended && width > 100 && height > 100 && active
        ? other && other !== active
          ? [other, active]
          : [active]
        : [];
    const desired = new Set(visible);
    for (const host of this.mounted)
      if (!desired.has(host)) {
        void host.clearHighlight();
        this.window.contentView.removeChildView(host.view);
        this.mounted.delete(host);
      }
    const gutter = visible.length === 2 ? 10 : 0;
    const w = Math.floor((width - gutter) / Math.max(1, visible.length));
    const viewport = this.state.demo
      ? 0
      : this.state.viewport || (visible.length === 2 ? width : 0);
    visible.forEach((host, index) => {
      host.wc.send(
        "lab:deck",
        !this.state.demo &&
          this.state.cards.some((card) => card.stage === "ready"),
      );
      host.setBounds(
        { x: x + index * (w + gutter), y, width: w, height },
        viewport,
      );
      if (!this.mounted.has(host)) {
        this.window.contentView.addChildView(host.view);
        this.mounted.add(host);
      }
    });
    const pair =
      other &&
      other !== active &&
      active &&
      visible.length === 2 &&
      this.state.linkViews
        ? [active.wc.id, other.wc.id].join("/")
        : "";
    if (pair !== this.pairId || !pair) {
      this.pairId = pair;
      if (pair && active && other) {
        this.state.align = "正在对齐";
        void this.pairing.pair(active, other);
      } else {
        this.pairing.stop();
        this.state.align = undefined;
      }
    }
    this.frameBounds?.(
      visible.length === 1 ? visible[0]?.rectangle : undefined,
    );
    this.overlay?.(visible.length === 1 ? visible[0] : undefined);
  }
  remove(id: string) {
    const host = this.views.get(id);
    if (!host) return;
    if (this.mounted.delete(host) && !this.window.isDestroyed())
      this.window.contentView.removeChildView(host.view);
    this.views.delete(id);
    host.close();
  }
  reset(keepOriginal = false) {
    this.pairing.stop();
    this.pairId = "";
    for (const key of this.views.keys())
      if (!keepOriginal || key !== "original") this.remove(key);
    this.state.current = "original";
    this.state.compare = false;
    this.state.compareId = "original";
    this.layout();
  }
}
