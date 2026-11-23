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
