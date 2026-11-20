import { execFile, spawn } from "node:child_process";
import { mkdir, mkdtemp, realpath, rm, stat, symlink } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { AppServerClient } from "./app-server-client.ts";

export const permissionProfile = "ui-lab-readonly";

const flags = [
  "app-server", "--listen", "stdio://",
  "-c", `default_permissions="${permissionProfile}"`,
  "-c", `permissions.${permissionProfile}.filesystem={":root"="deny",":minimal"="read",":workspace_roots"={"."="read"}}`,
  "-c", `permissions.${permissionProfile}.network.enabled=false`,
  "-c", 'approval_policy="never"',
  "-c", 'model_provider="openai"',
  "-c", 'web_search="disabled"',
  "-c", "project_doc_max_bytes=0",
  "-c", 'cli_auth_credentials_store="file"',
  "--disable", "shell_tool",
  "--disable", "unified_exec",
  "--disable", "hooks",
  "--disable", "apps",
  "--disable", "plugins",
  "--disable", "remote_plugin",
  "--disable", "skill_search",
  "--disable", "skill_mcp_dependency_install",
  "--disable", "in_app_browser",
  "--enable", "skip_host_skill_discovery",
];

const run = promisify(execFile);

export async function launchCodex(signal: AbortSignal) {
  const versionOutput = await run("codex", ["--version"], { timeout: 5000, maxBuffer: 2048, signal })
    .catch(() => { throw new Error("Could not run codex --version. Check that Codex is on PATH."); });
  const version = versionOutput.stdout.trim().match(/^codex-cli (\d+\.\d+\.\d+(?:[-+][\w.-]+)?)$/)?.[1];
  if (!version) throw new Error("Could not identify the installed Codex version.");

  const temporaryDirectory = await mkdtemp(join(tmpdir(), "ui-lab-codex-"));
  try {
    const sandboxRoot = await realpath(temporaryDirectory);
    const workspace = join(sandboxRoot, "workspace");
    const appServerHome = join(sandboxRoot, "codex-home");
    await Promise.all([mkdir(workspace, { mode: 0o700 }), mkdir(appServerHome, { mode: 0o700 })]);

    // Give the trusted App Server core its existing login without exposing the
    // login path to the thread, copying credentials, or inheriting user configs.
    const login = resolve(process.env.CODEX_HOME || join(homedir(), ".codex"), "auth.json");
    const loginInfo = await stat(login).catch(() => undefined);
    if (loginInfo?.isFile()) await symlink(login, join(appServerHome, "auth.json"), "file");

    signal.throwIfAborted();
    const env: NodeJS.ProcessEnv = { CODEX_HOME: appServerHome };
    for (const key of ["PATH", "HOME", "USER", "LANG", "LC_ALL", "TMPDIR", "SystemRoot", "USERPROFILE"]) {
      if (process.env[key]) env[key] = process.env[key];
    }
    const child = spawn("codex", flags, { cwd: workspace, env, stdio: ["pipe", "pipe", "ignore"] });
    const client = new AppServerClient(child.stdin, child.stdout);
    const exited = new Promise<void>((done) => {
      child.once("error", () => client.close(new Error("Could not launch Codex App Server.")));
      child.once("close", () => {
        client.close(new Error("Codex App Server exited."));
        done();
      });
    });

    let closing: Promise<void> | undefined;
    const close = () => closing ??= (async () => {
      client.close(new Error("Codex App Server session closed."));
      child.stdin.end();
      const forceKill = setTimeout(() => child.kill("SIGKILL"), 1500);
      child.kill();
      try {
        await exited;
      } finally {
        clearTimeout(forceKill);
        signal.removeEventListener("abort", abort);
        await rm(temporaryDirectory, { recursive: true, force: true });
      }
    })();
    const abort = () => { void close().catch(() => undefined); };
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();

    return { client, version, workspace, close, exited };
  } catch (error) {
    await rm(temporaryDirectory, { recursive: true, force: true });
    throw error;
  }
}
