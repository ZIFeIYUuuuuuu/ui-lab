import { appendFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { ScanResult } from "@ui-lab/contracts";
import { createHandlers } from "./handlers.ts";
import { createServer } from "./server.ts";

let audit: string | undefined;
const log = (record: object) => {
  const line = JSON.stringify({ pid: process.pid, ...record }) + "\n";
  process.stderr.write(line);
  if (audit) appendFileSync(audit, line, { flag: "a", mode: 0o600 });
};
try {
  const { values } = parseArgs({ options: { scope: { type: "string" }, audit: { type: "string" } } });
  audit = values.audit;
  const scope = values.scope ? JSON.parse(await readFile(values.scope, "utf8")) as { report?: ScanResult; selectedId?: string } : {};
  const server = createServer({ log, handlers: createHandlers(scope.report, scope.selectedId) });
  await server.connect(new StdioServerTransport());
} catch {
  process.stderr.write('{"event":"startup_failed"}\n');
  process.exitCode = 1;
}
