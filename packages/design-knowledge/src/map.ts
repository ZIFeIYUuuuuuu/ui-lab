import type { Knowledge } from "./schemas/index.ts";

export const mapTopics = {
  "design-principles": "设计原则",
  "interaction-patterns": "交互模式",
  "micro-interactions": "微交互",
  "motion-principles": "动效原则",
  "visual-hierarchy": "视觉层级",
  "spatial-relationships": "空间关系",
  "animation-engineering": "动画工程",
} as const;

export type MapTopic = keyof typeof mapTopics;
export type MapGuidance = {
  topic: MapTopic;
  applicability: string;
  implementation: string;
  tradeOff: string;
  counterexample: string;
};

export function mapTopic(item: Knowledge): MapTopic {
  if (item.mapGuidance) return item.mapGuidance.topic;
  const original = item.sourceReferences[0];
  if (original?.sourceType === "BOOK") {
    if (["ch2", "ch4", "ch5", "ch7", "ch8"].includes(original.chapterId)) return "visual-hierarchy";
    if (["ch3", "ch6"].includes(original.chapterId)) return "spatial-relationships";
    return "design-principles";
  }
  switch (item.kind) {
    case "interaction": return "micro-interactions";
    case "pattern": return item.patternDomain === "visual" ? "visual-hierarchy" : "interaction-patterns";
    case "recipe": return "interaction-patterns";
    case "technique": case "quality-rule": return "animation-engineering";
    case "principle": return "design-principles";
  }
}

export function mapClaim(item: Knowledge) {
  switch (item.kind) {
    case "principle": case "pattern": case "technique": return item.description;
    case "interaction": return item.behavior;
    case "recipe": return item.targetScenario;
    case "quality-rule": return item.check;
  }
}
