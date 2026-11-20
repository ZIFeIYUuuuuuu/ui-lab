import { htmlSections, load } from "../ingestion/html.ts";
import { draft, type Adapter } from "../ingestion/model.ts";

const website = "https://tympanus.net";
const sourceId = "codrops";
const articleIndexUrl = `${website}/codrops/tag/button/`;
const original = `${website}/codrops/2021/02/17/ideas-for-css-button-hover-animations/`;
const demo = `${website}/Development/ButtonHoverStyles/`;
const repository = "https://github.com/codrops/ButtonHoverStyles";
const commit = "3976fa1b65dced5d330db43c51081787c3e7b46e";
const css = `${repository}/blob/${commit}/css/base.css`;
const link = { id: `${sourceId}/button-hover-animations`, url: original, title: "Ideas for CSS Button Hover Animations",
  author: "Manoela Ilic", publishedAt: "2021-02-17" };

export const codrops: Adapter = {
  source: {
    sourceId, name: "Codrops", website, author: "Codrops 及各篇作者", category: ["创意交互", "CSS", "公开 Demo"],
    articleIndexUrl, collectionStrategy: "读取公开 Button 专题；主站拒绝采集时通过官方开源 Demo 核验文章索引项",
    licenseStatus: "NO_ARTICLE_REUSE_LICENSE_VERIFIED", contentPolicy: "references-and-original-notes", enabled: true, lastScannedAt: null,
  },
  allowedOrigins: [website, "https://raw.githubusercontent.com"],
  discover(html) {
    return load(html)(`a[href="${original}"]`).length ? [link] : [];
  },
  parse(html, article) {
    return draft(sourceId, article, htmlSections(load(html), "article", article.url));
  },
  async reference(article, read) {
    if (article.url !== original) return;
    const prefix = `https://raw.githubusercontent.com/codrops/ButtonHoverStyles/${commit}`;
    const [readme, html, styles, license] = await Promise.all(
      ["README.md", "index.html", "css/base.css", "LICENSE"].map((file) => read(`${prefix}/${file}`)),
    );
    if (!readme.includes("tympanus.net/codrops/?p=53413") || !readme.includes("tympanus.net/Development/ButtonHoverStyles/")
      || !/MIT License|Permission is hereby granted/iu.test(license) || !html.includes("tympanus.net/codrops/?p=53413")) {
      throw new Error("发布者 Demo 与原文链接或许可证不匹配");
    }
    const extract = (selector: string, start: number, end: number) => {
      const text = styles.split("\n").slice(start - 1, end).join("\n");
      if (!text.includes(selector)) throw new Error("固定 Demo 的 CSS 定位不匹配");
      return text;
    };
    return draft(sourceId, article, [
      { id: "hover-fill-demo", heading: "Pan 按钮的悬停填充", locator: `${css}#L208-L230`,
        text: extract(".button--pan:hover::before", 208, 230) },
      { id: "clip-path-demo", heading: "按钮的 clip-path 过渡", locator: `${css}#L423-L443`,
        text: extract("transition: clip-path", 423, 443) },
    ].map((section) => ({
      ...section, level: 2, parentId: null, verification: "publisher-demo",
      imageCount: null, codeExampleCount: 1, demoCount: 1, demoUrls: [demo],
    })), { access: "references-only" });
  },
};

export const codropsArticle = link;
