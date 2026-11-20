import { hash, type ArticleDraft } from "../ingestion/model.ts";
import type { Article } from "../schemas/index.ts";

const components: Array<[string, RegExp]> = [
  ["button", /\bbuttons?\b|按钮/iu],
  ["card", /\bcards?\b|卡片/iu],
  ["dialog", /\b(?:dialogs?|modals?)\b|对话框/iu],
  ["drawer", /\b(?:drawers?|bottom sheets?)\b|抽屉/iu],
  ["popover", /\bpopovers?\b|气泡提示/iu],
  ["tooltip", /\btooltips?\b|工具提示/iu],
  ["tabs", /\btabs\b|标签页/iu],
  ["input", /\b(?:inputs?|text fields?)\b|输入框/iu],
  ["select", /\bselect(?: menu| control| component)\b|选择器/iu],
  ["navigation", /\bnavigation(?:menu)?\b|导航/iu],
  ["table", /\btables?\b|表格/iu],
  ["form", /\bforms?\b|表单/iu],
  ["toast", /\b(?:toasts?|sonner)\b|全局提醒/iu],
  ["slider", /\bsliders?\b|滑动条/iu],
  ["checkbox", /\bcheckbox(?:es)?\b|复选框/iu],
];

export function componentMentions(text: string) {
  return components.filter(([, pattern]) => pattern.test(text)).map(([kind]) => kind);
}

export function indexArticle(draft: ArticleDraft, previous?: Article): Article {
  const oldSections = new Map(previous?.sections.map((item) => [item.id, item]));
  const { sections: raw, ...metadata } = draft;
  const sections = raw.map(({ text, ...section }) => {
    const contentHash = hash([section, text]);
    const old = oldSections.get(section.id);
    if (old?.contentHash === contentHash) return old;
    return {
      ...section, contentHash, version: (old?.version ?? 0) + 1, componentTypes: componentMentions(`${section.heading} ${text}`),
    };
  });
  const contentHash = hash([metadata, sections.map((section) => section.contentHash)]);
  if (previous?.contentHash === contentHash) return previous;
  const currentIds = new Set(sections.map(({ id }) => id));
  const modified = sections.filter((section) => oldSections.get(section.id)?.contentHash !== section.contentHash).map(({ id }) => id);
  const removed = [...oldSections.keys()].filter((id) => !currentIds.has(id));
  return {
    ...metadata, contentHash, previousHash: previous?.contentHash ?? null,
    version: (previous?.version ?? 0) + 1, changedSectionIds: [...modified, ...removed], sections,
  };
}
