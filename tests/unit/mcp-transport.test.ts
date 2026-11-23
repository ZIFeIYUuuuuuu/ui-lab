import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { expect, test } from "vitest";
import { createServer, toolNames } from "../../packages/mcp-server/src/server.ts";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

test("standalone stdio discovers UI Lab read-only tools and validates inputs", async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("../../packages/mcp-server/src/stdio.ts", import.meta.url))],
    stderr: "pipe",
  });
  const events: string[] = [];
  transport.stderr?.on("data", (data) => events.push(String(data)));
  const client = new Client({ name: "ui-lab-test", version: "1" });
  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    expect(tools.map(({ name }) => name)).toEqual(toolNames);
    expect(tools.every(({ annotations, inputSchema, outputSchema }) =>
      annotations?.readOnlyHint && inputSchema.type === "object" && outputSchema?.type === "object")).toBe(true);
    const invalid = await client.callTool({ name: "get_component", arguments: { componentId: "", token: "secret-test-value" } });
    expect(invalid).toMatchObject({ isError: true, structuredContent: { error: { code: "INVALID_ARGUMENTS" } } });
    const recipe = await client.callTool({ name: "get_interaction_recipe",
      arguments: { recipeId: "interaction-recipe/pointer-spotlight" } });
    expect(recipe.structuredContent).toMatchObject({ ok: true, data: {
      status: "BROWSER_VERIFIED", implementation: { componentId: "magic-ui/magic-card" },
    } });

  } finally {
    await client.close();
  }
  expect(events.join("")).toContain("initialized");
  expect(events.join("")).not.toContain("secret-test-value");
});

test("tool deadline and client cancellation reach the handler", async () => {
  const [clientLink, serverLink] = InMemoryTransport.createLinkedPair();
  const signals: AbortSignal[] = [];
  const server = createServer({ timeoutMs: 80, handlers: {
    get_component: (_, signal) => { signals.push(signal); return new Promise(() => {}); },
  } });
  const client = new Client({ name: "ui-lab-test", version: "1" });
  await server.connect(serverLink);
  try {
    await client.connect(clientLink);
    const query = { name: "get_component", arguments: { componentId: "card" } };
    expect(await client.callTool(query)).toMatchObject({ isError: true, structuredContent: { error: { code: "TIMEOUT" } } });
    const cancel = new AbortController();
    const result = client.callTool(query, undefined, { signal: cancel.signal });
    void result.catch(() => {});
    await expect.poll(() => signals.length, { interval: 1, timeout: 70 }).toBe(2);
    cancel.abort(new Error("cancelled"));
    await expect(result).rejects.toThrow();
    await expect.poll(() => signals[1].aborted).toBe(true);
  } finally {
    await client.close();
    await server.close();
  }
});
