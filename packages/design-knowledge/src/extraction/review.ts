import type { Article, BookSource, Knowledge, KnowledgeSnapshot, ReviewStatus, VerificationStatus } from "../schemas/index.ts";
import { evidenceMatches, validateAttribution } from "../relations/index.ts";

function hasReviewableEvidence(articles: Article[], item: Knowledge, books: BookSource[]) {
  const indexed = new Map(articles.map((article) => [article.id, article]));
  return item.sourceReferences.length > 0 && item.sourceReferences.every(
    (ref) => evidenceMatches(indexed, books, ref, item.evidenceLevel),
  );
}

export function verificationStatus(articles: Article[], item: Knowledge, books: BookSource[] = []): VerificationStatus {
  if (item.review.status === "rejected") return "REJECTED";
  if (item.review.status !== "approved" || !item.review.note?.trim() || !item.review.reviewedAt) return "PENDING_REVIEW";
  try {
    validateAttribution(item);
    return hasReviewableEvidence(articles, item, books) ? "VERIFIED" : "PENDING_REVIEW";
  } catch {
    return "PENDING_REVIEW";
  }
}

export function reviewEntry(
  snapshot: KnowledgeSnapshot, id: string, expectedHash: string, status: ReviewStatus, note: string, reviewedAt: string,
): KnowledgeSnapshot {
  if (!["pending", "approved", "rejected"].includes(status) || !note.trim()) throw new Error("复核需指定状态和说明");
  const item = snapshot.knowledge.find((item) => item.id === id);
  if (!item || item.contentHash !== expectedHash) throw new Error("知识不存在或版本已变更，请读取当前内容后复核");
  if (status === "approved") {
    validateAttribution(item);
    if (!hasReviewableEvidence(snapshot.articles, item, snapshot.books ?? [])) throw new Error("知识缺少有效原文依据，仍待复核");
  }
  return {
    ...snapshot,
    knowledge: snapshot.knowledge.map((entry) => entry.id === id
      ? { ...entry, review: { status, reviewedAt, note: note.trim() } } : entry),
  };
}
