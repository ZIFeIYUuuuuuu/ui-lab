import type { Component } from "./schema.ts";

export const componentGroups = {
  actions: "操作", cards: "卡片", overlays: "浮层", navigation: "导航", forms: "表单",
  data: "数据展示", typography: "文字", background: "背景特效", motion: "动效",
  layout: "布局", feedback: "反馈", scroll: "滚动与手势",
} as const;

export type ComponentGroup = keyof typeof componentGroups;

const groupsByCategory: Record<string, ComponentGroup> = {
  button: "actions", menu: "actions", card: "cards", dialog: "overlays", drawer: "overlays",
  popover: "overlays", tooltip: "overlays", navigation: "navigation", tabs: "navigation",
  input: "forms", selection: "forms", date: "forms", range: "forms", search: "forms",
  identity: "data", "data-display": "data", status: "data", text: "typography", decoration: "background",
  animation: "motion", layout: "layout", disclosure: "layout", toast: "feedback", feedback: "feedback", scroll: "scroll",
};

const overrides: Partial<Record<string, ComponentGroup>> = {
  "motion-primitives/animated-group": "motion",
  "motion-primitives/animated-background": "motion",
  "magic-ui/marquee": "scroll",
  "magic-ui/border-beam": "motion",
  "motion-primitives/border-trail": "motion",
};

export function componentGroup({ id, category }: Pick<Component, "id" | "category">): ComponentGroup {
  return overrides[id] ?? groupsByCategory[category] ?? "data";
}
