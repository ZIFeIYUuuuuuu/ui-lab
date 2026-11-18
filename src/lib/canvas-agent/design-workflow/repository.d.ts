import type { DesignPlanContext } from "./subject";
import type { DesignPlan, DesignQualitySignal, DesignRunView } from "./types";
export declare function createDesignRunFromPlan(input: {
    projectId: string;
    canvasId: string;
    conversationId?: string;
    userId?: string;
    args: Record<string, unknown>;
    context?: DesignPlanContext;
    modelId?: string;
    /** Scope native DSH plans to the immutable owner and conversation. */
    scopedRegistration?: boolean;
    nativeExecution?: DesignPlan["nativeExecution"];
    /** Consume an exact finished source once when registering a confirmed-subset retry. */
    ecommerceRetrySource?: {
        runId: string;
        planVersion: number;
    };
    legacyDraftSource?: {
        runId: string;
        planVersion: number;
    };
}): Promise<{
    id: string;
    plan: DesignPlan;
} | null>;
export declare function readRegisteredCanvasPlan(canvasId: string, conversationId: string | undefined, designRunId: string, forRevision?: boolean): Promise<DesignPlan | null>;
export declare function activateDesignRun(input: {
    canvasId: string;
    conversationId?: string;
    requireAvailable: true;
    designRunId?: string;
    resumeProductionFingerprint?: string;
}): Promise<string | null | false>;
export declare function activateDesignRun(input: {
    canvasId: string;
    conversationId?: string;
    requireAvailable?: false;
}): Promise<string | null>;
export declare function recordDesignArtifact(input: {
    runId: string;
    kind?: string;
    title?: string | null;
    assetId?: string | null;
    provider?: string | null;
    modelId?: string | null;
    metadata?: Record<string, unknown>;
}): Promise<string | null>;
export declare function recordDesignQuality(input: {
    runId: string;
    step?: string;
    detail?: string;
    status?: string;
    result?: Record<string, unknown>;
    hardFailures?: string[];
}): Promise<string | null>;
export declare function completeDesignRun(input: {
    runId: string;
    imageCount: number;
    textCount: number;
    videoPending: boolean;
    lastToolError?: string;
    awaitingConfirmation: boolean;
}): Promise<void>;
export declare function getLatestDesignRunView(canvasId: string): Promise<DesignRunView | null>;
export declare function qualitySignalFromToolResult(status: string, result: Record<string, unknown>): DesignQualitySignal;
