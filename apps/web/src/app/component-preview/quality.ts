import manifest from "./quality-evidence.json";

export type PreviewQuality = {
  qualityLevel: 0 | 1 | 2 | 3;
  visualQuality: string;
  interactionQuality: string;
  motionQuality: string;
  accessibilityStatus: "pending" | "verified";
  responsiveStatus: "pending" | "verified";
  verifiedBehaviors: readonly string[];
  missingBehaviors: readonly string[];
  qualityEvidence: readonly string[];
  lastQualityAudit: string | null;
};

export function initialPreviewQuality(available: boolean): PreviewQuality {
  return {
    qualityLevel: available ? 1 : 0,
    visualQuality: available ? "基础场景" : "待接入",
    interactionQuality: "逐项验收待补充",
    motionQuality: "逐项验收待补充",
    accessibilityStatus: "pending",
    responsiveStatus: "pending",
    verifiedBehaviors: [],
    missingBehaviors: available ? ["专用场景的浏览器验收"] : ["可运行的站内实现"],
    qualityEvidence: [],
    lastQualityAudit: null,
  };
}

type BrowserEvidence = {
  level: number;
  behaviors: string[];
  accessibility: boolean;
  tests: string[];
  narrowViewport: string | null;
};

const evidence: Readonly<Record<string, BrowserEvidence>> = manifest.results;

export function previewQuality(componentId: string, available: boolean): PreviewQuality {
  const result = evidence[componentId];
  if (!available || !result || !result.tests.length || !result.behaviors.length) return initialPreviewQuality(available);
  const hasMotionEvidence = result.level === 3;
  return {
    qualityLevel: hasMotionEvidence ? 3 : 2,
    visualQuality: hasMotionEvidence ? "已验证专用动效场景" : "已验证专用交互场景",
    interactionQuality: result.behaviors.join("；"),
    motionQuality: hasMotionEvidence ? result.behaviors.join("；") : "见已验证行为",
    accessibilityStatus: result.accessibility ? "verified" : "pending",
    responsiveStatus: result.narrowViewport ? "verified" : "pending",
    verifiedBehaviors: result.behaviors,
    missingBehaviors: ["真机与其他浏览器", ...(!result.accessibility ? ["逐项键盘与无障碍复核"] : [])],
    qualityEvidence: result.narrowViewport ? [...result.tests, result.narrowViewport] : result.tests,
    lastQualityAudit: manifest.checkedAt,
  };
}
