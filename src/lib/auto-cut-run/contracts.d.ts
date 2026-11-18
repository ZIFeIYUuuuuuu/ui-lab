import type { EditingWorkflowMode } from "@/lib/editing-workflow/contracts";
import type { SecondPassExecutionPlan } from "@/lib/second-pass-analysis/execution-plan";
import type { AudioIndexRunSnapshot } from "./audio-evidence-dependency";
export declare const AUTO_CUT_RUN_STATUSES: readonly ["queued", "running", "awaiting_user_selection", "succeeded", "failed", "blocked", "retryable_failed"];
export type AutoCutRunStatus = typeof AUTO_CUT_RUN_STATUSES[number];
export declare const AUTO_CUT_STAGES: readonly ["queued", "source_media", "analysis_proxy", "audio_index", "visual_inventory", "candidate_selection", "second_pass_analysis", "script_matching", "evidence", "assembly", "awaiting_user_selection", "timeline", "render", "completed"];
export type AutoCutStage = typeof AUTO_CUT_STAGES[number];
export type AutoCutStageStatus = Readonly<{
    status: string;
    detail?: string | null;
}>;
export type AutoCutStageAttempt = Readonly<{
    attempt: number;
    startedAt: string;
    finishedAt: string | null;
    durationMs: number;
    status: AutoCutStageTiming["status"];
    detail?: string | null;
}>;
export type SubtitleFxRunStatus = Readonly<{
    status: "pending" | "skipped" | "ready" | "blocked";
    cueCount: number;
    transitionCount: number;
}>;
export type AutoCutStageTiming = Readonly<{
    startedAt: string;
    finishedAt: string | null;
    durationMs: number;
    status: "running" | "waiting" | "succeeded" | "failed" | "blocked" | "retryable_failed" | "skipped" | "awaiting_user_selection";
    detail?: string | null;
    /** Every coordinator lease attempt is retained so retries cannot erase elapsed time. */
    attempts?: readonly AutoCutStageAttempt[];
}>;
export type AutoCutUnmatchedRequirement = Readonly<{
    requirementId: string;
    scriptQuote: string;
    reason: string;
}>;
/** Sanitized candidate-selection checkpoint data safe for status/preview APIs. */
export type AutoCutSecondPassSelection = Readonly<{
    selectedSourceMediaIds: readonly string[];
    candidateEdges: readonly Readonly<{
        requirementId: string;
        visualInventorySpanId: string;
        sourceMediaId: string;
        analysisWindowId: string;
        sourceHash: string;
        proxySha256: string;
    }>[];
    unmatchedRequirements: readonly AutoCutUnmatchedRequirement[];
}>;
/**
 * A digest-only view of one provider/local audio-index attempt.
 *
 * This is deliberately a separate DTO from the immutable decision-time
 * `AudioIndexRunSnapshot`.  The latter records what the coordinator observed;
 * this view is live operational detail for the Run page.  It must never grow
 * to include provider response bodies, error messages, source hashes, model
 * prompts, or credentials.
 */
export type AutoCutAudioIndexAttempt = Readonly<{
    jobAttempt: number;
    status: string;
    retryable: boolean;
    taskId: string | null;
    providerRequestId: string | null;
    responseSha256: string | null;
    errorCode: string | null;
    startedAt: string;
    completedAt: string | null;
}>;
/**
 * Live, ownership-scoped audio job detail exposed by an AutoCutRun status
 * response.  `nextAttemptAt` belongs to the schedulable job (not an attempt
 * ledger row), so it is intentionally kept beside `attempts`.
 */
