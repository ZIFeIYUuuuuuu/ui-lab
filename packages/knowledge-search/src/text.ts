export const normalize = (text: string) => text.normalize("NFKC").trim().toLowerCase();

const segmenter = new Intl.Segmenter("zh", { granularity: "word" });
export function words(text: string) {
  return [...new Set([...segmenter.segment(normalize(text))]
    .filter(({ isWordLike, segment }) => isWordLike && !/^(?:的|时|上|中|了|和|与|在|在于|需要|能|是|用|有|a|the|with|for|in|and)$/u.test(segment))
    .map(({ segment }) => segment))];
}

export function contains(text: string, term: string) {
  if (/\p{Script=Han}/u.test(term)) return text.includes(term);
  const literal = term.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  return new RegExp(`(?:^|[^a-z0-9])${literal}(?:$|[^a-z0-9])`, "iu").test(text);
}
