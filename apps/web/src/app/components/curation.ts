import { normalizeComponentType, type Component, type Library } from "@ui-lab/component-registry";
import { getSourceAudit } from "@ui-lab/component-registry/coverage";
import type { PreviewDefinition } from "../component-preview/definitions";
import type { CurationStatus, ShowcaseCategory } from "./curation-types";

type Dimensions = {
  visualUniqueness: number | null;
  interactionInnovation: number | null;
  motionQuality: number | null;
  practicalValue: number | null;
  previewQuality: PreviewDefinition["qualityLevel"];
  sourceReliability: "PINNED_CATALOG" | "PUBLIC_DEMO" | "UI_LAB_ORIGINAL" | "UNVERIFIED";
};

type Profile = {
  category: ShowcaseCategory;
  reason: string;
  referenceOnly?: boolean;
  merit?: readonly [visual: number, interaction: number, motion: number, practical: number];
};

const reviewed: Readonly<Record<string, Profile>> = {
  "magic-ui/animated-beam": { category: "data", reason: "按输入节点改写通往归档的实际路径，突出资料流向，静态路线同样可读。", merit: [22, 19, 19, 14] },
  "magic-ui/border-beam": { category: "background", reason: "沿卡片轮廓运行的光轨，可标记正在处理的区域。", merit: [25, 16, 20, 14] },
  "magic-ui/magic-card": { category: "cards", reason: "聚光受卡面约束且跟随指针，让可操作入口的边缘和方位更清晰。", merit: [25, 21, 16, 14] },
  "magic-ui/animated-gradient-text": { category: "typography", reason: "循环渐变只改变字形填色，可作标题装饰原语。字形、阅读顺序和内容状态保持固定。", referenceOnly: true, merit: [24, 14, 20, 13] },
  "magic-ui/marquee": { category: "scroll", reason: "循环轨道提供悬停暂停与反向控制，适合扫描重复卡片。", merit: [21, 20, 18, 14] },
  "magic-ui/number-ticker": { category: "motion", reason: "数值用一次性过渡提示更新，并保留可直接读取的终值。", merit: [18, 21, 19, 15] },
  "motion-primitives/animated-group": { category: "motion", reason: "内容分组错峰进入，在保留终态的同时建立阅读顺序。", merit: [21, 17, 20, 14] },
  "motion-primitives/text-effect": { category: "typography", reason: "字形逐步清晰，按层建立标题和后续文案的阅读节奏。", merit: [22, 17, 20, 13] },
  "motion-primitives/spotlight": { category: "cursor", reason: "容器内光斑随指针连续移动，能补充位置反馈。", merit: [23, 20, 17, 13] },
  "motion-primitives/magnetic": { category: "cursor", reason: "指针接近时控件偏移，离开后回到原位，适合单个醒目的操作。", merit: [22, 22, 19, 13] },
  "motion-primitives/morphing-dialog": { category: "overlay", reason: "通过共享布局把卡片扩展成详情，保留进入前后的空间关系。", merit: [24, 24, 19, 15] },
  "cult-ui/shift-card": { category: "cards", reason: "悬停时重新分配信息层级，移出后恢复原始摘要。", merit: [23, 23, 17, 13] },
  "magic-ui/dock": { category: "navigation", reason: "邻近图标按指针距离连续放大，突出当前工具及其上下文。", merit: [23, 22, 19, 14] },
  "aceternity-ui/3d-card-effect": { category: "cards", reason: "双轴响应和分层内容带来景深，适合展示型卡片。", merit: [24, 23, 18, 13] },
  "aceternity-ui/spotlight": { category: "background", reason: "入场光束把视线引向内容，适合短时强调首屏标题。", merit: [25, 14, 20, 13] },
  "react-bits/blur-text": { category: "typography", reason: "按词依次从模糊到清晰，引导短标题阅读。", merit: [22, 17, 20, 13] },
  "react-bits/decrypted-text": { category: "typography", reason: "定宽字槽逐个恢复真实字符，用于短状态提示，可表现信号从未知到确认的过程。", merit: [23, 17, 19, 12] },
  "react-bits/elastic-slider": { category: "inputs", reason: "越界拖动只拉伸轨道，数值保持在有效范围内，用形变向用户反馈输入已经到达边界。", merit: [21, 24, 20, 15] },
  "react-bits/threads": { category: "background", reason: "成组曲线随时间和指针偏移，用于低密度的背景层。", merit: [25, 18, 19, 12] },
};

