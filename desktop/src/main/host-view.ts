import path from "node:path";
import { bundle } from "./paths";
import { WebContentsView, session, Menu } from "electron";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import type { Bounds, Mode, Target, AuditSummary } from "../shared/contracts";
import { previewSource, type QuickDesign } from "./lab";

export type AuditInput = {
  selector: string;
  protectedTargets: string[];
  locks: string[];
  parts: string[];
};
export type Appearance = {
  color: number[] | null;
  background: number[] | null;
  radius: number;
  shadow: string;
  border: string;
  weight: string;
};
export type Snapshot = {
  scope: string | null;
  appearance: string | null;
  styleRevision: string | null;
  selectedStyle: Appearance | null;
  tested: number;
  unknown: number;
  ratios: { ratio: number | null }[];
  locked: Record<string, string | null>;
  overflow: number;
  matches: number;
  visible: boolean;
  motion: Mode;
  viewport: { width: number; height: number };
};
export type Quality = { issues: string[]; tested: number; unknown: number };
export function summary(
  snapshot: Snapshot,
  issues: string[] = [],
): AuditSummary {
  const ratios = snapshot.ratios.flatMap((item) =>
    item.ratio == null ? [] : [item.ratio],
  );
  return {
    mode: snapshot.motion,
    tested: snapshot.tested,
    unknown: snapshot.unknown,
    min: ratios.length ? Math.min(...ratios) : null,
    issues,
  };
}
type Hooks = {
  pick: (target: Target, source: HostView) => void;
  togglePick: () => void;
  freezeFrame: (source: HostView) => void;
  cancel: () => void;
  error: (text: string) => void;
  flip: (step: -1 | 1) => void;
  palette: () => void;
};
export const redaction =
  "input, textarea, select, [contenteditable], [contenteditable] *, [role=textbox], [role=textbox] *, [data-private], [data-private] * { -webkit-text-fill-color: transparent !important; color: transparent !important; caret-color: transparent !important;text-shadow: none !important; background-image: none !important; }";
function permitted(
  request: { url: string; method: string; resourceType: string },
  url: URL,
) {
  if (!["GET", "HEAD"].includes(request.method)) return false;
  try {
    const dest = new URL(request.url);
    if (dest.protocol === "data:" || dest.protocol === "blob:")
      return request.resourceType !== "mainFrame";
    if (
      dest.hostname !== "127.0.0.1" ||
      dest.port !== url.port ||
      dest.username ||
      dest.password
    )
      return false;
    const pathname = decodeURIComponent(dest.pathname);
    if (
      /(?:^|\/)(?:\.env|\.git|\.npmrc|\.ssh|\.codex|api(?:\/|$)|graphql(?:\/|$)|credentials\.json|auth(?:\/|$))/.test(
        pathname,
      )
    )
      return false;
    if (dest.protocol === "ws:")
      return (
        pathname === "/" ||
        pathname === "/_next/webpack-hmr" ||
        pathname === "/_next/hmr"
      );
    return dest.origin === url.origin;
  } catch {
    return false;
  }
}

export class HostView {
  readonly view: WebContentsView;
  readonly wc: Electron.WebContents;
  readonly site: URL;
  private remote?: string;
  private world?: number;
  private attached = false;
  private closed = false;
  private selecting = false;
  private maskKey?: string;
  private highlight?: NodeJS.Timeout;
  private bounds?: Bounds;
  private sizeKey = "";
  private layoutQueue = Promise.resolve();
  private worldQueue?: Promise<void>;
  private generation = 0;
  blockedWrites = 0;
  blockedExternal = 0;

