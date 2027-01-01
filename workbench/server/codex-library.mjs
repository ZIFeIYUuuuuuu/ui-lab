import { runCodexTurn } from "./codex-turn.mjs";
import { spawn, spawnSync } from "node:child_process";
import readline from "node:readline";
import { cliEnvironment, cliError } from "./network.mjs";

// Each peer owns its pending RPCs. Replies from a process being closed cannot complete a newer request.
function peer(onClose) {
  const child = spawn("codex", ["app-server", "--listen", "stdio://"], {
    env: cliEnvironment(),
    stdio: ["pipe", "pipe", "ignore"],
  });
  const pending = new Map();
  const subscribers = new Set();
  let next = 0,
    closed = false;
  function finish(message) {
    if (closed) return;
    closed = true;
    for (const call of pending.values()) call.reject(new Error(message));
    pending.clear();
    for (const listener of subscribers) listener("disconnect", {});
    subscribers.clear();
    child.kill();
    onClose(message);
  }
  child.on("error", (error) => finish("Codex 启动失败：" + cliError(error)));
  child.once("close", (code, signal) =>
    finish("Codex 连接已断开（" + (signal || code) + "）"),
  );
  child.stdin.on("error", () => finish("Codex 输入流已断开。"));
  const input = readline.createInterface({ input: child.stdout });
  input.on("line", (line) => {
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }
    if (typeof msg?.method === "string") {
      if (msg.id != null) {
        // A host-generated action or approval is never implicit in a design task.
        if (!closed)
          send({
            id: msg.id,
            error: {
              code: -32601,
              message: "Interactive tools unavailable in UI Lab",
            },
          });
      } else
        for (const listener of subscribers)
          listener(msg.method, msg.params ?? {});
      return;
    }
    const call = pending.get(msg.id);
    if (!call) return;
    pending.delete(msg.id);
    if (msg.error)
      call.reject(
        new Error(
          call.method + " (" + msg.error.code + "): " + msg.error.message,
        ),
      );
    else call.resolve(msg.result);
  });
  function send(message) {
    if (closed) throw new Error("Codex 已断开。");
    child.stdin.write(JSON.stringify(message) + "\n");
  }
  return {
    subscribe(listener) {
      if (closed) throw Error("Codex 已断开");
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
    notify(method) {
      send({ method });
    },
    call(method, params) {
      return new Promise((resolve, reject) => {
        const id = ++next;
        const timer = setTimeout(
          () => finish("等待 " + method + " 超时，请重新连接。"),
          method === "thread/start" || method === "turn/start" ? 75000 : 35000,
        );
        pending.set(id, {
          method,
          resolve: (data) => {
            clearTimeout(timer);
            resolve(data);
          },
          reject: (error) => {
            clearTimeout(timer);
            reject(error);
          },
        });
        try {
          send({ id, method, params });
        } catch (e) {
          clearTimeout(timer);
          pending.delete(id);
          reject(e);
        }
      });
    },
    close() {
      finish("已断开 Codex。");
    },
  };
}
export function codexLibrary() {
  let cliVersion = null;
  let rpc = null,
    inFlight = null,
    generation = 0;
  let state = {
    phase: "offline",
    message: "尚未连接",
    account: null,
    projects: [],
    pages: [],
  };
  function disconnect() {
    generation++;
    rpc?.close();
    rpc = null;
    inFlight = null;
    state = {
      phase: "offline",
      message: "已断开 Codex",
      projects: [],
      account: null,
      pages: [],
    };
  }
  async function discover() {
    if (inFlight) return inFlight;
    const run = ++generation;
    if (!rpc) {
      const version = spawnSync("codex", ["--version"], {
        env: cliEnvironment(),
        encoding: "utf8",
        timeout: 3000,
      });
      cliVersion = version.stdout?.trim() || "Codex 版本未知";
    }
    const current = () => {
      if (run !== generation) throw new Error("连接已更改。");
    };
    inFlight = (async () => {
      try {
        state = {
          phase: "connecting",
          message: "正在连接本机 Codex…",
          projects: [],
          account: null,
          pages: [],
        };
        if (!rpc) {
          const session = peer((message) => {
            if (rpc !== session) return;
            rpc = null;
            state = {
              phase: "offline",
              message,
              projects: [],
              account: null,
              pages: [],
            };
          });
          rpc = session;
          await rpc.call("initialize", {
            clientInfo: {
              name: "ui_lab_desktop",
              title: "UI Lab",
              version: "1.0.0",
            },
            capabilities: { experimentalApi: true },
          });
          current();
          rpc.notify("initialized");
        }
        state.message = "正在读取账户状态…";
        const accountInfo = await rpc.call("account/read", {
          refreshToken: false,
        });
        current();
        if (!accountInfo || !("account" in accountInfo))
          throw Error("account/read 返回字段缺少 account");
        const { account } = accountInfo;
        if (!account) {
          state.phase = "login";
          state.message = "尚未登录。请在本机 Codex 完成登录后重新连接。";
          return state;
        }
        state.account = account.type;
        const result = new Map(),
          seen = new Set(),
          sizes = [];
        let cursor = null;
        do {
          state.message = "正在读取项目 · 第 " + (sizes.length + 1) + " 页…";
          const page = await rpc.call("project/list", {
            limit: 3,
            cursor,
            sortKey: "position",
            sortDirection: "asc",
          });
          current();
          if (!Array.isArray(page?.data))
            throw new Error("project/list 返回字段缺少 data 数组");
          for (const p of page.data) {
            if (
              !p ||
              typeof p.id !== "string" ||
              typeof p.name !== "string" ||
              !Array.isArray(p.roots) ||
              p.roots.some((r) => typeof r?.path !== "string")
            )
              throw Error(
                "project/list 返回的项目缺少 id、name 或 roots[].path",
              );
            result.set(p.id, {
              id: p.id,
              name: p.name,
              roots: p.roots.map((r) => r.path),
            });
          }
          sizes.push(page.data.length);
          cursor = page.nextCursor;
          if (cursor && seen.has(cursor))
            throw new Error("Codex 返回了重复的分页游标。");
          seen.add(cursor);
        } while (cursor);
        state = {
          phase: "online",
          message: "已连接 Codex",
          account: account.type,
          projects: [...result.values()],
          pages: sizes,
          updated: new Date().toISOString(),
        };
        return state;
      } catch (e) {
        if (run === generation) {
          rpc?.close();
          rpc = null;
          state = {
            phase: "error",
            message: cliVersion + " · " + e.message,
            projects: [],
            account: null,
            pages: [],
          };
        }
        throw Error(cliVersion + " · " + e.message);
      } finally {
        if (run === generation) inFlight = null;
      }
    })();
    return inFlight;
  }
  async function models() {
    if (!rpc || state.phase !== "online") await discover();
    if (!rpc || state.phase !== "online") throw Error(state.message);
    const page = await rpc.call("model/list", {
      limit: 100,
      includeHidden: false,
    });
    return {
      models: page.data
        .filter((m) => !m.hidden)
        .map((m) => ({
          id: m.model || m.id,
          image: !m.inputModalities || m.inputModalities.includes("image"),
          name: m.displayName || m.id,
          default: !!m.isDefault,
          effort: m.defaultReasoningEffort,
          levels: (m.supportedReasoningEfforts || []).map(
            (l) => l.reasoningEffort,
          ),
        })),
    };
  }
  return {
    get: () => ({ ...state, cliVersion }),
    discover,
    disconnect,
    models,
    async generate(request, signal, report) {
      if (!rpc || state.phase !== "online") await discover();
      if (!rpc || state.phase !== "online") throw Error(state.message);
      return runCodexTurn(rpc, request, signal, report);
    },
  };
}
