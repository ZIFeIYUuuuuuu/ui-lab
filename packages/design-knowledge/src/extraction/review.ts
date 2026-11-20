import type { KnowledgeSnapshot, ReviewStatus } from "../schemas/index.ts";

export function reviewEntry(
  snapshot: KnowledgeSnapshot, id: string, expectedHash: string, status: ReviewStatus, note: string, reviewedAt: string,
): KnowledgeSnapshot {
  if (!["pending", "approved", "rejected"].includes(status) || !note.trim()) throw new Error("复核需指定状态和说明");
  const item = snapshot.knowledge.find((item) => item.id === id);
  if (!item || item.contentHash !== expectedHash) throw new Error("知识不存在或版本已变更，请读取当前内容后复核");
  return {
    ...snapshot,
    knowledge: snapshot.knowledge.map((entry) => entry.id === id
      ? { ...entry, review: { status, reviewedAt, note: note.trim() } } : entry),
  };
}
