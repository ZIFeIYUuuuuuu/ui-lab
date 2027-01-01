import net from "node:net";
import fs from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";
import { clipboard } from "electron";
import type { Controller } from "./controller";
import type { McpInfo } from "../shared/quality";
import type { ScanView } from "../shared/scan";
import type { EvidenceGraph } from "./evidence-graph";
import { currentScan } from "./scan-context";
import { lookupTool, toolSpecs } from "./quality-tools";
import { lab, mkdir } from "./paths";

export class ReadonlyMcp {
  private server?: net.Server;
  private epoch = 0;
  private sockets = new Set<net.Socket>();
  private scope?: ScanView & { blocks?: Record<string, string> };
  private key = "";
  private info: McpInfo = {
    active: false,
    connections: 0,
    calls: [],
    tools: toolSpecs.map((t) => t.name),
    source: false,
  };
  constructor(
    private app: Controller,
    private graph: EvidenceGraph,
  ) {}
  private identity() {
    const s = this.app.state;
    return JSON.stringify([
      s.active,
      s.url,
      s.current,
      s.server,
      s.target?.selector,
      s.target?.meaning?.scanKey,
      s.methods,
      s.references,
      s.properties,
      s.locks.map((t) => t.selector),
      s.history[0]?.id,
    ]);
  }
  refresh() {
    if (this.info.active && this.identity() !== this.key) this.close();
  }
  status() {
    this.refresh();
    return { ...this.info, connections: this.sockets.size };
  }
  close() {
    this.epoch++;
    for (const socket of this.sockets) socket.destroy();
    this.sockets.clear();
    this.server?.close();
    this.server = undefined;
    this.scope = undefined;
    this.info = {
      active: false,
      connections: 0,
      source: false,
      tools: this.info.tools,
      calls: this.info.calls,
    };
  }
  async enable(source: boolean) {
    this.close();
    const epoch = this.epoch;
    const state = this.app.state;
    if (
      state.board ||
      state.demo ||
      state.studio.preview ||
      state.task?.status === "running" ||
      !state.active
    )
      throw Error("请先返回稳定的项目预览");
    const selected = state.current,
      active = state.active;
    const data = await currentScan(this.app, true);
    if (
      this.epoch !== epoch ||
      selected !== state.current ||
      active !== state.active
    )
      throw Error("授权对象发生变化");
    const id = randomUUID().replaceAll("-", "").slice(0, 24);
    const root = mkdir(path.join(lab, "desktop/.local/mcp"));
    if (
      fs.realpathSync(root) !== root ||
      fs.statSync(root).uid !== process.getuid?.()
    )
      throw Error("本机授权目录无效");
    fs.chmodSync(root, 0o700);
    const socket = path.join(root, id + ".sock");
    if (Buffer.byteLength(socket) >= 103)
      throw Error("当前工作目录过长，无法创建 Unix 套接字");
    const script = path.join(lab, "desktop/mcp/stdio.mjs");
    const command = path.join(homedir(), ".local/node/bin/node");
    if (
      !fs.existsSync(
        path.join(
          lab,
          "desktop/mcp/node_modules/@modelcontextprotocol/sdk/package.json",
        ),
      )
    )
      throw Error("缺少 MCP 运行库，请在 desktop/mcp 安装锁定依赖");
    this.key = this.identity();
    this.scope = { ...data, blocks: { ...state.restrictions } };
    const server = net.createServer((s) => this.connect(s, epoch));
    this.server = server;
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(socket, () => {
        server.off("error", reject);
        resolve();
      });
    });
    if (this.epoch !== epoch || this.identity() !== this.key) {
      server.close();
      throw Error("页面已变化，未授权");
    }
    fs.chmodSync(socket, 0o600);
    server.on("error", () => this.close());
    this.info = {
      active: true,
      project: active,
      route: this.app.projects.byId(active).route,
      snapshot: data.report.key,
      selection: data.selection?.meaning.definition?.owner,
      source,
      config: {
        command: fs.existsSync(command) ? command : "node",
        args: [script, id],
      },
      connections: 0,
      calls: [],
      tools: this.info.tools,
    };
  }
  copy(format: "toml" | "json") {
    const config = this.status().config;
    if (!config) throw Error("请先启用只读连接");
    clipboard.writeText(
      format === "json"
        ? JSON.stringify({ mcpServers: { "ui-lab": config } }, null, 2)
        : "[mcp_servers.ui-lab]\ncommand = " +
            JSON.stringify(config.command) +
            "\nargs = " +
            JSON.stringify(config.args),
    );
  }
  private connect(socket: net.Socket, epoch: number) {
    this.refresh();
    if (epoch !== this.epoch || !this.info.active || this.sockets.size >= 5) {
      socket.destroy();
      return;
    }
    this.sockets.add(socket);
    socket.on("close", () => this.sockets.delete(socket));
    socket.on("error", () => socket.destroy());
    socket.setEncoding("utf8");
    let queue = "",
      started = Date.now(),
      requests = 0;
    socket.on("data", (chunk: string) => {
      queue += chunk;
      if (queue.length > 96000) {
        socket.destroy();
        return;
      }
      let end;
      while ((end = queue.indexOf("\n")) !== -1) {
        if (Date.now() - started > 10000) {
          requests = 0;
          started = Date.now();
        }
        if (
          ++requests > 80 ||
          epoch !== this.epoch ||
          socket.writableLength > 250000
        ) {
          socket.destroy();
          return;
        }
        const line = queue.slice(0, end);
        queue = queue.slice(end + 1);
        this.refresh();
        if (!this.info.active || !this.scope || epoch !== this.epoch) return;
        let payload;
        try {
          payload = JSON.parse(line);
        } catch {
          socket.destroy();
          return;
        }
        if (!Number.isSafeInteger(payload?.seq)) {
          socket.destroy();
          return;
        }
        const seq = payload.seq;
        if (payload.op === "list") {
          socket.write(
            JSON.stringify({ seq, result: { tools: toolSpecs } }) + "\n",
          );
          continue;
        }
        let result;
        const tool =
          typeof payload.name === "string" &&
          this.info.tools.includes(payload.name)
            ? payload.name
            : "unknown";
        try {
          if (payload.op !== "call") throw Error("UNKNOWN_TOOL");
          const data = lookupTool(
            tool,
            payload.args,
            this.scope,
            this.graph,
            this.info.source,
          );
          if (Buffer.byteLength(JSON.stringify(data)) > 128000)
            throw Error("TOO_LARGE");
          result = { ok: true, data };
        } catch (e) {
          const code =
            e instanceof Error &&
            [
              "UNKNOWN_TOOL",
              "FORBIDDEN",
              "INVALID_ARGUMENTS",
              "NOT_FOUND",
              "TOO_LARGE",
            ].includes(e.message)
              ? e.message
              : "UNAVAILABLE";
          result = {
            ok: false,
            error: { code, message: "只读请求未获准或没有可用资料" },
          };
        }
        this.info.calls = [
          ...this.info.calls,
          {
            at: new Date().toISOString(),
            tool,
            ok: result.ok,
            code: result.error?.code ?? "OK",
          },
        ].slice(-32);
        socket.write(JSON.stringify({ seq, result }) + "\n");
      }
    });
  }
}
