import type { Component, Library } from "@ui-lab/component-registry";
import { getSourceAudit } from "@ui-lab/component-registry/coverage";
import type { PreviewDefinition } from "../component-preview/definitions";
import type { CurationStatus, ShowcaseCategory } from "./curation-types";

type Dimensions = {
  visualUniqueness: number;
  interactionInnovation: number;
  motionQuality: number;
  practicalValue: number;
  previewFeasibility: number;
  sourceReliability: number;
};

type Profile = {
  category: ShowcaseCategory;
  reason: string;
  merit: readonly [visual: number, interaction: number, motion: number, practical: number];
};

const reviewed: Readonly<Record<string, Profile>> = {
  "magic-ui/border-beam": { category: "background", reason: "沿卡片轮廓运行的光轨，可标记正在处理的区域。", merit: [25, 16, 20, 14] },
  "magic-ui/magic-card": { category: "cards", reason: "聚光受卡面约束且跟随指针，让可操作入口的边缘和方位更清晰。", merit: [25, 21, 16, 14] },
  "magic-ui/animated-gradient-text": { category: "typography", reason: "渐变沿字形流动，可强调单一标题层级。", merit: [24, 14, 20, 13] },
  "magic-ui/marquee": { category: "scroll", reason: "循环轨道提供悬停暂停与反向控制，适合扫描重复卡片。", merit: [21, 20, 18, 14] },
  "magic-ui/number-ticker": { category: "data", reason: "数值用一次性过渡提示更新，并保留可直接读取的终值。", merit: [18, 21, 19, 15] },
  "motion-primitives/animated-group": { category: "motion", reason: "内容分组错峰进入，在保留终态的同时建立阅读顺序。", merit: [21, 17, 20, 14] },
  "motion-primitives/text-effect": { category: "typography", reason: "字形逐步清晰，按层建立标题和后续文案的阅读节奏。", merit: [22, 17, 20, 13] },
  "motion-primitives/spotlight": { category: "background", reason: "容器内光斑随指针连续移动，能补充位置反馈。", merit: [23, 20, 17, 13] },
  "motion-primitives/magnetic": { category: "cursor", reason: "指针接近时控件偏移，离开后回到原位，适合单个醒目的操作。", merit: [22, 22, 19, 13] },
  "motion-primitives/morphing-dialog": { category: "overlay", reason: "通过共享布局把卡片扩展成详情，保留进入前后的空间关系。", merit: [24, 24, 19, 15] },
  "cult-ui/shift-card": { category: "cards", reason: "悬停时重新分配信息层级，移出后恢复原始摘要。", merit: [23, 23, 17, 13] },
  "magic-ui/dock": { category: "navigation", reason: "邻近图标按指针距离连续放大，突出当前工具及其上下文。", merit: [23, 22, 19, 14] },
  "aceternity-ui/3d-card-effect": { category: "cards", reason: "双轴响应和分层内容带来景深，适合展示型卡片。", merit: [24, 23, 18, 13] },
  "aceternity-ui/spotlight": { category: "background", reason: "入场光束把视线引向内容，适合短时强调首屏标题。", merit: [25, 14, 20, 13] },
  "react-bits/blur-text": { category: "typography", reason: "按词依次从模糊到清晰，引导短标题阅读。", merit: [22, 17, 20, 13] },
  "react-bits/threads": { category: "background", reason: "成组曲线随时间和指针偏移，用于低密度的背景层。", merit: [25, 18, 19, 12] },
};

const advanced = new Set([
  "shadcn-ui/command", "shadcn-ui/combobox", "shadcn-ui/calendar", "shadcn-ui/resizable", "shadcn-ui/input-otp",
  "base-ui/autocomplete", "base-ui/combobox", "base-ui/otp-field", "cult-ui/kanban-board", "cult-ui/halo-dropzone",
  "react-bits/infinite-menu", "react-bits/card-nav", "react-bits/elastic-slider", "animate-ui/combobox",
]);
const basics = new Set([
  "accordion", "alert", "alert-dialog", "avatar", "badge", "breadcrumb", "button", "card", "checkbox", "checkbox-group",
  "collapsible", "context-menu", "dialog", "dropdown-menu", "field", "fieldset", "form", "hover-card", "input", "kbd",
  "label", "menu", "menubar", "meter", "native-select", "navigation-menu", "number-field", "pagination", "popover",
  "preview-card", "progress", "radio-group", "scroll-area", "select", "separator", "sheet", "skeleton", "slider", "spinner",
  "switch", "tabs", "textarea", "toggle", "toggle-group", "tooltip",
]);
const redundant: Readonly<Record<string, string>> = {
  "animate-ui/github-stars-button": "animate-ui/github-stars",
  "animate-ui/theme-toggler-button": "animate-ui/theme-toggler",
};

