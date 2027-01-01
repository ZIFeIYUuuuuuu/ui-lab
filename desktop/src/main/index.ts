import { QualityService } from "./quality-service";
import { qualitySchema } from "../shared/quality";
import { ResearchService } from "./research";
import { researchSchema } from "../shared/knowledge";
import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeTheme,
  screen,
} from "electron";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { commandSchema } from "../shared/contracts";
import { Controller } from "./controller";
import { loadLab, loadModule } from "./lab";
import { bundle, lab, mkdir, storage } from "./paths";
process.chdir(lab);
app.setName("UI Lab");
app.setPath("userData", mkdir(path.join(storage, "electron")));
app.setPath("sessionData", mkdir(path.join(storage, "sessions")));
app.commandLine.appendSwitch("disable-background-networking");
const page = path.join(bundle, "../renderer/index.html");
const source = pathToFileURL(page).href;
let quality: QualityService | undefined;
let controller: Controller | undefined;
let finished = false;
let closing = false;
function quit() {
  if (closing) return;
  closing = true;
  void Promise.resolve(quality?.close())
    .finally(() => controller?.dispose())
    .catch(() => {
      process.exitCode = 1;
    })
    .finally(() => {
      finished = true;
      app.quit();
    });
}
app.on("before-quit", (event) => {
  if (!finished && controller) {
    event.preventDefault();
    quit();
  }
});
app.on("window-all-closed", () => app.quit());
app
  .whenReady()
  .then(async () => {
    try {
      const saved = JSON.parse(
        fs.readFileSync(path.join(storage, "theme.json"), "utf8"),
      ) as { theme?: unknown };
      if (
        saved.theme === "system" ||
        saved.theme === "light" ||
        saved.theme === "dark"
      )
        nativeTheme.themeSource = saved.theme;
    } catch {
      /* default to system appearance */
    }
    const windowBackground = () =>
      nativeTheme.shouldUseDarkColors ? "#111318" : "#f5f6f5";
    const window = new BrowserWindow({
      title: "UI Lab",
      enableLargerThanScreen: true,
      width: Math.min(1500, screen.getPrimaryDisplay().workAreaSize.width),
      height: Math.min(960, screen.getPrimaryDisplay().workAreaSize.height),
      minWidth: 1180,
      minHeight: 720,
      show: false,
      titleBarStyle: "hiddenInset",
      trafficLightPosition: { x: 17, y: 18 },
      backgroundColor: windowBackground(),
      webPreferences: {
        preload: path.join(bundle, "../preload/index.cjs"),
        sandbox: true,
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: true,
        webviewTag: false,
      },
    });
    const syncThemeBackground = () => {
      if (!window.isDestroyed()) window.setBackgroundColor(windowBackground());
    };
    nativeTheme.on("updated", syncThemeBackground);
    window.once("closed", () =>
      nativeTheme.off("updated", syncThemeBackground),
    );
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        { role: "appMenu" },
        { role: "editMenu" },
        {
          label: "窗口",
          submenu: [
            {
              label: "命令面板…",
              click: () => {
                if (!window.isDestroyed()) {
                  window.webContents.focus();
                  window.webContents.send("lab:palette");
                }
              },
            },
            { type: "separator" },
            { role: "minimize" },
            { role: "togglefullscreen" },
            { role: "close" },
          ],
        },
      ]),
    );
    window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    window.webContents.on("will-navigate", (event) => event.preventDefault());
    window.webContents.on("will-attach-webview", (event) =>
      event.preventDefault(),
    );
    window.webContents.session.setPermissionRequestHandler(
      (_wc, _permission, respond) => respond(false),
    );
    const authorize = (event: Electron.IpcMainInvokeEvent) => {
      if (
        event.sender !== window.webContents ||
        event.senderFrame !== window.webContents.mainFrame ||
        event.senderFrame?.url !== source
      )
        throw Error("未授权的工作台请求");
    };
    controller = new Controller(window, await loadLab());
    const desktop = controller;
    const service = new ResearchService(desktop);
    const judge = (quality = new QualityService(desktop, service.graph));
    desktop.onContextChange = () => judge.changed();
    ipcMain.handle("lab:quality", (event, payload: unknown) => {
      authorize(event);
      const input = qualitySchema.safeParse(payload);
      if (!input.success) throw Error("请检查简报、轮次和授权选项");
      return judge.handle(input.data);
    });
    ipcMain.handle("lab:still", (event, id, round, frame) => {
      authorize(event);
      if (
        [id, round, frame].some((v) => typeof v !== "string" || v.length > 70)
      )
        throw Error("无效画面");
      return judge.still(id, round, frame);
    });
    window.once("closed", () => service.close());
    ipcMain.handle("lab:research", (event, payload: unknown) => {
      authorize(event);
      const query = researchSchema.parse(payload);
      if (
        desktop.qualityLocked &&
        ["run", "attach", "reason", "scan"].includes(query.op)
      )
        throw Error("评审进行中，请先停止任务");
      return service.handle(query);
    });
    ipcMain.handle("lab:frame", (event, id, index) => {
      authorize(event);
      return desktop.studio.frame(id, index);
    });
    type Gallery = { url: string; close(): Promise<void> };
    let gallery: Promise<Gallery> | undefined;
    ipcMain.handle("lab:gallery", async (event) => {
      authorize(event);
      gallery ??= loadModule<{ startGallery: () => Promise<Gallery> }>(
        "server/gallery.mjs",
      )
        .then((m) => m.startGallery())
        .catch((error) => {
          gallery = undefined;
          throw error;
        });
      return (await gallery).url;
    });
    window.once(
      "closed",
      () => void gallery?.then((server) => server.close()).catch(() => {}),
    );
    ipcMain.handle("lab:start", (event) => {
      authorize(event);
      return desktop.bootstrap();
    });
    ipcMain.handle("lab:command", (event, payload: unknown) => {
      authorize(event);
      const command = commandSchema.safeParse(payload);
      if (!command.success) {
        desktop.error("操作参数无效");
        return;
      }
      return desktop.send(command.data);
    });
    window.once("ready-to-show", () => window.show());
    window.on("close", (event) => {
      if (!finished) {
        event.preventDefault();
        quit();
      }
    });
    desktop.start();
    await window.loadFile(page);
  })
  .catch((error) => {
    console.error(
      "UI Lab 启动失败",
      error instanceof Error ? error.message.slice(0, 220) : "未知错误",
    );
    app.exit(1);
  });
