import { readComponentSource } from "@ui-lab/component-registry";
import { loadCatalog } from "./catalog.ts";
import { normalize } from "./text.ts";
import { retrieve } from "./retrieval.ts";
import { checkProjectCompatibility, type ProjectContext } from "./project.ts";
import { createSemantic } from "./semantic.ts";
import type { Hit, Query, SearchRecord } from "./schema.ts";
export * from "./schema.ts";
export * from "./project.ts";
export { analyzeDirections, type DirectionRequest, type Direction } from "./directions.ts";

function resultLimit(limit: number | undefined) {
  return Number.isFinite(limit) ? Math.max(1, Math.min(2_000, Math.floor(limit!))) : 30;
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
    assess: (id: string, context: ProjectContext) => checkProjectCompatibility(catalog.get(id), context),
    async searchHybrid(filter: Query = {}, options: { semantic?: boolean; context?: ProjectContext } = {}) {
      const text = filter.text ?? "";
      const { state, similarities } = await embedding(text, options.semantic ?? true);
      const excluded: Array<{ id: string; reasons: string[] }> = [];
      const scored = retrieve(catalog.records.filter((record) => qualifies(record, filter)), text, similarities).flatMap((candidate) => {
        const compatibility = checkProjectCompatibility(catalog.get(candidate.record.id), options.context);
        if (compatibility.status === "conflict") {
          excluded.push({ id: candidate.record.id, reasons: compatibility.reasons });
          return [];
        }
        const sameType = options.context?.componentType && candidate.record.componentTypes.includes(options.context.componentType);
        const reviewed = candidate.record.reviewStatus === "VERIFIED";
        const score = candidate.score + (sameType ? 0.04 : 0) + (reviewed ? 0.02 : 0)
          + (compatibility.status === "met" ? 0.06 : compatibility.status === "adaptation" ? -0.015 : 0);
        return [{ ...candidate, score, compatibility, reasons: [
          ...candidate.reasons, ...(sameType ? ["组件类型符合选中场景"] : []),
          ...(reviewed ? ["人工复核通过"] : []), ...compatibility.reasons,
        ] }];
      });
      const hits = scored.sort((a, b) => b.score - a.score || a.record.id.localeCompare(b.record.id)).slice(0, resultLimit(filter.limit));
      return { semantic: state, hits: structuredClone(hits), excluded };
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
