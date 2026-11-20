import { getComponent } from "@ui-lab/component-registry";
import { referencesOf } from "../extraction/compile.ts";
import type { Article, Knowledge, KnowledgeRelation, SourceReference } from "../schemas/index.ts";

const examples = [
  { knowledgeId: "principle/action-hierarchy", componentId: "shadcn-ui/button", category: "button",
    reason: "按钮变体提供按视觉权重实现主次操作的入口。" },
  { knowledgeId: "recipe/toolbar-button", componentId: "base-ui/button", category: "button",
    reason: "同类按钮原语可用于实现配方，悬停过渡需要额外实现。" },
  { knowledgeId: "recipe/compact-action-card", componentId: "shadcn-ui/card", category: "card",
    reason: "同类卡片可承载标题和辅助信息，共享背景由调用方实现。" },
  { knowledgeId: "technique/dialog-primitive-focus", componentId: "radix-ui/dialog", category: "dialog",
    reason: "Emil 的抽屉实现明确引用了这一原语。" },
  { knowledgeId: "recipe/filter-drawer", componentId: "radix-ui/dialog", category: "dialog",
    reason: "配方复用已由原文验证的 Dialog 原语作为抽屉基础。" },
  { knowledgeId: "recipe/contextual-dialog", componentId: "radix-ui/dialog", category: "dialog",
    reason: "Dialog 原语处理焦点和弹层生命周期，位置动画由调用方提供。" },
] as const;

export function buildRelations(knowledge: Knowledge[]): KnowledgeRelation[] {
  const records = new Map(knowledge.map((item) => [item.id, item]));
  const edges: KnowledgeRelation[] = [];
  for (const item of knowledge) {
    for (const type of new Set(item.componentTypes)) {
      edges.push({ from: item.id, to: `component-type:${type}`, kind: "component-type",
        evidenceLevel: item.evidenceLevel, reason: "适用的通用组件类型。" });
    }
    for (const ref of referencesOf(item)) {
      if (records.get(ref.id)?.kind !== ref.kind) throw new Error(`无效知识引用 ${item.id} → ${ref.id}`);
      edges.push({ from: item.id, to: ref.id, kind: "references",
        evidenceLevel: "PRINCIPLE_DERIVED", reason: item.kind === "recipe" ? "配方组合了这条经过校验的知识。" : "该交互可使用关联的实现技术。" });
    }
  }
  for (const { knowledgeId, componentId, category, reason } of examples) {
    if (!records.has(knowledgeId)) continue;
    if (getComponent(componentId)?.category !== category) throw new Error(`组件注册表引用失效 ${componentId}`);
    edges.push({ from: knowledgeId, to: componentId, kind: "registry-example",
      evidenceLevel: knowledgeId === "technique/dialog-primitive-focus" ? "ORIGINAL_PRACTICE" : "PRINCIPLE_DERIVED", reason });
  }
  return [...new Map(edges.map((edge) => [JSON.stringify([edge.from, edge.kind, edge.to]), edge])).values()];
}

export function validateReferences(articles: Article[], knowledge: Knowledge[]) {
  const indexed = new Map(articles.map((item) => [item.id, item]));
  if (indexed.size !== articles.length || new Set(knowledge.map((item) => item.id)).size !== knowledge.length) {
    throw new Error("存在重复的文章或知识 ID");
  }
  for (const item of knowledge) {
    if (!item.sourceReferences.length) throw new Error(`缺少知识依据 ${item.id}`);
    validateAttribution(item);
    for (const ref of item.sourceReferences) {
      if (!referenceMatches(indexed.get(ref.articleId), ref, item.evidenceLevel)) {
        throw new Error(`原文定位无效 ${item.id} → ${ref.articleId}#${ref.sectionId}`);
      }
    }
    if (item.kind === "recipe" && (
      !item.targetScenario || !item.targetComponent || !item.principles.length || !item.implementationHints.length
        || !item.accessibilityRules.length || !item.constraints.length
        || new Set(item.sourceReferences.map(({ articleId }) => articleId)).size < 2
    )) throw new Error(`设计配方不完整 ${item.id}`);
  }
}

export function referenceMatches(article: Article | undefined, ref: SourceReference, level: Knowledge["evidenceLevel"]) {
  const section = article?.sections.find(({ id }) => id === ref.sectionId);
  return Boolean(article?.author && section && ref.articleId === article.id
    && article.sourceId === ref.sourceId && article.url === ref.articleUrl && article.author === ref.author
    && section.locator === ref.locator && section.heading === ref.section && section.contentHash === ref.sectionHash
    && section.verification === ref.verification && ref.evidenceLevel === level);
}

export function validateAttribution(item: Knowledge) {
  const isInference = (level: unknown) => level === "PRINCIPLE_DERIVED" || level === "AI_EXPLORATION";
  if ((item.kind === "recipe" && !isInference(item.evidenceLevel))
    || (item.analysis && !isInference(item.analysis.evidenceLevel))
    || Object.entries(item.fieldEvidenceLevels ?? {}).some(([field, level]) => !Object.hasOwn(item, field) || !isInference(level))) {
    throw new Error(`推导内容的证据归属无效 ${item.id}`);
  }
}
