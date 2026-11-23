import { readFile } from "node:fs/promises";
import { toolNames } from "@ui-lab/mcp-server";
import { launchCodex, permissionProfile, type DesignMcpScope } from "./process-manager.ts";
import { asRecord } from "./protocol.ts";

const serverName = "ui_lab";

export async function connectDesignCodex(scope: DesignMcpScope, signal: AbortSignal, developerInstructions?: string) {
  const launched = await launchCodex(signal, scope);
  const { client, version, workspace, auditPath } = launched;
  let threadId: string | undefined;
  const close = async () => {
    try {
      if (threadId && !signal.aborted) {
        await client.request("thread/unsubscribe", { threadId }, AbortSignal.timeout(1500)).catch(() => {});
      }
    } finally {
      await launched.close();
    }
  };
  try {
    const initialization = await client.request("initialize", {
      clientInfo: { name: "ui-lab-design", title: "UI Lab Design", version: "0.1.0" },
      capabilities: { experimentalApi: true },
    }, signal);
    client.initialized();
    const { config } = await client.request("config/read", { cwd: workspace }, signal);
    if (config.default_permissions !== permissionProfile || config.web_search !== "disabled"
      || Object.keys(config.mcp_servers ?? {}).join(",") !== serverName) {
      throw new Error("Codex did not confirm the isolated UI Lab MCP configuration.");
    }
    const thread = await client.request("thread/start", {
      cwd: workspace, runtimeWorkspaceRoots: [workspace], permissions: permissionProfile,
      approvalPolicy: "never", ephemeral: true, developerInstructions,
    }, signal);
    if (typeof thread.thread?.id !== "string" || !thread.thread.ephemeral || thread.cwd !== workspace
      || thread.runtimeWorkspaceRoots?.length !== 1 || thread.runtimeWorkspaceRoots[0] !== workspace
      || thread.instructionSources?.length !== 0 || thread.activePermissionProfile?.id !== permissionProfile
      || thread.approvalPolicy !== "never" || thread.sandbox?.type !== "readOnly" || thread.sandbox.networkAccess !== false
      || thread.modelProvider !== "openai") {
      throw new Error("Codex did not confirm the isolated read-only design policy.");
    }
    threadId = thread.thread.id;
    const { data } = await client.request("mcpServerStatus/list", { threadId, serverName }, signal);
    const server = data.find(({ name }) => name === serverName);
    const names = Object.keys(server?.tools ?? {});
    if (!server || server.toolsError || names.length !== toolNames.length || toolNames.some((name) => !names.includes(name))) {
      throw new Error(`Codex did not discover all ${toolNames.length} UI Lab tools.`);
    }
    return {
      ...launched, close, threadId, platform: initialization.platformOs, version, names,
      call: (tool: typeof toolNames[number], args: object, callSignal = signal) =>
        client.request("mcpServer/tool/call", { threadId: thread.thread.id, server: serverName, tool, arguments: args }, callSignal),
      async audit() {
        const log = await readFile(auditPath!, "utf8");
        return log.trim().split("\n").filter(Boolean).flatMap((line) => {
          try { const entry = asRecord(JSON.parse(line)); return entry ? [entry] : []; }
          catch { return []; }
        });
      },
    };
  } catch (error) {
    await close();
    throw error;
  }
}
