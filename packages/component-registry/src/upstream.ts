import { createHash } from "node:crypto";

export const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

export function repositorySlug(url: string) {
  const match = /^https:\/\/github\.com\/([a-z0-9_.-]+\/[a-z0-9_.-]+)$/i.exec(url);
  if (!match || match[1].split("/").some((part) => part === "." || part === "..")) {
    throw new Error("Invalid GitHub repository.");
  }
  return match[1];
}

export function rawFile(repository: string, commit: string, path: string) {
  if (!/^[0-9a-f]{40}$/.test(commit) || path.split("/").some((segment) => !segment || segment === "." || segment === ".." || segment.includes("\\"))) {
    throw new Error("Invalid pinned source path.");
  }
  return `https://raw.githubusercontent.com/${repositorySlug(repository)}/${commit}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export function blobUrl(repository: string, commit: string, path: string) {
  rawFile(repository, commit, path);
  return `${repository}/blob/${commit}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

const origins = new Set(["https://api.github.com", "https://raw.githubusercontent.com", "https://registry.npmjs.org"]);

export async function fetchText(url: string, { maxBytes = 256 * 1024, request = fetch }: {
  maxBytes?: number;
  request?: typeof fetch;
} = {}) {
  if (!origins.has(new URL(url).origin)) throw new Error("Unsupported upstream origin.");
  const headers = new Headers({ "User-Agent": "UI-Lab-Component-Registry" });
  if (new URL(url).origin === "https://api.github.com") {
    headers.set("Accept", "application/vnd.github+json");
    if (process.env.GITHUB_TOKEN) headers.set("Authorization", `Bearer ${process.env.GITHUB_TOKEN}`);
  }
  const response = await request(url, { headers, signal: AbortSignal.timeout(15_000), redirect: "error" });
  if (!response.ok || !response.body) throw new Error(`Unable to read upstream (${response.status}) from ${new URL(url).host}.`);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const item = await reader.read();
      if (item.done) break;
      bytes += item.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        throw new Error("Upstream file exceeds the size limit.");
      }
      chunks.push(item.value);
    }
  } finally {
    reader.releaseLock();
  }
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(Buffer.concat(chunks));
}
