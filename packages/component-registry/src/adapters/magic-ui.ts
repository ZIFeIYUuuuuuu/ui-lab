import { magicExpansion } from "./expanded.ts";
import type { Adapter } from "./spec.ts";

const docs = "https://magicui.design/docs/components";
const items = [
  { slug: "magic-card", name: "Magic Card", category: "card", description: "跟随指针位置显示径向渐变高亮的卡片。", capabilities: ["mouse-tracking", "radial-gradient"], visualTags: ["spotlight", "gradient"], interactionTags: ["cursor-follow", "hover"] },
  { slug: "border-beam", name: "Border Beam", category: "decoration", description: "沿容器边缘移动的渐变光束。", visualTags: ["border-animation", "glow", "gradient"] },
  { slug: "animated-gradient-text", name: "Animated Gradient Text", category: "text", description: "用动画改变文字的渐变显示。", visualTags: ["gradient"] },
];

export const magicUi = {
  id: "magic-ui", name: "Magic UI", description: "公开的 React 动效组件与独立的 Pro 扩展。本批选取公开 Registry 项。",
  website: "https://magicui.design", repository: "https://github.com/magicuidesign/magicui",
  defaultBranch: "main", documentation: docs, framework: "React", styling: ["Tailwind CSS"],
  commit: "b0b2e4974b1b68cd5278277c6837a27736e20c3a", licenseFile: "LICENSE.md",
  aliasRoot: "apps/www", paidExtensions: "https://pro.magicui.design/docs/installation",
  entries: [...items.map((item) => ({
    ...item, paths: [`apps/www/registry/magicui/${item.slug}.tsx`],
    documentationUrl: `${docs}/${item.slug}`, demoUrl: `${docs}/${item.slug}`,
  })), ...magicExpansion],
} satisfies Adapter;
