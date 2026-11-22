import { createHash, randomUUID } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, rename, unlink } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { model, modelFiles, modelRoot } from "./model.ts";

async function matches(path: string, expected: string) {
  const hash = createHash("sha256");
  try {
    for await (const chunk of createReadStream(path)) hash.update(chunk);
    return hash.digest("hex") === expected;
  } catch {
    return false;
  }
}

try {
  await Promise.all(Object.entries(modelFiles).map(async ([file, checksum]) => {
    const destination = join(modelRoot(), model.id, file);
    if (await matches(destination, checksum)) return;
    const temporary = `${destination}.${randomUUID()}.tmp`;
    const url = `https://huggingface.co/${model.id}/resolve/${model.revision}/${file}?download=true`;
    try {
      await mkdir(dirname(destination), { recursive: true });
      const response = await fetch(url, { signal: AbortSignal.timeout(600_000) });
      if (!response.ok || !response.body) throw new Error(`下载 ${file} 失败（HTTP ${response.status}）`);
      await pipeline(response.body, createWriteStream(temporary, { flags: "wx" }));
      if (!await matches(temporary, checksum)) throw new Error(`${file} 的 SHA-256 不匹配`);
      await rename(temporary, destination);
    } finally {
      await unlink(temporary).catch(() => undefined);
    }
  }));
  console.log(JSON.stringify({ ...model, directory: modelRoot() }, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
