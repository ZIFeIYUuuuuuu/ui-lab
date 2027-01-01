import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import path from "node:path";
import { sleep } from "./session.mjs";
const run = promisify(execFile);

// A native-window recording includes the child WebContentsViews. Nothing is
// composited over the frames. Store the original timing of every captured frame.
export async function film(s, folder) {
  const id = await s.app.evaluate(
    ({ BrowserWindow }) =>
      BrowserWindow.getAllWindows()[0].getMediaSourceId().split(":")[1],
  );
  if (!/^\d+$/.test(id) || Number(id) < 1) throw Error("无法识别工作台窗口");
  const frames = [];
  const root = path.join(folder, "frames");
  fs.mkdirSync(root, { recursive: true });
  const start = Date.now();
  let active = true,
    lastError;
  const capture = (async () => {
    while (active) {
      const at = Date.now() - start;
      const name = String(frames.length).padStart(6, "0") + ".jpg";
      try {
        await run(
          "/usr/sbin/screencapture",
          ["-x", "-o", "-l" + id, "-t", "jpg", path.join(root, name)],
          { timeout: 4500 },
        );
        frames.push({ name, at });
      } catch {
        lastError = at;
      }
      if (active) await sleep(Math.max(10, 270 - (Date.now() - start - at)));
    }
  })();
  return async () => {
    active = false;
    await capture;
    const end = Date.now() - start;
    if (!frames.length) throw Error("没有系统实拍画面");
    fs.writeFileSync(
      path.join(folder, "timeline.json"),
      JSON.stringify({ durationMs: end, frames, lastError }, null, 2),
    );
    const list =
      frames
        .map(
          ({ name, at }, index) =>
            "file " +
            name +
            "\nduration " +
            ((frames[index + 1]?.at ?? end) - at) / 1000,
        )
        .join("\n") +
      "\nfile " +
      frames.at(-1).name +
      "\n";
    fs.writeFileSync(path.join(root, "sequence.txt"), list);
    await run(
      "ffmpeg",
      [
        "-nostdin",
        "-loglevel",
        "error",
        "-f",
        "concat",
        "-safe",
        "1",
        "-i",
        "sequence.txt",
        "-vf",
        "scale=1440:-2:flags=lanczos",
        "-an",
        "-fps_mode",
        "vfr",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "15",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "../workflow.mp4",
      ],
      { cwd: root, timeout: 210000 },
    );
    await run(
      "ffmpeg",
      [
        "-nostdin",
        "-loglevel",
        "error",
        "-xerror",
        "-i",
        "../workflow.mp4",
        "-f",
        "null",
        "-",
      ],
      { cwd: root },
    );
    for (const item of frames) fs.unlinkSync(path.join(root, item.name));
    fs.unlinkSync(path.join(root, "sequence.txt"));
    // A system screenshot can complete late after the subprocess timed out.
    // Preserve any unstaged frame without invalidating the decoded movie.
    if (!fs.readdirSync(root).length) fs.rmdirSync(root);
  };
}
