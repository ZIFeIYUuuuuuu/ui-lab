import { readComponentSource } from "@ui-lab/component-registry";
import { loadCatalog } from "./catalog.ts";
import { normalize } from "./text.ts";
import { retrieve } from "./retrieval.ts";
import { createSemantic } from "./semantic.ts";
import type { Hit, Query, SearchRecord } from "./schema.ts";
export * from "./schema.ts";

function resultLimit(limit: number | undefined) {
  return Number.isFinite(limit) ? Math.max(1, Math.min(100, Math.floor(limit!))) : 30;
}

export function qualifies(record: SearchRecord, filter: Query) {
  return (!filter.kinds?.length || filter.kinds.includes(record.kind))
    && (!filter.componentType || record.componentTypes.includes(normalize(filter.componentType)))
    && (!filter.framework || record.frameworks.some((item) => normalize(item) === normalize(filter.framework!)))
    && (!filter.styling || record.styling.some((item) => normalize(item) === normalize(filter.styling!)))
    && (!filter.capabilities?.length || filter.capabilities.every((tag) => record.capabilities.includes(normalize(tag))))
    && (!filter.licenses?.length || (!!record.license && filter.licenses.includes(record.license.id)))
    && (!filter.licenseStatuses?.length || (!!record.license && filter.licenseStatuses.includes(record.license.status)))
    && (!filter.sourceIds?.length || filter.sourceIds.some((id) => record.sourceIds.includes(id)))
    && (!filter.evidenceLevels?.length || (!!record.evidenceLevel && filter.evidenceLevels.includes(record.evidenceLevel)))
    && (!filter.reviewStatus || filter.reviewStatus === record.reviewStatus)
    && (!filter.requireSource || record.sourceAccess === "allowed");
}

export async function loadKnowledgeSearch() {
  const catalog = await loadCatalog();
  const embedding = createSemantic(catalog.records);
  return {
    get: (id: string) => structuredClone(catalog.get(id)),
    readComponentSource,
    relations: (id: string) => catalog.relations(id),
    async searchHybrid(filter: Query = {}, options: { semantic?: boolean } = {}) {
      const text = filter.text ?? "";
      const { state, similarities } = await embedding(text, options.semantic ?? true);
      const hits = retrieve(catalog.records.filter((record) => qualifies(record, filter)), text, similarities)
        .slice(0, resultLimit(filter.limit)).map((candidate) => ({
          ...candidate,
          compatibility: { status: candidate.record.kind === "component" ? "unknown" as const : "not-applicable" as const,
            reasons: candidate.record.kind === "component" ? ["尚无项目画像"] : [] },
        }));
      return { semantic: state, hits: structuredClone(hits) };
    },
    search(filter: Query = {}): Hit[] {
      const text = normalize(filter.text ?? "");
      const tokens = text.split(/\s+/u).filter(Boolean);
      const results = catalog.records.flatMap((record): Hit[] => {
        if (!qualifies(record, filter)) return [];
        const exact = [record.name, record.id].some((value) => normalize(value) === text);
        const content = normalize([record.id, record.name, record.summary, ...record.componentTypes, ...record.capabilities].join(" "));
        if (!exact && !tokens.every((token) => content.includes(token))) return [];
        return [{ record, score: exact ? 2 : text ? 1 : 0,
          reasons: [exact ? "名称或 ID 精确匹配" : text ? "关键词匹配" : "结构化过滤"],
          compatibility: { status: record.kind === "component" ? "unknown" : "not-applicable",
            reasons: record.kind === "component" ? ["尚无项目画像"] : [] } }];
      });
      const limit = resultLimit(filter.limit);
      return structuredClone(results.sort((a, b) => b.score - a.score || a.record.id.localeCompare(b.record.id)).slice(0, limit));
    },
  };
}
