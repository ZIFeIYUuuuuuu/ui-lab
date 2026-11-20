import type { Adapter } from "./spec.ts";

const docs = "https://www.cult-ui.com/docs/components";
const items = [
  { slug: "shift-card", name: "Shift Card", category: "card", description: "在悬停时以位移组织卡片内容的动效组件。", interactionTags: ["hover", "slide"] },
  { slug: "gradient-heading", name: "Gradient Heading", category: "text", description: "为标题设置渐变、尺寸和重量等样式。", visualTags: ["gradient"] },
  { slug: "texture-card", name: "Texture Card", category: "card", description: "使用渐变纹理与分层边框的卡片。", visualTags: ["gradient", "border"] },
];

export const cultUi = {
  id: "cult-ui", name: "Cult UI", description: "面向 React 和 Tailwind CSS 的公开组件 Registry。",
  website: "https://www.cult-ui.com", repository: "https://github.com/nolly-studio/cult-ui", defaultBranch: "main",
  documentation: docs, framework: "React", styling: ["Tailwind CSS"], aliasRoot: "apps/www", licenseFile: "LICENSE.md",
  commit: "d71b1428b811c2779d46ea41b7ef8c9f9c9991c2",
  entries: items.map((item) => ({
    ...item, paths: [`apps/www/registry/default/ui/${item.slug}.tsx`],
    documentationUrl: `${docs}/${item.slug}`, demoUrl: `${docs}/${item.slug}`,
  })),
} satisfies Adapter;
