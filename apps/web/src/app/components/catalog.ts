import { componentGroup, componentGroups, normalizeComponentType, getComponent, listLibraries, listComponents, type Component } from "@ui-lab/component-registry";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type * as KnowledgeSearch from "@ui-lab/knowledge-search";
import { motionLabels, motionPolicy } from "../component-preview/motion-policy";
import { originalPreviewDefinition, previewDefinition, publicPreviewDefinition } from "../component-preview/definitions";
import { aceternityTerms, publicReferences } from "../component-preview/public-reference";
import { curate, curateOriginal, curatePublicReference } from "./curation";
import { experiments, findExperiment } from "../experiments/catalog";
import { curationLabels } from "./curation-types";
import { licenseLabels } from "../libraries/catalog";
import type { Entry, ExplorerQuery, FacetOptions, GallerySummary, Result } from "./model";

const libraries = new Map(listLibraries().map((library) => [library.id, library]));
let searchEngine: ReturnType<typeof KnowledgeSearch.loadKnowledgeSearch> | undefined;

function present(component: Component): Entry {
  const library = libraries.get(component.libraryId)!;
  const preview = previewDefinition(component);
  return {
    id: component.id, name: component.name, description: component.description, library: library.name, libraryId: library.id,
    componentType: normalizeComponentType(component.id.split("/")[1], component.category), group: componentGroup(component), category: component.category, capabilities: component.capabilities, visual: component.visualTags,
    interaction: component.interactionTags, framework: component.framework, styling: component.styling,
    dependencies: component.dependencies.map(({ name }) => name), props: component.props?.map(({ name }) => name) ?? null,
    license: component.license.id, licenseStatus: licenseLabels[component.licenseStatus],
    libraryLicenseStatus: licenseLabels[library.license.status], sourceAccess: component.sourceAccess,
    restriction: component.sourceAccessReason, docs: component.documentationUrl,
    preview, curation: curate(component, library, preview),
  };
}

export function exploreFacets(): FacetOptions {
  const entries = listComponents();
  const options = (values: string[]) => [...new Set(values)].sort().map((value) => ({ value, label: value }));
  return {
    curationStatus: Object.entries(curationLabels).map(([value, label]) => ({ value, label })),
    type: options(entries.map(({ id, category }) => normalizeComponentType(id.split("/")[1], category))),
    motion: Object.entries(motionLabels).map(([value, label]) => ({ value, label })),
    quality: [0, 1, 2, 3].map((level) => ({ value: String(level), label: `Level ${level}` })),
    group: Object.entries(componentGroups).map(([value, label]) => ({ value, label })),
    category: options(entries.map(({ category }) => category)),
    library: [...libraries.values()].map(({ id, name }) => ({ value: id, label: name })),
    stack: options(entries.flatMap(({ framework, styling }) => [framework, ...styling])),
    license: [
      ...options(entries.map(({ license }) => license.id)),
      ...(entries.some(({ sourceAccess }) => sourceAccess === "metadata-only") ? [{ value: "restricted", label: "源码受限" }] : []),
    ],
    capability: options(entries.flatMap(({ capabilities }) => capabilities)),
    visual: options(entries.flatMap(({ visualTags }) => visualTags)),
    interaction: options(entries.flatMap(({ interactionTags }) => interactionTags)),
  };
}

export function curatedEntries() {
  return listComponents().map(present);
}

export function publicReferenceEntries(): Entry[] {
  return Array.from(publicReferences, ([id, reference]) => {
    const preview = publicPreviewDefinition(id)!;
    const curation = curatePublicReference(id, preview, aceternityTerms);
    return {
      id, name: reference.name, description: curation.curationReason, library: "Aceternity UI", libraryId: "aceternity-ui",
      componentType: curation.category === "cards" ? "card" : "decoration",
      group: curation.category!, category: curation.category === "cards" ? "card" : "decoration",
      capabilities: [], visual: [], interaction: [], framework: "React", styling: ["CSS Modules"], dependencies: [], props: null,
      license: "Aceternity License", licenseStatus: "参考演示 · 独立实现", libraryLicenseStatus: "上游源码仅元数据",
      sourceAccess: "metadata-only", docs: reference.url, preview, curation,
    };
  });
}

export function originalShowcaseEntry(id: string): Entry | undefined {
  const preview = originalPreviewDefinition(id);
  const experiment = preview && findExperiment(id.slice("ui-lab/".length));
  if (!experiment || !preview) return;
  const curation = curateOriginal(preview, experiment.category, experiment.rationale, experiment.knowledgeIds);
  return {
    id, name: experiment.name, description: experiment.objective, library: "UI Lab", libraryId: "ui-lab",
    componentType: experiment.componentType, group: experiment.category, category: experiment.category,
    capabilities: [], visual: [], interaction: [], framework: "React", styling: ["CSS Modules"], dependencies: [], props: null,
    license: "UI Lab 原创作品", licenseStatus: "站内原创实现", libraryLicenseStatus: "UI Lab 原创",
    sourceAccess: "internal", docs: preview.referenceDocumentationUrl, preview, curation,
  };
}