  constructor(
    url: string,
    readonly hooks: Hooks,
  ) {
    this.site = new URL(url);
    if (
      this.site.hostname !== "127.0.0.1" ||
      this.site.protocol !== "http:" ||
      !this.site.port
    )
      throw Error("仅支持工作台管理的本机地址");
    const guest = session.fromPartition("lab-" + randomUUID(), {
      cache: false,
    });
    guest.setPermissionRequestHandler((_wc, _permission, answer) =>
      answer(false),
    );
    guest.setPermissionCheckHandler(() => false);
    guest.on("will-download", (event) => event.preventDefault());
    guest.webRequest.onBeforeRequest((request, answer) => {
      const allowed = permitted(request, this.site);
      if (!allowed) {
        if (!["GET", "HEAD"].includes(request.method)) this.blockedWrites++;
        else this.blockedExternal++;
      }
      answer({ cancel: !allowed });
    });
    this.view = new WebContentsView({
      webPreferences: {
        session: guest,
        preload: path.join(bundle, "../preload/host.cjs"),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
        navigateOnDragDrop: false,
        backgroundThrottling: false,
        disableDialogs: true,
      },
    });
    this.view.setBorderRadius(8);
    this.wc = this.view.webContents;
    this.wc.setWindowOpenHandler(() => ({ action: "deny" }));
    this.wc.on("will-navigate", (event, to) => {
      if (
        !permitted(
          { url: to, method: "GET", resourceType: "mainFrame" },
          this.site,
        )
      )
        event.preventDefault();
    });
    this.wc.on("will-attach-webview", (event) => event.preventDefault());
    this.wc.on("did-start-navigation", (_event, _url, inside, main) => {
      if (main && !inside) {
        this.remote = undefined;
        this.world = undefined;
        this.worldQueue = undefined;
        this.generation++;
      }
    });
    this.wc.on("render-process-gone", () => {
      if (!this.closed) this.hooks.error("预览渲染已停止，请重新加载");
    });
    const pickAt = async (x: number, y: number) => {
      if (
        this.closed ||
        this.selecting ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        x < 0 ||
        y < 0 ||
        x > 16384 ||
        y > 16384
      )
        return;
      try {
        const target = await this.invoke<Target>("pointPick", [x, y]);
        this.hooks.pick(target, this);
      } catch {
        this.hooks.error("请在可见的非输入控件上重新拾取");
      }
    };
    this.wc.ipc.on("lab:point-pick", (event, x: number, y: number) => {
      if (event.sender === this.wc && event.senderFrame === this.wc.mainFrame)
        void pickAt(x, y);
    });
    this.wc.on("context-menu", (event, { x, y, isEditable }) => {
      if (isEditable || this.selecting || this.closed) return;
      event.preventDefault();
      Menu.buildFromTemplate([
        { label: "在 UI Lab 拾取这个部件", click: () => void pickAt(x, y) },
      ]).popup();
    });
    this.wc.on("before-input-event", (event, input) => {
      if (input.type !== "keyDown") return;
      if (this.selecting && input.key === "Escape") {
        event.preventDefault();
        void this.cancelInspect();
        return;
      }
    });
    this.wc.ipc.on("lab:shortcut", (event, action: unknown) => {
      if (
        this.closed ||
        event.senderFrame !== this.wc.mainFrame ||
        event.sender !== this.wc
      )
        return;
      if (action === "freeze") this.hooks.freezeFrame(this);
      if (action === "pick") this.hooks.togglePick();
      if (action === "palette") this.hooks.palette();
      if (action === "previous" || action === "next")
        this.hooks.flip(action === "previous" ? -1 : 1);
    });
    const debuggerClient = this.wc.debugger;
    debuggerClient.attach("1.3");
    this.attached = true;
    debuggerClient.on("detach", () => {
      this.attached = false;
      if (!this.closed) this.hooks.error("CDP 已断开，请重新挂载");
    });
    debuggerClient.on("message", (_event, method, params) => {
      if (method === "Overlay.inspectNodeRequested" && this.selecting) {
        this.selecting = false;
        void this.inspectNode(params.backendNodeId).catch((error: unknown) => {
          this.hooks.cancel();
          const code = error instanceof Error ? error.message : "";
          const details =
            code.match(
              /(?:DOM|Overlay|Page|Runtime)\.\w+|^拾取[^\n]{1,80}|^无法在当前页面[^\n]{1,60}/,
            )?.[0] ?? "DOM";
          this.hooks.error("未能定位控件，请重新拾取 · " + details);
        });
      }
      if (method === "Overlay.inspectModeCanceled" && this.selecting) {
        this.selecting = false;
        this.hooks.cancel();
      }
    });
  }
  command<T = void>(
    method: string,
    params: Record<string, unknown> = {},
  ): Promise<T> {
    if (!this.attached || this.wc.isDestroyed())
      return Promise.reject(Error("预览没有连接"));
    return new Promise<T>((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(Error("浏览器响应超时 · " + method)),
        method === "Runtime.callFunctionOn" ? 28000 : 12000,
      );
      this.wc.debugger.sendCommand(method, params).then(
        (result) => {
          clearTimeout(timeout);
          resolve(result as T);
        },
        (error) => {
          clearTimeout(timeout);
          reject(
            Error(
              method +
                " · " +
                (error instanceof Error ? error.message.slice(0, 90) : "失败"),
            ),
          );
        },
      );
    });
  }
  watchActions(keys: string[]) {
    if (!keys.length) return;
    const code =
      "(" +
      function observe(actions: string[]) {
        if (Reflect.has(globalThis, "__uiActions")) return;
        const counts = new Map<string, number>();
        Reflect.set(globalThis, "__uiActions", counts);
        for (const type of ["pointerup", "click", "keydown"]) {
          document.addEventListener(
            type,
            (e) => {
              if (
                !e.isTrusted ||
                !(e.target instanceof Element) ||
                e.target.closest(
                  "input,textarea,select,[contenteditable],[data-private],[role=textbox]",
                )
              )
                return;
              for (const selector of actions)
                if (e.target.closest(selector))
                  counts.set(selector, (counts.get(selector) ?? 0) + 1);
            },
            true,
          );
        }
      }.toString() +
      ")(" +
      JSON.stringify([...new Set(keys)]) +
      ")";
    void this.wc
      .executeJavaScriptInIsolatedWorld(1023, [{ code }])
      .catch(() => {});
  }
  async load() {
    // Chromium does not have a renderer process for a fresh WebContentsView
    // until the first navigation. Protocol commands before that can hang.
    await this.wc.loadURL(this.site.href);
    await this.command("Page.enable");
    await this.command("DOM.enable");
    await this.command("CSS.enable");
    await this.command("Overlay.enable");
    await this.ready();
  }
  async ready() {
    if (this.remote) return;
    if (this.worldQueue) return this.worldQueue;
    const run = this.generation;
    this.worldQueue = (async () => {
      const { frameTree } = await this.command<{
        frameTree: { frame: { id: string } };
      }>("Page.getFrameTree");
      const { executionContextId } = await this.command<{
        executionContextId: number;
      }>("Page.createIsolatedWorld", {
        frameId: frameTree.frame.id,
        worldName: "UI Lab · local inspector",
      });
      const { result, exceptionDetails } = await this.command<{
        result: { objectId?: string };
        exceptionDetails?: unknown;
      }>("Runtime.evaluate", {
        expression: previewSource,
        contextId: executionContextId,
        objectGroup: "ui-lab",
        silent: true,
      });
      if (exceptionDetails || !result.objectId || this.generation !== run)
        throw Error("预览脚本未就绪，请刷新");
      this.world = executionContextId;
      this.remote = result.objectId;
    })();
    try {
      await this.worldQueue;
    } finally {
      if (this.generation === run) this.worldQueue = undefined;
    }
  }
  private async invoke<T>(
    method:
      | "reviewFrame"
      | "reviewPause"
      | "layoutAreas"
      | "survey"
      | "reveal"
      | "identifyTarget"
      | "pointPick"
      | "preview"
      | "measure"
      | "compare"
      | "clear"
      | "pick",
    params: unknown[] = [],
    node?: string,
  ): Promise<T> {
    await this.ready();
    const result = await this.command<{
      result: { value: T };
      exceptionDetails?: unknown;
    }>("Runtime.callFunctionOn", {
      objectId: this.remote,
      functionDeclaration:
        "function(...args){return this." + method + "(...args)}",
      arguments: node
        ? [{ objectId: node }]
        : params.map((value) => ({ value })),
      returnByValue: true,
      awaitPromise: true,
      silent: true,
    });
    if (result.exceptionDetails) {
      const detail = result.exceptionDetails as {
        exception?: { className?: string; description?: string };
        lineNumber?: number;
        stackTrace?: {
          callFrames?: { functionName: string; lineNumber: number }[];
        };
      };
      const frame = detail.stackTrace?.callFrames?.[0];
      const diagnostic =
        detail.exception?.description?.match(
          /^(?:ReferenceError: [a-zA-Z_]+ is not defined|TypeError: [a-zA-Z_.]+ is not a function|Error: 请选取[\u4e00-\u9fff]+)/,
        )?.[0] ?? detail.exception?.className;
      throw Error(
        "无法在当前页面执行 " +
          method +
          " · " +
          diagnostic +
          " @ " +
          (frame?.lineNumber ?? detail.lineNumber),
      );
    }
    return result.result.value;
  }
  private async inspectNode(backendNodeId: number) {
    await this.command("Overlay.setInspectMode", {
      mode: "none",
      highlightConfig: {},
    });
    await this.ready();
    const { object } = await this.command<{ object: { objectId: string } }>(
      "DOM.resolveNode",
      { backendNodeId, executionContextId: this.world },
    );
    try {
      const target = await this.invoke<Target>(
        "identifyTarget",
        [],
        object.objectId,
      );
      await this.highlightNode({ backendNodeId });
      this.hooks.pick(target, this);
    } finally {
      await this.command("Runtime.releaseObject", {
        objectId: object.objectId,
      }).catch(() => {});
    }
  }
  private async highlightNode(
    node: { nodeId: number } | { backendNodeId: number },
  ) {
    clearTimeout(this.highlight);
    await this.command("Overlay.highlightNode", {
      ...node,
      highlightConfig: {
        showInfo: false,
        contentColor: { r: 85, g: 68, b: 238, a: 0.18 },
        paddingColor: { r: 85, g: 68, b: 238, a: 0.12 },
        borderColor: { r: 81, g: 69, b: 217, a: 1 },
      },
    });
    this.highlight = setTimeout(() => void this.clearHighlight(), 1650);
  }
  async clearHighlight() {
    clearTimeout(this.highlight);
    this.highlight = undefined;
    await this.command("Overlay.hideHighlight").catch(() => {});
  }
  async startInspect() {
    await this.clearHighlight();
    await this.ready();
    await this.command("Overlay.setInspectMode", {
      mode: "searchForNode",
      highlightConfig: {
        showInfo: false,
        showStyles: false,
        contentColor: { r: 85, g: 68, b: 238, a: 0.17 },
        borderColor: { r: 81, g: 69, b: 217, a: 1 },
      },
    });
    this.selecting = true;
    this.wc.focus();
  }
  async cancelInspect() {
    if (!this.selecting) return;
    this.selecting = false;
    await this.command("Overlay.setInspectMode", {
      mode: "none",
      highlightConfig: {},
    }).catch(() => {});
    this.hooks.cancel();
  }
  reviewFrame() {
    return this.invoke<import("../shared/notes").Frame>("reviewFrame");
  }
  pauseForReview(frozen: boolean) {
    return this.invoke<{ animations: number; media: number }>("reviewPause", [
      frozen,
    ]);
  }
  layoutAreas(rect?: import("../shared/designs").Rectangle, selector?: string) {
    return this.invoke<{
      path: string;
      areas: import("../shared/designs").Area[];
    }>("layoutAreas", [rect ?? null, selector ?? ""]);
  }
  survey() {
    return this.invoke<
      {
        selector: string;
        tag: string;
        group: boolean;
        buttons: number;
        width: number;
        height: number;
        font: number;
        transition: number;
        overflow: number;
      }[]
    >("survey");
  }
  async reveal(selector: string) {
    if (this.selecting || this.maskKey) throw Error("请先结束拾取或录制");
    const { root } = await this.command<{ root: { nodeId: number } }>(
      "DOM.getDocument",
      { depth: 0 },
    );
    const { nodeIds } = await this.command<{ nodeIds: number[] }>(
      "DOM.querySelectorAll",
      { nodeId: root.nodeId, selector },
    );
    const [nodeId] = nodeIds;
    if (!nodeId || nodeIds.length !== 1) throw Error("部件已变化，请重新拾取");
    await this.command("DOM.scrollIntoViewIfNeeded", { nodeId });
    await this.highlightNode({ nodeId });
  }
  pick(selector: string) {
    return this.invoke<Target>("pick", [selector]);
  }
  async clear() {
    if (this.highlight) await this.clearHighlight();
    if (this.remote) await this.invoke<void>("clear");
  }
  async apply(input: AuditInput, card: QuickDesign) {
    return this.invoke<Quality>("preview", [
      { ...input, base: [] },
      card.designs,
    ]);
  }
  async measure(input: AuditInput) {
    return this.invoke<Snapshot>("measure", [input]);
  }
  async compare(parent: Snapshot, after: Snapshot) {
    return this.invoke<Quality>("compare", [parent, after]);
  }
  async media(mode: Mode) {
    await this.command("Emulation.setEmulatedMedia", {
      media: "screen",
      features: [{ name: "prefers-reduced-motion", value: mode }],
    });
  }
  async settle() {
    await this.layoutQueue;
    await this.ready();
    await this.command("Runtime.evaluate", {
      expression:
        "document.fonts.ready.then(()=>new Promise(resolve=>{setTimeout(()=>resolve(true),160);requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))}))",
      contextId: this.world,
      awaitPromise: true,
      returnByValue: true,
    });
  }
  setBounds(bounds: Bounds, viewport: number) {
    if (this.closed) return;
    this.bounds = bounds;
    this.view.setBounds(bounds);
    const width = viewport || bounds.width;
    const scale = bounds.width / width;
    const height = Math.round(bounds.height / scale);
    const key = [width, height, scale].join("/");
    if (this.sizeKey === key) return;
    this.sizeKey = key;
    this.layoutQueue = this.layoutQueue
      .then(async () => {
        if (this.closed || this.sizeKey !== key) return;
        await this.command("Emulation.setDeviceMetricsOverride", {
          mobile: false,
          width,
          height,
          deviceScaleFactor: 1,
          scale,
          screenWidth: width,
          screenHeight: height,
        });
      })
      .catch(() => {
        if (!this.closed) this.hooks.error("视口缩放失败，请切换尺寸重试");
      });
  }
  get rectangle() {
    return this.bounds;
  }
  async mask(enabled: boolean) {
    if (enabled && !this.maskKey) {
      await this.clearHighlight();
      this.maskKey = await this.wc.insertCSS(redaction, { cssOrigin: "user" });
      await this.settle();
    } else if (!enabled && this.maskKey) {
      await this.wc.removeInsertedCSS(this.maskKey).catch(() => {});
      this.maskKey = undefined;
    }
  }
  async screenshot() {
    const restore = !this.maskKey;
    try {
      await this.mask(true);
      const { data } = await this.command<{ data: string }>(
        "Page.captureScreenshot",
        { format: "png", fromSurface: true, captureBeyondViewport: false },
      );
      return Buffer.from(data, "base64");
    } finally {
      if (restore) await this.mask(false);
    }
  }
  async waitForChange(scope: string, revision: string, timeout = 16000) {
    const deadline = Date.now() + timeout;
    const selector = '[data-uil-scope="' + scope + '"]';
    while (!this.closed && Date.now() < deadline) {
      try {
        const ready = await this.measure({
          selector,
          parts: [],
          locks: [],
          protectedTargets: [],
        });
        if (
          ready.visible &&
          ready.matches === 1 &&
          ready.styleRevision === revision
        ) {
          await this.settle();
          return true;
        }
      } catch {
        /* A dev-server reload replaces the isolated world. */
      }
      await wait(200);
    }
    return false;
  }
  async waitForTarget(selector: string, timeout = 18000) {
    const until = Date.now() + timeout;
    do {
      try {
        const item = await this.pick(selector);
        if (item.bounds.width > 0 && item.bounds.height > 0) return item;
      } catch {
        /* still hydrating */
      }
      await wait(180);
    } while (Date.now() < until && !this.closed);
    throw Error("候选页面找不到原选区，请检查源码差异");
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    clearTimeout(this.highlight);
    if (this.attached) this.wc.debugger.detach();
    if (!this.wc.isDestroyed()) this.wc.close({ waitForBeforeUnload: false });
  }
}
