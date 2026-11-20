import { verificationStatus } from "./extraction/review.ts";
import type { Knowledge } from "./schemas/index.ts";
import { readSnapshot } from "./ingestion/store.ts";
import { findKnowledge, findRelations, type KnowledgeFilter } from "./search/index.ts";

export type * from "./schemas/index.ts";
export type { KnowledgeFilter } from "./search/index.ts";

export async function loadDesignKnowledge() {
  const data = await readSnapshot();
  const present = (item: Knowledge) => ({
    ...item, verificationStatus: verificationStatus(data.articles, item),
  });
  return {
    sources: () => structuredClone(data.sources),
    articles: () => structuredClone(data.articles),
    get: (id: string) => {
      const entry = data.knowledge.find((item) => item.id === id);
      return entry && structuredClone(present(entry));
    },
    search: (filter: KnowledgeFilter = {}) => structuredClone(findKnowledge(data, filter).map(present)),
    relations: (id: string) => structuredClone(findRelations(data, id)),
    coverage: () => structuredClone(data.coverage),
  };
}
