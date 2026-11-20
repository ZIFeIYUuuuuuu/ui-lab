import { adapters } from "../sources/index.ts";
import { codropsArticle } from "../sources/codrops.ts";
import type { Article, CollectionFailure, KnowledgeSnapshot, SourceCoverage } from "../schemas/index.ts";
import { createReader } from "./http.ts";
import { draft, type ArticleDraft, type ArticleLink } from "./model.ts";

// A temporary transport error is not a new revision of a previously verified article.
export function isTemporaryCollectionFailure(error: unknown) {
  return error instanceof Error && (
    error.name === "TimeoutError" || error.name === "AbortError"
    || /^(?:fetch failed|(?:robots\.txt )?HTTP (?:429|5\d\d))$/u.test(error.message)
  );
}

export async function collect(previous: KnowledgeSnapshot, now: string, read = createReader()) {
  const batches = await Promise.all(adapters.map(async (adapter) => {
    const { source } = adapter;
    const failures: CollectionFailure[] = [];
    const log = (url: string, stage: CollectionFailure["stage"], error: unknown) => failures.push({
      sourceId: source.sourceId, url, stage,
      reason: error instanceof Error ? error.message : "未知采集错误",
    });
    const request = (url: string) => read(url, adapter.allowedOrigins);
    const drafts: ArticleDraft[] = [];
    const retained: Article[] = [];
    const coverage: SourceCoverage = { sourceId: source.sourceId, discovered: 0, parsed: 0, referencesOnly: 0, unavailable: 0, retained: 0 };
    if (!source.enabled) return { source, drafts, retained, failures, coverage };
    let links: ArticleLink[];
    let indexUnavailable = false;
    try {
      links = adapter.discover(await request(source.articleIndexUrl));
      if (!links.length) throw new Error("目录无可验证的文章入口");
    } catch (error) {
      log(source.articleIndexUrl, "index", error);
      // This is the one catalog entry independently verified against the publisher's demo.
      links = source.sourceId === "codrops" ? [codropsArticle] : [];
      indexUnavailable = true;
    }
    links = [...new Map(links.map((link) => [link.id, link])).values()];
    const previouslyIndexed = new Map(previous.articles.filter((item) => item.sourceId === source.sourceId).map((row) => [row.id, row]));
    const discoveredIds = new Set(links.map((item) => item.id));
    if (indexUnavailable) {
      links.push(...[...previouslyIndexed.values()].filter(({ id }) => !discoveredIds.has(id))
        .map(({ id, url, title, author, publishedAt }) => ({ id, url, title, author, publishedAt })));
    }
    coverage.discovered = links.length;

    for (const link of links) {
      let result: ArticleDraft | undefined;
      try {
        result = adapter.parse(await request(link.url), link);
      } catch (error) {
        log(link.url, "article", error);
        const earlier = previouslyIndexed.get(link.id);
        if (earlier?.access === "parsed" && isTemporaryCollectionFailure(error)) {
          retained.push(earlier);
          coverage.retained++;
          continue;
        }
      }
      if (adapter.reference && (!result || source.sourceId === "codrops")) {
        try {
          const reference = await adapter.reference(link, request);
          if (result && reference) result = { ...result, sections: [...result.sections, ...reference.sections] };
          else result ??= reference;
        } catch (error) {
          log(link.url, "reference", error);
        }
      }
      const article = result ?? draft(source.sourceId, link, [], { access: "unavailable" });
      drafts.push(article);
      const key = article.access === "references-only" ? "referencesOnly" : article.access;
      coverage[key]++;
    }
    return {
      source: { ...source, lastScannedAt: now },
      drafts, retained, failures, coverage,
    };
  }));
  return {
    sources: batches.map(({ source }) => source),
    drafts: batches.flatMap(({ drafts }) => drafts),
    retained: batches.flatMap(({ retained }) => retained),
    failures: batches.flatMap(({ failures }) => failures),
    coverage: batches.map(({ coverage }) => coverage),
  };
}
