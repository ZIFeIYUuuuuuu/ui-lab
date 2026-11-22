import { createHash, randomUUID } from "node:crypto";
import { access, mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { cacheRoot, model, modelRoot } from "./model.ts";
import { indexText } from "./retrieval.ts";
import type { SearchRecord } from "./schema.ts";

const indexVersion = 1;
type Embedding = (input: string[]) => Promise<number[][]>;
export type SemanticState =
  | { status: "disabled" | "not-needed" }
  | { status: "ready"; model: typeof model; vectors: number; cache: "memory" | "disk" | "built" }
  | { status: "degraded"; reason: "MODEL_NOT_INSTALLED" | "INFERENCE_FAILED" };

function checkVector(value: unknown): value is number[] {
  return Array.isArray(value) && value.length === model.dimensions && value.every(Number.isFinite)
    && Math.abs(value.reduce((sum, number) => sum + number * number, 0) - 1) < 0.02;
}

async function loadEncoder(): Promise<Embedding> {
  const { pipeline } = await import("@huggingface/transformers");
  const extractor = await pipeline("feature-extraction", resolve(modelRoot(), model.id), {
    local_files_only: true, dtype: model.dtype, device: "cpu",
  });
  return async (input) => (await extractor(input, { pooling: model.pooling, normalize: true })).tolist() as number[][];
}

export function createSemantic(records: SearchRecord[]) {
  const passages = records.map((record) => ({ id: record.id, text: indexText(record) }));
  const key = createHash("sha256").update(JSON.stringify([indexVersion, model, passages])).digest("hex");
  const directory = join(cacheRoot(), "vectors");
  const path = join(directory, `${key}.json`);
  let encoder: Promise<Embedding> | undefined;
  let index: Promise<{ rows: number[][]; cache: "disk" | "built" }> | undefined;

  async function makeIndex(embed: Embedding) {
    try {
      const saved = JSON.parse(await readFile(path, "utf8")) as { key: string; rows: number[][] };
      if (saved.key === key && saved.rows.length === passages.length && saved.rows.every(checkVector)) {
        return { rows: saved.rows, cache: "disk" as const };
      }
    } catch {
      // The index is disposable and its contents are derived from the local catalog.
    }
    const rows: number[][] = [];
    for (let offset = 0; offset < passages.length; offset += 12) {
      rows.push(...await embed(passages.slice(offset, offset + 12).map(({ text }) => `passage: ${text}`)));
    }
    if (rows.length !== passages.length || !rows.every(checkVector)) throw new Error("无效文本向量");
    const temporary = `${path}.${randomUUID()}.tmp`;
    try {
      await mkdir(directory, { recursive: true });
      await writeFile(temporary, JSON.stringify({ key, rows }), { flag: "wx" });
      await rename(temporary, path);
    } catch {
      // An unavailable disk cache does not prevent in-memory search.
    } finally {
      await unlink(temporary).catch(() => undefined);
    }
    return { rows, cache: "built" as const };
  }

  return async (query: string, enabled: boolean): Promise<{ state: SemanticState; similarities: Map<string, number> }> => {
    const similarities = new Map<string, number>();
    if (!enabled || !query.trim()) return { state: { status: enabled ? "not-needed" : "disabled" }, similarities };
    try {
      await access(join(modelRoot(), model.id, "onnx", "model_quantized.onnx"));
    } catch {
      return { state: { status: "degraded", reason: "MODEL_NOT_INSTALLED" }, similarities };
    }
    try {
      const embed = await (encoder ??= loadEncoder());
      const reused = index !== undefined;
      const { rows, cache } = await (index ??= makeIndex(embed));
      const [vector] = await embed([`query: ${query.slice(0, 750)}`]);
      if (!checkVector(vector)) throw new Error("无效查询向量");
      passages.forEach(({ id }, i) => similarities.set(id,
        rows[i].reduce((score, coordinate, j) => score + coordinate * vector[j], 0)));
      return { state: { status: "ready", model, vectors: rows.length, cache: reused && cache === "built" ? "memory" : cache }, similarities };
    } catch {
      encoder = undefined;
      index = undefined;
      return { state: { status: "degraded", reason: "INFERENCE_FAILED" }, similarities };
    }
  };
}
