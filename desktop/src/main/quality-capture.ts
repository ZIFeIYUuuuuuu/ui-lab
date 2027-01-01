import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { nativeImage } from "electron";
import { setTimeout as wait } from "node:timers/promises";
import type { Controller } from "./controller";
import type { HostView } from "./host-view";
import type {
  LoopRun,
  FrameSet,
  Zone,
  EvidenceFrame,
  BrowserFacts,
} from "../shared/quality";
import { resolveScope } from "./framing";
import { sha, mkdir, storage, inside } from "./paths";
import { checkPublic } from "./structure";

export const qualityRoot = path.join(storage, "quality");
const uuid = /^[a-f0-9-]{36}$/;
const frameName = /^(?:wide|compact|full|scroll|focus|reduced|target)$/;
export function folder(id: string) {
  if (!uuid.test(id)) throw Error("评审 ID 无效");
  return path.join(qualityRoot, id);
}
export function readFrame(run: LoopRun, round: string, id: string) {
  const entry = run.rounds
    .find((r) => r.id === round)
    ?.frames.find((frame) => frame.id === id);
  if (!entry || !uuid.test(round) || !frameName.test(id))
    throw Error("找不到当前评审画面");
  const file = path.join(folder(run.id), round, id + ".jpg");
  if (
    !inside(qualityRoot, file) ||
    fs.realpathSync(file) !== file ||
    fs.statSync(file).size > 2100000
  )
    throw Error("画面位置或大小异常");
  const bytes = fs.readFileSync(file);
  if (sha(bytes) !== entry.hash) throw Error("画面已变更，必须重新采集");
  return "data:image/jpeg;base64," + bytes.toString("base64");
}
export function currentVersion(app: Controller) {
  const state = app.state;
  return (
    state.cards.find((card) => card.id === state.current)?.versionId ??
    (state.current === "original" ? (state.appliedVersion ?? "original") : "")
  );
}
// Capture an independent, fresh public render. Never read form contents, host text,
// cookies or key values. The original user's browser session is not duplicated.
function observe() {
  const html = document.documentElement;
  const controls = [
    ...document.querySelectorAll<HTMLElement>(
      "button,summary,a[href],[role=button],[role=tab]",
    ),
  ];
  const fields = [
    ...document.querySelectorAll(
      "input,textarea,select,iframe,webview,video,canvas,object,embed,[contenteditable],[role=textbox],[data-private],[data-sensitive],[data-secret]",
    ),
  ];
  const visible = fields.filter(
    (n) =>
      getComputedStyle(n).visibility !== "hidden" && n.getClientRects().length,
  );
  const link = controls.find((n) => {
    const r = n.getBoundingClientRect();
    return (
      r.width > 8 &&
      r.height > 8 &&
      r.y > 4 &&
      r.bottom < innerHeight - 5 &&
      !n.closest("form,[data-private],[data-sensitive]")
    );
  });
  const rect = link?.getBoundingClientRect();
  return {
    width: innerWidth,
    height: innerHeight,
    scheme: matchMedia("(prefers-color-scheme:dark)").matches
      ? "dark"
      : "light",
    scrollHeight: html.scrollHeight,
    overflow: Math.max(0, html.scrollWidth - innerWidth),
    masked: fields.length,
    unmasked: visible.length,
    interactive: controls.length,
    focused: !!document.activeElement?.matches(":focus-visible:not(body)"),
    reduced: matchMedia("(prefers-reduced-motion:reduce)").matches,
    broken: [...document.images].filter(
      (img) => img.complete && !img.naturalWidth && img.hasAttribute("src"),
    ).length,
    route: location.pathname + location.hash,
    anchor: rect ? [rect.x + rect.width / 2, rect.y + rect.height / 2] : null,
    structure: controls
      .slice(0, 280)
      .map((n) => [
        n.localName,
        n.matches("[aria-pressed=true]"),
        n.matches("[aria-selected=true]"),
        n.matches(":disabled"),
      ]),
  };
}
const veil =
  "input,textarea,select,iframe,webview,canvas,video,object,embed,[contenteditable],[role=textbox],[data-private],[data-sensitive],[data-secret]";
