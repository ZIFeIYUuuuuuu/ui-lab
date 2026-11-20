import { launchCodex, permissionProfile } from "./process-manager.ts";
import { watchTurn } from "./event-bridge.ts";
import { asRecord } from "./protocol.ts";

export interface ProjectEvidence {
  frameworks: string[];
  fileCount: number;
  routeCount: number;
  componentCount: number;
  tokenCount: number;
}

export interface CodexAnalysis {
  version: string;
  platform: string;
  permissionProfile: string;
  summary?: string;
}

export async function inspectWithCodex(
  evidence: ProjectEvidence | undefined,
  options: { signal?: AbortSignal; onProgress?: () => void } = {},
): Promise<CodexAnalysis> {
  const timeout = AbortSignal.timeout(evidence ? 90_000 : 15_000);
  const signal = options.signal ? AbortSignal.any([timeout, options.signal]) : timeout;
  const { client, version, workspace, close, exited } = await launchCodex(signal);
  let threadId: string | undefined;

  try {
    const initialization = await client.request("initialize", {
      clientInfo: { name: "ui_lab", title: "UI Lab", version: "0.1.0" },
      capabilities: { experimentalApi: true },
    }, signal);
    if (!initialization.userAgent || !/^(macos|linux|windows)$/.test(initialization.platformOs)) {
      throw new Error("Codex App Server returned unsupported platform metadata.");
    }
    client.initialized();

    const { config } = await client.request("config/read", { cwd: workspace }, signal);
    if (config.default_permissions !== permissionProfile || config.web_search !== "disabled"
      || Object.keys(config.mcp_servers ?? {}).length !== 0) {
      throw new Error("The Codex configuration does not meet UI Lab's isolation requirements.");
    }

    const thread = await client.request("thread/start", {
      cwd: workspace,
      runtimeWorkspaceRoots: [workspace],
      permissions: permissionProfile,
      approvalPolicy: "never",
      ephemeral: true,
    }, signal);
    if (typeof thread.thread?.id !== "string" || !thread.thread.ephemeral || thread.cwd !== workspace
      || thread.runtimeWorkspaceRoots?.length !== 1 || thread.runtimeWorkspaceRoots[0] !== workspace
      || thread.instructionSources?.length !== 0 || thread.activePermissionProfile?.id !== permissionProfile
      || thread.approvalPolicy !== "never" || thread.sandbox?.type !== "readOnly" || thread.sandbox.networkAccess !== false
      || thread.modelProvider !== "openai") {
      throw new Error("Codex did not confirm the isolated read-only policy.");
    }
    threadId = thread.thread.id;
    const result: CodexAnalysis = { version, platform: initialization.platformOs, permissionProfile };
    if (!evidence) return result;

    const watcher = watchTurn(client, threadId, options.onProgress);
    try {
      const { turn } = await client.request("turn/start", {
        threadId,
        input: [{
          type: "text",
          text: "Summarize this frontend inventory in two short sentences. Use only the supplied counts and known framework names. Do not use tools or infer missing facts. Inventory: " + JSON.stringify(evidence),
          text_elements: [],
        }],
        outputSchema: {
          type: "object", properties: { summary: { type: "string" } },
          required: ["summary"], additionalProperties: false,
        },
      }, signal);
      const output = await watcher.result(turn.id, exited, signal);
      const summary = asRecord(JSON.parse(output))?.summary;
      if (typeof summary !== "string" || !summary.trim() || summary.length > 2000) {
        throw new Error("Codex returned an invalid project summary.");
      }
      return { ...result, summary: summary.trim() };
    } finally {
      watcher.unsubscribe();
    }
  } finally {
    if (threadId && !signal.aborted) {
      await client.request("thread/unsubscribe", { threadId }, AbortSignal.any([signal, AbortSignal.timeout(1500)]))
        .catch(() => undefined);
    }
    await close();
  }
}
