import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { nativeImage, session, WebContentsView } from "electron";
import { setTimeout as pause } from "node:timers/promises";
import { redaction, type HostView } from "./host-view";
import {
  mkdir,
  storage,
  processEnvironment,
  writeJson,
  inside,
  sha,
} from "./paths";
import { safeRoute } from "./projects";
import { Recording } from "./recording";
import type { Clip, MotionTrace } from "../shared/studio";
const exec = promisify(execFile);
const base = path.join(storage, "references");
const cap = 240;
const iso = 1003;
const watch = (selector: string, offset: number) => {
  const started = performance.now();
  const at = () => Math.round(performance.now() - started + offset);
  const trace: MotionTrace = {
    ticks: 0,
    worst: 0,
    slow: 0,
    jumps: 0,
    hidden: 0,
    interrupts: 0,
    shifts: 0,
    events: [],
    pointer: [],
  };
  const visible = () =>
    selector ? document.querySelector(selector) : document.body;
  function add(kind: string) {
    if (trace.events.length < 250) trace.events.push({ kind, at: at() });
  }
  const before = new Map<Element, [number, number, boolean]>();
  let last = started,
    timer = 0,
    lastClick = -1000;
  const controller = new AbortController();
  // Record only primary drags begun inside the selected element. Quantize
  // relative coordinates. Never persist keystrokes, field content or raw events.
  const hidden =
    "input,textarea,select,[contenteditable],[role=textbox],[data-private]";
  let tracking: number | undefined,
    previous = -1000;
  for (const type of [
    "pointerdown",
    "pointermove",
    "pointerup",
    "pointercancel",
  ] as const) {
    document.addEventListener(
      type,
      (e) => {
        if (!e.isPrimary) return;
        const root = visible();
        if (type === "pointerdown") {
          if (
            !root ||
            !root.contains(e.target as Node) ||
            (e.target instanceof Element && e.target.closest(hidden))
          )
            return;
          tracking = e.pointerId;
        }
        if (!root || tracking !== e.pointerId) return;
        if (type === "pointerup" || type === "pointercancel")
          tracking = undefined;
        const rect = root.getBoundingClientRect();
        const time = at();
        if (
          !rect.width ||
          !rect.height ||
          (type === "pointermove" && time - previous < 28) ||
          trace.pointer!.length >= 480
        )
          return;
        if (document.elementFromPoint(e.clientX, e.clientY)?.closest(hidden))
          return;
        const x = Math.round((100 * (e.clientX - rect.left)) / rect.width),
          y = Math.round((100 * (e.clientY - rect.top)) / rect.height);
        trace.pointer!.push({
          at: time,
          x,
          y,
          step: type.slice(7) as "down" | "move" | "up" | "cancel",
        });
        previous = time;
      },
      { capture: true, passive: true, signal: controller.signal },
    );
  }
  for (const type of [
    "pointerdown",
    "pointerup",
    "click",
    "keydown",
    "transitioncancel",
    "animationcancel",
    "transitionstart",
    "animationstart",
  ]) {
    document.addEventListener(
      type,
      (event) => {
        if (type === "keydown" && (event as KeyboardEvent).key !== "Escape")
          return;
        if (
          event.target instanceof Element &&
          event.target.closest(
            "input,select,textarea,[contenteditable],[data-private]",
          )
        )
          return;
        if (type === "click") {
          if (at() - lastClick < 350) add("连续点击");
          lastClick = at();
        }
        if (type.endsWith("cancel")) trace.interrupts++;
        add(type === "keydown" ? "Esc" : type);
      },
      { capture: true, signal: controller.signal },
    );
  }
  const observer = new PerformanceObserver((entries) => {
    for (const entry of entries.getEntries()) {
      if (entry.entryType === "layout-shift") {
        trace.shifts++;
        add("布局偏移");
      }
    }
  });
  if (PerformanceObserver.supportedEntryTypes.includes("layout-shift"))
    observer.observe({ type: "layout-shift" });
  function tick() {
    const now = performance.now(),
      dt = now - last;
    last = now;
    trace.ticks++;
    trace.worst = Math.max(trace.worst, Math.round(dt));
    if (dt > 50) {
      trace.slow++;
      add("帧间隔 " + Math.round(dt) + "ms");
    }
    const active = visible();
    if (active) {
      const elements = [
        active,
        ...Array.from(
          active.querySelectorAll(
            "button,a,h1,h2,[role=tab],dialog,[role=dialog]",
          ),
        ).slice(0, 16),
      ];
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        const prior = before.get(el);
        const on = !!(
          rect.width &&
          rect.height &&
          el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          })
        );
        const x = rect.x + scrollX,
          y = rect.y + scrollY;
        if (prior?.[2] && !on) {
          trace.hidden++;
          add("元素隐藏");
        }
        if (prior?.[2] && on && Math.hypot(x - prior[0], y - prior[1]) > 18) {
          trace.jumps++;
          add("位置突变");
        }
        before.set(el, [x, y, on]);
      }
    }
    for (const el of before.keys())
      if (!el.isConnected) {
        before.delete(el);
        trace.hidden++;
        add("元素移除");
      }
    timer = requestAnimationFrame(tick);
  }
  timer = requestAnimationFrame(tick);
  Reflect.set(globalThis, "__finishStudio", () => {
    cancelAnimationFrame(timer);
    controller.abort();
    observer.disconnect();
    return trace;
  });
};
export class StudyRecording {
  readonly recording: Recording;
  constructor(
    private view: HostView,
    private selector: string,
    onEnd: () => void,
  ) {
    this.recording = new Recording(view, onEnd);
  }
  async start() {
    await this.recording.start(true);
    try {
      await this.view.wc.executeJavaScriptInIsolatedWorld(iso, [
        {
          code:
            "(" +
            watch.toString() +
            ")(" +
            JSON.stringify(this.selector) +
            "," +
            this.recording.elapsed +
            ")",
        },
      ]);
    } catch (e) {
      await this.recording.stop();
      throw e;
    }
  }
  async end() {
    const trace: MotionTrace | undefined = await this.view.wc
      .executeJavaScriptInIsolatedWorld(iso, [
        { code: "globalThis.__finishStudio?.()" },
      ])
      .catch(() => undefined);
    const mkv = await this.recording.stop(true);
    const folder = path.dirname(mkv);
    const { samples } = JSON.parse(
      fs.readFileSync(path.join(folder, "frames.json"), "utf8"),
    ) as { samples: { name: string; time: number }[] };
    const clip = await archive(
      "录制",
      "操作录制",
      samples.map((v) => ({ file: path.join(folder, v.name), time: v.time })),
      trace,
      mkv,
    );
    for (const f of samples) fs.unlinkSync(path.join(folder, f.name));
    return clip;
  }
}
type Input = { file?: string; buffer?: Buffer; time: number };
async function archive(
  kind: Clip["kind"],
  title: string,
  inputs: Input[],
  trace?: MotionTrace,
  source?: string,
  limited = false,
) {
  if (!inputs.length) throw Error("没有可分析的画面");
  const id = randomUUID(),
    dir = mkdir(path.join(base, id));
  const clip: Clip = {
    id,
    title,
    kind,
    width: 0,
    height: 0,
    frames: [],
    palette: [],
    trace,
    source,
    limited: limited || inputs.length > cap,
    notes: [],
    created: new Date().toISOString(),
  };
  let last: Buffer | undefined;
  const counts = new Map<string, number>();
  const samples =
    inputs.length <= cap
      ? inputs
      : Array.from(
          { length: cap },
          (_, i) => inputs[Math.round((i * (inputs.length - 1)) / (cap - 1))]!,
        );
  for (const [i, f] of samples.entries()) {
    const original = f.file
      ? nativeImage.createFromPath(f.file)
      : nativeImage.createFromBuffer(f.buffer!);
    if (original.isEmpty()) throw Error("素材无法解码");
    const { width, height } = original.getSize();
    clip.width = width;
    clip.height = height;
    const scale = Math.min(1, 900 / width, 680 / height);
    const shot = original.resize({
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
    });
    fs.writeFileSync(path.join(dir, i + ".jpg"), shot.toJPEG(87), {
      mode: 0o600,
      flag: "wx",
    });
    const bitmap = shot.resize({ width: 64, height: 36 }).toBitmap();
    let changed = 0,
      x = 0,
      y = 0;
    for (let j = 0; j < bitmap.length; j += 4) {
      const channels = [bitmap[j + 2]!, bitmap[j + 1]!, bitmap[j]!];
      const color =
        "#" +
        channels
          .map((n) =>
            Math.min(255, Math.round(n / 16) * 16)
              .toString(16)
              .padStart(2, "0"),
          )
          .join("");
      counts.set(color, (counts.get(color) ?? 0) + 1);
      if (
        last &&
        Math.max(...channels.map((n, k) => Math.abs(n - last![j + 2 - k]!))) >
          12
      ) {
        changed++;
        x += (j / 4) % 64;
        y += Math.floor(j / 256);
      }
    }
    last = bitmap;
    clip.frames.push({
      at: Math.round(f.time),
      change: +(changed / 23.04).toFixed(2),
      x: changed ? Math.round((x / changed / 64) * 100) : 0,
      y: changed ? Math.round((y / changed / 36) * 100) : 0,
    });
    if (i % 8 === 0) await pause(1);
  }
  if (kind === "网页" && counts.size < 3)
    throw Error("当前网址未渲染出可辨识的画面，请检查网页或导入截图");
  const palette = [...counts].sort((a, b) => b[1] - a[1]).map((p) => p[0]);
  clip.palette = [
    ...new Set([
      ...palette.slice(0, 4),
      ...palette
        .filter((c) => {
          const n = c.match(/../g);
          return (
            !!n &&
            Math.abs(parseInt(c.slice(1, 3), 16) - parseInt(c.slice(5), 16)) >=
              24
          );
        })
        .slice(0, 3),
    ]),
  ];
  writeJson(path.join(dir, "analysis.json"), clip);
  return clip;
}
export function frameUrl(clip: Clip, index: number) {
  if (
    !Number.isInteger(index) ||
    !clip.frames[index] ||
    !/^[a-f0-9-]{36}$/.test(clip.id)
  )
    throw Error("没有此帧");
  const file = path.join(base, clip.id, index + ".jpg");
  if (fs.realpathSync(file) !== file || !inside(base, file))
    throw Error("帧文件位置变化");
  return "data:image/jpeg;base64," + fs.readFileSync(file).toString("base64");
}
export async function importMedia(file: string, offset: number) {
  const ext = path.extname(file).toLowerCase();
  const format: Record<string, string> = {
    ".mp4": "mov",
    ".mov": "mov",
    ".m4v": "mov",
    ".webm": "matroska",
    ".mkv": "matroska",
  };
  if (
    !path.isAbsolute(file) ||
    ![".jpg", ".jpeg", ".png", ...Object.keys(format)].includes(ext) ||
    /(?:^|\/)(?:\.(?:env|git|ssh|aws)|secrets?|tokens?|credentials?|password)[./_-]/i.test(
      file,
    ) ||
    file.includes("/Desktop/ui-lab/")
  )
    throw Error("请提供本地 PNG、JPEG、MP4、MOV、WebM 或 MKV");
  const stat = fs.lstatSync(file);
  if (
    !stat.isFile() ||
    stat.size > 512 * 1024 * 1024 ||
    fs.realpathSync(file) !== file
  )
    throw Error("请选择不大于 512 MB 的常规文件");
  const title = path.basename(file).slice(0, 70);
  if (!format[ext]) {
    if (stat.size > 32 * 1024 * 1024) throw Error("图片上限 32 MB");
    return archive("截图", title, [{ file, time: 0 }]);
  }
  const tmp = mkdir(path.join(storage, "tmp", "import-" + randomUUID()));
  try {
    const args = [
      "-v",
      "error",
      "-protocol_whitelist",
      "file",
      "-f",
      format[ext]!,
      "-i",
      file,
    ];
    const options = {
      env: processEnvironment(),
      timeout: 65000,
      maxBuffer: 5 * 1024 * 1024,
    };
    const probe = await exec(
      "ffprobe",
      [
        ...args,
        "-select_streams",
        "v:0",
        "-show_entries",
        "frame=best_effort_timestamp_time",
        "-of",
        "json",
        "-read_intervals",
        offset + "%+#600",
      ],
      options,
    );
    const times = (
      JSON.parse(probe.stdout).frames as {
        best_effort_timestamp_time: string;
      }[]
    )
      .map((v) => Number(v.best_effort_timestamp_time))
      .filter((t) => t >= offset);
    await exec(
      "ffmpeg",
      [
        "-nostdin",
        ...args,
        "-ss",
        String(offset),
        "-map",
        "0:v:0",
        "-an",
        "-vf",
        "scale=900:680:force_original_aspect_ratio=decrease",
        "-fps_mode",
        "passthrough",
        "-frames:v",
        "241",
        "-q:v",
        "3",
        path.join(tmp, "%05d.jpg"),
      ],
      options,
    );
    const files = fs
      .readdirSync(tmp)
      .filter((f) => /^\d+\.jpg$/.test(f))
      .sort();
    if (!files.length || !times.length) throw Error("素材为空或起点超出范围");
    const entries = files
      .slice(0, Math.min(cap, times.length))
      .map((name, i) => ({
        time: times[i]! * 1000,
        file: path.join(tmp, name),
      }));
    return await archive(
      "视频",
      title,
      entries,
      undefined,
      undefined,
      files.length > cap || times.length < files.length,
    );
  } catch {
    throw Error("无法读取视频。请检查本机 ffmpeg、编码和截取起点。");
  } finally {
    fs.rmSync(tmp, { force: true, recursive: true });
  }
}
export async function captureStill(view: HostView) {
  return archive("截图", "当前页截屏", [
    { buffer: await view.screenshot(), time: 0 },
  ]);
}
export async function captureWebsite(
  input: string,
  view?: HostView,
  stage?: import("./stage").Stage,
) {
  const origin = view?.site.origin;
  const url = new URL(input, origin);
  const local = !!origin && url.origin === origin;
  if (
    url.username ||
    url.password ||
    url.search ||
    (!local &&
      (url.protocol !== "https:" ||
        url.port ||
        !/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(url.hostname) ||
        /\.(?:local|internal|localhost|lan)$/i.test(url.hostname)))
  )
    throw Error("请使用当前项目路由或不含账户与查询参数的公开 HTTPS 网址");
  safeRoute(url.pathname + url.hash);
  if (local && stage) {
    const key = "reference-" + randomUUID();
    try {
      const target = await stage.add(key, url.href);
      await target.mask(true);
      await pause(650);
      const inputs: Input[] = [];
      const started = Date.now();
      for (let i = 0; i < 5; i++) {
        inputs.push({
          buffer: await target.screenshot(),
          time: Date.now() - started,
        });
        await pause(170);
      }
      return await archive(
        "网页",
        url.pathname + url.hash,
        inputs,
        undefined,
        url.pathname + url.hash,
      );
    } finally {
      stage.remove(key);
    }
  }
  const guest = session.fromPartition("reference-" + randomUUID(), {
    cache: false,
  });
  guest.setPermissionRequestHandler((_w, _p, answer) => answer(false));
  guest.setPermissionCheckHandler(() => false);
  guest.on("will-download", (e) => e.preventDefault());
  guest.webRequest.onBeforeRequest((req, reply) => {
    let allow = false;
    try {
      const dest = new URL(req.url);
      allow =
        ["GET", "HEAD"].includes(req.method) &&
        dest.origin === url.origin &&
        !dest.username &&
        !dest.password &&
        !/\/(?:\.|api\b|auth\b|graphql\b|logout\b|credentials|secret)/i.test(
          decodeURIComponent(dest.pathname),
        ) &&
        ["mainFrame", "stylesheet", "script", "image", "font", "xhr"].includes(
          req.resourceType,
        );
    } catch {}
    reply({ cancel: !allow });
  });
  guest.webRequest.onBeforeSendHeaders((r, done) => {
    const headers = r.requestHeaders;
    for (const k of Object.keys(headers))
      if (/^(cookie|authorization)$/i.test(k)) delete headers[k];
    done({ requestHeaders: headers });
  });
  const surface = new WebContentsView({
    webPreferences: {
      session: guest,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      backgroundThrottling: false,
      disableDialogs: true,
    },
  });
  surface.setBounds({ x: 0, y: 0, width: 1440, height: 900 });
  const wc = surface.webContents;
  wc.setWindowOpenHandler(() => ({ action: "deny" }));
  wc.on("will-navigate", (e) => e.preventDefault());
  const timer = setTimeout(() => wc.stop(), 25000);
  try {
    await wc.loadURL(url.href);
    if (new URL(wc.getURL()).origin !== url.origin)
      throw Error("不支持跨站跳转");
    await wc.insertCSS(redaction, { cssOrigin: "user" });
    await pause(600);
    const frames: Input[] = [];
    const start = Date.now();
    for (let i = 0; i < 5; i++) {
      const shot = await wc.capturePage(undefined, {
        stayHidden: true,
        stayAwake: true,
      });
      if (shot.isEmpty()) throw Error("网页未绘制");
      frames.push({ buffer: shot.toPNG(), time: Date.now() - start });
      await pause(200);
    }
    return await archive(
      "网页",
      local ? url.pathname + url.hash : url.hostname,
      frames,
      undefined,
      local ? url.pathname + url.hash : url.href,
    );
  } finally {
    clearTimeout(timer);
    wc.close({ waitForBeforeUnload: false });
  }
}
export const clipKey = (clip: Clip) =>
  sha(JSON.stringify([clip.id, clip.frames, clip.notes]));
