import { getLibrary, listLibraries, listComponents, searchComponents, type LicenseStatus } from "@ui-lab/component-registry";

export const licenseLabels: Record<LicenseStatus, string> = {
  OPEN_SOURCE: "开源",
  OPEN_CORE_PAID_EXTENSIONS: "开放核心 · 另有付费扩展",
  FREE_RESTRICTED: "免费 · 有使用限制",
  COMMERCIAL_ONLY: "商业授权",
  UNKNOWN: "授权待核实",
};

export function libraryCatalog() {
  return listLibraries().map((library) => {
    const components = listComponents().filter(({ libraryId }) => libraryId === library.id);
    return {
      library,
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
    ? new Set(searchComponents({ query: name }).map(({ libraryId }) => libraryId))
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
  const components = listComponents().filter(({ libraryId }) => libraryId === id).map((component) => ({
    id: component.id, name: component.name, category: component.category, description: component.description,
    documentationUrl: component.documentationUrl, licenseId: component.license.id,
    licenseStatus: component.licenseStatus, sourceAccess: component.sourceAccess,
    sourceAccessReason: component.sourceAccessReason,
  }));
  return { library, components };
}

export function scanDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}
