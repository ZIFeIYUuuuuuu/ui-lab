import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
export const bundle = path.dirname(fileURLToPath(import.meta.url));
export const lab = path.resolve(bundle, "../../..");
const profile =
  process.argv.find((value) => value.startsWith("--profile="))?.slice(10) ??
  "local";
if (!/^[a-z0-9_-]{1,64}$/i.test(profile)) throw Error("本机配置名称无效");
export const storage = path.join(lab, "workbench/.local/desktop", profile);
export const captures = path.join(storage, "captures");
export const mkdir = (dir: string) => {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
};
export const temporary = mkdir(path.join(storage, "tmp"));
export const sha = (data: Buffer | string) =>
  createHash("sha256").update(data).digest("hex");
export function writeJson(file: string, value: unknown) {
  mkdir(path.dirname(file));
  const tmp = file + "." + randomUUID() + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + "\n", {
    flag: "wx",
    mode: 0o600,
  });
  try {
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
export function inside(dir: string, location: string) {
  const rel = path.relative(dir, location);
  return (
    rel !== "" &&
    !path.isAbsolute(rel) &&
    rel !== ".." &&
    !rel.startsWith(".." + path.sep)
  );
}
export function safeRelative(name: string) {
  return (
    !path.isAbsolute(name) &&
    !/[\0\r\n\\]/.test(name) &&
    name
      .split("/")
      .every(
        (part) =>
          part !== "" &&
          part !== "." &&
          part !== ".." &&
          !/^(?:\.git|\.env|\.next$|\.npmrc|\.yarnrc|\.ssh|\.codex|\.pnpm|node_modules$|dist$|coverage$|\.local$|\.cache$|secrets?\.|credentials?\.|tokens?\.(?:json|txt)$|.*\.(?:pem|key|p12|pfx|sqlite3?|db|log)$)/i.test(
            part,
          ),
      )
  );
}
export function safeDirectory(input: string) {
  const dir = fs.realpathSync(input);
  const forbidden = path.join(homedir(), "Desktop", "ui-lab");
  if (
    dir === forbidden ||
    inside(forbidden, dir) ||
    !fs.statSync(dir).isDirectory()
  )
    throw Error("此目录不可接入");
  return dir;
}
export function processEnvironment(): NodeJS.ProcessEnv {
  return {
    PATH: [
      path.join(homedir(), ".local/node/bin"),
      path.join(homedir(), "homebrew/bin"),
      "/opt/homebrew/bin",
      "/usr/local/bin",
      "/usr/bin",
      "/bin",
    ].join(":"),
    HOME: homedir(),
    LANG: "en_US.UTF-8",
    TMPDIR: temporary,
    NO_COLOR: "1",
    NEXT_TELEMETRY_DISABLED: "1",
    GIT_TERMINAL_PROMPT: "0",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: "/dev/null",
  };
}
export function git(cwd: string, ...args: string[]) {
  try {
    return execFileSync(
      "/usr/bin/git",
      [
        "-c",
        "core.hooksPath=/dev/null",
        "-c",
        "core.fsmonitor=false",
        "-c",
        "core.quotePath=false",
        "--no-optional-locks",
        ...args,
      ],
      {
        cwd,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 30000,
        maxBuffer: 24 * 1024 * 1024,
        env: processEnvironment(),
      },
    ).trimEnd();
  } catch {
    throw Error("Git " + args[0] + " 失败，请检查工作树和目录权限");
  }
}
export function sourceFiles(dir: string) {
  const names = git(dir, "ls-files", "--cached", "-z", "--", ".")
    .split("\0")
    .filter(Boolean);
  return names.filter(safeRelative).filter((file) => {
    const absolute = path.join(dir, file);
    return (
      fs.lstatSync(absolute, { throwIfNoEntry: false })?.isFile() &&
      fs.realpathSync(absolute) === absolute
    );
  });
}
export const message = (error: unknown) =>
  error instanceof Error ? error.message : "操作失败，请重试";
