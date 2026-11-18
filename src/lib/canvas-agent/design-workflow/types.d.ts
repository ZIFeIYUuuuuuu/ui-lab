import type { CoverSpec } from "../cover-director";
import type { CanvasCampaignSlot } from "../native-campaign";
import type { EcommerceSlotResult } from "@/lib/ecommerce/service";
import type { BrandTurnContext } from "../brand-context";
import type { CanvasVideoSettings, VideoShotTiming } from "./video-plan";
import type { ProductionBackground } from "./production-schema";
export declare const DESIGN_STEP_KINDS: readonly ["research", "copy", "visual_plan", "generate", "compose", "quality", "revise", "export"];
export type DesignStepKind = (typeof DESIGN_STEP_KINDS)[number];
export type DesignRunDomain = "canvas" | "clip_center";
export type DesignRunStatus = "awaiting_confirmation" | "confirmed" | "executing" | "awaiting_segment_retry" | "awaiting_image_retry" | "retrying_images" | "awaiting_async" | "completed" | "partial" | "failed" | "superseded";
export type DesignStepStatus = "pending" | "ready" | "running" | "done" | "failed" | "skipped";
export interface DesignPlanShot {
    label: string;
    spec?: string;
    visual?: string;
    narration?: string;
    timing?: VideoShotTiming;
    renderMode?: "still";
    referenceMark?: number;
    /** Resolved by the backend from a canvas mark, never accepted as a tool URL. */
    referenceUrl?: string;
    background?: ProductionBackground;
    transition?: "cut" | "continuous";
}
export type DesignSubjectSource = "reference_image" | "product_library" | "text";
export interface DesignPlanSubject {
    name: string;
    category?: string;
    source: DesignSubjectSource;
    anchor?: string;
    appearance: string[];
    materials: string[];
    colors: string[];
    invariants: string[];
    allowedChanges: string[];
    forbiddenChanges: string[];
}
export interface DesignPlanStep {
    key: string;
    kind: DesignStepKind;
    title: string;
    objective?: string;
    dependencies: string[];
    expectedOutput?: string;
    acceptance: string[];
    sortOrder: number;
}
export interface NativeCanvasExecution {
    actions: {
        name: string;
        args: Record<string, unknown>;
        coverSpec?: CoverSpec;
    }[];
    primary?: string;
    additional: string[];
    /** Approved video subject references; composition-only images are excluded. */
    videoAdditional?: string[];
    imageModel?: string;
    videoModel?: string;
    brandOff?: boolean;
    brand?: BrandTurnContext;
    lookId?: string;
    ecommerceSet?: {
        batchId: string;
        userText: string;
        slots: Pick<EcommerceSlotResult, "index" | "label">[];
        receipts: EcommerceSlotResult[];
    };
}
export interface DesignPlan {
    /** Shared high-level workflow source. Older canvas rows may omit it. */
    domain?: DesignRunDomain;
    /** Domain row that owns the execution, for example a clip execution id. */
    sourceId?: string;
    nativeExecution?: NativeCanvasExecution;
    summary: string;
    shots: DesignPlanShot[];
    video?: CanvasVideoSettings;
    ecommerce?: {
        skillId: string;
        points: string[];
        specs: {
            label: string;
            value: string;
        }[];
        campaign?: CanvasCampaignSlot[];
    };
    subject?: DesignPlanSubject;
    steps: DesignPlanStep[];
    promptVersion: string;
}
export type QualityVerdict = "passed" | "failed" | "review" | "skipped";
export type RepairTarget = "copy" | "text" | "geometry" | "subject" | "composition" | "video" | "quality";
export interface DesignQualitySignal {
    verdict: QualityVerdict;
    hardFailures: string[];
    reviewNotes: string[];
    scores: Record<string, number>;
    thresholds: Record<string, number>;
    repairTargets: RepairTarget[];
    detail: Record<string, unknown>;
}
export interface DesignRunView {
    id: string;
    domain?: DesignRunDomain;
    status: DesignRunStatus;
    planVersion: number;
    iteration: number;
    maxIterations: number;
    modelId?: string | null;
    modelVersion?: string | null;
    promptVersion?: string | null;
    plan: DesignPlan;
    steps: {
        id: string;
        key: string;
        kind: DesignStepKind;
        title: string;
        status: DesignStepStatus;
        dependencies: string[];
        attempts: number;
        expectedOutput?: string | null;
        errorMessage?: string | null;
    }[];
    artifacts: {
        id: string;
        stepId?: string | null;
        kind: string;
        title?: string | null;
        assetId?: string | null;
        version: number;
        qualityStatus?: string | null;
    }[];
    qualityReports: {
        id: string;
        stepId?: string | null;
        artifactId?: string | null;
        verdict: QualityVerdict;
        repairTargets: RepairTarget[];
        createdAt: string;
    }[];
}
