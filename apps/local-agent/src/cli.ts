#!/usr/bin/env node

import { parseArgs } from "node:util";
import { inspectWithCodex } from "./codex/session-manager.ts";
import { runCli } from "./commands.ts";
import { serve } from "./server/serve.ts";

const [command, ...args] = process.argv.slice(2);

if (command === "serve") {
  try {
    const { values } = parseArgs({
      args,
      options: { "web-origin": { type: "string" }, port: { type: "string" } },
    });
    const port = values.port === undefined ? undefined : Number(values.port);
    if (port !== undefined && (!Number.isInteger(port) || port < 1 || port > 65535)) {
      throw new Error("Supply a port between 1 and 65535.");
    }
    await serve(values["web-origin"], port);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Local Agent failed to start.");
    process.exitCode = 1;
  }
} else if (command === "design") {
  try {
    const { designCommand } = await import("./codex/design-cli.ts");
    await designCommand(args);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Codex 设计分析失败。");
    process.exitCode = 1;
  }
} else if (command === "codex-check") {
  try {
    const { values } = parseArgs({ args, options: { live: { type: "boolean" } } });
    const evidence = values.live
      ? { frameworks: ["React"], fileCount: 2, routeCount: 1, componentCount: 1, tokenCount: 2 }
      : undefined;
    const result = await inspectWithCodex(evidence);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Codex inspection failed.");
    process.exitCode = 1;
  }
} else {
  process.exitCode = runCli(process.argv.slice(2));
}
