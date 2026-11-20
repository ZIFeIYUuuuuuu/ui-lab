import { createHash } from "node:crypto";
import type { ScanResult } from "@ui-lab/contracts";
import { scanComponents } from "./component-scanner.ts";
import { scanDesign } from "./design-token-scanner.ts";
import { inventoryFiles, type AuthorizedRoot } from "./files.ts";
import { detectProject, readProjectPackage } from "./project-detector.ts";
import { scanRoutes } from "./route-scanner.ts";
import { createResolver, parseSyntax } from "./syntax.ts";

export async function scanProject(root: AuthorizedRoot, projectId: string, signal: AbortSignal): Promise<ScanResult> {
  const manifestFile = await readProjectPackage(root, signal);
  const { files, lockfiles, warnings } = await inventoryFiles(root, signal);
  files.set("package.json", manifestFile);
  const manifest = detectProject(root, manifestFile, files, lockfiles);
  const syntax = parseSyntax(files);
  const routes = scanRoutes(files, syntax, manifest.frameworks);
  const components = scanComponents(syntax, routes, createResolver(files, syntax), new Set(manifest.dependencies.map(({ name }) => name)));
  const { tokens, themes, themeProviders } = scanDesign(files, syntax, warnings);
  signal.throwIfAborted();

  const version = createHash("sha256");
  for (const path of [...files.keys()].sort()) {
    version.update(path + "\0" + files.get(path)!.hash + "\0");
  }
  return {
    schemaVersion: 1,
    scannedAt: new Date().toISOString(),
    projectId,
    relativePath: ".",
    scanVersion: version.digest("hex"),
    manifest: { ...manifest, themes, themeProviders },
    routes,
    components,
    tokens,
    filesAnalyzed: files.size,
    warnings,
  };
}
