import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import net from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import type { Project } from "../shared/contracts";
import { dependencies, plainFiles, safeRoute } from "./projects";
import {
  git,
  mkdir,
  processEnvironment,
  sourceFiles,
  safeRelative,
  temporary,
} from "./paths";

async function freePort() {
  const listener = net.createServer();
  await new Promise<void>((resolve, reject) =>
    listener.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  const address = listener.address();
  if (!address || typeof address === "string") throw Error("无法分配本地端口");
  await new Promise<void>((resolve) => listener.close(() => resolve()));
  return address.port;
}
function copyFrontend(project: Project, dir: string) {
  const files = project.repository
    ? [
        ...sourceFiles(project.dir),
        ...git(
          project.dir,
          "ls-files",
          "--others",
          "--exclude-standard",
          "-z",
          "--",
          ".",
        )
          .split("\0")
          .filter(Boolean)
          .filter(safeRelative),
      ]
    : plainFiles(project.dir);
  for (const file of files) {
    if (
      !/\.(?:[cm]?[jt]sx?|[sc]ss|less|sass|json|html?|svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|mp4|webm|mdx?|txt|wasm|yaml)$/i.test(
        file,
      )
    )
      continue;
    const original = path.join(project.dir, file);
    if (
      !fs.lstatSync(original, { throwIfNoEntry: false })?.isFile() ||
      fs.realpathSync(original) !== original
    )
      continue;
    const absolute = path.join(dir, file);
    mkdir(path.dirname(absolute));
    fs.copyFileSync(
      path.join(project.dir, file),
      absolute,
      fs.constants.COPYFILE_FICLONE | fs.constants.COPYFILE_EXCL,
    );
  }
  fs.symlinkSync(
    dependencies(project.dir),
    path.join(dir, "node_modules"),
    "dir",
  );
}
export function sandbox(dir: string, port: number) {
  // A server-side render cannot use a project rewrite or an on-load hook to
  // reach the business API. Only the development server's own TCP port is open.
  return [
    "(version 1)",
    "(allow default)",
    "(deny network-outbound)",
    '(allow network-outbound (remote tcp "localhost:' + port + '"))',
    '(deny file-read* (regex #"/\\.env($|\\.)") (regex #"/\\.(ssh|codex|aws|gnupg)(/|$)") (regex #"/(credentials|secrets|tokens)\\.json$"))',
    "(deny file-write*)",
    "(allow file-write* (subpath " +
      JSON.stringify(dir) +
      ") (subpath " +
      JSON.stringify(temporary) +
      ') (literal "/dev/null") (literal "/dev/tty"))',
  ].join("\n");
}
const viteLaunch = `
 import {createServer} from "vite";
 const server=await createServer({
   root:process.cwd(),envDir:false,envFile:false,cacheDir:".ui-lab-dev/cache",clearScreen:false,
   configLoader:"runner",server:{host:"127.0.0.1",port:Number(process.env.PORT),strictPort:true,open:false,
     fs:{deny:[".env",".env.*","**/.git/**","**/.codex/**","**/*.pem","**/*.key","**/.npmrc","**/credentials.json"]}}
 });
 await server.listen();
`;
export class PreviewServer {
  private process?: ChildProcess;
  private stopped = false;
  private ephemeral = false;
  private diagnostic = "";
  private constructor(
    readonly dir: string,
    readonly url: string,
    readonly port: number,
  ) {}
  static async start(project: Project, tree?: string) {
    const port = await freePort();
    const dir = tree ?? fs.mkdtempSync(path.join(temporary, "preview-"));
    const server = new PreviewServer(
      dir,
      "http://127.0.0.1:" + port + safeRoute(project.route),
      port,
    );
    server.ephemeral = !tree;
    try {
      if (!tree) copyFrontend(project, dir);
      const executable = process.env.UI_LAB_NODE || process.execPath;
      const isNext = project.framework === "Next.js";
      const bin = path.join(
        dependencies(dir),
        isNext ? "next/dist/bin/next" : "vite/bin/vite.js",
      );
      if (!fs.existsSync(bin))
        throw Error("未找到 " + project.framework + " 的本地依赖");
      const args = isNext
        ? [
            bin,
            "dev",
            "--webpack",
            "--hostname",
            "127.0.0.1",
            "--port",
            String(port),
          ]
        : ["--input-type=module", "-e", viteLaunch];
      const env = {
        ...processEnvironment(),
        HOME: mkdir(path.join(temporary, "server-home")),
        PORT: String(port),
        ...(executable === process.execPath
          ? { ELECTRON_RUN_AS_NODE: "1" }
          : {}),
      };
      const child = spawn(
        "/usr/bin/sandbox-exec",
        ["-p", sandbox(dir, port), executable, ...args],
        {
          cwd: dir,
          env,
          stdio: ["ignore", "pipe", "pipe"],
          detached: true,
        },
      );
      server.process = child;
      // Never pipe arbitrary output from the host to logs or to the model.
      const diagnostic = (chunk: Buffer) => {
        const message = chunk.toString();
        const code = message.match(
          /\b(?:EACCES|EADDRINUSE|EPERM|ENOENT|ERR_[A-Z_]+|MODULE_NOT_FOUND|SyntaxError|TypeError)\b/,
        )?.[0];
        if (code) server.diagnostic = code;
        if (message.includes("sandbox-exec:"))
          server.diagnostic = "sandbox-exec";
      };
      child.stdout.on("data", diagnostic);
      child.stderr.on("data", diagnostic);
      child.on("error", () => {
        server.diagnostic = "启动失败";
      });
      const stopAt = Date.now() + 45000;
      while (Date.now() < stopAt) {
        if (child.exitCode !== null || child.signalCode !== null || !child.pid)
          throw Error(
            "预览进程退出 · " +
              (server.diagnostic || child.exitCode || child.signalCode),
          );
        const listening = await new Promise<boolean>((resolve) => {
          const socket = net.connect({ port, host: "127.0.0.1" });
          socket.once("connect", () => {
            socket.destroy();
            resolve(true);
          });
          socket.once("error", () => resolve(false));
        });
        if (listening) return server;
        await delay(160);
      }
      throw Error("预览服务启动超时 " + server.diagnostic);
    } catch (e) {
      await server.stop();
      throw e;
    }
  }
  get alive() {
    return (
      !!this.process &&
      this.process.exitCode === null &&
      this.process.signalCode === null &&
      !this.stopped
    );
  }
  async stop() {
    if (this.stopped) return;
    this.stopped = true;
    const child = this.process;
    if (child?.pid && child.exitCode === null && child.signalCode === null) {
      const pid = child.pid;
      try {
        process.kill(-pid, "SIGTERM");
      } catch {
        child.kill("SIGTERM");
      }
      await Promise.race([
        new Promise((resolve) => child.once("close", resolve)),
        delay(2400),
      ]);
      const live = () => {
        try {
          process.kill(-pid, 0);
          return true;
        } catch {
          return false;
        }
      };
      for (let i = 0; i < 30 && live(); i++) await delay(50);
      if (live())
        try {
          process.kill(-pid, "SIGKILL");
        } catch {
          /* already closed */
        }
      for (let i = 0; i < 15 && live(); i++) await delay(40);
    }
    if (this.ephemeral)
      fs.rmSync(this.dir, { recursive: true, force: true, maxRetries: 3 });
  }
}
