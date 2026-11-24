import type { Curation } from "./curation";
import type { PreviewDefinition } from "../component-preview/definitions";

export const facets = {
  curationStatus: "收录状态", type: "组件类型", motion: "动效类型", quality: "预览质量", group: "主要分类", category: "分类", library: "组件库", stack: "技术栈", license: "许可证",
  capability: "能力", visual: "视觉", interaction: "交互",
} as const;
export type Facet = keyof typeof facets;
export type Filters = Partial<Record<Facet, string>>;
export type ExplorerQuery = Filters & { q: string; sort: "relevance" | "name" | "dependencies"; view: "grid" | "list" };
export type FacetOptions = Record<Facet, { value: string; label: string }[]>;

export function readQuery(params: Pick<URLSearchParams, "get">): ExplorerQuery {
  const filters: Filters = {};
  for (const key of Object.keys(facets) as Facet[]) {
    const value = params.get(key)?.trim().slice(0, 120);
    if (value) filters[key] = value;
  }
  const sort = params.get("sort");
  return { ...filters, q: params.get("q")?.trim().slice(0, 200) ?? "",
    sort: sort === "name" || sort === "dependencies" ? sort : "relevance",
    view: params.get("view") === "list" ? "list" : "grid" };
}

export function queryString(query: ExplorerQuery) {
  const params = new URLSearchParams();
  for (const key of Object.keys(facets) as Facet[]) {
    if (query[key]) params.set(key, query[key]!);
  }
  if (query.q) params.set("q", query.q);
  if (query.sort !== "relevance") params.set("sort", query.sort);
  if (query.view !== "grid") params.set("view", query.view);
  return params.toString();
}

export function componentPath(id: string) {
  return "/components/" + id.split("/").map(encodeURIComponent).join("/");
}

export function parseComponentId(segments: string[]) {
  return segments.length === 2 && segments.every((part) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(part)) ? segments.join("/") : undefined;
}

export type Entry = {
  id: string; name: string; description: string; library: string; libraryId: string; componentType: string; group: string; category: string;
  capabilities: string[]; visual: string[]; interaction: string[];
  framework: string; styling: string[]; dependencies: string[]; props: string[] | null;
  license: string; licenseStatus: string; libraryLicenseStatus: string;
  sourceAccess: "allowed" | "metadata-only" | "internal"; restriction?: string;
  docs: string; preview: PreviewDefinition; curation: Curation;
};

export type SearchHit = { entry: Entry; score: number; reasons: string[] };
export type Result = { hits: SearchHit[]; total: number; semantic: string };

export type GallerySummary = {
  total: number; available: number; featured: number; motion: number; interactions: number; sources: number;
};
