export type InlineMarkdownToken =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "code"; text: string }
  | { type: "link"; text: string; href: string };

export type MarkdownBlock =
  | { type: "blank" }
  | { type: "paragraph"; tokens: InlineMarkdownToken[] }
  | { type: "heading"; tokens: InlineMarkdownToken[] }
  | { type: "bullet"; tokens: InlineMarkdownToken[] }
  | { type: "code"; text: string };

const INLINE_RE = /(\*\*([^*\n]+)\*\*|`([^`\n]+)`|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\))/g;

export function parseInlineMarkdown(text: string): InlineMarkdownToken[] {
  const tokens: InlineMarkdownToken[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = INLINE_RE.exec(text)) !== null) {
    if (match.index > last) tokens.push({ type: "text", text: text.slice(last, match.index) });

    if (match[2]) tokens.push({ type: "bold", text: match[2] });
    else if (match[3]) tokens.push({ type: "code", text: match[3] });
    else if (match[4] && match[5]) tokens.push({ type: "link", text: match[4], href: match[5] });

    last = match.index + match[0].length;
  }

  if (last < text.length) tokens.push({ type: "text", text: text.slice(last) });
  return tokens.length ? tokens : [{ type: "text", text }];
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const lines = markdown.replace(/\r/g, "").split("\n");
  let codeLines: string[] | null = null;

  for (const raw of lines) {
    const trimmed = raw.trim();

    if (trimmed.startsWith("```")) {
      if (codeLines) {
        blocks.push({ type: "code", text: codeLines.join("\n") });
        codeLines = null;
      } else {
        codeLines = [];
      }
      continue;
    }

    if (codeLines) {
      codeLines.push(raw);
      continue;
    }

    if (!trimmed) {
      blocks.push({ type: "blank" });
      continue;
    }

    const heading = raw.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      blocks.push({ type: "heading", tokens: parseInlineMarkdown(heading[1]) });
      continue;
    }

    const bullet = raw.match(/^\s*(?:[-*]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      blocks.push({ type: "bullet", tokens: parseInlineMarkdown(bullet[1]) });
      continue;
    }

    blocks.push({ type: "paragraph", tokens: parseInlineMarkdown(raw.replace(/\s+$/, "")) });
  }

  if (codeLines) blocks.push({ type: "code", text: codeLines.join("\n") });
  return blocks;
}
