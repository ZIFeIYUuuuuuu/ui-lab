import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { validatedTree } from "./discovery/repository-scanner.ts";
import { applyAudit, auditFor } from "./discovery/integrate.ts";
import { adapters } from "./adapters/index.ts";
import type { Adapter, Entry } from "./adapters/spec.ts";
import { extractDeclarations } from "./extract.ts";
import { fileLicenseOverride, licenseFromIdentifier, licenseFromText, licenseStatus, mayReturnSource } from "./license.ts";
import type { Component, Dependency, Library, License, LicenseEvidence, RegistrySnapshot } from "./schema.ts";
import { blobUrl, fetchText, rawFile, repositorySlug, sha256 } from "./upstream.ts";

const snapshot = fileURLToPath(new URL("../../../knowledge/component-libraries/registry.json", import.meta.url));
const cache = process.argv.find((arg) => arg.startsWith("--tree-cache="))?.slice(13);
const incremental = process.argv.includes("--incremental");
const existing = incremental ? JSON.parse(await readFile(snapshot, "utf8")) as RegistrySnapshot : undefined;
const existingById = new Map(existing?.components.map((component) => [component.id, component]));
const scannedAt = new Date().toISOString();
const requests = new Map<string, Promise<string>>();

const maxConcurrentRequests = 8;
let activeRequests = 0;
const waiting: Array<() => void> = [];

async function readBounded(url: string, maxBytes?: number) {
  if (activeRequests >= maxConcurrentRequests) {
    await new Promise<void>((resolve) => waiting.push(resolve));
  } else {
    activeRequests++;
  }
  try {
    for (let attempt = 0; ; attempt++) {
      try { return await fetchText(url, { maxBytes }); }
      catch (error) {
        if (attempt >= 2 || !(error instanceof TypeError)) throw error;
        await delay(200 * (attempt + 1));
      }
    }
  } finally {
    const next = waiting.shift();
    if (next) next();
    else activeRequests--;
  }
}

function read(url: string, maxBytes?: number) {
  let pending = requests.get(url);
  if (!pending) {
    pending = readBounded(url, maxBytes);
    requests.set(url, pending);
  }
  return pending;
}

function missingLicense(url: string, kind: LicenseEvidence["kind"], note: string): License {
  return { id: "Unknown", status: "UNKNOWN", evidence: [{ kind, url, checkedAt: scannedAt, note }] };
}

async function npmDependency(name: string): Promise<Dependency> {
  const registry = `https://registry.npmjs.org/${encodeURIComponent(name)}`;
  try {
    const data = JSON.parse(await read(`${registry}/latest`)) as { name?: string; license?: unknown; version?: unknown };
    if (data.name !== name || typeof data.version !== "string" || typeof data.license !== "string") throw new Error();
    const id = licenseFromIdentifier(data.license);
    return {
      name, kind: "npm", evidenceVersion: data.version,
      license: { id, status: licenseStatus(id), evidence: [{
        kind: "package-metadata", url: `${registry}/${encodeURIComponent(data.version)}`, checkedAt: scannedAt,
        note: "核对了公开 npm 元数据。此证据仅对应列出的 npm 版本，Registry 不附带该依赖的源码。",
      }] },
    };
  } catch {
    return { name, kind: "npm", license: missingLicense(registry, "package-metadata", "无法确认 npm 许可证。") };
  }
}

const noticePath = /^(?:licen[sc]es?|copying|unlicense|notices?|third[-_ ]party(?:[-_ ]notices)?|copyright)(?:[.-].*)?$/i;
const sourceModule = /\.(?:[cm]?[jt]sx?)$/i;

