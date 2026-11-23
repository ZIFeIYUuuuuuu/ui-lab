import { motionExpansion } from "./expanded.ts";
import { blobUrl } from "../upstream.ts";
import type { Adapter } from "./spec.ts";

const repository = "https://github.com/ibelick/motion-primitives";
const commit = "120f64f6ca60348e251f929e9c81f11ccbe45eda";
const items = [
  { slug: "spotlight", name: "Spotlight", category: "decoration", description: "在容器中用径向渐变追踪鼠标位置。", capabilities: ["mouse-tracking", "radial-gradient"], visualTags: ["spotlight", "gradient"], interactionTags: ["cursor-follow", "spring"] },
  { slug: "animated-group", name: "Animated Group", category: "layout", description: "为同组的子元素安排进入动画和错峰播放。", capabilities: ["stagger", "fade", "scale"] },
  { slug: "text-effect", name: "Text Effect", category: "text", description: "按字符、词或行编排文本过渡。", capabilities: ["stagger", "fade", "slide"] },
];

export const motionPrimitives = {
  id: "motion-primitives", name: "Motion Primitives", description: "基于 React 与 Motion 的可组合动效组件。",
  website: "https://motion-primitives.com", repository, defaultBranch: "main", documentation: `${repository}#readme`,
  framework: "React", styling: ["Tailwind CSS"], commit, aliasRoot: ".", licenseFile: "LICENCE.md",
  entries: [...items.map((item) => ({
    ...item, paths: [`components/core/${item.slug}.tsx`],
    documentationUrl: blobUrl(repository, commit, `app/docs/${item.slug}/page.mdx`),
  })), ...motionExpansion],
} satisfies Adapter;
