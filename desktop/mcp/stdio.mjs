// A narrow stdio MCP adapter. The desktop process owns all permissions and data.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import net from "node:net";
import fs from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";
const id = process.argv[2];
if (!/^[0-9a-f]{24}$/.test(id ?? ""))
  throw Error("Use the connection settings displayed in UI Lab.");
const root = fileURLToPath(new URL("../.local/mcp/", import.meta.url));
const file = path.join(root, id + ".sock");
if (
  fs.realpathSync(file) !== file ||
  !fs.lstatSync(file).isSocket() ||
  fs.statSync(file).uid !== process.getuid()
)
  throw Error("Invalid UI Lab endpoint");
const socket = net.createConnection({ path: file });
socket.on("error", () => process.exit(1));
const server = new Server(
  { name: "ui-lab-desktop", version: "0.7.0" },
  { capabilities: { tools: {} } },
);
const pending = new Map();
let serial = 0;
function query(data, signal) {
  if (pending.size >= 16 || socket.destroyed) throw Error("UI Lab unavailable");
  const seq = ++serial;
  return new Promise((resolve, reject) => {
    const close = () => {
      clearTimeout(timer);
      pending.delete(seq);
      signal?.removeEventListener("abort", stop);
    };
    const stop = () => {
      close();
      reject(Error("UI Lab request cancelled"));
    };
    const timer = setTimeout(stop, 12000);
    pending.set(seq, (v) => {
      close();
      resolve(v);
    });
    if (signal?.aborted) return stop();
    signal?.addEventListener("abort", stop, { once: true });
    socket.write(JSON.stringify({ seq, ...data }) + "\n");
  });
}
readline.createInterface({ input: socket }).on("line", (line) => {
  try {
    const row = JSON.parse(line);
    pending.get(row.seq)?.(row.result);
  } catch {
    socket.destroy();
  }
});
socket.once("close", () => process.exit(0));
server.setRequestHandler(ListToolsRequestSchema, async (_, extra) =>
  query({ op: "list" }, extra.signal),
);
server.setRequestHandler(CallToolRequestSchema, async ({ params }, extra) => {
  const row = await query(
    { op: "call", name: params.name, args: params.arguments ?? {} },
    extra.signal,
  );
  return {
    isError: !row.ok,
    content: [{ type: "text", text: JSON.stringify(row) }],
    structuredContent: row,
  };
});
server.onclose = () => socket.end();
process.stdin.on("end", () => socket.end());
await server.connect(new StdioServerTransport());
