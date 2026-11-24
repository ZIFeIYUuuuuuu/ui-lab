import { initialPreviewQuality, previewQuality, type PreviewQuality } from "./quality";
import { adaptedIntegrations } from "./adapted-integrations";
import { publicReferences, registryRecreations, type Recreation } from "./public-reference";
import { findExperiment } from "../experiments/catalog";
import type { Component } from "@ui-lab/component-registry";

export type PreviewDefinition = PreviewQuality & {
  previewId: string;
  componentId: string;
  sourceKind: "UPSTREAM_SOURCE" | "UI_LAB_ADAPTED" | "UI_LAB_ORIGINAL" | "UI_LAB_RECREATED" | "UNAVAILABLE";
  referenceDemoUrl: string | null;
  referenceDocumentationUrl: string;
  implementationSkillName: string | null;
  implementationSkillPath: string | null;
  implementationFiles: string[];
  observedStates: string[];
  reproducedBehaviors: string[];
  knownDifferences: string[];
  validationStatus: "VERIFIED" | "PENDING";
  lastVerifiedAt: string | null;
  upstream?: { commit: string; license: string; files: { path: string; sha256: string; url: string }[]; notices: string[] };
};

export const sourceLabels = {
  UPSTREAM_SOURCE: "官方源码预览",
  UI_LAB_ADAPTED: "上游源码适配",
  UI_LAB_ORIGINAL: "UI Lab 原创",
  UI_LAB_RECREATED: "UI Lab 独立复刻",
  UNAVAILABLE: "站内预览不可用",
} as const;

export const drawerPreview = {
  ...initialPreviewQuality(true),
  previewId: "preview:ui-lab/drawer", componentId: "ui-lab/drawer", sourceKind: "UI_LAB_ORIGINAL",
  referenceDemoUrl: null, referenceDocumentationUrl: "", implementationSkillName: null, implementationSkillPath: null,
  implementationFiles: ["apps/web/src/app/component-preview/implementations/drawer.tsx"],
  observedStates: ["Open", "Close", "Escape"], reproducedBehaviors: ["底部进入、原生模态、开关和关闭"],
  knownDifferences: ["UI Lab 原创示例，单独展示。"], validationStatus: "VERIFIED", lastVerifiedAt: null,
} satisfies PreviewDefinition;

const shadcnCommit = "f50887ae68d0fdcbfbe86b57be08af94a4c88a68";
const upstreamIntegrations = new Map([
  ["shadcn-ui/card", { commit: shadcnCommit, file: "shadcn-card",
    sha256: "0d525c03e086b0047f7c0700850281023359cfc020eb233fdb0d74ec870ebea0", notice: "shadcn", states: ["Default"] }],
  ["shadcn-ui/button", { commit: shadcnCommit, file: "shadcn-button",
    sha256: "76c6abdf94fae4085fd6c50c97c7a99ec21240af187c63ea4b2e71551d33495f", notice: "shadcn", states: ["Default", "Hover", "Focus", "Active", "Disabled"] }],
  ["magic-ui/magic-card", { commit: "b0b2e4974b1b68cd5278277c6837a27736e20c3a", file: "magic-card",
    sha256: "b6ed8ac1dda703f9d7b1b89bbca0162d5ae17c8144c947d663cdac35c29b47a2", notice: "magic-ui", states: ["Default", "Hover", "Pointer move"] }],
]);

const recreatedControls: Record<string, { url: string; observed: string[]; implemented: string[]; differences: string[] }> = {
  "animate-ui/accordion": {
    url: "https://animate-ui.com/docs/primitives/radix-ui/accordion",
    observed: ["默认首项展开", "点击切换且前一项关闭", "开启动画高度与透明度变化", "Space 关闭及焦点保留"],
    implemented: ["原生 details 单项展开", "高度、透明度、图标状态及减少动态效果"],
    differences: ["独立发布交接场景，采用原生 disclosure 与 260 ms 渐缓 CSS，保留上游公开行为。", "尚未覆盖上游多项模式、框架 API 和其他浏览器的过渡。"],
  },
  "shadcn-ui/checkbox": {
    url: "https://ui.shadcn.com/docs/components/radix/checkbox",
    observed: ["点击切换", "空格取消", "16 px 外框", "150 ms 样式过渡", "禁用示例"],
    implemented: ["原生 Checkbox 的点击和键盘切换", "禁用、说明和状态反馈"],
    differences: ["UI Lab 自行设计邮件场景，使用原生 input、18 px 外框和 160 ms 局部过渡。"],
  },
  "shadcn-ui/breadcrumb": {
    url: "https://ui.shadcn.com/docs/components/radix/breadcrumb",
    observed: ["主页、折叠层级与当前页面", "点击省略触发器出现中间项"],
    implemented: ["原生 details 展开中间路径", "路径选择、当前页语义、Escape 关闭并归焦"],
    differences: ["站内使用文档导航和普通链接，省略列表采用 disclosure 语义。"],
  },
};

