import { concepts } from "./aliases.ts";
import { contains, normalize, words } from "./text.ts";
import type { SearchRecord } from "./schema.ts";

export type Channel = "keyword" | "tag" | "synonym" | "semantic";
export type ChannelMatch = { channel: Channel; rank: number; value: number; terms?: string[] };
export type Candidate = { record: SearchRecord; score: number; reasons: string[]; channels: ChannelMatch[] };

export function indexText(record: SearchRecord) {
  return [record.name, record.summary, ...record.componentTypes, ...record.capabilities].join(" ").slice(0, 2400);
}

export function retrieve(records: SearchRecord[], text: string, similarities: Map<string, number> = new Map()): Candidate[] {
  const query = normalize(text);
  const terms = words(query);
  const nearby = concepts.filter(({ aliases }) => aliases.some((alias) => contains(query, alias)));
  const candidates = new Map<string, Candidate>(records.map((record) => [record.id, { record, score: 0, reasons: [], channels: [] }]));
  const exactly = new Set(records.filter(({ name, id }) => [name, id].some((label) => normalize(label) === query)).map(({ id }) => id));
  type ChannelRow = { id: string; value: number; terms?: string[] };
  const channels: Record<Channel, ChannelRow[]> = { keyword: [], tag: [], synonym: [], semantic: [] };
  for (const record of records) {
    const { id } = record;
    const label = normalize(`${record.id} ${record.name}`);
    const attributes = normalize(indexText(record));
    const tags = [...record.componentTypes, ...record.capabilities];
    const titleMatches = terms.filter((term) => contains(label, term));
    const wordMatches = terms.filter((term) => contains(attributes, term));
    if (exactly.has(id) || titleMatches.length || wordMatches.length) channels.keyword.push({
      id, terms: wordMatches, value: (exactly.has(id) ? 10 : 0) + (titleMatches.length * 1.7 + wordMatches.length) / Math.max(1, terms.length),
    });
    const tagged = nearby.filter((concept) => concept.tags.some((tag) => tags.includes(tag))).map(({ id }) => id);
    if (tagged.length) channels.tag.push({ id, value: tagged.length, terms: tagged });
    const synonyms = nearby.filter((concept) => concept.contexts.some((term) => contains(attributes, term))).map(({ id }) => id);
    if (synonyms.length) channels.synonym.push({ id, value: synonyms.length, terms: synonyms });
    const similarity = similarities.get(id);
    if (similarity !== undefined) channels.semantic.push({ id, value: similarity });
  }
  // Ranked fusion prevents cosine and lexical scores from being treated as the same unit.
  const weights = { keyword: 1.3, tag: 1.1, synonym: 0.85, semantic: 0.9 };
  for (const channel of Object.keys(channels) as Channel[]) {
    const sorted = channels[channel].sort((a, b) => b.value - a.value || a.id.localeCompare(b.id));
    const strongest = sorted[0]?.value ?? 0;
    const selected = channel === "semantic" ? sorted.filter(({ value }) => value >= 0.68 && value >= strongest - 0.09).slice(0, 16) : sorted;
    let rank = 0;
    selected.forEach((match, i) => {
      const candidate = candidates.get(match.id)!;
      if (i === 0 || match.value !== selected[i - 1].value) rank = i + 1;
      candidate.channels.push({ channel, rank, value: match.value, terms: match.terms });
      candidate.score += weights[channel] / (8 + rank);
    });
  }
  return [...candidates.values()].flatMap((candidate) => {
    if (query && !candidate.channels.length) return [];
    const exact = exactly.has(candidate.record.id);
    const reasons = [
      ...(exact ? ["名称或 ID 精确匹配"] : []),
      ...candidate.channels.map(({ channel, terms }) =>
        channel === "semantic" ? "本地文本向量相似" : `${({ keyword: "关键词", tag: "结构化标签", synonym: "概念别名" })[channel]}${terms?.length ? `：${terms.join("、")}` : ""}`),
    ];
    return [{ ...candidate, reasons: query ? reasons : ["结构化过滤"], score: candidate.score + (exact ? 1 : 0) }];
  }).sort((a, b) => b.score - a.score || a.record.id.localeCompare(b.record.id));
}
