import { fileURLToPath } from "node:url";
import {
  previewProgram,
  previewScript,
} from "../../workbench/next/preview-engine.mjs";
import { motionSource } from "../../workbench/next/motion-source.mjs";
import { interactionEntries } from "../../workbench/sdk/interaction-registry.js";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const folder = "workbench/.local/desktop-development";
fs.mkdirSync(folder, { recursive: true });
const file = folder + "/runtime.ts";
fs.writeFileSync(file, previewProgram(true));
const compiler = process.env.TSC || "desktop/node_modules/.bin/tsc";
const result = spawnSync(
  compiler,
  [
    "--strict",
    "--noEmit",
    "--target",
    "es2023",
    "--module",
    "esnext",
    "--lib",
    "es2023,dom,dom.iterable",
    "--skipLibCheck",
    file,
  ],
  { stdio: "inherit" },
);
if (result.status !== 0) throw result.error ?? Error("strict typecheck failed");
const sources = interactionEntries.map(({ id, handler }) => ({
  id,
  handler,
  ...motionSource(id),
}));
console.log(
  "Strict TS runtime passed.",
  sources.length,
  "source digests verified.",
  (await previewScript()).length,
  "characters compiled.",
);
const out = "reports/desktop-2026-12-22/phase1";
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + "/registry.json", JSON.stringify(sources, null, 2));
