import { bookId } from "./book/identity.ts";
import { evidenceMatches } from "./relations/index.ts";
import { referencesOf } from "./extraction/compile.ts";
import { verificationStatus } from "./extraction/review.ts";
import type { Knowledge } from "./schemas/index.ts";
import { readSnapshot } from "./ingestion/store.ts";
import { findKnowledge, findRelations, type KnowledgeFilter } from "./search/index.ts";

export type * from "./schemas/index.ts";
export { mapTopics, mapTopic, mapClaim, type MapTopic } from "./map.ts";
export type { KnowledgeFilter } from "./search/index.ts";

export async function loadDesignKnowledge() {
  const data = await readSnapshot();
  const articles = new Map(data.articles.map((item) => [item.id, item]));
  const books = data.books ?? [];
  const checkEvidence = (item: Knowledge) => item.sourceReferences.length > 0
    && item.sourceReferences.every((ref) => evidenceMatches(articles, books, ref, item.evidenceLevel));
  const present = (item: Knowledge) => ({
    ...item, verificationStatus: verificationStatus(data.articles, item, data.books),
  });
  return {
    sources: () => structuredClone(data.sources),
    books: () => structuredClone(data.books ?? []),
    articles: () => structuredClone(data.articles),
    checkEvidence,
    get: (id: string) => {
      const entry = data.knowledge.find((item) => item.id === id);
      return entry && structuredClone(present(entry));
    },
    search: (filter: KnowledgeFilter = {}) => structuredClone(findKnowledge(data, filter).map(present)),
    relations: (id: string) => structuredClone(findRelations(data, id)),
    coverage: () => structuredClone(data.coverage),
    bookGuidance: (filter: Pick<KnowledgeFilter, "componentType" | "registryComponentId" | "review">) => {
      if (!filter.componentType && !filter.registryComponentId) throw new Error("请提供组件类型或 Registry ID");
      const byId = new Map(data.knowledge.map((item) => [item.id, item]));
      const book = data.books?.find(({ sourceId }) => sourceId === bookId);
      return structuredClone(findKnowledge(data, { ...filter, sourceId: bookId, kind: "recipe" }).map((recipe) => {
        const evidence = new Set(recipe.sourceReferences.flatMap((ref) =>
          ref.sourceType === "BOOK" ? [ref.evidenceReference] : []));
        return {
          recipe: present(recipe),
          supportingKnowledge: referencesOf(recipe).flatMap(({ id }) => {
            const entry = byId.get(id);
            return entry ? [present(entry)] : [];
          }),
          visualEvidence: book?.evidence.filter((item) => evidence.has(item.id) && item.visual) ?? [],
        };
      }));
    },
  };
}
