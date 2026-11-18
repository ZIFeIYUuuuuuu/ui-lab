export declare const ADAPTIVE_SECOND_PASS_VERSION: "adaptive-top1-top2-top3-v1";
export declare const ADAPTIVE_SECOND_PASS_MAX_RANK: 3;
export type AdaptiveCandidateEdge = Readonly<{
    requirementId: string;
    analysisWindowId: string;
    /** Backend-assigned first-pass rank. Missing legacy rows are normalized by input order. */
    candidateRank?: number;
}>;
export type AdaptiveVerificationState = Readonly<{
    version: typeof ADAPTIVE_SECOND_PASS_VERSION;
    maxRank: typeof ADAPTIVE_SECOND_PASS_MAX_RANK;
    rankByRequirement: Readonly<Record<string, 1 | 2 | 3>>;
}>;
export type AdaptiveVerificationSlice = Readonly<{
    state: AdaptiveVerificationState;
    activeEdges: readonly AdaptiveCandidateEdge[];
    activeWindowIds: readonly string[];
    deferredWindowIds: readonly string[];
}>;
export declare function createAdaptiveVerificationState(requirementIds: readonly string[], initialRank?: 1 | 2 | 3): AdaptiveVerificationState;
/**
 * Select the current deep-verification frontier. A window shared by several
 * requirements is analyzed once and reused by every requirement that names
 * it. Mandatory asset windows are kept outside this requirement frontier.
 */
export declare function adaptiveVerificationSlice(input: Readonly<{
    edges: readonly AdaptiveCandidateEdge[];
    state: AdaptiveVerificationState;
    mandatoryWindowIds?: readonly string[];
}>): AdaptiveVerificationSlice;
/**
 * Expand only requirements that have no final accepted match in the current
 * frontier. The caller supplies unmatched/uncertain requirement IDs from the
 * deep matcher; accepted requirements are not rechecked at a lower priority.
 */
export declare function expandAdaptiveVerification(input: Readonly<{
    state: AdaptiveVerificationState;
    edges: readonly AdaptiveCandidateEdge[];
    unresolvedRequirementIds: readonly string[];
}>): Readonly<{
    changed: boolean;
    state: AdaptiveVerificationState;
}>;
/**
 * Convert the adaptive frontier into a terminal decision for the coordinator.
 * An unchanged frontier is not success when requirements remain unresolved:
 * it means every available rank has been tried (or no ranked edge exists), so
 * downstream Assembly must stay closed.
 */
export declare function resolveAdaptiveVerificationProgress(input: Readonly<{
    state: AdaptiveVerificationState | null;
    edges: readonly AdaptiveCandidateEdge[];
    unresolvedRequirementIds: readonly string[];
}>): Readonly<{
    status: "complete";
    unresolvedRequirementIds: readonly string[];
} | {
    status: "expand";
    unresolvedRequirementIds: readonly string[];
    state: AdaptiveVerificationState;
} | {
    status: "blocked";
    unresolvedRequirementIds: readonly string[];
}>;
/**
 * Advancing the persisted rank is valid only when at least one newly exposed
 * window for each unresolved requirement actually survived execution-plan
 * budgeting. Otherwise the next matcher pass would recheck the old frontier
 * and eventually claim Top3 exhaustion without ever analyzing Top2/Top3.
 */
export declare function missingAdaptiveExpansionRequirements(input: Readonly<{
    previousState: AdaptiveVerificationState;
    nextState: AdaptiveVerificationState;
    edges: readonly AdaptiveCandidateEdge[];
    unresolvedRequirementIds: readonly string[];
    selectedWindowIds: readonly string[];
}>): readonly string[];
export declare function assertAdaptiveState(state: AdaptiveVerificationState): void;
