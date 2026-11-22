import { homedir } from "node:os";
import { join } from "node:path";

export const model = {
  id: "Xenova/multilingual-e5-small",
  revision: "761b726dd34fb83930e26aab4e9ac3899aa1fa78",
  dtype: "q8",
  dimensions: 384,
  pooling: "mean",
  normalized: true,
} as const;

export function cacheRoot() {
  return process.env.UI_LAB_KNOWLEDGE_CACHE || join(homedir(), ".cache", "ui-lab", "knowledge-search");
}
export function modelRoot() {
  return join(cacheRoot(), "models", model.revision);
}

export const modelFiles = {
  "config.json": "cb99455288675345e1a4f411438d5d0adbba5fbd3a67ea4fb03c015433b996c1",
  "tokenizer.json": "0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39",
  "tokenizer_config.json": "a1d6bc8734a6f635dc158508bef000f8e2e5a759c7d92f984b2c86e5ff53425b",
  "onnx/model_quantized.onnx": "f80102d3f2a1229f387d3c81909990d8945513e347b0eab049f7de3c6f98c193",
} as const;
