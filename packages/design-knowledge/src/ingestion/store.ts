import { readFile, rename, rm, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import type { KnowledgeSnapshot } from "../schemas/index.ts";

const file = fileURLToPath(new URL("../../../../knowledge/sources/design-knowledge.json", import.meta.url));

export const emptySnapshot = (): KnowledgeSnapshot => ({
  schemaVersion: 1, collectedAt: null, sources: [], articles: [], knowledge: [], relations: [], failures: [],
  skippedKnowledgeIds: [], coverage: [],
});

export function decodeSnapshot(text: string) {
  const snapshot = JSON.parse(text) as KnowledgeSnapshot;
  if (snapshot.schemaVersion !== 1) throw new Error("设计知识快照版本不受支持");
  return snapshot;
}

export async function readSnapshot() {
  try {
    return decodeSnapshot(await readFile(file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptySnapshot();
    throw error;
  }
}

export async function writeSnapshot(next: KnowledgeSnapshot, expected: KnowledgeSnapshot) {
  const lock = `${file}.lock`;
  try {
    await mkdir(lock);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new Error("设计知识快照正在写入，请重试");
    throw error;
  }
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    if (JSON.stringify(await readSnapshot()) !== JSON.stringify(expected)) throw new Error("快照已更新，请重新执行命令");
    await writeFile(temporary, `${JSON.stringify(next, null, 2)}\n`, { flag: "wx" });
    await rename(temporary, file);
  } finally {
    await Promise.all([rm(temporary, { force: true }), rm(lock, { recursive: true, force: true })]);
  }
}