// Catalog triage records the role of standard primitives and multi-state patterns.
const advancedPatterns: Readonly<Record<string, string>> = {
  autocomplete: "建议列表与文本输入联动",
  combobox: "组合文本输入、候选筛选和选择状态",
  calendar: "跨日期的选择与导航",
  command: "检索并执行动作",
  "command-menu": "检索并执行动作",
  resizable: "面板之间连续分配空间",
  "input-otp": "多位验证码的输入与焦点管理",
  "otp-field": "多位验证码的输入与焦点管理",
  "kanban-board": "跨列组织任务状态",
  "halo-dropzone": "文件拖放与上传反馈",
  "infinite-menu": "连续浏览和选择菜单项",
  "card-nav": "以可展开卡片呈现导航层级",
};
const primitives = new Set([
  "accordion", "alert", "alert-dialog", "avatar", "badge", "breadcrumb", "button", "card", "checkbox", "checkbox-group",
  "collapsible", "context-menu", "dialog", "dropdown-menu", "field", "fieldset", "form", "hover-card", "input", "kbd",
  "label", "menu", "menubar", "meter", "native-select", "navigation-menu", "number-field", "pagination", "popover",
  "preview-card", "progress", "radio", "radio-group", "scroll-area", "select", "separator", "sheet", "skeleton", "slider", "spinner",
  "switch", "tabs", "textarea", "toggle", "toggle-group", "tooltip",
]);
const primitiveProviders = new Set(["base-ui", "radix-ui", "shadcn-ui", "animate-ui", "cult-ui", "motion-primitives"]);
const redundant: Readonly<Record<string, string>> = {
  "animate-ui/github-stars-button": "animate-ui/github-stars",
  "animate-ui/theme-toggler-button": "animate-ui/theme-toggler",
};

export type Curation = Dimensions & {
  curationReason: string;
  curationStatus: CurationStatus;
  category: ShowcaseCategory | null;
  reviewMethod: "FULL_INTERACTION_REVIEW" | "BROWSER_VISUAL_REVIEW" | "CATALOG_TRIAGE";
  reviewEvidence: string[];
  showcaseChecks: {
    traceableSource: boolean;
    licenseCleared: boolean;
    internalPreview: boolean;
    chromiumBehavior: boolean;
    designRationale: boolean;
    noBlockingDefects: boolean;
  };
};

type ShowcaseInput = {
  profile?: Profile;
  preview: PreviewDefinition;
  sourceReliability: Curation["sourceReliability"];
  licenseCleared: boolean;
  evidence: string[];
};

function review({ profile, preview, sourceReliability, licenseCleared, evidence }: ShowcaseInput) {
  const [visualUniqueness, interactionInnovation, motionQuality, practicalValue] = profile?.merit ?? [null, null, null, null];
  const chromiumBehavior = preview.qualityLevel >= 2 && preview.verifiedBehaviors.length > 0
    && preview.qualityEvidence.length > 0 && preview.lastQualityAudit !== null;
  const showcaseChecks: Curation["showcaseChecks"] = {
    traceableSource: sourceReliability !== "UNVERIFIED",
    licenseCleared,
    internalPreview: preview.sourceKind !== "UNAVAILABLE" && preview.implementationFiles.length > 0,
    chromiumBehavior,
    designRationale: Boolean(profile?.reason.trim()) && !profile?.referenceOnly,
    noBlockingDefects: chromiumBehavior && !blockingDefects.has(preview.componentId),
  };
  return {
    visualUniqueness, interactionInnovation, motionQuality, practicalValue, sourceReliability,
    previewQuality: preview.qualityLevel, category: profile?.category ?? null, showcaseChecks,
    reviewMethod: chromiumBehavior ? "FULL_INTERACTION_REVIEW" as const
      : preview.browserVisualEvidence ? "BROWSER_VISUAL_REVIEW" as const : "CATALOG_TRIAGE" as const,
    reviewEvidence: [...new Set([...evidence, ...preview.qualityEvidence, ...(preview.browserVisualEvidence ? [preview.browserVisualEvidence] : [])])],
  };
}

// Track known defects that prevent a preview from being shown, even when it has passed a prior review.
const blockingDefects = new Set<string>();

function independentPreview(preview: PreviewDefinition) {
  return preview.sourceKind === "UI_LAB_RECREATED" && Boolean(preview.referenceDemoUrl)
    && preview.implementationSkillName === "frontend-recreation" && !preview.upstream;
}