async function ingest(adapter: Adapter): Promise<{ library: Library; components: Component[] }> {
  const { repository, commit } = adapter;
  const gh = `https://api.github.com/repos/${repositorySlug(repository)}/git/trees/${commit}?recursive=1`;
  const tree = JSON.parse(cache ? await readFile(join(cache, `ui-lab-tree-${adapter.id}.json`), "utf8") : await read(gh, 16 * 1024 * 1024));
  const tracked = validatedTree(tree, commit);
  const notices = [...tracked].filter((path) => noticePath.test(posix.basename(path))).sort();
  const contentOf = (path: string, maxBytes?: number) => {
    if (!tracked.has(path)) throw new Error(`File absent from pinned tree: ${adapter.id}/${path}.`);
    return read(rawFile(repository, commit, path), maxBytes);
  };
  const urlOf = (path: string) => blobUrl(repository, commit, path);

  async function licenseFile(path: string) {
    const content = await contentOf(path);
    return {
      id: licenseFromText(content),
      evidence: { kind: "license-file", url: urlOf(path), path, checkedAt: scannedAt, sha256: sha256(content) } satisfies LicenseEvidence,
    };
  }

  const root = adapter.licenseFile ? await licenseFile(adapter.licenseFile) : undefined;
  const scannedLicense = auditFor(adapter)?.license.sha256;
  if (scannedLicense && root?.evidence.sha256 !== scannedLicense) throw new Error(`Discovery license digest mismatch for ${adapter.id}.`);
  const baseLicense: License = root
    ? { id: root.id, status: licenseStatus(root.id), evidence: [root.evidence] }
    : missingLicense(repository, "public-terms", "没有可核验的仓库许可证。");
  const libraryLicense: License = adapter.paidExtensions
    ? { ...baseLicense, status: "OPEN_CORE_PAID_EXTENSIONS", evidence: [...baseLicense.evidence, {
      kind: "public-terms", url: adapter.paidExtensions, checkedAt: scannedAt, note: "Pro 使用独立授权。本次采集范围为公开 Registry。",
    }] }
    : baseLicense;

  async function manifest(path?: string) {
    if (!path) return undefined;
    const info = JSON.parse(await contentOf(path)) as { version?: unknown; private?: boolean; license?: unknown };
    return { ...info, path };
  }

  const projectManifest = await manifest(adapter.packageManifest);
  const version = (info: typeof projectManifest) =>
    info && !info.private && typeof info.version === "string" ? info.version : null;

  async function inspectSource(path: string, content: string): Promise<License> {
    const applicable = notices.filter((file) => {
      const directory = posix.dirname(file);
      return (directory === "." || path.startsWith(directory + "/")) && file !== adapter.licenseFile;
    });
    const extra = await Promise.all(applicable.map(licenseFile));
    const override = fileLicenseOverride(content);
    const candidates = [...new Set([baseLicense.id, ...extra.map(({ id }) => id), ...(override ? [override] : [])])];
    // Conflicting or custom file-level terms need review before any source is returned.
    const id = candidates.length === 1 ? candidates[0] : "Custom";
    return {
      id, status: licenseStatus(id), evidence: [...baseLicense.evidence, ...extra.map(({ evidence }) => evidence), {
        kind: "source-review", url: urlOf(path), path, checkedAt: scannedAt, sha256: sha256(content),
        note: "已检查固定版本中的文件级 SPDX 声明和祖先目录的许可证与告示。",
      }],
    };
  }

  function localModule(importer: string, specifier: string) {
    const stem = specifier.startsWith(".") ? posix.join(posix.dirname(importer), specifier)
      : adapter.aliasRoot && specifier.startsWith("@/") ? posix.join(adapter.aliasRoot, specifier.slice(2)) : undefined;
    if (!stem) return undefined;
    const base = stem.replace(sourceModule, "");
    return [stem, ...[".ts", ".tsx", ".js", ".jsx", ".mjs", "/index.ts", "/index.tsx"].map((ext) => base + ext)]
      .find((path) => tracked.has(path) && sourceModule.test(path));
  }

  async function dependency(importer: string, specifier: string): Promise<Dependency> {
    if (specifier.startsWith(".") || specifier.startsWith("@/")) {
      const target = localModule(importer, specifier);
      if (target) return { name: target, kind: "local", license: await inspectSource(target, await contentOf(target)) };
      return { name: specifier, kind: "local", license: missingLicense(urlOf(importer), "source-review", "源码引用未能在该提交中解析。") };
    }
    const packageName = /^(@[a-z0-9_.-]+\/[a-z0-9_.-]+|[a-z0-9_.-]+)(?:\/|$)/i.exec(specifier)?.[1];
    return packageName ? npmDependency(packageName) : {
      name: specifier, kind: "npm", license: missingLicense(urlOf(importer), "source-review", "无法确认依赖标识。"),
    };
  }

  async function component(entry: Entry): Promise<Component> {
    const componentId = `${adapter.id}/${entry.slug}`;
    for (const path of entry.paths) if (!tracked.has(path)) throw new Error(`Untracked component ${componentId}.`);
    if (adapter.metadataOnly) {
      return {
        id: componentId, name: entry.name, libraryId: adapter.id, category: entry.category, description: entry.description,
        capabilities: entry.capabilities ?? [], visualTags: entry.visualTags ?? [], interactionTags: entry.interactionTags ?? [],
        framework: adapter.framework, styling: adapter.styling, dependencies: [], exports: [], props: null, variants: null, sourceFiles: [],
        documentationUrl: entry.documentationUrl, demoUrl: entry.demoUrl ?? null,
        licenseStatus: baseLicense.status, license: baseLicense, sourceAccess: "metadata-only", sourceAccessReason: adapter.metadataOnly,
        upstreamVersion: version(projectManifest), sourceCommit: commit, lastScannedAt: scannedAt,
      };
    }
    const saved = existingById.get(componentId);
    if (saved?.sourceCommit === commit && root
      && saved.license.evidence.some(({ kind, path, sha256 }) => kind === "license-file" && path === adapter.licenseFile && sha256 === root.evidence.sha256)
      && saved.sourceFiles.map(({ path }) => path).join("\n") === entry.paths.join("\n")
      && (!entry.discoveredSha256 || saved.sourceFiles[0]?.sha256 === entry.discoveredSha256)) {
      return entry.discoveredSha256
        ? { ...saved, category: entry.category, capabilities: entry.capabilities ?? [], visualTags: entry.visualTags ?? [], interactionTags: entry.interactionTags ?? [] }
        : saved;
    }
    const files = await Promise.all(entry.paths.map(async (path) => {
      const content = await contentOf(path, 1024 * 1024);
      if (entry.discoveredSha256 && path === entry.paths[0] && sha256(content) !== entry.discoveredSha256) {
        throw new Error(`Discovery digest mismatch for ${componentId}.`);
      }
      return {
        source: { path, url: urlOf(path), sha256: sha256(content) },
        declarations: extractDeclarations(path, content),
        license: await inspectSource(path, content),
      };
    }));
    const packageInfo = entry.packageManifest ? await manifest(entry.packageManifest) : projectManifest;
    const unique = new Map<string, Dependency>();
    for (const file of files) {
      const dependencies = await Promise.all(file.declarations.imports.map((specifier) => dependency(file.source.path, specifier)));
      for (const item of dependencies) unique.set(`${item.kind}:${item.name}`, item);
    }
    const dependencies = [...unique.values()].sort((a, b) => a.name.localeCompare(b.name));
    const ids = new Set(files.map((file) => file.license.id));
    if (typeof packageInfo?.license === "string") ids.add(licenseFromIdentifier(packageInfo.license));
    const id = ids.size === 1 ? [...ids][0] : "Custom";
    const status = licenseStatus(id);
    const extra: LicenseEvidence[] = entry.packageManifest && packageInfo && typeof packageInfo.license === "string"
      ? [{ kind: "package-metadata", url: urlOf(packageInfo.path), path: packageInfo.path, checkedAt: scannedAt, note: `包清单声明 ${packageInfo.license}。` }]
      : [];
    const evidence = [...new Map([...files.flatMap((file) => file.license.evidence), ...extra].map((item) => [item.url, item])).values()];
    const blocked = !mayReturnSource(id, status) ? "当前许可证需要单独核验。"
      : files.some((file) => file.declarations.assetReferences.length) ? "源文件引用了尚未逐项核验的素材。"
      : files.some((file) => file.declarations.hasDynamicImport) ? "存在无法静态确认的导入。"
      : dependencies.some((item) => !mayReturnSource(item.license.id, item.license.status)) ? "存在需要进一步核验的直接依赖。"
      : undefined;
    const props = files.flatMap((file) => file.declarations.props);
    const variants = files.flatMap((file) => file.declarations.variants);
    return {
      id: `${adapter.id}/${entry.slug}`, name: entry.name, libraryId: adapter.id, category: entry.category,
      description: entry.description, capabilities: entry.capabilities ?? [], visualTags: entry.visualTags ?? [],
      interactionTags: entry.interactionTags ?? [], framework: adapter.framework, styling: adapter.styling, dependencies,
      exports: [...new Set(files.flatMap((file) => file.declarations.exports))].sort(),
      props: props.length ? props : null, variants: variants.length ? variants : null, sourceFiles: files.map((file) => file.source),
      documentationUrl: entry.documentationUrl, demoUrl: entry.demoUrl ?? null,
      licenseStatus: status, license: { id, status, evidence }, sourceAccess: blocked ? "metadata-only" : "allowed", sourceAccessReason: blocked,
      upstreamVersion: version(packageInfo), sourceCommit: commit, lastScannedAt: scannedAt,
    };
  }

  return {
    library: {
      id: adapter.id, name: adapter.name, description: adapter.description, website: adapter.website, repository,
      defaultBranch: adapter.defaultBranch, license: libraryLicense, framework: adapter.framework, styling: adapter.styling,
      documentation: adapter.documentation, version: version(projectManifest), sourceCommit: commit, lastScannedAt: scannedAt,
    },
    components: await Promise.all(adapter.entries.map(component)),
  };
}

const results = await Promise.all(adapters.map((adapter) => ingest(applyAudit(adapter))));
const data: RegistrySnapshot = {
  schemaVersion: 1,
  libraries: results.map((result) => result.library),
  components: results.flatMap((result) => result.components),
};
const previous = process.argv.includes("--check") ? JSON.parse(await readFile(snapshot, "utf8")) as RegistrySnapshot : undefined;

function omitDates(value: RegistrySnapshot) {
  return JSON.stringify(value, (key, item: unknown) => key === "checkedAt" || key === "lastScannedAt" ? undefined : item);
}
if (previous) {
  if (omitDates(previous) !== omitDates(data)) throw new Error("Registry snapshot differs from upstream verification.");
} else {
  const temporary = snapshot + `.${process.pid}.tmp`;
  try {
    await writeFile(temporary, JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
    await rename(temporary, snapshot);
  } finally {
    await rm(temporary, { force: true });
  }
}
for (const { library, components } of results) {
  console.log(`${library.name}: ${components.length} indexed, ${components.filter((item) => item.sourceAccess === "allowed").length} source-readable`);
}
