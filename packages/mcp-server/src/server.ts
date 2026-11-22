import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema, type Tool } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { errorCode, ToolError, toolContracts, toolNames, type ToolHandlers, type ToolInputs, type ToolName } from "./contracts.ts";

const envelope = z.discriminatedUnion("ok", [
  z.strictObject({ ok: z.literal(true), data: z.record(z.string(), z.unknown()) }),
  z.strictObject({ ok: z.literal(false), error: z.strictObject({ code: errorCode, message: z.string() }) }),
]);

const { oneOf: inputAlternatives } = z.toJSONSchema(toolContracts.check_component_compatibility.schema);
const tools: Tool[] = toolNames.map((name) => ({
  name, description: toolContracts[name].description,
  inputSchema: name === "check_component_compatibility"
    ? { type: "object", oneOf: inputAlternatives ?? z.toJSONSchema(toolContracts[name].schema).anyOf }
    : z.toJSONSchema(toolContracts[name].schema) as Tool["inputSchema"],
  outputSchema: { type: "object", anyOf: z.toJSONSchema(envelope).anyOf },
  annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: name === "get_component_source" },
}));

export function createServer(options: { handlers?: ToolHandlers; timeoutMs?: number; log?: (record: object) => void } = {}) {
  const server = new Server({ name: "ui-lab", version: "0.1.0" }, { capabilities: { tools: {} } });
  const log = (event: object) => options.log?.({ time: new Date().toISOString(), ...event });
  log({ event: "starting" });
  server.oninitialized = () => log({ event: "initialized", tools: toolNames });
  server.setRequestHandler(ListToolsRequestSchema, () => ({ tools }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }, extra) => {
    const start = performance.now();
    const name = toolNames.find((candidate) => candidate === params.name);
    const id = extra.requestId;
    const deadline = AbortSignal.timeout(options.timeoutMs ?? 45_000);
    const signal = AbortSignal.any([extra.signal, deadline]);
    let stopWaiting = () => {};
    try {
      if (!name) throw new ToolError("UNKNOWN_TOOL", "Unregistered UI Lab tool.");
      const parsed = toolContracts[name].schema.safeParse(params.arguments ?? {});
      if (!parsed.success) throw new ToolError("INVALID_ARGUMENTS", "Input does not match the tool schema.");
      const handler = options.handlers?.[name] as ((args: ToolInputs[ToolName], signal: AbortSignal) => unknown) | undefined;
      if (!handler) throw new ToolError("NOT_IMPLEMENTED", "Tool handler is unavailable.");
      signal.throwIfAborted();
      const stopped = new Promise<never>((_, reject) => {
        const onAbort = () => reject(signal.reason);
        signal.addEventListener("abort", onAbort, { once: true });
        stopWaiting = () => signal.removeEventListener("abort", onAbort);
      });
      const result = await Promise.race([handler(parsed.data, signal), stopped]);
      const structuredContent = envelope.parse({ ok: true, data: result });
      log({ event: "tool_call", id, name, durationMs: Math.round(performance.now() - start), success: true,
        summary: { fields: Object.keys(structuredContent.ok ? structuredContent.data : {}).length } });
      return { structuredContent, content: [{ type: "text", text: JSON.stringify(structuredContent) }] };
    } catch (error) {
      const failure = extra.signal.aborted ? new ToolError("CANCELLED", "Request cancelled.")
        : deadline.aborted ? new ToolError("TIMEOUT", "Tool deadline exceeded.")
        : error instanceof ToolError ? error : new ToolError("INTERNAL", "UI Lab could not complete the request.");
      const structuredContent = { ok: false, error: { code: failure.code, message: failure.message } };
      log({ event: "tool_call", id, name, durationMs: Math.round(performance.now() - start), success: false, code: failure.code });
      return { structuredContent, isError: true, content: [{ type: "text", text: JSON.stringify(structuredContent) }] };
    } finally {
      stopWaiting();
    }
  });
  return server;
}

export { toolNames, ToolError, type ToolHandlers };
