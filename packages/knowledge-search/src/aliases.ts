/** Concept IDs describe query intent. Registry capability tags remain independent. */
export const concepts = [
  { id: "card", aliases: ["card", "卡片"], tags: ["card"], contexts: ["卡片"] },
  { id: "button", aliases: ["button", "按钮"], tags: ["button"], contexts: ["按钮"] },
  { id: "dialog", aliases: ["dialog", "modal", "弹窗", "对话框"], tags: ["dialog"], contexts: ["对话框"] },
  { id: "drawer", aliases: ["drawer", "sheet", "抽屉"], tags: ["drawer"], contexts: ["抽屉"] },
  { id: "spotlight", aliases: ["spotlight", "聚光", "光效跟着鼠标", "光随指针", "跟随光效", "光效跟着走"], tags: ["spotlight"], contexts: ["聚光", "spotlight"] },
  { id: "pointer", aliases: ["mouse tracking", "mouse-tracking", "cursor follow", "指针跟随", "鼠标移动", "跟着鼠标", "鼠标跟随", "鼠标追踪"],
    tags: ["mouse-tracking", "cursor-follow"], contexts: ["指针跟随"] },
  { id: "radial", aliases: ["radial gradient", "radial-gradient", "径向渐变"], tags: ["radial-gradient"], contexts: ["径向渐变"] },
  { id: "hover", aliases: ["hover", "hoverfill", "悬停", "悬浮填充"], tags: ["hover"], contexts: ["hoverfill", "悬停"] },
  { id: "hierarchy", aliases: ["hierarchy", "层级", "视觉主次", "主次"], tags: [], contexts: ["层级", "主次"] },
  { id: "spacing", aliases: ["spacing", "间距", "留白"], tags: [], contexts: ["间距", "留白"] },
  { id: "elevation", aliases: ["elevation", "depth", "高程", "深度"], tags: [], contexts: ["高程", "深度"] },
  { id: "stacked", aliases: ["stacked", "堆叠"], tags: [], contexts: ["堆叠"] },
] as const;
