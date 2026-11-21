import { indexArticle } from "../extraction/articles.ts";
import { compileKnowledge } from "../extraction/compile.ts";
import { buildRelations, validateReferences } from "../relations/index.ts";
import type { KnowledgeSnapshot } from "../schemas/index.ts";
import { collect } from "./collect.ts";

export function buildSnapshot(previous: KnowledgeSnapshot, collectedAt: string, batch: Awaited<ReturnType<typeof collect>>): KnowledgeSnapshot {
  const index = new Map(previous.articles.map((article) => [article.id, article]));
  const articles = [...batch.drafts.map((row) => indexArticle(row, index.get(row.id))), ...batch.retained].sort((a, b) => a.id.localeCompare(b.id));
  const { knowledge, skipped } = compileKnowledge(articles, batch.drafts, previous.knowledge, collectedAt);
  const retainedBookKnowledge = previous.knowledge.filter((item) => item.sourceReferences.some((ref) => ref.sourceType === "BOOK"));
  const combined = [...knowledge, ...retainedBookKnowledge];
  validateReferences(articles, combined, previous.books);
  return {
    schemaVersion: 1, collectedAt, sources: batch.sources, articles, ...(previous.books ? { books: previous.books } : {}),
    knowledge: combined, relations: buildRelations(combined),
    failures: batch.failures, skippedKnowledgeIds: skipped, coverage: batch.coverage,
  };
}

export async function ingest(previous: KnowledgeSnapshot, now: string, read?: Parameters<typeof collect>[2]) {
  return buildSnapshot(previous, now, await collect(previous, now, read));
}

export function comparableSnapshot({ collectedAt: _, sources, ...snapshot }: KnowledgeSnapshot) {
  return { ...snapshot, sources: sources.map(({ lastScannedAt: _, ...source }) => source) };
}