function definitionBase(id: string, documentationUrl: string, demoUrl: string | null) {
  return {
    previewId: `preview:${id}`, componentId: id,
    referenceDemoUrl: demoUrl, referenceDocumentationUrl: documentationUrl,
    implementationSkillName: null, implementationSkillPath: null, implementationFiles: [],
    observedStates: [], reproducedBehaviors: [], knownDifferences: [],
    validationStatus: "PENDING" as const, lastVerifiedAt: null,
  };
}

function recreated(id: string, documentationUrl: string, item: Recreation): PreviewDefinition {
  const quality = previewQuality(id, true);
  return {
    ...definitionBase(id, documentationUrl, item.url), ...quality, sourceKind: "UI_LAB_RECREATED",
    implementationSkillName: "frontend-recreation", implementationSkillPath: "~/.codex/skills/frontend-recreation/SKILL.md",
    implementationFiles: [
      `apps/web/src/app/component-preview/implementations/${item.file}.tsx`,
      "apps/web/src/app/component-preview/implementations/curated-motion.module.css",
    ],
    observedStates: item.observed, reproducedBehaviors: item.behaviors, knownDifferences: item.differences,
    validationStatus: quality.qualityLevel >= 2 ? "VERIFIED" : "PENDING", lastVerifiedAt: quality.lastQualityAudit,
  };
}

export function originalPreviewDefinition(id: string): PreviewDefinition | undefined {
  if (!id.startsWith("ui-lab/")) return;
  const slug = id.slice("ui-lab/".length);
  const experiment = findExperiment(slug);
  if (!experiment) return;
  const quality = previewQuality(id, true);
  return {
    ...definitionBase(id, `/experiments/${slug}`, null), ...quality, sourceKind: "UI_LAB_ORIGINAL",
    implementationSkillName: "ui-lab-interaction-design",
    implementationSkillPath: ".agents/skills/ui-lab-interaction-design/SKILL.md",
    implementationFiles: ["apps/web/src/app/experiments/samples.tsx", "apps/web/src/app/experiments/samples.module.css"],
    observedStates: experiment.states, reproducedBehaviors: [experiment.rationale], knownDifferences: [experiment.limitations],
    validationStatus: quality.qualityLevel >= 2 ? "VERIFIED" : "PENDING", lastVerifiedAt: quality.lastQualityAudit,
  };
}

export function publicPreviewDefinition(id: string) {
  const reference = publicReferences.get(id);
  return reference && recreated(id, reference.url, reference);
}

export function previewDefinition(component: Component): PreviewDefinition {
  const item = registryRecreations[component.id];
  if (item && component.license.evidence.length && component.sourceAccess === "metadata-only"
    && (component.id === "motion-primitives/morphing-dialog" || component.demoUrl === item.url)) {
    return recreated(component.id, component.documentationUrl, item);
  }
  const definition = sourceDefinition(component);
  const quality = previewQuality(component.id, definition.sourceKind !== "UNAVAILABLE");
  return {
    ...definition, ...quality, validationStatus: quality.qualityLevel >= 2 ? "VERIFIED" : "PENDING",
    lastVerifiedAt: quality.lastQualityAudit,
  };
}

