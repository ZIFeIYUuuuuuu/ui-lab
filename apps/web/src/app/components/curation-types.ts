export const curationLabels = {
  FEATURED_SHOWCASE: "精选展厅",
  ADVANCED_COMPONENT: "高级组件",
  FOUNDATION_REFERENCE: "基础原语",
  RESEARCH_CANDIDATE: "待研究",
  EXCLUDED: "淘汰",
} as const;

export type CurationStatus = keyof typeof curationLabels;

export const showcaseCategories = {
  cursor: "悬停与指针",
  cards: "卡片与 3D",
  typography: "文字与排版",
  background: "背景特效",
  motion: "动效与过渡",
  navigation: "高级导航",
  overlay: "浮层与变形",
  scroll: "滚动与手势",
  data: "交互数据展示",
  inputs: "高级输入",
} as const;

export type ShowcaseCategory = keyof typeof showcaseCategories;
