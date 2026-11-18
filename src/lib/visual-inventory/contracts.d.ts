import { z } from "zod";
export declare const OVERVIEW_PROFILES: readonly ["overview_fast", "overview_balanced", "overview_detail"];
export type OverviewProfile = (typeof OVERVIEW_PROFILES)[number];
export type OverviewSampling = Readonly<{
    fps: number;
    maxFrames: number;
}>;
/**
 * A persisted inventory can only be reused when it was produced under this
 * exact observable-data contract.  The prompt/schema pair is not cosmetic:
 * v3 added bounded direct facial and interaction cues, so accepting a v2
 * snapshot as v3 would turn an absence of data into a false negative.
 */
export declare const VISUAL_INVENTORY_PROMPT_VERSION = "visual-inventory-overview-v13-direct-cues";
export declare const VISUAL_INVENTORY_SCHEMA_VERSION = "visual-inventory-span-v3-direct-cues";
export declare const DEFAULT_VISUAL_INVENTORY_MODEL_VERSION = "qwen3.6-plus";
/**
 * A single overview_detail job may be claimed at most this many times.  Keep
 * the queue retry cap in the same contract as the execution planner so the
 * planner cannot silently understate the provider upper bound.
 */
export declare const VISUAL_INVENTORY_MAX_JOB_ATTEMPTS = 3;
/**
 * The overview adapter permits one initial request and controlled repair /
 * fallback requests up to this limit for each claimed job attempt.
 */
export declare const VISUAL_INVENTORY_MAX_PROVIDER_REQUESTS = 3;
export type VisualInventoryContract = Readonly<{
    profile: OverviewProfile;
    modelVersion: string;
    promptVersion: string;
    schemaVersion: string;
    samplingJson: string;
    cloudAnalysisDisabled: boolean;
}>;
export type VisualInventoryFailureStage = "transport" | "http_status" | "partial_response" | "outer_envelope" | "content" | "inner_json" | "schema" | "observable_policy" | "repair" | null;
export type VisualInventoryContentType = "string" | "array" | "missing" | "unknown" | null;
export type VisualInventoryAttemptAudit = Readonly<{
    jobId: string;
    attempt: number;
    requestKind: "initial" | "repair" | "fallback";
    model: string;
    promptVersion: string;
    schemaVersion: string;
    httpStatus: number | null;
    providerRequestId: string | null;
    finishReason: string | null;
    responseContentType: string | null;
    responseLength: number;
    responseSha256: string;
    responseSummary: string;
    outerEnvelopeValid: boolean;
    choicesPresent: boolean;
    contentType: VisualInventoryContentType;
    innerJsonValid: boolean;
    schemaFailurePath: string | null;
    observableRule: string | null;
    reasoningContentPresent: boolean;
    latencyMs: number;
    retryable: boolean;
    failureStage: VisualInventoryFailureStage;
}>;
export declare function isOverviewProfile(value: unknown): value is OverviewProfile;
export declare function resolveOverviewProfile(value: unknown): OverviewProfile;
export declare function overviewSampling(profile: OverviewProfile): OverviewSampling;
export declare function currentVisualInventoryContract(profile: OverviewProfile, input?: Readonly<{
    modelVersion?: string;
    cloudAnalysisDisabled?: boolean;
}>): VisualInventoryContract;
export declare function isVisualInventoryContractCompatible(actual: Readonly<{
    profile: string;
    modelVersion: string;
    promptVersion: string;
    schemaVersion: string;
    samplingJson: string;
    cloudAnalysisDisabled: boolean;
}>, expected: VisualInventoryContract): boolean;
export declare const OBSERVABLE_FACIAL_CUES: readonly ["smile", "frown", "tears_visible"];
export declare const OBSERVABLE_INTERACTION_CUES: readonly ["turn_toward_other", "alternating_mouth_movement", "head_nod", "gesture_exchange"];
export type ObservableFacialCue = (typeof OBSERVABLE_FACIAL_CUES)[number];
export type ObservableInteractionCue = (typeof OBSERVABLE_INTERACTION_CUES)[number];
export declare const visualInventoryObservationSchema: any;
export type VisualInventoryObservation = Readonly<z.infer<typeof visualInventoryObservationSchema>>;
export type VisualInventoryObservationProvenance = Readonly<{
    kind: "local_policy_normalized";
    observationRef: string;
    providerResponseRef: string;
    policyVersion: string;
    removedFields: readonly string[];
}>;
export declare function parseVisualInventoryResponse(value: unknown): VisualInventoryObservation;
export type VisualInventoryAdapterRequest = Readonly<{
    jobId: string;
    analysisWindowId: string;
    sourceMediaId: string;
    profile: OverviewProfile;
    modelVersion: string;
    promptVersion: string;
    schemaVersion: string;
    sampling: OverviewSampling;
    proxyPath?: string;
    proxyUrl?: string;
    proxyExpiresAt?: string;
    proxySha256: string;
    sourceInPts: bigint;
    sourceOutPts: bigint;
    mapping: unknown;
}>;
export type VisualInventoryAdapterResult = Readonly<{
    observation: VisualInventoryObservation;
    rawResponseRef: string;
    observationRef: string;
    observationProvenance: VisualInventoryObservationProvenance;
    attempts: readonly VisualInventoryAttemptAudit[];
}>;
export type VisualInventoryAdapter = Readonly<{
    analyze(input: VisualInventoryAdapterRequest): Promise<VisualInventoryAdapterResult>;
}>;
export type VisualInventoryFailureCode = "invalid_json" | "non_observable_inference" | "partial_response" | "timeout" | "rate_limited" | "proxy_download_failed" | "proxy_hash_mismatch" | "analysis_window_missing" | "pts_mapping_invalid" | "cloud_analysis_disabled" | "source_content_changed" | "audio_leakage" | "provider_server_error" | "asset_reference_invalid" | "asset_verification_failed" | "adapter_failed";
export declare class VisualInventoryError extends Error {
    readonly code: VisualInventoryFailureCode;
    readonly retryable: boolean;
    readonly attempts: readonly VisualInventoryAttemptAudit[];
    readonly failureStage: VisualInventoryFailureStage;
    readonly schemaFailurePath: string | null;
    readonly observableRule: string | null;
    readonly innerJsonValid: boolean | null;
    constructor(code: VisualInventoryFailureCode, message?: string, retryable?: boolean, details?: Readonly<{
        attempts?: readonly VisualInventoryAttemptAudit[];
        failureStage?: VisualInventoryFailureStage;
        schemaFailurePath?: string | null;
        observableRule?: string | null;
        innerJsonValid?: boolean | null;
    }>);
    withAttempts(attempts: readonly VisualInventoryAttemptAudit[]): VisualInventoryError;
}
export declare function normalizeJsonText(value: string): string;
