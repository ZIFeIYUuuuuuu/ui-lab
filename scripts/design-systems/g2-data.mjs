import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const catalog =
  /https:\/\/(?:gw\.alipayobjects\.com|assets\.antv\.antgroup\.com)\/[a-zA-Z0-9_./-]+\.(?:csv|json)\b/g;
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const dataPath = (root, url) =>
  path.join(root, "g2-data", digest(url).slice(0, 22) + path.extname(url));
export function validateData(bytes, url) {
  if (bytes.length < 8 || bytes.length > 2_000_000 || bytes.includes(0))
    throw Error("Unexpected dataset size or encoding");
  const text = bytes.toString("utf8").trim();
  if (/<(?:script|!doctype|svg|html|iframe|img|body)\b/i.test(text)) throw Error("Not a plain dataset");
  if (url.endsWith(".json")) {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || !Object.keys(data).length) throw Error("Empty data");
  } else if (!text.includes("\n") || !text.split("\n")[0].includes(",")) throw Error("Not CSV");
  return digest(bytes);
}
async function acquire(home) {
  const examples = path.join(home, "sources/antv/src/site/examples");
  const files = fs
    .readdirSync(examples, { recursive: true })
    .filter((file) => /\/demo\/[^/]+\.ts$/.test(file));
  fs.mkdirSync(path.join(home, "g2-data"), { recursive: true });
  const urls = Array.from(
    new Set(
      files.flatMap((file) => fs.readFileSync(path.join(examples, file), "utf8").match(catalog) || []),
    ),
  ).sort();
  const results = [],
    planned = urls.length;
  async function download() {
    while (urls.length) {
      const url = urls.shift();
      const output = dataPath(home, url);
      try {
        if (!fs.existsSync(output)) {
          const { stdout } = await run(
            "curl",
            [
              "-fsSL",
              "--proto",
              "=https",
              "--proto-redir",
              "=https",
              "--max-redirs",
              "3",
              "--max-filesize",
              "2000000",
              "--connect-timeout",
              "10",
              "--max-time",
              "35",
              "--retry",
              "1",
              url,
            ],
            { encoding: "buffer", maxBuffer: 2_100_000 },
          );
          validateData(stdout, url);
          fs.writeFileSync(output, stdout);
        }
        const bytes = fs.readFileSync(output);
        results.push({ url, sha256: validateData(bytes, url), size: bytes.length });
      } catch (error) {
        results.push({ url, error: error.message.split("\n").slice(-2).join(" ").slice(0, 160) });
      }
    }
  }
  await Promise.all(Array.from({ length: 5 }, download));
  fs.writeFileSync(
    path.join(home, "g2-data/manifest.json"),
    JSON.stringify(
      results.sort((a, b) => a.url.localeCompare(b.url)),
      null,
      2,
    ) + "\n",
  );
  console.log(
    results.filter((result) => result.sha256).length,
    "valid datasets from",
    planned,
    "unique URLs",
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await acquire(process.argv[2]);
