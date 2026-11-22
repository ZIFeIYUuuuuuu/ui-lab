import type { ScanResult, SourceLocation } from "@ui-lab/contracts";
import type { CompatibilityStatus, OriginalRecord } from "./schema.ts";
import { normalize } from "./text.ts";

export const purposes = ["navigation", "information", "controls", "unknown"] as const;
export type Purpose = typeof purposes[number];

export interface Selection {
  componentId: string;
  componentType?: string;
  purpose?: Purpose;
  businessDescription?: string;
}

export interface ProjectEvidence {
  observation: string;
  reference: Pick<SourceLocation, "relativePath" | "source" | "confidence"> & { line?: number; contentHash: string };
}

export interface ProjectContext {
  componentId: string;
  componentName: string;
  componentType: string | null;
  purpose: Purpose;
  purposeBasis: "caller" | "inferred" | "unknown";
  businessDescription: string | null;
  frameworks: string[];
  styling: string[];
  declaredDependencies: { name: string; version?: string }[];
  observedImports: string[];
  observations: ProjectEvidence[];
  inferences: string[];
  unknowns: string[];
}

function reference(location: SourceLocation): ProjectEvidence["reference"] {
  const path = location.relativePath;
  if (!path || path.startsWith("/") || /^[a-z]:/iu.test(path) || path.includes("\\")
    || path.split("/").includes("..") || /[\u0000-\u001f]/u.test(path)) {
    throw new Error("项目报告含无效的相对来源路径");
  }
  return { relativePath: path, line: location.line, contentHash: location.contentHash,
    source: location.source, confidence: location.confidence };
}

export function projectContext(report: ScanResult, selection: Selection): ProjectContext {
  if (report?.schemaVersion !== 1 || !Array.isArray(report.components) || !report.manifest) {
    throw new Error("需要 P1 的 schemaVersion 1 扫描报告");
  }
  const component = report.components.find((item) => item.id === selection.componentId);
  if (!component) throw new Error("扫描报告中找不到选中的组件");
  if (selection.purpose && !purposes.includes(selection.purpose)) throw new Error("未知组件用途");
  const body = [component.name, component.relativePath, ...component.dependencies].join(" ");
  const candidateType = /card/iu.test(body) ? "card" : /drawer/iu.test(component.name) ? "drawer"
    : /dialog/iu.test(component.name) ? "dialog" : /button/iu.test(component.name) ? "button" : null;
  const componentType = selection.componentType ? normalize(selection.componentType) : candidateType;
  const inferredPurpose = /(?:Metric|Stat|Kpi)Card\b/iu.test(component.name) ? "information"
    : /(?:ProjectLink|Navigation|Shortcut)Card\b/iu.test(component.name) ? "navigation"
      : /PreviewCard\b/iu.test(component.name) ? "controls" : "unknown";
  const purpose = selection.purpose ?? inferredPurpose;
  const usageRoutes = [...new Set(component.usages.flatMap(({ routes }) => routes))].slice(0, 12);
  const observations: ProjectEvidence[] = [
    { observation: `扫描发现 ${component.name}，静态引用 ${component.usageCount} 处`, reference: reference(component) },
    { observation: `项目声明技术栈：${[...report.manifest.frameworks, ...report.manifest.styling].join("、") || "未发现"}`,
      reference: reference(report.manifest) },
    ...component.usages.slice(0, 3).map((item) => ({
      observation: item.routes.length ? `引用关联路由：${item.routes.join("、")}` : "扫描记录到组件引用", reference: reference(item),
    })),
  ];
  return {
    componentId: component.id, componentName: component.name, componentType, purpose,
    purposeBasis: selection.purpose ? "caller" : inferredPurpose === "unknown" ? "unknown" : "inferred",
    businessDescription: selection.businessDescription?.trim().slice(0, 600) || null,
    frameworks: report.manifest.frameworks, styling: report.manifest.styling,
    declaredDependencies: report.manifest.dependencies.map(({ name, version }) => ({ name, version })),
    observedImports: component.dependencies,
    observations,
    inferences: [
      ...(candidateType && !selection.componentType ? [`按组件名和静态导入推断为 ${candidateType}`] : []),
      ...(!selection.purpose && inferredPurpose !== "unknown" ? [`按组件名推断用途为 ${inferredPurpose}，需要核对实际交互`] : []),
      ...(usageRoutes.length ? [`静态调用图关联 ${usageRoutes.join("、")}，动态路由与渲染分支需实测`] : []),
    ],
    unknowns: [
      "P1 记录项目声明范围，实际安装版本与运行行为未验证",
      ...(selection.purpose ? [] : ["组件容器是否可点击、交互组边界与操作频次需要确认"]),
      ...(report.warnings.length ? [`扫描报告有 ${report.warnings.length} 条警告，画像可能不完整`] : []),
    ],
  };
}

