import { _electron as electron } from "@playwright/test";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";

const require = createRequire(import.meta.url);
const packaged = !!process.env.UI_LAB_PACKAGED;
const binary = packaged
  ? path.resolve("desktop/dist/UI Lab.app/Contents/MacOS/UI Lab")
  : require("../../desktop/node_modules/electron");
export const evidence = path.resolve("reports/desktop-2026-12-22");
export const hosts = JSON.parse(
  fs.readFileSync(evidence + "/phase2/hosts.json"),
);
const node24 = path.join(
  homedir(),
  ".npm/_npx/387698761821791d/node_modules/node/bin/node",
);
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export async function session(profile = "review", register = false) {
  const app = await electron.launch({
    executablePath: binary,
    args: packaged
      ? [
          "--profile=" + profile,
          ...(register ? hosts.map((h) => "--register=" + h.dir) : []),
        ]
      : [
          path.resolve("desktop"),
          "--profile=" + profile,
          ...hosts.map((host) => "--register=" + host.dir),
        ],
    cwd: process.cwd(),
    env: {
      HOME: homedir(),
      PATH: process.env.PATH,
      LANG: "en_US.UTF-8",
      TMPDIR: path.resolve("workbench/.local/desktop-development/tmp"),
      ...(!process.env.UI_LAB_BUNDLED_NODE && fs.existsSync(node24)
        ? { UI_LAB_NODE: node24 }
        : {}),
    },
    timeout: 55000,
  });
  const page = await app.firstWindow();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message.slice(0, 140)));
  const state = () =>
    page.evaluate(async () => {
      const { state } = await window.workbench.start();
      return {
        ...state,
        connection: {
          phase: state.connection.phase,
          count: state.connection.projects.length,
          models: state.connection.models.length,
        },
      };
    });
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  const resize = async (width, height) => {
    await app.evaluate(
      ({ BrowserWindow }, size) => {
        const window = BrowserWindow.getAllWindows()[0];
        window.setBounds({ x: 20, y: 36, ...size });
        window.focus();
      },
      { width, height },
    );
    await sleep(320);
  };
  const geometry = async () =>
    app.evaluate(({ BrowserWindow }) => {
      const w = BrowserWindow.getAllWindows()[0];
      return {
        rect: w.getContentBounds(),
        views: w.contentView.children
          .filter((c) => c.webContents && c.webContents !== w.webContents)
          .map((c) => ({
            bounds: c.getBounds(),
            id: c.webContents.id,
            debug: c.webContents.debugger.isAttached(),
          })),
      };
    });
  const capture = async (file) => {
    const id = await app.evaluate(
      ({ BrowserWindow }) =>
        BrowserWindow.getAllWindows()[0].getMediaSourceId().split(":")[1],
    );
    if (!/^\d+$/.test(id) || Number(id) < 1)
      throw Error("Cannot resolve native window ID");
    await sleep(220);
    execFileSync("/usr/sbin/screencapture", ["-x", "-o", "-l" + id, file]);
  };
  const waitFor = async (predicate, timeout = 20000) => {
    const stop = Date.now() + timeout;
    while (Date.now() < stop) {
      const current = await state();
      if (predicate(current)) return current;
      await sleep(160);
    }
    const current = await state();
    throw Error(
      "等待超时 " +
        current.server +
        " " +
        (current.notice?.message || "") +
        " " +
        (current.task?.phase || ""),
    );
  };
  const mount = async (id) => {
    await page.locator(".nav-row").filter({ hasText: id }).first().click();
    const current = await waitFor(
      (s) =>
        s.active &&
        s.projects.find((p) => p.id === s.active)?.name === id &&
        ["ready", "error"].includes(s.server),
      70000,
    );
    if (current.server === "error")
      throw Error(current.notice?.message || "挂载失败");
    await sleep(1100);
    return current;
  };
  const close = async () => {
    await app
      .evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows()[0]?.close(),
      )
      .catch(() => {});
    await app.close();
  };
  return {
    app,
    page,
    button,
    state,
    errors,
    resize,
    geometry,
    capture,
    waitFor,
    mount,
    close,
  };
}
export function clean(host) {
  return (
    execFileSync("/usr/bin/git", ["-C", host.dir, "status", "--porcelain"], {
      encoding: "utf8",
    }).trim() === ""
  );
}
