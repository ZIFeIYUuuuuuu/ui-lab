import { baseExpansion } from "./expanded.ts";
import type { Adapter } from "./spec.ts";

const docs = "https://base-ui.com/react/components";
const elements = [
  ["button", "Button", "处理按钮交互语义的无样式组件。", "button/Button.tsx", ["focus", "keyboard-navigation"]],
  ["dialog", "Dialog", "模态对话框组件，包含打开状态、焦点与关闭交互。", "dialog/root/DialogRoot.tsx", ["focus-trap", "escape-dismiss"]],
  ["tooltip", "Tooltip", "用于短提示的浮层组件，可在悬停或聚焦时显示。", "tooltip/root/TooltipRoot.tsx", ["hover", "focus"]],
] as const;

export const baseUi = {
  id: "base-ui", name: "Base UI", description: "提供无样式 React 原语，视觉样式由项目定义。",
  website: "https://base-ui.com", repository: "https://github.com/mui/base-ui", defaultBranch: "master",
  documentation: docs, framework: "React", styling: ["Unstyled"],
  commit: "35fb3007e948750601045d5b88404f5f49646b61", licenseFile: "LICENSE", packageManifest: "packages/react/package.json",
  entries: [...elements.map(([slug, name, description, path, interactionTags]) => ({
    slug, name, description, category: slug, interactionTags: [...interactionTags],
    paths: [`packages/react/src/${slug}/index.ts`, `packages/react/src/${path}`],
    documentationUrl: `${docs}/${slug}`, demoUrl: `${docs}/${slug}`,
  })), ...baseExpansion],
} satisfies Adapter;
