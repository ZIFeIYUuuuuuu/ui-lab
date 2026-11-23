import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { adapters } from "../adapters/index.ts";
import { scanSource } from "./repository-scanner.ts";
import type { SourceAudit } from "./catalog.ts";

const directory = fileURLToPath(new URL("../../../../knowledge/component-libraries/discovery/", import.meta.url));
const target = join(directory, "source-audits.json");
const argument = (name: string) => process.argv.slice(2).find((item) => item.startsWith(name + "="))?.slice(name.length + 1);
const source = argument("--source");
const cache = argument("--tree-cache");
const selected = adapters.filter(({ id }) => !source || id === source);
if (!selected.length) throw new Error(`Unknown source ${source}.`);
await mkdir(directory, { recursive: true });
const previous: SourceAudit[] = source ? JSON.parse(await readFile(target, "utf8")) : [];
for (const adapter of selected) {
  const audit = await scanSource(adapter, cache ? join(cache, `ui-lab-tree-${adapter.id}.json`) : undefined);
  const index = previous.findIndex(({ id }) => id === audit.id);
  if (index === -1) previous.push(audit);
  else previous[index] = audit;
  console.log(audit.id, audit.items.filter(({ status }) => status === "verified").length, audit.items.length);
}
const temporary = target + `.${process.pid}.tmp`;
await writeFile(temporary, JSON.stringify(previous, null, 2) + "\n", { flag: "wx" });
await rename(temporary, target);
