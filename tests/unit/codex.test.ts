import { PassThrough } from "node:stream";
import { describe, expect, it } from "vitest";
import { AppServerClient } from "../../apps/local-agent/src/codex/app-server-client";
import { watchTurn } from "../../apps/local-agent/src/codex/event-bridge";

function channel() {
  const input = new PassThrough();
  const output = new PassThrough();
  const client = new AppServerClient(input, output);
  const sent: unknown[] = [];
  input.on("data", (buf: Buffer) => sent.push(JSON.parse(buf.toString("utf8"))));
  function push(message: object) { output.write(JSON.stringify(message) + "\n"); }
  return { client, sent, push, output };
}

describe("Codex stdio integration", () => {
  it("matches JSON-RPC responses by ID, including out-of-order replies", async () => {
    const { client, sent, push } = channel();
    const signal = AbortSignal.timeout(1000);
    const first = client.request("config/read", { cwd: "/isolated" }, signal);
    const second = client.request("thread/unsubscribe", { threadId: "thread" }, signal);
    expect(sent).toEqual([
      { id: 1, method: "config/read", params: { cwd: "/isolated" } },
      { id: 2, method: "thread/unsubscribe", params: { threadId: "thread" } },
    ]);
    push({ id: 2, result: { status: "unsubscribed" } });
    push({ id: 1, result: { config: { default_permissions: "ui-lab-readonly" } } });
    expect(await second).toEqual({ status: "unsubscribed" });
    expect(await first).toEqual({ config: { default_permissions: "ui-lab-readonly" } });
    client.close(new Error("done"));
  });

  it("rejects server-initiated approval and tool requests", () => {
    const { client, sent, push } = channel();
    push({ id: "approval", method: "item/commandExecution/requestApproval", params: {} });
    expect(sent).toEqual([{ id: "approval", error: { code: -32601, message: expect.any(String) } }]);
    client.close(new Error("done"));
  });

  it("fails pending requests on invalid transport output", async () => {
    const { client, output } = channel();
    const result = client.request("config/read", { cwd: "/isolated" }, AbortSignal.timeout(1000));
    output.write("not JSON\n");
    await expect(result).rejects.toThrow("invalid data");
  });

  it("only assembles messages from the active thread and successful turn", async () => {
    const { client, push } = channel();
    const watcher = watchTurn(client, "active");
    push({ method: "item/agentMessage/delta", params: { threadId: "other", itemId: "foreign", delta: "ignored" } });
    push({ method: "item/agentMessage/delta", params: { threadId: "active", itemId: "answer", delta: '{"summary":' } });
    push({ method: "item/agentMessage/delta", params: { threadId: "active", itemId: "answer", delta: '"valid"}' } });
    push({ method: "turn/completed", params: { threadId: "active", turn: { id: "turn", status: "completed" } } });
    expect(await watcher.result("turn", new Promise(() => {}), AbortSignal.timeout(1000))).toBe('{"summary":"valid"}');
    watcher.unsubscribe();
    client.close(new Error("done"));
  });
});