function sourceDefinition(component: Component): Omit<PreviewDefinition, keyof PreviewQuality> {
  const base = definitionBase(component.id, component.documentationUrl, component.demoUrl);
  const integration = upstreamIntegrations.get(component.id);
  if (integration && component.sourceAccess === "allowed" && component.sourceCommit === integration.commit
    && component.license.id === "MIT" && component.license.status === "OPEN_SOURCE" && component.licenseStatus === "OPEN_SOURCE"
    && component.sourceFiles.length === 1 && component.sourceFiles[0].sha256 === integration.sha256) {
    return { ...base, sourceKind: "UPSTREAM_SOURCE",
      implementationFiles: [`apps/web/src/app/component-preview/upstream/${integration.file}.tsx`,
        `apps/web/src/app/component-preview/upstream/${integration.notice}.LICENSE.txt`],
      validationStatus: "VERIFIED", lastVerifiedAt: "2026-11-23",
      observedStates: integration.states,
      knownDifferences: ["演示内容和主题取自 UI Lab。辅助类名工具和兼容依赖接入本地技术栈。"],
      upstream: { commit: integration.commit, license: component.license.id, files: component.sourceFiles,
        notices: component.license.evidence.filter(({ kind }) => kind === "license-file").map(({ url }) => url) },
    };
  }
  const adapted = adaptedIntegrations[component.id as keyof typeof adaptedIntegrations];
  if (adapted && component.sourceAccess === "allowed" && component.sourceCommit === adapted.commit
    && component.license.id === "MIT" && component.license.status === "OPEN_SOURCE" && component.licenseStatus === "OPEN_SOURCE"
    && component.sourceFiles.length === adapted.hashes.length
    && component.sourceFiles.every(({ sha256 }, index) => sha256 === adapted.hashes[index])) {
    return { ...base, sourceKind: "UI_LAB_ADAPTED", implementationFiles: [...adapted.implementationFiles],
      knownDifferences: [adapted.difference], validationStatus: "VERIFIED",
      upstream: { commit: adapted.commit, license: "MIT", files: component.sourceFiles,
        notices: component.license.evidence.filter(({ kind }) => kind === "license-file").map(({ url }) => url) },
    };
  }
  if (component.id === "shadcn-ui/dialog" && component.demoUrl === "https://ui.shadcn.com/docs/components/radix/dialog") {
    return { ...base, sourceKind: "UI_LAB_RECREATED",
      implementationSkillName: "frontend-recreation", implementationSkillPath: "~/.codex/skills/frontend-recreation/SKILL.md",
      implementationFiles: ["apps/web/src/app/component-preview/implementations/dialog.tsx", "apps/web/src/app/component-preview/implementations/dialog.module.css"],
      observedStates: ["Default", "Hover", "Focus", "Open", "Editing", "Escape", "Close", "Repeat", "Narrow viewport"],
      reproducedBehaviors: ["居中模态面板、背景模糊及短促淡入缩放", "输入框初始聚焦、键盘循环、关闭后归还焦点", "可编辑表单与本地保存反馈"],
      knownDifferences: ["文案、配色与字段内容由 UI Lab 提供。模态语义由浏览器原生 dialog 实现。",
        "进入动画观测约 100 ms。退出时长和缓动为 UI Lab 的设计选择。其余官方演示变体未纳入。",
        "公开对照使用 Chromium 桌面及窄屏触摸模拟。真机与其他浏览器暂待验证。"],
      validationStatus: "VERIFIED", lastVerifiedAt: "2026-11-23",
    };
  }
  if (component.id === "shadcn-ui/sheet" && component.documentationUrl === "https://ui.shadcn.com/docs/components/radix/sheet") {
    return { ...base, sourceKind: "UI_LAB_RECREATED", referenceDemoUrl: component.documentationUrl,
      implementationSkillName: "frontend-recreation", implementationSkillPath: "~/.codex/skills/frontend-recreation/SKILL.md",
      implementationFiles: ["apps/web/src/app/component-preview/implementations/sheet.tsx", "apps/web/src/app/component-preview/implementations/sheet.module.css"],
      observedStates: ["Default", "Click", "Slide in", "Escape", "Focus return", "375px touch"],
      reproducedBehaviors: ["右侧进入的模态面板", "窄屏下按比例留出背景区", "键盘关闭并归还焦点"],
      knownDifferences: ["发布检查内容、样式和初始焦点由 UI Lab 设计。面板使用原生 dialog。",
        "官方演示 Chromium 实测进入动画约 200 ms。站内重新选择 220 ms 和缓动。其他方向及嵌套示例未复刻。",
        "退出参数及真机表现待独立复核。"],
      validationStatus: "PENDING",
    };
  }
  const observedControls = recreatedControls[component.id];
  if (observedControls && component.documentationUrl === observedControls.url) {
    return { ...base, sourceKind: "UI_LAB_RECREATED", referenceDemoUrl: observedControls.url,
      implementationSkillName: "frontend-recreation", implementationSkillPath: "~/.codex/skills/frontend-recreation/SKILL.md",
      implementationFiles: [component.id === "animate-ui/accordion" ? "apps/web/src/app/component-preview/implementations/ecosystem-examples.tsx" : "apps/web/src/app/component-preview/implementations/recreated-controls.tsx", "apps/web/src/app/component-preview/frame.module.css"],
      observedStates: [...observedControls.observed], reproducedBehaviors: [...observedControls.implemented],
      knownDifferences: [...observedControls.differences], validationStatus: "PENDING",
    };
  }
  return { ...base, sourceKind: "UNAVAILABLE", knownDifferences: [
    component.sourceAccess === "allowed"
      ? integration ? "Registry 的固定版本、哈希或授权证据已变化，需要重新审核及导入。" : "已找到可读上游源码，尚未完成组件和依赖的本地预览接入。"
      : component.sourceAccessReason ?? "Registry 当前仅授权元数据。需要核对公开演示。",
    component.demoUrl ? "Registry 已记录公开演示。站内验收和输入状态证据待补充。" : "Registry 未记录独立官方 Demo。可从官方文档补充交互证据。",
  ] };
}
