import { shadcnExpansion } from "./expanded.ts";
import type { Adapter } from "./spec.ts";

const docs = "https://ui.shadcn.com/docs/components/radix";
const items = [
  ["button", "Button", "带有视觉层级和尺寸选项的操作按钮。"],
  ["card", "Card", "将标题、内容和操作归入同一个内容容器。"],
  ["dialog", "Dialog", "使用模态层展示需要独立焦点的任务和说明。"],
  ["input", "Input", "用于表单录入的单行文本框。"],
] as const;

export const shadcn = {
  id: "shadcn-ui", name: "shadcn/ui", description: "可将组件源码引入项目的 React 组件库。本批采集 Radix 版本。",
  website: "https://ui.shadcn.com", repository: "https://github.com/shadcn-ui/ui", defaultBranch: "main",
  documentation: docs, framework: "React", styling: ["Tailwind CSS"],
  commit: "f50887ae68d0fdcbfbe86b57be08af94a4c88a68", licenseFile: "LICENSE.md",
  packageManifest: "packages/shadcn/package.json", aliasRoot: "apps/v4",
  entries: [...items.map(([slug, name, description]) => ({
    slug, name, description, category: slug,
    paths: [`apps/v4/registry/bases/radix/ui/${slug}.tsx`], documentationUrl: `${docs}/${slug}`,
    demoUrl: `${docs}/${slug}`,
    interactionTags: slug === "button" ? ["hover", "focus"] : slug === "dialog" ? ["focus-trap", "escape-dismiss"] : [],
  })), ...shadcnExpansion],
} satisfies Adapter;
