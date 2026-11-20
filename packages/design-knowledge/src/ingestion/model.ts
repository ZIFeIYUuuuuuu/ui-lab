import { createHash } from "node:crypto";
import type { Article, ArticleSection, Source } from "../schemas/index.ts";

export const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
export const normalize = (text: string) => text.replace(/\s+/gu, " ").trim();

export interface ArticleLink {
  id: string;
  url: string;
  title: string;
  author: string | null;
  publishedAt: string | null;
}

export type RawSection = Omit<ArticleSection, "version" | "contentHash" | "componentTypes"> & { text: string };
export type ArticleDraft = Omit<Article, "version" | "contentHash" | "previousHash" | "changedSectionIds" | "sections"> & {
  sections: RawSection[];
};

export interface Adapter {
  source: Source;
  allowedOrigins: string[];
  discover: (html: string) => ArticleLink[];
  parse: (html: string, link: ArticleLink) => ArticleDraft;
  reference?: (link: ArticleLink, read: (url: string) => Promise<string>) => Promise<ArticleDraft | undefined>;
}

export function draft(sourceId: string, link: ArticleLink, sections: RawSection[], metadata: Partial<ArticleLink> & {
  updatedAt?: string | null;
  access?: Article["access"];
} = {}): ArticleDraft {
  return {
    ...link,
    ...metadata,
    sourceId,
    access: metadata.access ?? "parsed",
    updatedAt: metadata.updatedAt ?? null,
    sections,
  };
}