const css =
  veil
    .split(",")
    .flatMap((k) => [k, k + " *", k + "::before", k + "::after"])
    .join(",") +
  "{visibility:hidden!important;opacity:0!important;caret-color:transparent!important}nextjs-portal{visibility:hidden!important}";
const readMetrics = (v: HostView) =>
  v.wc.executeJavaScriptInIsolatedWorld(1027, [
    { code: "(" + observe.toString() + ")()" },
  ]) as Promise<ReturnType<typeof observe>>;
const sameRoute = (a: string, b: string) =>
  a.replace(/\/$/, "") === b.replace(/\/$/, "");
export async function captureReview(
  app: Controller,
  run: LoopRun,
  signal: AbortSignal,
  expected?: Zone[],
): Promise<FrameSet> {
  const project = app.projects.byId(run.project);
  const original = app.stage.selected,
    version = currentVersion(app);
  const id = randomUUID(),
    key = "critique-" + id;
  const dir = mkdir(path.join(folder(run.id), id));
  if (
    !sameRoute(
      new URL(original.wc.getURL()).pathname +
        new URL(original.wc.getURL()).hash,
      run.route,
    )
  )
    throw Error("页面已切换，请重新采集");
  const src =
    app.source.active?.server?.url ?? app.stage.get("original").site.href;
  const t0 = performance.now();
  const v = await app.stage.add(key, src);
  const frames: EvidenceFrame[] = [],
    facts: BrowserFacts[] = [],
    warnings: string[] = [];
  let errors = 0;
  v.wc.on("console-message", (details) => {
    if (details.level === "error") errors++;
  });
  try {
    const previous = run.rounds.at(-1);
    const applied = app.source.active;
    if (applied) {
      applied.lease.inspect();
      await v.waitForTarget(applied.options!.selector);
    }
    await v.mask(true);
    await v.wc.insertCSS(css, { cssOrigin: "user" });
    const configure = async (
      width: number,
      height: number,
      mode: "no-preference" | "reduce",
    ) => {
      signal.throwIfAborted();
      v.setBounds({ x: 0, y: 0, width, height }, width);
      await v.media(mode);
      await v.wc.executeJavaScriptInIsolatedWorld(1027, [
        { code: "scrollTo({top:0,behavior:'instant'})" },
      ]);
      await v.settle();
      await wait(150, undefined, { signal });
      const data = await readMetrics(v);
      if (
        !sameRoute(data.route, run.route) ||
        data.width !== width ||
        data.height !== height ||
        data.reduced !== (mode === "reduce") ||
        data.unmasked
      )
        throw Error("遮蔽、路由或视口核对未通过，未发送画面");
      return data;
    };
    let wide = await configure(1440, 1000, "no-preference");
    const scope = await resolveScope(
      v,
      app.workingDirectory(),
      project,
      undefined,
      run.brief.range === "component" ? run.selected : undefined,
    );
    const zones = scope.zones.filter(
      (z) =>
        !app.state.locks.some(
          (lock) =>
            lock.selector === z.selector || lock.inside.includes(z.selector),
        ),
    );
    const items: Zone[] = expected
      ? expected.map((z) => {
          const hit = zones.find(
            (x) => x.selector === z.selector && x.tag === z.tag,
          );
          if (!hit) throw Error("候选改变了评审区域，已停止自动比较");
          return { ...z, rect: hit.rect };
        })
      : zones.map((z, i) => ({
          key: "Z" + (i + 1),
          kind: z.kind,
          selector: checkPublic(z.selector),
          rect: z.rect,
          tag: z.tag,
        }));
    if (!items.length) throw Error("没有可验证的评审区域");
    const shot = async (
      name: string,
      title: string,
      mode: "no-preference" | "reduce",
      clip?: {
        x: number;
        y: number;
        width: number;
        height: number;
        scale: number;
      },
    ) => {
      signal.throwIfAborted();
      const m = await readMetrics(v);
      if (m.unmasked || !sameRoute(m.route, run.route))
        throw Error("画面保护已变化，停止采集");
      const { data } = await v.command<{ data: string }>(
        "Page.captureScreenshot",
        {
          format: "jpeg",
          quality: 86,
          fromSurface: true,
          captureBeyondViewport: !!clip,
          ...(clip ? { clip } : {}),
        },
      );
      const bytes = Buffer.from(data, "base64"),
        image = nativeImage.createFromBuffer(bytes);
      if (image.isEmpty() || bytes.length > 2100000)
        throw Error("采集失败或图像过大，未送审");
      const size = image.getSize();
      fs.writeFileSync(path.join(dir, name + ".jpg"), bytes, {
        flag: "wx",
        mode: 0o600,
      });
      frames.push({
        id: name,
        title,
        width: size.width,
        height: size.height,
        mode,
        image: name + ".jpg",
        hash: sha(bytes),
      });
    };
    const record = (d: typeof wide, started: number) => {
      const { anchor, structure, unmasked, reduced, ...safe } = d;
      facts.push({
        ...safe,
        errors,
        ms: Math.round(performance.now() - started),
        blockedWrites: v.blockedWrites,
        signature: sha(JSON.stringify(structure)),
      });
    };
    await shot("wide", "首屏 1440 × 1000", "no-preference");
    const fullHeight = Math.min(60000, wide.scrollHeight);
    if (wide.scrollHeight > fullHeight)
      warnings.push("长页仅覆盖前 60000 像素");
    if (wide.scrollHeight > 1008) {
      await shot("full", "长页总览", "no-preference", {
        x: 0,
        y: 0,
        width: 1440,
        height: fullHeight,
        scale: Math.min(1, 4608 / fullHeight),
      });
      await v.wc.executeJavaScriptInIsolatedWorld(1027, [
        {
          code: "scrollTo({top:Math.min(innerHeight*.82,document.documentElement.scrollHeight-innerHeight),behavior:'instant'})",
        },
      ]);
      await v.settle();
      await shot("scroll", "向下滚动后的内容", "no-preference");
      await v.wc.executeJavaScriptInIsolatedWorld(1027, [
        { code: "scrollTo({top:0,behavior:'instant'})" },
      ]);
      await v.settle();
    }
    if (run.brief.range === "component") {
      const area = await v.pick(run.selected);
      const { x, y, width, height } = area.bounds;
      const left = Math.max(0, Math.floor(x) - 32),
        top = Math.max(0, Math.floor(y) - 32);
      await shot("target", "目标控件与相邻区域", "no-preference", {
        x: left,
        y: top,
        width: Math.min(1440 - left, Math.ceil(width) + 64),
        height: Math.min(1100, Math.ceil(height) + 64),
        scale: 1,
      });
    }
    if (wide.anchor)
      await v.command("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: wide.anchor[0],
        y: wide.anchor[1],
      });
    for (const type of ["rawKeyDown", "keyUp"])
      await v.command("Input.dispatchKeyEvent", {
        type,
        key: "Tab",
        code: "Tab",
        windowsVirtualKeyCode: 9,
      });
    await v.settle();
    wide = { ...wide, focused: (await readMetrics(v)).focused };
    record(wide, t0);
    await shot("focus", "Tab 焦点与指向", "no-preference");
    const start = performance.now();
    const compact = await configure(1280, 800, "no-preference");
    await shot("compact", "窄桌面 1280 × 800", "no-preference");
    record(compact, start);
    await configure(1280, 800, "reduce");
    await shot("reduced", "减弱动态 1280 × 800", "reduce");
    if (
      previous?.facts.some(
        (fact, i) =>
          fact.signature !== facts[i]?.signature ||
          fact.width !== facts[i]?.width,
      )
    )
      warnings.push("当前操作控件或选中状态与上一轮不一致");
    if (!wide.focused) warnings.push("未确认 Tab 的可见焦点");
    if (v.blockedWrites) warnings.push("隔离浏览器阻断了页面写请求");
    if (currentVersion(app) !== version || app.state.active !== project.id)
      throw Error("评审对象已切换");
    return {
      id,
      scope: items,
      version,
      route: project.route,
      baseline: run.revision,
      created: new Date().toISOString(),
      frames,
      facts,
      warnings,
    };
  } finally {
    app.stage.remove(key);
  }
}
