import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { lstat, open, opendir, realpath } from "node:fs/promises";
import { basename, isAbsolute, join, parse, relative, resolve, sep } from "node:path";
import type { ScanError, SourceLocation } from "@ui-lab/contracts";

const excludedDirectories = new Set(["node_modules", "dist", "build", "coverage", "out", "vendor", "target"]);
const excludedNames = /(^|[._-])(env|credential[s]?|secret[s]?|password[s]?|token[s]?|id_rsa|id_ed25519)([._-]|$)/i;
const supported = /\.(tsx?|jsx?|mjs|cjs|css|scss|sass|less|jsonc?|html|mdx)$/i;
const credentialFiles = new Set(["auth.json", "service-account.json", "keys.json"]);
const lockfiles = new Set(["pnpm-lock.yaml", "package-lock.json", "yarn.lock", "bun.lock", "bun.lockb"]);
const maxFileBytes = 512 * 1024;
const maxBytes = 12 * 1024 * 1024;
const maxFiles = 800;
const maxEntries = 12_000;
const maxDepth = 24;

export class ScanFailure extends Error {
  readonly detail: ScanError;
  constructor(detail: ScanError) {
    super(detail.message);
    this.detail = detail;
  }
}

export interface AuthorizedRoot {
  path: string;
  label: string;
  dev: number;
  ino: number;
}

export interface SourceFile {
  relativePath: string;
  text: string;
  hash: string;
}

export function sourceOf(file: SourceFile, source: SourceLocation["source"], confidence: SourceLocation["confidence"] = "high", line?: number): SourceLocation {
  return { relativePath: file.relativePath, contentHash: file.hash, source, confidence, line };
}

export function allowedProjectPath(input: string) {
  if (!isAbsolute(input) || input.length > 4096 || /[\u0000-\u001f]/.test(input)
    || input.split(/[\\/]/).includes("..")) {
    throw new ScanFailure({ code: "invalid-path", message: "Enter an absolute project directory without parent traversal." });
  }
  const path = resolve(input);
  if (path === parse(path).root) {
    throw new ScanFailure({ code: "invalid-path", message: "Choose a specific project directory." });
  }
  return path;
}

function inside(root: string, path: string) {
  const child = relative(root, path);
  return child !== ".." && !child.startsWith(`..${sep}`) && !isAbsolute(child);
}

export async function grantRoot(input: string, signal: AbortSignal): Promise<AuthorizedRoot> {
  const normalized = allowedProjectPath(input);
  signal.throwIfAborted();
  const requested = await lstat(normalized).catch(() => undefined);
  const path = requested?.isDirectory() ? await realpath(normalized).catch(() => "") : "";
  const stats = path && await lstat(path).catch(() => undefined);
  signal.throwIfAborted();
  if (!stats || !stats.isDirectory() || path === parse(path).root) {
    throw new ScanFailure({ code: "access-denied", message: "The project directory could not be opened." });
  }
  return { path, label: `…/${basename(path)}`, dev: stats.dev, ino: stats.ino };
}

function relativeParts(relativePath: string) {
  const parts = relativePath === "." ? [] : relativePath.split("/");
  if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\") || isAbsolute(part))) {
    throw new ScanFailure({ code: "invalid-path", message: "Invalid source path." });
  }
  return parts;
}

async function checkedPath(root: AuthorizedRoot, relativePath: string, signal: AbortSignal) {
  signal.throwIfAborted();
  const parts = relativeParts(relativePath);
  let path = root.path;
  let info = await lstat(path);
  if (!info.isDirectory() || info.dev !== root.dev || info.ino !== root.ino || await realpath(path) !== root.path) {
    throw new ScanFailure({ code: "access-denied", message: "The authorized directory changed. Authorize it again." });
  }
  for (const [index, part] of parts.entries()) {
    signal.throwIfAborted();
    path = join(path, part);
    info = await lstat(path);
    if (info.isSymbolicLink() || (index < parts.length - 1 && !info.isDirectory())) {
      throw new ScanFailure({ code: "access-denied", message: "Symbolic links and non-directories are outside the scan scope." });
    }
  }

  const actual = await realpath(path);
  if (actual !== path || !inside(root.path, actual)) {
    throw new ScanFailure({ code: "access-denied", message: "Source path is outside the authorized directory." });
  }
  return { path, info };
}

