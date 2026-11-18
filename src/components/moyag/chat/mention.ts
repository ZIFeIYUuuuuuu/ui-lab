/**
 * @提及纯逻辑 — 行为对齐 Python 生产 AIChatPanel 的 detectMention/applyMention:
 * 光标左扫最近的 @;@ 前紧邻字母数字下划线(邮箱等英文语境)不触发;@ 后出现空白/换行或超 24 字不触发。
 */

export interface MentionHit {
  /** @ 在文本中的下标 */
  start: number;
  /** @ 之后、光标之前的查询串 */
  query: string;
}

export function detectMention(text: string, caret: number): MentionHit | null {
  const upto = text.slice(0, caret);
  const at = upto.lastIndexOf("@");
  if (at < 0) return null;

  if (at > 0 && /[A-Za-z0-9_]/.test(upto[at - 1])) return null;

  const query = upto.slice(at + 1);
  if (query.length > 24) return null;
  if (/[\s\n]/.test(query)) return null;

  return { start: at, query };
}

/** 选中画布图后:把输入框里的 @query 替换为 @label + 空格(保留在文字流里) */
export function applyMentionToInput(input: string, hit: MentionHit, label: string): string {
  const before = input.slice(0, hit.start);
  const after = input.slice(hit.start + 1 + hit.query.length);
  return `${before}@${label} ${after}`;
}
