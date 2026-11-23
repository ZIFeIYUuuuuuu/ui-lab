import { radixExpansion } from "./expanded.ts";
import type { Adapter } from "./spec.ts";

const docs = "https://www.radix-ui.com/primitives/docs/components";
const primitives = [
  ["dialog", "Dialog", "支持焦点管理、Escape 关闭和模态语义的对话框原语。", ["focus-trap", "escape-dismiss"]],
  ["tooltip", "Tooltip", "通过悬停或聚焦显示简短上下文的提示原语。", ["hover", "focus"]],
  ["tabs", "Tabs", "用标签组织平级内容，并支持键盘导航。", ["keyboard-navigation"]],
] as const;

export const radix = {
  id: "radix-ui", name: "Radix UI", description: "以无障碍和可组合性为重点的 React 界面原语。",
  website: "https://www.radix-ui.com/primitives", repository: "https://github.com/radix-ui/primitives",
  defaultBranch: "main", documentation: docs, framework: "React", styling: ["Unstyled"],
  commit: "eb3a2b7091293e27df8f9ba906632d8daa3d81a3", licenseFile: "LICENSE",
  entries: [...primitives.map(([slug, name, description, interactionTags]) => ({
    slug, name, description, category: slug, interactionTags: [...interactionTags],
    paths: [`packages/react/${slug}/src/${slug}.tsx`],
    documentationUrl: `${docs}/${slug}`, demoUrl: `${docs}/${slug}`,
    packageManifest: `packages/react/${slug}/package.json`,
  })), ...radixExpansion],
} satisfies Adapter;
