import { registerHandlers } from "./compatibility";
import path from "node:path";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { lab, bundle } from "./paths";
import type {
  CatalogEntry,
  Connection,
  CodexModel,
  Target,
} from "../shared/contracts";

import type { TurnRequest, TurnEvent, TurnResult } from "./brief";
export type CodexClient = {
  generate(
    request: TurnRequest,
    signal: AbortSignal,
    report: (entry: TurnEvent) => void,
  ): Promise<TurnResult>;
  discover(): Promise<Omit<Connection, "models">>;
  get(): Omit<Connection, "models">;
  models(): Promise<{ models: CodexModel[] }>;
  disconnect(): void;
};
export type QuickDesign = {
  id: string;
  name: string;
  source: string;
  kind: string;
  digest: string;
  designs: unknown[];
};
type Modules = {
  recipes: {
    interactionEntries: {
      id: string;
      handler: string;
      kind: string;
      group: string;
      conflicts: string[];
    }[];
  };
  catalog: {
    catalog(): {
      categories: { id: string; zhLabel: string }[];
      items: {
        id: string;
        knowledgeRefs?: { rules?: string[]; motionTerms?: string[] };
        demo: string;
        capabilities: { preview: boolean };
        category: string;
        name: string;
        zhName: string;
        summary: string;
        scene: string;
        source: { license: string };
      }[];
    };
  };
  matching: {
    compatible(
      target: Target,
      refs: string[],
      locks: string[],
      regions: Target[],
    ): { id: string }[];
  };
  preview: {
    quickCandidate(
      target: Target,
      id: string,
      locks: string[],
      regions: Target[],
    ): QuickDesign;
  };
  codex: { codexLibrary(): CodexClient };
};
export const previewSource = fs.readFileSync(
  path.join(bundle, "preview.js.txt"),
  "utf8",
);
export const loadModule = <T>(name: string): Promise<T> =>
  import(pathToFileURL(path.join(lab, "workbench", name)).href);
export async function loadLab() {
  const [recipes, catalog, matching, preview, codex] = await Promise.all([
    loadModule<Modules["recipes"]>("sdk/interaction-registry.js"),
    loadModule<Modules["catalog"]>("server/component-catalog.mjs"),
    loadModule<Modules["matching"]>("next/interactions.mjs"),
    loadModule<Modules["preview"]>("next/preview-engine.mjs"),
    loadModule<Modules["codex"]>("server/codex-library.mjs"),
  ]);
  registerHandlers(recipes.interactionEntries);
  const { items, categories } = catalog.catalog();
  const labels = new Map(categories.map((item) => [item.id, item.zhLabel]));
  const entries: CatalogEntry[] = items.map((item) => {
    const recipe = recipes.interactionEntries.find(
      (entry) => entry.id === item.id,
    );
    return {
      id: item.id,
      related: [
        ...(item.knowledgeRefs?.rules ?? []),
        ...(item.knowledgeRefs?.motionTerms ?? []).map(
          (title) => "term/" + title,
        ),
      ],
      demo: item.capabilities.preview ? item.demo : undefined,
      category: labels.get(item.category) ?? item.category,
      name: item.zhName,
      en: item.name,
      summary: item.summary,
      license: item.source.license,
      scene: item.scene,
      kind: recipe?.kind,
      sourceOnly: recipe?.handler === "source",
    };
  });
  const knowledge: number = JSON.parse(
    fs.readFileSync(path.join(lab, "catalog/knowledge-index.json"), "utf8"),
  ).length;
  return {
    catalog: entries,
    knowledge,
    ...preview,
    ...matching,
    client: codex.codexLibrary(),
  };
}
export type Lab = Awaited<ReturnType<typeof loadLab>>;
