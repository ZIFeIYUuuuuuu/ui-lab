// Offline process. It receives public catalog text once and only search phrases afterwards.
import { pipeline, env } from "@huggingface/transformers";
import { createHash, randomUUID } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  renameSync,
  realpathSync,
} from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
const hash = (value) => createHash("sha256").update(value).digest("hex");
const revision = "761b726dd34fb83930e26aab4e9ac3899aa1fa78";
const id = "Xenova/multilingual-e5-small";
const files = {
  "config.json":
    "cb99455288675345e1a4f411438d5d0adbba5fbd3a67ea4fb03c015433b996c1",
  "tokenizer.json":
    "0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39",
  "tokenizer_config.json":
    "a1d6bc8734a6f635dc158508bef000f8e2e5a759c7d92f984b2c86e5ff53425b",
  "onnx/model_quantized.onnx":
    "f80102d3f2a1229f387d3c81909990d8945513e347b0eab049f7de3c6f98c193",
};
env.allowRemoteModels = false;
env.useFSCache = false;
env.localModelPath =
  path.join(homedir(), ".cache/ui-lab/knowledge-search/models", revision) + "/";
for (const [filename, digest] of Object.entries(files)) {
  const file = path.join(env.localModelPath, id, filename);
  if (realpathSync(file) !== file || hash(readFileSync(file)) !== digest)
    throw Error("模型文件版本不符");
}
const model = await pipeline("feature-extraction", id, {
  dtype: "q8",
  local_files_only: true,
  session_options: { intraOpNumThreads: 2, interOpNumThreads: 1 },
});
const encode = async (texts) =>
  (await model(texts, { pooling: "mean", normalize: true })).tolist();
const dir = fileURLToPath(new URL("../.local/semantic/", import.meta.url));
mkdirSync(dir, { recursive: true, mode: 0o700 });
let vectors;
const lines = createInterface({ input: process.stdin, terminal: false });
for await (const line of lines) {
  const { seq, documents, query } = JSON.parse(line);
  if (documents) {
    const key = hash(JSON.stringify([id, revision, documents]));
    const file = path.join(dir, key + ".json");
    try {
      const cached = JSON.parse(readFileSync(file, "utf8"));
      if (
        cached.hash === hash(JSON.stringify(cached.rows)) &&
        cached.rows.length === documents.length &&
        cached.rows.every((r) => r.length === 384 && r.every(Number.isFinite))
      )
        vectors = cached.rows;
    } catch {}
    if (!vectors) {
      vectors = [];
      for (let i = 0; i < documents.length; i += 12)
        vectors.push(
          ...(await encode(
            documents.slice(i, i + 12).map((d) => "passage: " + d),
          )),
        );
      const tmp = file + "." + randomUUID();
      writeFileSync(
        tmp,
        JSON.stringify({ hash: hash(JSON.stringify(vectors)), rows: vectors }),
        { mode: 0o600, flag: "wx" },
      );
      renameSync(tmp, file);
    }
    console.log(JSON.stringify({ ready: vectors.length, key, revision }));
  } else {
    const [q] = await encode(["query: " + query]);
    const scores = vectors.map((v) =>
      v.reduce((sum, n, j) => sum + n * q[j], 0),
    );
    console.log(JSON.stringify({ seq, scores }));
  }
}
