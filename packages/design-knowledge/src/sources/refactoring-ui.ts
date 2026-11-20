import { htmlSections, load } from "../ingestion/html.ts";
import { draft, normalize, type Adapter } from "../ingestion/model.ts";

const website = "https://refactoringui.com";
const sourceId = "refactoring-ui";
const author = "Adam Wathan & Steve Schoger";
const articleIndexUrl = `${website}/`;
const original = "https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886";
const title = "7 Practical Tips for Cheating at Design";

// Section titles independently verified in the authors' publicly indexed Medium article.
// No excerpt, media, or chapter text is stored. This record stays reference-only.
const publicHeadings = [
  ["hierarchy", 1, "Use color and weight to create hierarchy instead of size"],
  ["actions", 7, "Not every button needs a background color"],
] as const;

export const refactoringUI: Adapter = {
  source: {
    sourceId, name: "Refactoring UI", website, author, category: ["视觉层级", "排版", "布局"],
    articleIndexUrl, collectionStrategy: "读取产品站指向作者公开文章的链接；正文受限时保留核验过的目录定位",
    licenseStatus: "NO_ARTICLE_REUSE_LICENSE_VERIFIED", contentPolicy: "references-and-original-notes", enabled: true, lastScannedAt: null,
  },
  allowedOrigins: [website, "https://medium.com"],
  discover(html) {
    const $ = load(html);
    return $('a[href]').toArray().some((el) => $(el).attr("href") === original) ? [{
      id: `${sourceId}/7-practical-tips`, url: original, title, author, publishedAt: "2018-02-20",
    }] : [];
  },
  parse(html, link) {
    const $ = load(html);
    if ($('meta[property="article:content_tier"]').attr("content")?.toLowerCase() === "metered"
      || $('[data-testid*="paywall"], [data-testid*="metered"]').length) throw new Error("文章存在访问限制");
    const title = normalize($("article h1").first().text());
    if (title !== link.title) throw new Error("公开文章标题未匹配");
    return draft(sourceId, link, htmlSections($, "article", link.url).map((section) => {
      const known = publicHeadings.find(([, number, heading]) => section.heading === `${number}. ${heading}`);
      return known ? { ...section, id: known[0] } : section;
    }).map((section, _, sections) => {
      // Normalize parent IDs when a verified section is given a stable evidence key.
      if (!section.parentId || sections.some((item) => item.id === section.parentId)) return section;
      return { ...section, parentId: sections.filter((item) => item.level < section.level).at(0)?.id ?? null };
    }));
  },
  async reference(link) {
    if (link.url !== original) return;
    return draft(sourceId, link, publicHeadings.map(([id, number, heading]) => ({
      id, heading: `${number}. ${heading}`, level: 2, parentId: null, locator: original,
      verification: "public-index", text: "", imageCount: null, codeExampleCount: null, demoCount: null, demoUrls: [],
    })), { access: "references-only" });
  },
};
