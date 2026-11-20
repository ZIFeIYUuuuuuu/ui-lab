import { htmlSections, load } from "../ingestion/html.ts";
import { draft, normalize, type Adapter } from "../ingestion/model.ts";

const website = "https://emilkowal.ski";
const sourceId = "emil";
const author = "Emil Kowalski";

export const emil: Adapter = {
  source: {
    sourceId, name: author, website, author, category: ["组件实现", "动效", "设计工程"],
    articleIndexUrl: `${website}/`, collectionStrategy: "读取作者站公开文章列表与文章正文",
    licenseStatus: "NO_ARTICLE_REUSE_LICENSE_VERIFIED", contentPolicy: "references-and-original-notes", enabled: true, lastScannedAt: null,
  },
  allowedOrigins: [website],
  discover(html) {
    const $ = load(html);
    return $('main a[href^="/ui/"]').toArray().flatMap((el) => {
      const path = $(el).attr("href");
      const slug = path?.match(/^\/ui\/([\w-]+)\/?$/u)?.[1];
      const title = normalize($(el).children().first().text());
      if (!slug || !title) return [];
      return [{ id: `${sourceId}/${slug}`, url: `${website}/ui/${slug}`, title, author, publishedAt: null }];
    });
  },
  parse(html, link) {
    const $ = load(html);
    const title = normalize($(".article > h1").first().text() || $('meta[property="og:title"]').attr("content") || $("title").first().text());
    if (!title) throw new Error("找不到 Emil 的文章标题");
    if (!$(".article > h1").length) $(".article").first().prepend($("<h1>").text(title));
    return draft(sourceId, link, htmlSections($, ".article", link.url), {
      title, author,
      publishedAt: $('meta[property="article:published_time"]').attr("content") ?? $(".article time").first().attr("datetime") ?? null,
    });
  },
};