export type Curation = Dimensions & {
  curationScore: number;
  curationReason: string;
  curationStatus: CurationStatus;
  category: ShowcaseCategory | null;
  reviewMethod: "editorial" | "catalog-triage";
  reviewEvidence: string[];
};

export function curate(component: Component, library: Library, preview: PreviewDefinition): Curation {
  const profile = reviewed[component.id];
  const slug = component.id.split("/")[1];
  const item = getSourceAudit(library.id, library.sourceCommit)?.items.find((candidate) => candidate.slug === slug);
  const duplicate = redundant[component.id];
  const isAdvanced = advanced.has(component.id);
  const isBasic = basics.has(slug);
  const sourceVerified = item?.status === "verified" && component.sourceCommit === library.sourceCommit;
  const knownLicense = component.licenseStatus === "OPEN_SOURCE" || component.licenseStatus === "FREE_RESTRICTED";
  const licensedPreview = knownLicense && component.license.evidence.length > 0 && (
    preview.sourceKind === "UI_LAB_RECREATED"
      ? preview.validationStatus === "VERIFIED" && Boolean(preview.referenceDemoUrl && preview.implementationSkillName)
      : Boolean(preview.upstream) && component.sourceAccess === "allowed" && component.licenseStatus === "OPEN_SOURCE"
  );
  const proven = preview.qualityLevel >= 2 && preview.qualityEvidence.length > 0;
  const [visualUniqueness, interactionInnovation, motionQuality, practicalValue] = profile?.merit
    ?? (duplicate ? [8, 8, 8, 8] : isAdvanced ? [17, 24, 15, 15] : isBasic ? [12, 13, 9, 15] : [18, 14, 14, 10]);
  const previewFeasibility = proven ? 10 : preview.qualityLevel === 1 ? 6 : component.demoUrl || component.sourceAccess === "allowed" ? 4 : 1;
  const sourceReliability = sourceVerified ? 5 : 0;
  const curationScore = visualUniqueness + interactionInnovation + motionQuality + practicalValue + previewFeasibility + sourceReliability;
  const curationStatus: CurationStatus = duplicate ? "EXCLUDED"
    : profile && curationScore >= 85 && licensedPreview && sourceVerified && proven ? "FEATURED_SHOWCASE"
      : isAdvanced && sourceVerified ? "ADVANCED_COMPONENT" : isBasic ? "FOUNDATION_REFERENCE" : "RESEARCH_CANDIDATE";
  const curationReason = duplicate ? `同一动效的按钮封装，索引保留；展厅以 ${duplicate} 为研究入口。`
    : profile ? profile.reason
      : isAdvanced ? "具有多状态工作流、复杂输入或导航，保留在高级组件索引。"
        : isBasic ? "通用界面原语，保留源码、实现参考及下游关联。"
          : "已按目录与元数据初筛。独立价值、许可或浏览器行为仍需逐项复核。";
  return {
    visualUniqueness, interactionInnovation, motionQuality, practicalValue, previewFeasibility, sourceReliability,
    curationScore, curationReason, curationStatus, category: profile?.category ?? null,
    reviewMethod: profile || duplicate ? "editorial" : "catalog-triage",
    reviewEvidence: [
      library.repository, component.documentationUrl,
      ...(component.demoUrl ? [component.demoUrl] : []),
      ...(item?.evidencePath ? [`${library.repository}/blob/${library.sourceCommit}/${item.evidencePath}`] : []),
      ...component.license.evidence.map(({ url }) => url), ...preview.qualityEvidence,
    ].filter((value, index, values) => values.indexOf(value) === index),
  };
}

export function curatePublicReference(id: string, preview: PreviewDefinition, terms: string): Curation {
  const profile = reviewed[id];
  const provenance = [terms, preview.referenceDocumentationUrl, ...preview.qualityEvidence];
  const [visualUniqueness, interactionInnovation, motionQuality, practicalValue] = profile.merit;
  const verified = preview.sourceKind === "UI_LAB_RECREATED" && preview.validationStatus === "VERIFIED"
    && Boolean(preview.referenceDemoUrl && preview.implementationSkillName) && preview.qualityLevel >= 2;
  const previewFeasibility = verified ? 10 : 6;
  const sourceReliability = 5;
  const curationScore = visualUniqueness + interactionInnovation + motionQuality + practicalValue + previewFeasibility + sourceReliability;
  return {
    visualUniqueness, interactionInnovation, motionQuality, practicalValue, previewFeasibility, sourceReliability,
    curationScore, curationReason: profile.reason, curationStatus: verified && curationScore >= 85 ? "FEATURED_SHOWCASE" : "RESEARCH_CANDIDATE",
    category: profile.category, reviewMethod: "editorial", reviewEvidence: provenance,
  };
}