export type DependencyObservation = {
  name: string;
  status: "declared" | "observed-import" | "not-observed" | "local-upstream";
  declaredRange?: string;
  upstreamLicenseEvidenceVersion?: string;
};

export type ProjectCompatibility = {
  status: CompatibilityStatus;
  reasons: string[];
  dependencies?: DependencyObservation[];
};

const pointerEffects = new Set(["mouse-tracking", "cursor-follow", "spotlight"]);

export function checkProjectCompatibility(original: OriginalRecord | undefined, context?: ProjectContext): ProjectCompatibility {
  if (!original || original.kind !== "component") return { status: "not-applicable", reasons: [] };
  const component = original.value;
  if (!context) return { status: "unknown", reasons: ["尚无项目画像"] };
  const projectFrameworks = new Set(context.frameworks.map(normalize));
  if (["next.js", "remix", "react router"].some((framework) => projectFrameworks.has(framework))) projectFrameworks.add("react");
  const declaredFramework = normalize(component.framework);
  const hasFramework = projectFrameworks.has(declaredFramework);
  const knownRenderers = ["react", "vue", "svelte", "nuxt", "sveltekit"];
  const dependencies: DependencyObservation[] = component.dependencies.map((dependency) => {
    const declared = context.declaredDependencies.find(({ name }) => name === dependency.name);
    return {
      name: dependency.name,
      status: dependency.kind === "local" ? "local-upstream" : declared ? "declared"
        : context.observedImports.includes(dependency.name) ? "observed-import" : "not-observed",
      declaredRange: declared?.version,
      upstreamLicenseEvidenceVersion: dependency.evidenceVersion,
    };
  });
  const report = (status: CompatibilityStatus, reasons: string[]) => ({ status, reasons, dependencies });
  if (component.sourceAccess !== "allowed") return report("conflict", ["Registry 仅允许元数据，当前实现不可作为源码替换"]);
  if (!hasFramework && knownRenderers.some((renderer) => projectFrameworks.has(renderer))) {
    return report("conflict", [`项目已知渲染栈与 ${component.framework} 不匹配`]);
  }
  const hasPointerEffect = [...component.capabilities, ...component.interactionTags, ...component.visualTags].some((tag) => pointerEffects.has(tag));
  if (context.componentType === "card" && ["information", "controls"].includes(context.purpose)
    && context.purposeBasis === "caller" && hasPointerEffect) {
    return report("conflict", ["整卡指针跟随会给只读或含独立控件的容器增加交互暗示"]);
  }
  const styles = new Set(context.styling.map(normalize));
  const needsStyling = component.styling.filter((style) => normalize(style) !== "unstyled" && !styles.has(normalize(style)));
  const adaptations = [
    ...(dependencies.some(({ status }) => status === "local-upstream") ? ["迁移前核对上游本地辅助模块与项目中的等价实现"] : []),
    ...dependencies.filter(({ status }) => status === "not-observed").map(({ name }) => `报告未观察到 ${name}，核对是否需新增依赖`),
    ...needsStyling.map((style) => `需确认样式能力或改写：${style}`),
  ];
  const facts = [
    ...(hasFramework ? [`扫描技术栈包含 ${component.framework}`] : ["扫描报告无法确认渲染框架"]),
    ...(dependencies.some(({ declaredRange }) => declaredRange !== undefined) ? ["依赖清单只有声明范围，版本尚待运行验证"] : []),
  ];
  if (!hasFramework) return report("unknown", [...facts, ...adaptations]);
  if (adaptations.length) return report("adaptation", [...facts, ...adaptations]);
  return report("met", [...facts, "已知框架、样式和依赖声明可对齐"]);
}
