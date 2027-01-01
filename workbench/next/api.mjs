import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { storage, lab } from "./host.mjs";
import { boardAction } from "./board.mjs";
const running = (globalThis[Symbol.for("ui-lab.next-starting")] ??= new Map());
function requireOk(value, reason) {
  if (!value) throw Error(reason);
}
export async function nextAction(p, action, b) {
  if (action === "start") {
    requireOk(!running.has(p.id), "启动中，请稍候");
    requireOk(p.node, "请先使用 studio:next 重新登记");
    const url = new URL(p.route);
    const alive = async () => {
      try {
        return (
          (await (
            await fetch(url.origin + "/__ui_lab/identity.txt", {
              signal: AbortSignal.timeout(900),
              redirect: "error",
            })
          ).text()) === p.id
        );
      } catch {
        return false;
      }
    };
    if (await alive()) return { ready: true };
    running.set(p.id, true);
    try {
      const log = fs.openSync(path.join(storage, p.id + ".log"), "a");
      const child = spawn(
        p.node,
        [
          path.join(lab, "scripts/studio-next.mjs"),
          p.dir,
          p.pathname + url.search,
          url.port,
          p.name,
        ],
        {
          cwd: lab,
          detached: true,
          stdio: ["ignore", log, log],
          env: {
            ...process.env,
            UI_LAB_DEP_ROOT: p.deps,
            UI_LAB_ORIGIN: p.origin,
          },
        },
      );
      fs.closeSync(log);
      let error;
      child.once("error", (e) => {
        error = e;
      });
      child.unref();
      for (let i = 0; i < 45; i++) {
        await new Promise((r) => setTimeout(r, 400));
        if (await alive()) return { ready: true };
        if (error || child.exitCode !== null) break;
      }
      throw Error("启动失败，请检查本机端口和 workbench/.local/next/ 日志");
    } finally {
      running.delete(p.id);
    }
  }

  return boardAction(p, action, b);
}
