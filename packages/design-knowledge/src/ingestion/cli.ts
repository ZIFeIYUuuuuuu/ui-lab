import { isDeepStrictEqual } from "node:util";
import { comparableSnapshot, ingest } from "./index.ts";
import { readSnapshot, writeSnapshot } from "./store.ts";

const args = process.argv.slice(2);
try {
  if (args.some((arg) => arg !== "--check")) throw new Error("用法：ingest [--check]");
  const previous = await readSnapshot();
  const updated = await ingest(previous, new Date().toISOString());
  const equivalent = isDeepStrictEqual(comparableSnapshot(previous), comparableSnapshot(updated));
  if (args.includes("--check") && !equivalent) throw new Error("线上采集结果与当前快照不同");
  if (!args.includes("--check") && !equivalent) await writeSnapshot(updated, previous);
  console.log(JSON.stringify({ coverage: updated.coverage, failures: updated.failures,
    knowledge: updated.knowledge.length, relations: updated.relations.length, skipped: updated.skippedKnowledgeIds,
    unchanged: equivalent }, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
