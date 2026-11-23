import { getComponentLicenseReview, getLibrary, listLibraries, listComponents, searchComponents, type Component, type Library, type LicenseStatus } from "@ui-lab/component-registry";

import { getSourceAudit } from "@ui-lab/component-registry/coverage";
import { previewDefinition } from "../component-preview/definitions";

export const licenseLabels: Record<LicenseStatus, string> = {
  OPEN_SOURCE: "开源",
  OPEN_CORE_PAID_EXTENSIONS: "开放核心 · 另有付费扩展",
  FREE_RESTRICTED: "免费 · 有使用限制",
  COMMERCIAL_ONLY: "商业授权",
  UNKNOWN: "授权待核实",
};

function sourceCoverage(library: Library, components: Component[]) {
  const audit = getSourceAudit(library.id, library.sourceCommit);
  const verified = audit?.items.filter(({ status }) => status === "verified") ?? [];
  const registered = new Set(components.map(({ id }) => id));
  const previews = components.map(previewDefinition).filter(({ sourceKind }) => sourceKind !== "UNAVAILABLE");
  const level2 = previews.filter(({ qualityLevel }) => qualityLevel === 2).length;
  const level3 = previews.filter(({ qualityLevel }) => qualityLevel === 3).length;
  const matched = verified.filter(({ slug }) => registered.has(`${library.id}/${slug}`)).length;
  return {
    audit, official: audit ? verified.length : null, discovered: audit?.items.length ?? null,
    missing: verified.filter(({ slug }) => !registered.has(`${library.id}/${slug}`)),
    sourceRestricted: components.filter(({ sourceAccess }) => sourceAccess === "metadata-only").length,
    licenceRestricted: components.filter(({ licenseStatus }) => licenseStatus === "FREE_RESTRICTED" || licenseStatus === "COMMERCIAL_ONLY").length,
    paid: audit?.paid ? audit.paid.count : audit ? 0 : null,
    ready: previews.length, level2, level3,
    officialRatio: verified.length ? matched / verified.length : null,
    previewRatio: components.length ? previews.length / components.length : null,
    qualityRatio: previews.length ? (level2 + level3) / previews.length : null,
  };
}

export function percent(value: number | null) {
  return value === null ? "未核定" : `${(value * 100).toFixed(1)}%`;
}

export function libraryCatalog() {
  const snapshot = listComponents();
  return listLibraries().map((library) => {
    const components = snapshot.filter(({ libraryId }) => libraryId === library.id);
    return {
      library, coverage: sourceCoverage(library, components),
      componentCount: components.length,
      readableCount: components.filter(({ sourceAccess }) => sourceAccess === "allowed").length,
      categories: [...new Set(components.map(({ category }) => category))].sort(),
    };
  });
}

export type LibraryQuery = { q?: string; license?: string; framework?: string; category?: string; sort?: string };

export function filterLibraries(query: LibraryQuery, catalog = libraryCatalog()) {
  const name = query.q?.trim().toLowerCase();
  const matchingLibraries = name
    ? new Set(searchComponents({ query: name, limit: 2_000 }).map(({ libraryId }) => libraryId))
    : undefined;
  return catalog.filter(({ library, categories }) =>
    (!name || library.name.toLowerCase().includes(name) || library.id.includes(name) || matchingLibraries?.has(library.id))
    && (!query.license || library.license.status === query.license || library.license.id === query.license)
    && (!query.framework || library.framework === query.framework)
    && (!query.category || categories.includes(query.category)))
    .sort((a, b) => (query.sort === "count" ? b.componentCount - a.componentCount : 0)
      || a.library.name.localeCompare(b.library.name, "en", { sensitivity: "base" }));
}

export function libraryDetails(id: string) {
  const library = getLibrary(id);
  if (!library) return undefined;
  const records = listComponents().filter(({ libraryId }) => libraryId === id);
  const components = records.map((component) => ({
    id: component.id, name: component.name, category: component.category, description: component.description,
    documentationUrl: component.documentationUrl, licenseId: component.license.id,
    licenseStatus: component.licenseStatus, sourceAccess: component.sourceAccess,
    sourceAccessReason: component.sourceAccessReason,
    qualityLevel: previewDefinition(component).qualityLevel,
    rights: getComponentLicenseReview(component.id),
  }));
  return { library, components, coverage: sourceCoverage(library, records) };
}

export function scanDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}
