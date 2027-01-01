import { nativeImage } from "electron";
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { performance } from "node:perf_hooks";
import type { HostView } from "./host-view";
import { mkdir, captures, processEnvironment } from "./paths";

const execute = promisify(execFile);
const unique = () => new Date().toISOString().replaceAll(":", "-");
export async function screenshot(host: HostView) {
  const file = path.join(mkdir(captures), "preview-" + unique() + ".png");
  fs.writeFileSync(file, await host.screenshot(), { flag: "wx", mode: 0o600 });
  return file;
}
export class Recording {
  private folder = mkdir(path.join(captures, "capture-" + unique()));
  private frames: { name: string; time: number }[] = [];
  private writing = false;
  private started = 0;
  private timer?: NodeJS.Timeout;
  private last = 0;
  constructor(
    private host: HostView,
    private finish: () => void,
  ) {}
  private save(frame: Buffer) {
    const time = performance.now() - this.started;
    const name = String(this.frames.length).padStart(6, "0") + ".png";
    fs.writeFileSync(path.join(this.folder, name), frame, {
      flag: "wx",
      mode: 0o600,
    });
    this.frames.push({ name, time });
    this.last = time;
  }
  // With a scaled WebContentsView, Chromium sometimes returns a Retina surface
  // with unused pixels at right and bottom. Calibrate against the masked CDP still.
  private reference?: Electron.NativeImage;
  private crop?: Electron.Rectangle;
  private normalize(bytes: Buffer) {
    if (!this.reference && !this.crop) return bytes;
    const image = nativeImage.createFromBuffer(bytes);
    if (this.reference) {
      const original = this.reference;
      this.reference = undefined;
      const { width, height } = image.getSize(),
        view = this.host.rectangle;
      const ratio =
        (view?.width ?? original.getSize().width) / original.getSize().width;
      if (ratio < 0.98 && ratio > 0.1) {
        const rect = {
          x: 0,
          y: 0,
          width: Math.round(width * ratio),
          height: Math.round(height * ratio),
        };
        const sample = (i: Electron.NativeImage) =>
          i.resize({ width: 80, height: 48 }).toBitmap();
        const initial = sample(original);
        const distance = (frame: Electron.NativeImage) =>
          sample(frame).reduce(
            (sum, n, i) => sum + Math.abs(n - initial[i]!),
            0,
          );
        if (distance(image.crop(rect)) < distance(image) * 0.65)
          this.crop = rect;
      }
    }
    return this.crop ? image.crop(this.crop).toPNG() : bytes;
  }
  private onFrame = (
    _event: Electron.Event,
    method: string,
    data: { sessionId: number; data: string },
  ) => {
    if (method !== "Page.screencastFrame") return;
    void this.host
      .command("Page.screencastFrameAck", { sessionId: data.sessionId })
      .catch(() => {});
    if (!this.writing || performance.now() - this.started - this.last < 45)
      return;
    try {
      this.save(this.normalize(Buffer.from(data.data, "base64")));
    } catch {
      this.finish();
    }
  };
  private navigation = () => {
    if (this.writing) {
      this.writing = false;
      this.finish();
    }
  };
  get elapsed() {
    return performance.now() - this.started;
  }
  async start(study = false) {
    await execute("ffmpeg", ["-version"], { env: processEnvironment() }).catch(
      () => {
        throw Error("录屏需要本机 ffmpeg");
      },
    );
    const host = this.host;
    try {
      await host.mask(true);
      if (study)
        this.reference = nativeImage.createFromBuffer(await host.screenshot());
      this.started = performance.now();
      if (!study) this.save(await host.screenshot());
      this.writing = true;
      host.wc.debugger.on("message", this.onFrame);
      host.wc.once("will-navigate", this.navigation);
      host.wc.once("did-start-loading", this.navigation);
      await host.command("Page.startScreencast", {
        format: "png",
        everyNthFrame: 1,
      });
      this.timer = setTimeout(() => this.finish(), 120000);
    } catch (error) {
      this.detach();
      await host.mask(false);
      throw error;
    }
  }
  private detach() {
    clearTimeout(this.timer);
    this.writing = false;
    this.host.wc.debugger.off("message", this.onFrame);
    this.host.wc.off("will-navigate", this.navigation);
    this.host.wc.off("did-start-loading", this.navigation);
  }
  async stop(keepFrames = false) {
    const host = this.host;
    const finalFrame = this.writing;
    this.detach();
    try {
      await host.command("Page.stopScreencast").catch(() => {});
      if (finalFrame && (!keepFrames || !this.frames.length))
        this.save(await host.screenshot());
    } finally {
      await host.mask(false);
    }
    const end = performance.now() - this.started;
    const list =
      this.frames
        .map((frame, index) => {
          const duration =
            ((this.frames[index + 1]?.time ?? end) - frame.time) / 1000;
          return (
            "file " +
            frame.name +
            "\nduration " +
            Math.max(0.04, duration).toFixed(4)
          );
        })
        .join("\n") +
      "\nfile " +
      this.frames.at(-1)!.name +
      "\n";
    fs.writeFileSync(path.join(this.folder, "sequence.txt"), list);
    const input = [
      "-nostdin",
      "-loglevel",
      "error",
      "-f",
      "concat",
      "-safe",
      "1",
      "-i",
      "sequence.txt",
      "-an",
      "-fps_mode",
      "vfr",
    ];
    const options = {
      cwd: this.folder,
      env: processEnvironment(),
      timeout: 120000,
    };
    const lossless = path.join(this.folder, "preview.mkv");
    try {
      await execute(
        "ffmpeg",
        [...input, "-c:v", "ffv1", "-level", "3", "-pix_fmt", "bgr0", lossless],
        options,
      );
      await execute(
        "ffmpeg",
        [
          ...input,
          "-vf",
          "pad=ceil(iw/2)*2:ceil(ih/2)*2",
          "-c:v",
          "libx264",
          "-crf",
          "16",
          "-pix_fmt",
          "yuv420p",
          "-movflags",
          "+faststart",
          "preview.mp4",
        ],
        options,
      );
    } catch {
      throw Error("录屏编码失败，已保留本地 PNG 序列");
    }
    fs.writeFileSync(
      path.join(this.folder, "frames.json"),
      JSON.stringify({
        frames: this.frames.length,
        samples: this.frames,
        durationMs: Math.round(end),
      }),
    );
    if (!keepFrames)
      for (const frame of this.frames)
        fs.rmSync(path.join(this.folder, frame.name));
    fs.rmSync(path.join(this.folder, "sequence.txt"));
    return lossless;
  }
}
