import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.ts";
import { createHandlers } from "./handlers.ts";


const log = (record: object) => process.stderr.write(JSON.stringify(record) + "\n");
const server = createServer({ log, handlers: createHandlers() });
try {
  await server.connect(new StdioServerTransport());
} catch {
  log({ event: "startup_failed" });
  process.exitCode = 1;
}