export function curate(component: Component, library: Library, preview: PreviewDefinition): Curation {
  const profile: Profile | undefined = reviewed[component.id];
  const slug = component.id.split("/")[1];
  const item = getSourceAudit(library.id, library.sourceCommit)?.items.find((candidate) => candidate.slug === slug);
  const duplicate = redundant[component.id];
  const type = normalizeComponentType(slug, component.category);
  const advanced = advancedPatterns[type] ?? advancedPatterns[slug];
  const basic = primitiveProviders.has(library.id) && primitives.has(slug);
  const traceable = item?.status === "verified" && component.sourceCommit === library.sourceCommit;
  const hasLicense = component.license.evidence.length > 0;
  const licenseCleared = hasLicense && (independentPreview(preview)
    ? ["OPEN_SOURCE", "FREE_RESTRICTED"].includes(component.licenseStatus)
    : component.sourceAccess === "allowed" && component.licenseStatus === "OPEN_SOURCE"
      && preview.upstream?.commit === component.sourceCommit && Boolean(preview.upstream.notices.length));
  const assessment = review({
    profile, preview, licenseCleared, sourceReliability: traceable ? "PINNED_CATALOG" : "UNVERIFIED",
    evidence: [
      library.repository, component.documentationUrl,
      ...(component.demoUrl ? [component.demoUrl] : []),
      ...(item?.evidencePath ? [`${library.repository}/blob/${library.sourceCommit}/${item.evidencePath}`] : []),
      ...component.license.evidence.map(({ url }) => url),
    ],
  });
  const featured = !duplicate && Object.values(assessment.showcaseChecks).every(Boolean);
  const curationStatus: CurationStatus = duplicate ? "EXCLUDED" : featured ? "FEATURED_SHOWCASE"
    : profile?.referenceOnly ? "FOUNDATION_REFERENCE" : profile ? "RESEARCH_CANDIDATE" : advanced && traceable ? "ADVANCED_COMPONENT"
      : basic && traceable ? "FOUNDATION_REFERENCE" : "RESEARCH_CANDIDATE";
  const curationReason = duplicate ? `同一动效的按钮封装。保留索引，研究入口为 ${duplicate}。`
    : profile ? profile.reason : advanced && traceable ? `目录记录的开发用途为${advanced}。`
      : basic && traceable ? `通用 ${type} 原语，供实现参考和下游引用。`
        : component.demoUrl ? "官方目录列有公开演示，设计价值、授权和交互需逐项核查。"
          : "保留目录记录，待定位可观察的公开演示及接入证据。";
  return { ...assessment, curationReason, curationStatus };
}

export function curatePublicReference(id: string, preview: PreviewDefinition, terms: string): Curation {
  const profile: Profile | undefined = reviewed[id];
  const hasPublicDemo = preview.referenceDemoUrl === preview.referenceDocumentationUrl
    && preview.observedStates.length > 0 && Boolean(preview.referenceDemoUrl);
  const assessment = review({
    profile, preview, licenseCleared: Boolean(terms) && hasPublicDemo && independentPreview(preview),
    sourceReliability: hasPublicDemo ? "PUBLIC_DEMO" : "UNVERIFIED",
    evidence: [terms, preview.referenceDocumentationUrl].filter(Boolean),
  });
  return {
    ...assessment, curationReason: profile?.reason ?? "公开演示待完成独立设计审阅。",
    curationStatus: Object.values(assessment.showcaseChecks).every(Boolean) ? "FEATURED_SHOWCASE" : "RESEARCH_CANDIDATE",
  };
}

export function curateOriginal(preview: PreviewDefinition, category: ShowcaseCategory, reason: string, knowledgeIds: string[]): Curation {
  const original = preview.sourceKind === "UI_LAB_ORIGINAL" && preview.implementationFiles.length > 0;
  const assessment = review({
    profile: { category, reason }, preview, licenseCleared: original,
    sourceReliability: original && knowledgeIds.length > 0 ? "UI_LAB_ORIGINAL" : "UNVERIFIED",
    evidence: [preview.referenceDocumentationUrl, ...preview.implementationFiles, ...knowledgeIds],
  });
  return {
    ...assessment, curationReason: reason,
    curationStatus: Object.values(assessment.showcaseChecks).every(Boolean) ? "FEATURED_SHOWCASE" : "RESEARCH_CANDIDATE",
  };
}