export function originalShowcaseEntries(): Entry[] {
  return Object.keys(experiments).map((slug) => originalShowcaseEntry(`ui-lab/${slug}`)!);
}

export function gallerySummary(entries: Entry[], registryTotal: number): GallerySummary {
  const featured = entries.filter(({ curation }) => curation.curationStatus === "FEATURED_SHOWCASE");
  return {
    total: registryTotal, available: entries.filter(({ preview }) => preview.qualityLevel > 0).length,
    featured: featured.length, sources: libraries.size,
    motion: featured.filter(({ id }) => ["AUTO", "ONCE", "HOVER"].includes(motionPolicy(id))).length,
    interactions: featured.filter(({ id }) => ["HOVER", "INTERACTIVE"].includes(motionPolicy(id))).length,
  };
}

export function explorerComponent(id: string) {
  const component = getComponent(id);
  return component && present(component);
}

const compareText = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });

async function openSearch() {
  // Resolve from the Web workspace at runtime so native ONNX bindings stay in Node.
  const nestedWorkspace = join(process.cwd(), "apps/web/package.json");
  const manifest = existsSync(nestedWorkspace) ? nestedWorkspace : join(process.cwd(), "package.json");
  const requireFromWeb = process.getBuiltinModule("module")!.createRequire(manifest);
  const engine = requireFromWeb("@ui-lab/knowledge-search") as typeof KnowledgeSearch;
  return engine.loadKnowledgeSearch();
}

export async function searchExplorer(query: ExplorerQuery): Promise<Result> {
  const engine = await (searchEngine ??= openSearch().catch((error: unknown) => {
    searchEngine = undefined;
    throw error;
  }));
  const pool = listComponents();
  const license = pool.find(({ license }) => license.id === query.license)?.license.id;
  const { semantic, hits } = await engine.searchHybrid({
    text: query.q, kinds: ["component"], limit: pool.length, componentType: query.category,
    sourceIds: query.library ? [query.library] : undefined,
    capabilities: query.capability ? [query.capability] : undefined,
    licenses: license ? [license] : undefined,
  });
  const target: KnowledgeSearch.ProjectContext | undefined = query.stack ? {
    componentId: "", componentName: "", componentType: null, purpose: "unknown", purposeBasis: "unknown",
    businessDescription: null, frameworks: pool.some(({ framework }) => framework === query.stack) ? [query.stack] : [],
    styling: [query.stack], declaredDependencies: [], observedImports: [], observations: [], inferences: [],
    unknowns: ["项目框架版本与实际安装依赖尚不可知"],
  } : undefined;
  const results = hits.flatMap(({ record, score, reasons }) => {
    const entry = explorerComponent(record.id);
    if (!entry || (query.curationStatus && entry.curation.curationStatus !== query.curationStatus) || (query.type && entry.componentType !== query.type)
      || (query.quality && String(entry.preview.qualityLevel) !== query.quality)
      || (query.motion && (entry.preview.qualityLevel === 0 || motionPolicy(entry.id) !== query.motion))
      || (query.group && entry.group !== query.group) || (query.stack && ![entry.framework, ...entry.styling].includes(query.stack))
      || (query.visual && !entry.visual.includes(query.visual))
      || (query.interaction && !entry.interaction.includes(query.interaction))
      || (query.license && !license && (query.license !== "restricted" || entry.sourceAccess !== "metadata-only"))) return [];
    const compatibility = target ? engine.assess(entry.id, target) : undefined;
    const compatibilityOrder = compatibility?.status === "met" ? 2 : compatibility?.status === "conflict" ? 0 : 1;
    return [{ entry, score, compatibilityOrder, reasons: [
      ...reasons,
      ...(query.category ? [`细分类：${entry.category}`] : []),
      ...(query.capability ? [`能力：${query.capability}`] : []),
      ...(query.visual ? [`视觉：${query.visual}`] : []),
      ...(query.interaction ? [`交互：${query.interaction}`] : []),
      ...(target ? [`匹配所选技术栈：${query.stack}`, ...compatibility!.reasons] : ["项目兼容性待确认"]),
    ] }];
  });
  results.sort((a, b) => (query.sort === "name" ? compareText(a.entry.name, b.entry.name)
    : query.sort === "dependencies" ? a.entry.dependencies.length - b.entry.dependencies.length
      : b.score - a.score
        || Number(!query.q && b.entry.preview.qualityLevel > 0) - Number(!query.q && a.entry.preview.qualityLevel > 0)
        || b.compatibilityOrder - a.compatibilityOrder
        || Number(b.entry.sourceAccess === "allowed") - Number(a.entry.sourceAccess === "allowed")
        || Number(b.entry.props !== null) - Number(a.entry.props !== null))
    || compareText(a.entry.id, b.entry.id));
  return { total: results.length, semantic: semantic.status,
    hits: results.map(({ entry, score, reasons }) => ({ entry, score, reasons })) };
}
