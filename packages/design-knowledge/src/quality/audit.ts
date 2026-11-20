import type { ArticleDraft } from "../ingestion/model.ts";

type BodyCheck = { articleId: string; sectionId: string; terms: RegExp[] };

export const auditChecks: { id: string; checks: BodyCheck[] }[] = [
  { id: "T1", checks: [
    { articleId: "wxad/springen", sectionId: "悬浮填充-hoverfill", terms: [/移入的方位/u, /中心偏移/u] },
    { articleId: "wxad/springen", sectionId: "共享背景", terms: [/同一个父元素下/u, /心智成本/u] },
    { articleId: "wxad/springen", sectionId: "作为轻量输入框", terms: [/其他表单元素/u] },
    { articleId: "wxad/springen", sectionId: "作为轻量卡片", terms: [/0\.92/u, /尺寸比较大/u] },
    { articleId: "wxad/springen", sectionId: "标签页-tabs", terms: [/indicator/u, /clip-path/u, /滚动/u] },
  ] },
  { id: "T2", checks: [
    { articleId: "wxad/spross", sectionId: "自动内滚动跟随", terms: [/最外层/u, /父元素的滚动事件/u, /重新计算/u] },
    { articleId: "wxad/spross", sectionId: "自动翻转与偏移", terms: [/上下翻转/u, /左右偏移/u, /箭头/u] },
    { articleId: "wxad/spross", sectionId: "自适应高度", terms: [/剩余的屏幕空间/u, /页面滚动/u, /居中/u] },
  ] },
  { id: "T3", checks: [
    { articleId: "emil/building-a-toast-component", sectionId: "animations", terms: [/retargeted/iu, /starting-style/u] },
    { articleId: "emil/building-a-toast-component", sectionId: "stacking-toasts", terms: [/index/iu, /0\.05/u, /different heights/iu] },
    { articleId: "emil/building-a-toast-component", sectionId: "expanding-toasts", terms: [/preceding toasts/iu, /gap/iu] },
    { articleId: "emil/building-a-toast-component", sectionId: "swiping", terms: [/translateY/u, /momentum/iu] },
    { articleId: "emil/building-a-toast-component", sectionId: "the-big-little-details", terms: [/4 seconds/iu, /document.hidden/u, /pointer capture/iu, /pseudo-element/iu] },
  ] },
  { id: "T4", checks: [
    { articleId: "emil/building-a-drawer-component", sectionId: "scrolling", terms: [/shouldDrag/u, /100ms/u] },
    { articleId: "emil/building-a-drawer-component", sectionId: "drag-gesture", terms: [/CSS variables are inheritable/iu, /flick/iu] },
    { articleId: "emil/building-a-drawer-component", sectionId: "background-animation", terms: [/scaleBackground/u, /border radius/iu] },
    { articleId: "emil/building-a-drawer-component", sectionId: "snap-points", terms: [/closest/iu, /momentum/iu] },
    { articleId: "wxad/drawer", sectionId: "滑动交互", terms: [/边界/u, /加速度方向/u] },
    { articleId: "wxad/drawer", sectionId: "连接", terms: [/高度变化/u, /左右位移/u] },
  ] },
  { id: "T5", checks: [
    { articleId: "emil/agents-with-taste", sectionId: "transferring-taste", terms: [/flowchart/iu, /0\.95/u, /transform-origin/u] },
    { articleId: "wxad/facing-agents-and-designers", sectionId: "动画词汇表", terms: [/使用场景/u, /案例/u] },
    { articleId: "wxad/facing-agents-and-designers", sectionId: "讨论与走查", terms: [/预览链接/u, /锚点/u] },
    { articleId: "wxad/facing-agents-and-designers", sectionId: "设计语言的维护", terms: [/Design\.md/u, /Rules/u] },
    { articleId: "emil/you-dont-need-animations", sectionId: "frequency-of-use", terms: [/Raycast/iu, /no animation/iu] },
  ] },
];

export function verifyRequiredEvidence(articles: Pick<ArticleDraft, "id" | "sections">[]) {
  const indexed = new Map(articles.map((article) => [article.id, article.sections]));
  return auditChecks.map(({ id, checks }) => {
    const unmatched = checks.filter(({ articleId, sectionId, terms }) => {
      const section = indexed.get(articleId)?.find((item) => item.id === sectionId);
      return !section || section.verification !== "article" || !terms.every((term) => term.test(section.text));
    });
    return { id, required: checks.length, matched: checks.length - unmatched.length,
      missing: unmatched.map(({ articleId, sectionId }) => `${articleId}#${sectionId}`) };
  });
}
