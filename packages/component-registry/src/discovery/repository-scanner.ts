import { readFile } from "node:fs/promises";
import ts from "typescript";
import { blobUrl, fetchText, rawFile, repositorySlug, sha256 } from "../upstream.ts";
import { licenseFromText } from "../license.ts";
import type { Adapter } from "../adapters/spec.ts";
import { auditSurface, catalogueCandidates, type DiscoveryItem, type SourceAudit } from "./catalog.ts";

export function validatedTree(data: unknown, commit: string): Set<string> {
  const payload = data as { sha?: string; truncated?: boolean; tree?: Array<{ path: string; type: string; mode: string }> };
  if (payload?.sha !== commit || payload.truncated !== false || !Array.isArray(payload.tree)) throw new Error("GitHub tree is incomplete or points to another commit.");
  return new Set(payload.tree.filter(({ type, mode }) => type === "blob" && mode !== "120000").map(({ path }) => path));
}

export function hasReactImplementation(path: string, content: string) {
  const tree = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
  const hasExport = tree.statements.some((node) => ts.isExportDeclaration(node) || ts.isExportAssignment(node)
    || (ts.canHaveModifiers(node) && ts.getModifiers(node)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)
      && !ts.isInterfaceDeclaration(node) && !ts.isTypeAliasDeclaration(node)));
  if (!hasExport) return false;
  const renderer = path.startsWith("packages/react/src/") ? /(?:^|\.)createElement$|^useRender(?:Element|DialogRoot)$/ : /(?:^|\.)createElement$/;
  function renders(node: ts.Node): boolean {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) return true;
    if (ts.isCallExpression(node) && renderer.test(node.expression.getText(tree))) return true;
    return !!node.forEachChild((child) => renders(child) || undefined);
  }
  return renders(tree);
}

export async function mapConcurrent<T, U>(items: T[], work: (item: T) => Promise<U>, parallel = 8) {
  const results: U[] = [];
  let index = 0;
  await Promise.all(Array.from({ length: Math.min(parallel, items.length) }, async () => {
    while (index < items.length) {
      const next = index++;
      results[next] = await work(items[next]);
    }
  }));
  return results;
}

export async function scanSource(adapter: Adapter, cachedTree?: string): Promise<SourceAudit> {
  const { id, repository, commit } = adapter;
  const data = cachedTree ? await readFile(cachedTree, "utf8")
    : await fetchText(`https://api.github.com/repos/${repositorySlug(repository)}/git/trees/${commit}?recursive=1`, { maxBytes: 16 * 1024 * 1024 });
  const paths = validatedTree(JSON.parse(data), commit);
  const licensePath = adapter.licenseFile;
  if (!licensePath || !paths.has(licensePath)) throw new Error(`Missing pinned license for ${id}.`);
  const licence = await fetchText(rawFile(repository, commit, licensePath));
  const publicIndex = id === "react-bits" && paths.has("src/constants/Components.js")
    ? await fetchText(rawFile(repository, commit, "src/constants/Components.js"), { maxBytes: 1024 * 1024 }) : undefined;
  const { scope, candidates, roots } = catalogueCandidates(adapter, paths, publicIndex);
  const dependencyIndexPath = "public/r/registry.json";
  const dependencyIndex = id === "react-bits" && paths.has(dependencyIndexPath)
    ? JSON.parse(await fetchText(rawFile(repository, commit, dependencyIndexPath), { maxBytes: 1024 * 1024 })) as {
      items: { name: string; dependencies: string[]; registryDependencies: string[] }[];
    } : undefined;
  const declaredByName = new Map(dependencyIndex?.items.map((item) => [item.name, item]));
  const dependencyEvidenceUrl = blobUrl(repository, commit, dependencyIndexPath);
  const items = await mapConcurrent(candidates, async (candidate): Promise<DiscoveryItem> => {
    if (candidate.reason) return { ...candidate, status: "excluded" };
    if (!candidate.sourcePath) return { ...candidate, status: "pending", reason: "固定树中的文档项尚未匹配同名独立实现。" };
    if (adapter.metadataOnly) {
      const [, , , folder] = candidate.sourcePath.split("/");
      const flavor = candidate.sourcePath.startsWith("src/ts-tailwind/") ? "TW" : "CSS";
      const declaration = declaredByName.get(`${folder}-TS-${flavor}`);
      return { ...candidate, status: "verified", ...(declaration && {
        declaredDependencies: { npm: declaration.dependencies, registry: declaration.registryDependencies, evidenceUrl: dependencyEvidenceUrl },
      }) };
    }
    try {
      const text = await fetchText(rawFile(repository, commit, candidate.sourcePath), { maxBytes: 1024 * 1024 });
      return hasReactImplementation(candidate.sourcePath, text)
        ? { ...candidate, status: "verified", sourceSha256: sha256(text) }
        : { ...candidate, status: "pending", reason: "入口未同时证明运行时导出与渲染实现，需核对多文件结构。" };
    } catch (error) {
      return { ...candidate, status: "pending", reason: error instanceof Error ? error.message : "读取失败" };
    }
  });
  return { id, commit, checkedAt: new Date().toISOString(), scope, directoryEvidence: roots, ...auditSurface(paths),
    license: { id: licenseFromText(licence), url: blobUrl(repository, commit, licensePath), sha256: sha256(licence),
      copyrightNotice: licence.split("\n").find((line) => /copyright\s*(?:\(c\)|©|\d)/i.test(line))?.trim() ?? null },
    paid: adapter.paidExtensions ? { url: adapter.paidExtensions, count: null } : null,
    items: items.sort((a, b) => a.slug.localeCompare(b.slug)),
  };
}
