import { htmlSections, load } from "../ingestion/html.ts";
import { draft, normalize, type Adapter } from "../ingestion/model.ts";

const website = "https://wxad.design";
const sourceId = "wxad";
const articleIndexUrl = `${website}/abc/`;

export const wxad: Adapter = {
  source: {
    sourceId, name: "设计垂点", website, author: "Aragakey.", category: ["组件设计", "交互动效", "设计工程"],
    articleIndexUrl, collectionStrategy: "遍历公开文章目录的所有正文入口",
    licenseStatus: "NO_ARTICLE_REUSE_LICENSE_VERIFIED", contentPolicy: "references-and-original-notes", enabled: true, lastScannedAt: null,
  },
  allowedOrigins: [website],
  discover(html) {
    const $ = load(html);
    const articles = $('a[href^="/abc/"]').filter((_, el) => normalize($(el).text()) === "阅读文章").toArray();
    return articles.flatMap((el) => {
      const path = $(el).attr("href");
      const slug = path?.match(/^\/abc\/([\w-]+)\/?$/u)?.[1];
      if (!slug) return [];
      const titleLink = $(el).parent().find(`a[href="${path}"]`).filter((_, a) => a !== el).first();
      const byline = titleLink.siblings().has(".lucide-calendar");
      const title = normalize(titleLink.text());
      return title ? [{
        id: `${sourceId}/${slug}`, url: `${website}/abc/${slug}`, title,
        author: normalize(byline.find(".lucide-signature + *").first().text()) || null,
        publishedAt: byline.find(".lucide-calendar + span").first().text().trim() || null,
      }] : [];
    });
  },
  parse(html, link) {
    const $ = load(html);
    const title = $('meta[property="og:title"]').attr("content");
    const author = $('meta[name="author"]').attr("content");
    if (!title || !author) throw new Error("缺少文章标题或署名");
    const byline = $("#__next h1").first().prev();
    const root = $("#__next h1").first().parent().attr("data-ui-lab-article", "");
    // The publisher places the welcome panel after the article container.
    if (!root.length) throw new Error("找不到设计垂点文章容器");
    return draft(sourceId, link, htmlSections($, "[data-ui-lab-article]", link.url), {
      title, author,
      publishedAt: byline.find(".lucide-calendar + span").first().text().trim() || link.publishedAt,
      updatedAt: byline.find(".lucide-calendar-sync + span").first().text().trim() || null,
    });
  },
};
