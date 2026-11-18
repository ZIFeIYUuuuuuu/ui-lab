/**
 * Deterministic quality gate for the table-tennis Skill.
 *
 * The vision/model stage is responsible for observing facts (for example
 * "the return went into the net") and assigning a confidence.  This module
 * deliberately does not inspect pixels and does not trust a model-authored
 * `score` as a verdict.  It turns those facts into a stable product decision
 * that can be replayed during selection, rendering and review.
 */
export declare const TABLE_TENNIS_POINT_OUTCOMES: readonly ["winner", "forced_error", "unforced_error", "net", "out", "missed_return", "double_bounce", "serve_fault", "unknown"];
export type TableTennisPointOutcome = typeof TABLE_TENNIS_POINT_OUTCOMES[number];
export type TableTennisFinalShotQuality = "good" | "bad" | "uncertain";
export type TableTennisRallyQuality = "highlight" | "ordinary" | "poor" | "uncertain";
export type TableTennisEvidenceSource = "court" | "trajectory" | "contact" | "scoreboard" | "audio" | "outcome";
/**
 * Evidence emitted by the vision/indexing stages.  `outcome` is accepted as a
 * structured observation (for example scoreboard OCR or a verified rally
 * endpoint), but a caller can mark it `modelOnly` when it is only a language
 * label.  In that case it can never promote a rally by itself.
 */
export type TableTennisEvidence = Readonly<{
    trajectoryConfidence?: number | null;
    contactConfidence?: number | null;
    scoreboardConfidence?: number | null;
    audioConfidence?: number | null;
    outcomeConfidence?: number | null;
    modelOnly?: boolean;
    conflicting?: boolean;
}>;
export type TableTennisQualityDecision = Readonly<{
    pointOutcome: TableTennisPointOutcome;
    outcomeConfidence: number | null;
    finalShotQuality: TableTennisFinalShotQuality;
    rallyQuality: TableTennisRallyQuality;
    /** A deterministic ranking score, never a substitute for the labels. */
    qualityScore: number;
    /** Whether it is safe to put the rally in an automatic recommendation. */
    recommendationEligible: boolean;
    /** Independent evidence categories that passed the confidence threshold. */
    evidenceSources: readonly TableTennisEvidenceSource[];
    reasons: readonly string[];
}>;
export type TableTennisQualityInput = Readonly<{
    status: "eligible" | "needs_review";
    completeConfidence: number;
    targetCourtConfidence: number;
    durationSeconds: number;
    /** Historical model ranking. It is only a tie-breaker after evidence gates. */
    score: number;
    pointOutcome?: TableTennisPointOutcome | null;
    outcomeConfidence?: number | null;
    evidence?: TableTennisEvidence | null;
    /** Production catalog paths set this to fail closed when the evidence block is absent. */
    evidenceRequired?: boolean;
    contactEvents: readonly Readonly<{
        confidence?: number | null;
    }>[];
}>;
export type TableTennisBoundaryIntegrity = Readonly<{
    ok: boolean;
    firstContactGapSeconds: number | null;
    lastContactGapSeconds: number | null;
    maxInternalGapSeconds: number | null;
    reasons: readonly string[];
}>;
/**
 * Conservative boundary invariant.  A candidate cannot be auto-recommended
 * when its first/last observed contact is far from the proposed cut or when
 * there is a long unexplained dead window inside the clip.  This is deliberately
 * fail-closed; the contact observations must come from an independent indexer
 * in production, while model-only observations remain needs_review.
 */
export declare function assessTableTennisBoundaryIntegrity(input: Readonly<{
    sourceInPts: number;
    sourceOutPts: number;
    timeBaseNumerator: number;
    timeBaseDenominator: number;
    contactPts: readonly number[];
}>): TableTennisBoundaryIntegrity;
/**
 * Classify one complete/observed rally.  A missing or weakly grounded point
 * outcome is intentionally `uncertain`; it must never become a good rally
 * merely because the model supplied a high recommendation score.
 */
export declare function classifyTableTennisRallyQuality(input: TableTennisQualityInput): TableTennisQualityDecision;
