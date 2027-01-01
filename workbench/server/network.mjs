import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import path from "node:path";

// The macOS GUI and its child CLI do not always inherit the same proxy.
export function cliEnvironment() {
  const env = {};
  // Do not inherit login values, CLI credentials, Electron switches or project env.
  for (const key of [
    "PATH",
    "HOME",
    "LANG",
    "SHELL",
    "TMPDIR",
    "USER",
    "LC_ALL",
    "TERM",
    "NO_COLOR",
  ])
    if (process.env[key]) env[key] = process.env[key];
  if (process.platform === "darwin") {
    const dirs = [
      env.PATH,
      path.join(homedir(), "homebrew/bin"),
      "/opt/homebrew/bin",
      "/usr/local/bin",
      "/usr/bin",
      "/bin",
    ];
    env.PATH = dirs.filter(Boolean).join(path.delimiter);
  }
  if (process.platform !== "darwin" || env.HTTPS_PROXY || env.https_proxy)
    return env;
  const config =
    spawnSync("/usr/sbin/scutil", ["--proxy"], { encoding: "utf8" }).stdout ||
    "";
  const get = (name) =>
    config.match(new RegExp("^\\s*" + name + " : (\\S+)", "m"))?.[1];
  const host = get("HTTPSProxy"),
    port = get("HTTPSPort");
  if (get("HTTPSEnable") === "1" && host && /^\d+$/.test(port || "")) {
    env.HTTPS_PROXY = "http://" + host + ":" + port;
    env.HTTP_PROXY = env.HTTPS_PROXY;
    env.NO_PROXY = env.NO_PROXY || "localhost,127.0.0.1,::1";
  }
  return env;
}

export function cliError(error) {
  return error.code === "ENOENT"
    ? "未找到 Codex CLI，请在启动 UI Lab 的终端确认 codex --version 可用并重启服务。"
    : error.message;
}
