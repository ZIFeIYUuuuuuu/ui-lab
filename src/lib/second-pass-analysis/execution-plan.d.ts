import { type AssetGroundingSnapshot } from "@/lib/asset-grounding/contracts";
import { type AdaptiveCandidateEdge, type AdaptiveVerificationState } from "./adaptive-verification";
export declare const SECOND_PASS_EXECUTION_PLAN_VERSION = "second-pass-execution-plan-v8-retained-adaptive-frontier";
export declare const SECOND_PASS_ESTIMATE_MODE: "worst_case_provider_retries";
/** An unlinked asset is a useful prior, but not a reason to deep-scan a whole project. */
export declare const MAX_UNLINKED_ASSET_WINDOWS_PER_PROFILE = 1;
export type SecondPassBudget = Readonly<{
    maxSelectionProviderCalls: number;
    maxAnalysisWindows: number;
    maxProviderCalls: number;
    maxAssetComparisons: number;
    maxBillableVideoSeconds: number;
    maxElapsedMs: number;
    maxSelectedAssetProfiles: number;
    maxConfirmedAssetLinks: number;
    maxLinksPerAsset: number;
}>;
export type SecondPassExecutionPlan = Readonly<{
    version: typeof SECOND_PASS_EXECUTION_PLAN_VERSION;
    selectionInputHash: string;
    analysisWindowIds: readonly string[];
    /** Successful detail windows reused without another visual provider call. */
    reusedAnalysisWindowIds: readonly string[];
    sourceMediaIds: readonly string[];
    assetProfileIds: readonly string[];
    /** Asset profiles intentionally deferred from this deep-analysis plan. */
    deferredAssetProfileIds: readonly string[];
    /** Candidate windows retained for preview but not scheduled for deep analysis. */
    deferredAnalysisWindowIds: readonly string[];
    /** Requirement-level frontier for adaptive Top1 -> Top2 -> Top3 verification. */
    adaptiveVerification: AdaptiveVerificationState | null;
    assetScope: Readonly<{
        status: "within_budget" | "deferred";
        /** Counts are identity-level; raw profile rows remain in the snapshot. */
        identityCount: number;
        duplicateProfileCount: number;
        selectedProfileCount: number;
        deferredProfileCount: number;
        reason: string | null;
    }>;
    /** The exact asset profiles that the detail worker may compare per window. */
    assetProfilesByWindow: Readonly<Record<string, readonly string[]>>;
    budget: SecondPassBudget;
    estimates: Readonly<{
        /** This plan deliberately records a provider/retry worst-case upper bound. */
        estimateMode: typeof SECOND_PASS_ESTIMATE_MODE;
        analysisWindows: number;
        providerCalls: number;
        assetComparisons: number;
        billableVideoSeconds: number;
        maximumElapsedMs: number;
    }>;
    contentSha256: string;
}>;
type PlannedWindow = Readonly<{
    id: string;
    sourceMediaId: string;
    mappingJson?: string | null;
    /** First-pass confidence used to prioritize deep analysis windows. */
    candidateRelevance?: number;
    /** Local first-pass relevance score for each unlinked asset profile. */
    assetRelevance?: Readonly<Record<string, number>>;
}>;
export declare function assertRunAssetScopeSafe(snapshot: AssetGroundingSnapshot | null, budget: SecondPassBudget): void;
/**
 * Candidate recall may inspect a large user asset library. Only provenance
 * violations are hard failures at this seam; quantity belongs to the deep
 * verification budget and is handled by createSecondPassExecutionPlan.
 */
export declare function assertAssetGroundingIntegrity(snapshot: AssetGroundingSnapshot | null): void;
export declare function createSecondPassExecutionPlan(input: Readonly<{
    selectionInputHash: string;
    candidateWindowIds: readonly string[];
    windows: readonly PlannedWindow[];
    snapshot: AssetGroundingSnapshot | null;
    /** Confirmed asset sources whose reference evidence must be generated even
     * when the selector did not choose one of their spans. */
    requiredAssetSourceMediaIds?: readonly string[];
    /** Candidate edges are optional for legacy callers; new short-drama runs pass them. */
    candidateEdges?: readonly AdaptiveCandidateEdge[];
    /** Persisted adaptive frontier used when a previous tier was inconclusive. */
    adaptiveRankByRequirement?: Readonly<Record<string, 1 | 2 | 3>>;
    /** Durable successful windows from the preceding adaptive frontier. */
    reusableAnalysisWindowIds?: readonly string[];
    budget: SecondPassBudget;
}>): SecondPassExecutionPlan;
/**
 * Return the profile-count lower bound for the worker's bounded batches.
 * Reference byte sizes are resolved only by the worker; its byte-cap splitter
 * can still create additional batches, which is handled by the run's hard
 * provider budget and the worker attempt cap.
 */
export declare function estimateAssetVerificationBatches(profileCount: number): number;
/**
 * Estimate only the provider upper bound for the windows that still need a
 * worker attempt.  The persisted plan keeps the full-run estimate for the
 * audit trail, but a resumed run must subtract durable successful snapshots
 * before reserving budget.
 */
export declare function estimateSecondPassProviderCallsForWindows(input: Readonly<{
    plan: Pick<SecondPassExecutionPlan, "analysisWindowIds" | "assetProfilesByWindow">;
    pendingWindowIds: readonly string[];
}>): number;
/**
 * Keep a usable successful subset when adaptive expansion discovers windows
 * that cannot be afforded by the remaining Run budget. The dropped windows
 * stay explicit in deferredAnalysisWindowIds and adaptive verification is
 * closed for this bounded attempt, so the coordinator cannot spin forever on
 * the same cache miss.
 */
export declare function narrowSecondPassExecutionPlan(plan: SecondPassExecutionPlan, availableWindowIds: readonly string[]): {
    contentSha256: any;
    analysisWindowIds: string[];
    reusedAnalysisWindowIds: string[];
    sourceMediaIds: string[];
    deferredAnalysisWindowIds: string[];
    adaptiveVerification: null;
    assetProfileIds: string[];
    deferredAssetProfileIds: string[];
    assetScope: {
        status: "within_budget" | "deferred";
        selectedProfileCount: number;
        deferredProfileCount: number;
        reason: string;
        identityCount: number;
        duplicateProfileCount: number;
    };
    assetProfilesByWindow: {
        [k: string]: readonly string[];
    };
    estimates: {
        readonly analysisWindows: number;
        readonly providerCalls: number;
        readonly assetComparisons: number;
        readonly billableVideoSeconds: number;
        readonly estimateMode: typeof SECOND_PASS_ESTIMATE_MODE;
        readonly maximumElapsedMs: number;
    };
    version: typeof SECOND_PASS_EXECUTION_PLAN_VERSION;
    selectionInputHash: string;
    budget: SecondPassBudget;
};
export declare function parseSecondPassExecutionPlan(value: string | null | undefined): SecondPassExecutionPlan | null;
export declare function secondPassBudgetWithinProviderCalls(budget: SecondPassBudget, availableProviderCalls: number): SecondPassBudget;
export {};