export type AutoCutAudioIndexJob = Readonly<{
    id: string;
    sourceMediaId: string;
    status: string;
    stage: string;
    attemptCount: number;
    nextAttemptAt: string | null;
    attempts: readonly AutoCutAudioIndexAttempt[];
}>;
export type AutoCutRunSnapshot = Readonly<{
    id: string;
    projectId: string;
    workflowMode: EditingWorkflowMode;
    workflowVersion: string;
    storySpecId: string;
    status: AutoCutRunStatus | string;
    currentStage: AutoCutStage | string;
    attemptCount: number;
    /** Persisted Run-wide provider budget and live reservation counters. */
    providerCallBudget?: number;
    providerCallsReserved?: number;
    providerCallsActual?: number;
    sourceMediaIds: readonly string[];
    mediaIndexJobIds: readonly string[];
    analysisProxyJobIds: readonly string[];
    audioIndexJobIds: readonly string[];
    /** Live, digest-only attempt summaries for the Run's bound audio jobs. */
    audioIndexJobs?: readonly AutoCutAudioIndexJob[];
    /** Captured at the candidate/evidence decision point; null for legacy Runs. */
    audioIndexSnapshot?: AudioIndexRunSnapshot | null;
    visualInventoryJobIds: readonly string[];
    secondPassJobIds: readonly string[];
    secondPassEnabled: boolean;
    /** True only after the user explicitly accepts an incomplete candidate draft. */
    partialSelectionApproved?: boolean;
    /** True only after the user confirms a complete candidate AssemblyRevision. */
    candidateSelectionApproved?: boolean;
    /** Sanitized persisted selector output; provider recall audits stay private. */
    secondPassSelection?: AutoCutSecondPassSelection | null;
    secondPassUnmatchedRequirements: readonly AutoCutUnmatchedRequirement[];
    secondPassPlan?: SecondPassExecutionPlan | null;
    modelWork?: Readonly<{
        visualInventory: AutoCutModelWorkSummary;
        secondPassAnalysis: AutoCutModelWorkSummary;
    }>;
    assetGroundingSnapshotSha256: string | null;
    assetScopeMode?: "explicit" | "legacy_project" | string;
    assetProfileIds: readonly string[];
    confirmedAssetSourceMediaIds: readonly string[];
    evidenceJobIds: readonly string[];
    assemblyRevisionId: string | null;
    baseTimelineRevisionId: string | null;
    baseTimelineDocumentSha256: string | null;
    baseTimelineCatalogSha256: string | null;
    timelineRevisionId: string | null;
    renderJobId: string | null;
    failureCode: string | null;
    failureMessage: string | null;
    stageStatuses: Readonly<Record<string, AutoCutStageStatus>>;
    stageTimings: Readonly<Record<string, AutoCutStageTiming>>;
    subtitleFx?: SubtitleFxRunStatus;
    createdAt: string;
    updatedAt: string;
}>;
export type AutoCutModelWorkSummary = Readonly<{
    mode: "not_started" | "new" | "reused" | "mixed";
    newJobCount: number;
    reusedJobCount: number;
    totalJobCount: number;
}>;
export declare function createAutoCutRequestDigest(input: Readonly<{
    projectId: string;
    userId: string;
    workflowMode?: EditingWorkflowMode;
    workflowVersion?: string;
    sourceMediaIds: readonly string[];
    storySpecId: string;
    idempotencyKey: string;
    sourceContentHashes?: readonly Readonly<{
        id: string;
        sha256: string;
    }>[];
    storySpecContentSha256?: string;
    assetGroundingSnapshotSha256?: string | null;
    baseTimeline?: Readonly<{
        id: string | null;
        documentSha256: string | null;
        catalogSha256: string | null;
    }>;
}>): string;
export declare function parseIdList(value: string | null | undefined): string[];
export declare function stringifyIdList(value: readonly string[]): string;
export declare function parseAutoCutStageTimings(value: string | null | undefined, now?: Date): Record<string, AutoCutStageTiming>;
export declare function stringifyAutoCutStageTimings(timings: Readonly<Record<string, AutoCutStageTiming>>): string;
export declare function isTerminalAutoCutStatus(status: string): boolean;
export type AutoCutFailureStatus = "blocked" | "failed" | "retryable_failed";
export declare class AutoCutStageError extends Error {
    readonly status: AutoCutFailureStatus;
    readonly code: string;
    constructor(status: AutoCutFailureStatus, code: string, message: string);
}
export declare function classifyAutoCutError(error: unknown): Readonly<{
    status: "blocked" | "failed" | "retryable_failed";
    code: string;
    message: string;
}>;
