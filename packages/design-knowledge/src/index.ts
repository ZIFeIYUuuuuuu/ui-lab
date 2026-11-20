import { readSnapshot } from "./ingestion/store.ts";
import { findKnowledge, findRelations, type KnowledgeFilter } from "./search/index.ts";

export type * from "./schemas/index.ts";
export type { KnowledgeFilter } from "./search/index.ts";

export async function loadDesignKnowledge() {
  const data = await readSnapshot();
  return {
    sources: () => structuredClone(data.sources),
    articles: () => structuredClone(data.articles),
    get: (id: string) => structuredClone(data.knowledge.find((entry) => entry.id === id)),
    search: (filter: KnowledgeFilter = {}) => structuredClone(findKnowledge(data, filter)),
    relations: (id: string) => structuredClone(findRelations(data, id)),
    coverage: () => structuredClone(data.coverage),
  };
}