export async function readSource(root: AuthorizedRoot, relativePath: string, signal: AbortSignal): Promise<SourceFile | undefined> {
  if (relativeParts(relativePath).some((part) => part.startsWith(".") || excludedNames.test(part) || credentialFiles.has(part.toLowerCase()))) return undefined;
  const checked = await checkedPath(root, relativePath, signal);
  if (!checked.info.isFile() || checked.info.size > maxFileBytes || checked.info.nlink !== 1) return undefined;
  signal.throwIfAborted();

  const file = await open(checked.path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
  try {
    const opened = await file.stat();
    const same = await checkedPath(root, relativePath, signal);
    if (!opened.isFile() || opened.nlink !== 1 || opened.ino !== checked.info.ino || opened.dev !== checked.info.dev
      || opened.ino !== same.info.ino || opened.dev !== same.info.dev || opened.size > maxFileBytes) return undefined;
    const buffer = Buffer.alloc(opened.size + 1);
    const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
    const confirmed = await checkedPath(root, relativePath, signal);
    const after = await file.stat();
    if (confirmed.info.ino !== opened.ino || confirmed.info.dev !== opened.dev || after.nlink !== 1
      || after.size !== opened.size || after.mtimeMs !== opened.mtimeMs || bytesRead !== opened.size) return undefined;
    signal.throwIfAborted();

    const content = buffer.subarray(0, bytesRead);
    if (content.includes(0)) return undefined;
    let text: string;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(content);
    } catch {
      return undefined;
    }
    if (/-----BEGIN [A-Z ]*(?:PRIVATE KEY|CERTIFICATE)-----/.test(text)) return undefined;
    return { relativePath, text, hash: createHash("sha256").update(content).digest("hex") };
  } finally {
    await file.close();
  }
}

export async function inventoryFiles(root: AuthorizedRoot, signal: AbortSignal) {
  const files = new Map<string, SourceFile>();
  const foundLockfiles: string[] = [];
  const warnings: ScanError[] = [];
  let entries = 0;
  let bytes = 0;
  let skipped = 0;
  let limited = false;
  const pending = [{ path: ".", depth: 0 }];

  while (pending.length && !limited) {
    signal.throwIfAborted();
    const current = pending.shift()!;
    try {
      const { path } = await checkedPath(root, current.path, signal);
      const directory = await opendir(path);
      for await (const entry of directory) {
        signal.throwIfAborted();
        if (++entries > maxEntries || files.size >= maxFiles || bytes >= maxBytes) {
          limited = true;
          break;
        }

        const name = entry.name;
        if (name.startsWith(".") || name.includes("\\") || excludedNames.test(name) || credentialFiles.has(name.toLowerCase()) || entry.isSymbolicLink()) continue;
        const relativePath = current.path === "." ? name : `${current.path}/${name}`;
        if (entry.isDirectory()) {
          if (!excludedDirectories.has(name) && current.depth < maxDepth) pending.push({ path: relativePath, depth: current.depth + 1 });
          continue;
        }
        if (!entry.isFile()) continue;
        if (current.path === "." && lockfiles.has(name)) {
          foundLockfiles.push(name);
          continue;
        }
        if (!supported.test(name)) continue;
        try {
          const file = await readSource(root, relativePath, signal);
          if (!file) { skipped++; continue; }
          bytes += Buffer.byteLength(file.text);
          if (bytes > maxBytes) {
            limited = true;
            break;
          }
          files.set(relativePath, file);
        } catch {
          signal.throwIfAborted();
          skipped++;
        }
      }
    } catch (error) {
      signal.throwIfAborted();
      if (current.path === ".") throw error;
      skipped++;
    }
  }

  if (limited || skipped) {
    warnings.push({
      code: "partial-scan",
      message: `Some sources were omitted. ${skipped} unreadable, binary, or oversized files; ${limited ? "scan budget reached." : "scan budget not reached."}`,
    });
  }
  return { files, lockfiles: foundLockfiles.sort(), warnings };
}
