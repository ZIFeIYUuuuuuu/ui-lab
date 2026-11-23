import { mapTopic, type MapTopic } from "../map.ts";
import { verificationStatus } from "../extraction/review.ts";
import { getComponent } from "@ui-lab/component-registry";
import { referencesOf } from "../extraction/compile.ts";
import type { Knowledge, KnowledgeRelation, KnowledgeSnapshot, ReviewStatus } from "../schemas/index.ts";

export interface KnowledgeFilter {
  query?: string;
  componentType?: string;
  registryComponentId?: string;
  sourceId?: string;
  kind?: Knowledge["kind"];
  topic?: MapTopic;
  review?: ReviewStatus;
}

export function findKnowledge(snapshot: KnowledgeSnapshot, filter: KnowledgeFilter = {}): Knowledge[] {
  const type = filter.componentType?.toLowerCase();
  const component = filter.registryComponentId ? getComponent(filter.registryComponentId) : undefined;
  if (filter.registryComponentId && !component) return [];
  const direct = new Set(snapshot.relations.filter((edge) =>
    edge.kind === "registry-example" && edge.to === component?.id).map(({ from }) => from));
  const terms = filter.query?.trim().toLowerCase().split(/\s+/u).filter(Boolean) ?? [];
  const records = new Map(snapshot.knowledge.map((item) => [item.id, item]));
  const reviewPathIsUsable = (item: Knowledge): boolean => {
    return item.review.status !== "rejected"
      && (filter.review !== "approved" || verificationStatus(snapshot.articles, item, snapshot.books) === "VERIFIED")
      && referencesOf(item).every(({ id }) => {
        const dependency = records.get(id);
        return dependency !== undefined && reviewPathIsUsable(dependency);
      });
  };
  return snapshot.knowledge.filter((item) => {
    if (filter.kind && filter.kind !== item.kind) return false;
    if (filter.topic && filter.topic !== mapTopic(item)) return false;
    if (filter.review && filter.review !== item.review.status) return false;
    if (filter.review !== "rejected" && !reviewPathIsUsable(item)) return false;
    if (type && !item.componentTypes.includes(type)) return false;
    if (component && !direct.has(item.id) && !item.componentTypes.includes(component.category)) return false;
    if (filter.sourceId && !item.sourceReferences.some((reference) => reference.sourceId === filter.sourceId)) return false;
    const text = [item.name, item.id, ...item.componentTypes,
      ...(item.analysis ? Object.values(item.analysis.designRationale) : []),
      ...Object.values(item.mapGuidance ?? {}), ...item.sourceReferences.map((ref) => ref.sourceType === "BOOK" ? ref.sectionTitle : ref.section),
      ...Object.values(item).flatMap((value) => typeof value === "string" ? [value]
        : Array.isArray(value) ? value.filter((part): part is string => typeof part === "string") : [])].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => Number(direct.has(b.id)) - Number(direct.has(a.id))
    || Number(b.kind === "recipe") - Number(a.kind === "recipe") || a.id.localeCompare(b.id));
}

export function findRelations(snapshot: KnowledgeSnapshot, id: string): KnowledgeRelation[] {
  return snapshot.relations.filter(({ from, to }) => from === id || to === id);
}
