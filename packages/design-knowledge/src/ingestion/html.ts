import { load, type CheerioAPI } from "cheerio";
import { hash, normalize, type RawSection } from "./model.ts";

export { load };

export function safeLink(value: string | undefined, base: string): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value, base);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    return;
  }
}

const demoHosts = new Set(["codepen.io", "codesandbox.io", "stackblitz.com", "tympanus.net"]);

export function htmlSections($: CheerioAPI, selector: string, url: string): RawSection[] {
  if ($('meta[name="robots"], meta[name="ui-lab-knowledge"]').toArray().some((el) =>
    /\b(?:noindex|none)\b/iu.test($(el).attr("content") ?? ""))) throw new Error("页面禁止索引");
  const layout = $(selector).first().clone();
  if (!layout.find("h1").length) throw new Error("找不到文章标题与正文容器");
  layout.find("script,style,noscript,nav,footer,header,template").remove();
  const sections: RawSection[] = [];
  const parents: RawSection[] = [];
  const usedIds = new Map<string, number>();
  let current: RawSection | undefined;
  const titleElement = layout.find("h1").first();
  const title = normalize(titleElement.text());
  const pendingDemos = new Set<string>();

  const flush = () => {
    if (!current) return;
    current.text = normalize(current.text);
    current.demoUrls = [...pendingDemos].sort();
    sections.push(current);
    pendingDemos.clear();
  };
  const start = (heading: string, level: number, anchor?: string) => {
    flush();
    while (parents.length && parents.at(-1)!.level >= level) parents.pop();
    const parentId = parents.at(-1)?.id ?? null;
    const key = anchor || (level === 1 ? "intro" : `heading-${hash([parentId, heading]).slice(0, 12)}`);
    const count = (usedIds.get(key) ?? 0) + 1;
    usedIds.set(key, count);
    const id = count === 1 ? key : `${key}-${count}`;
    const locator = anchor ? `${url}#${encodeURIComponent(anchor)}` : url;
    current = { id, heading, level, parentId, locator, verification: "article", text: "",
      imageCount: 0, codeExampleCount: 0, demoCount: 0, demoUrls: [] };
    parents.push(current);
  };
  // Headings in the Emil layout are wrapped in anchor elements.
  const nodes = layout.contents().toArray();
  const visit = (node: typeof nodes[number], inCode = false) => {
    if (node.type === "text") {
      if (current) current.text += ` ${node.data}`;
      return;
    }
    if (!("name" in node) || !("children" in node)) return;
    const el = $(node);
    if (/^h[2-6]$/u.test(node.name) || node === titleElement.get(0)) {
      start(normalize(el.text()) || title, Number(node.name[1]), el.attr("id"));
      return;
    }
    if (current) {
      if (node.name === "img") current.imageCount!++;
      if (!inCode && (node.name === "pre" || (node.name === "code" && el.text().trim().includes("\n")))) current.codeExampleCount!++;
      if (["iframe", "video"].includes(node.name)) current.demoCount!++;
      if (["a", "iframe", "video"].includes(node.name)) {
        const link = safeLink(el.attr("href") ?? el.attr("src"), url);
        if (link && (node.name !== "a" || demoHosts.has(new URL(link).hostname)
          || /^(?:demo|live demo|演示|在线演示)$/iu.test(normalize(el.text())))) pendingDemos.add(link);
      }
    }
    const code = inCode || node.name === "pre" || node.name === "code";
    for (const child of node.children ?? []) visit(child, code);
  };
  for (const child of nodes) visit(child);
  flush();
  if (!sections.some((section) => section.text.length > 20)) throw new Error("正文为空或仅含框架");
  return sections;
}
