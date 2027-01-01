import { WebContentsView, type BrowserWindow } from "electron";
import path from "node:path";
import { bundle } from "./paths";
import type { Stage } from "./stage";
import type { State, Project } from "../shared/contracts";
import {
  rectangle,
  type DesignAction,
  type Rectangle,
  type ScopeSelection,
} from "../shared/designs";
import { locate } from "./structure";
import type { HostView } from "./host-view";

export async function resolveScope(
  view: HostView,
  dir: string,
  project: Project,
  box?: Rectangle,
  only?: string,
): Promise<ScopeSelection> {
  const { path: current, areas } = await view.layoutAreas(box, only);
  if (current.replace(/\/$/, "") !== project.route.replace(/\/$/, ""))
    throw Error("页面已跳转，请先重新挂载当前路由");
  const zones: ScopeSelection["zones"] = [];
  for (const area of areas.slice(0, 22)) {
    if (!only && area.tag === "form") continue;
    try {
      const target = await view.pick(area.selector);
      if (target.selector !== area.selector) continue;
      locate(dir, target, project.route, true);
      zones.push(area);
    } catch {
      continue;
    }
    if (zones.length >= (only ? 1 : 8)) break;
  }
  if (!zones.length)
    throw Error("没有能独立定位的源码部件，请扩大框选范围或选取父级");
  const enabled = box
    ? zones.filter(
        (z) =>
          !zones.some(
            (other) =>
              other !== z &&
              other.rect.width * other.rect.height >
                z.rect.width * z.rect.height &&
              z.rect.x >= other.rect.x &&
              z.rect.y >= other.rect.y &&
              z.rect.x + z.rect.width <= other.rect.x + other.rect.width &&
              z.rect.y + z.rect.height <= other.rect.y + other.rect.height,
          ),
      )
    : zones;
  return {
    kind: only ? "component" : box ? "region" : "page",
    zones,
    enabled: enabled.map((z) => z.selector),
  };
}
export class Framing {
  private layer?: WebContentsView;
  constructor(
    private window: BrowserWindow,
    stage: Stage,
    private state: State,
    private dispatch: (action: DesignAction) => void,
  ) {
    stage.frameBounds = (rect) => {
      if (!this.layer) return;
      this.layer.setVisible(!!rect);
      if (rect) this.layer.setBounds(rect);
    };
  }
  async start(view: HostView) {
    this.stop();
    if (!view.rectangle) throw Error("请先打开网页");
    const layer = new WebContentsView({
      webPreferences: {
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        preload: path.join(bundle, "../preload/notes.cjs"),
      },
    });
    this.layer = layer;
    layer.setBackgroundColor("#00000000");
    layer.setBorderRadius(8);
    const wc = layer.webContents;
    wc.setWindowOpenHandler(() => ({ action: "deny" }));
    wc.on("will-navigate", (e) => e.preventDefault());
    wc.ipc.on("ui:region", (event, input) => {
      if (
        layer !== this.layer ||
        event.sender !== wc ||
        event.senderFrame !== wc.mainFrame
      )
        return;
      const box = rectangle.safeParse(input);
      this.dispatch(
        box.success ? { op: "region", rect: box.data } : { op: "cancelFrame" },
      );
    });
    try {
      await wc.loadFile(path.join(bundle, "../walkthrough/index.html"), {
        query: { area: "select" },
      });
      if (layer !== this.layer) return;
      layer.setBounds(view.rectangle);
      this.window.contentView.addChildView(layer);
      this.state.framing = true;
      wc.focus();
    } catch (e) {
      this.stop();
      throw e;
    }
  }
  stop() {
    if (this.layer) {
      if (!this.window.isDestroyed())
        this.window.contentView.removeChildView(this.layer);
      this.layer.webContents.close({ waitForBeforeUnload: false });
      this.layer = undefined;
    }
    this.state.framing = false;
  }
}
