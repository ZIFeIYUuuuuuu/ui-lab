export type BoundAudioIndexJob = Readonly<{
    id: string;
    sourceMediaId: string;
    inputSha256?: string;
    status: string;
    stage?: string;
    attemptCount?: number;
    lastErrorCode: string | null;
    lastError?: string | null;
}>;
export type AudioRequirementForDependency = Readonly<{
    id: string;
    kind: string;
    evidenceMode: string | null | undefined;
    scriptQuote: string;
}>;
export type AudioEvidenceDependency = Readonly<{
    /** No transcript evidence is required by this StorySpec. */
    status: "not_required" | "missing" | "waiting" | "ready";
    /** Requirement IDs normalized as audio or hybrid at decision time. */
    transcriptRequirementIds: readonly string[];
    /** Non-terminal jobs that make a transcript-dependent decision premature. */
    pendingJobIds: readonly string[];
    /** Only these immutable source-media rows can contribute trusted text. */
    trustedSourceMediaIds: readonly string[];
    /** Terminal outcomes that supplied no trusted transcript for this Run. */
    unavailable: readonly Readonly<{
        sourceMediaId: string;
        status: string;
        lastErrorCode: string | null;
    }>[];
}>;
export type AudioIndexRunSnapshot = Readonly<{
    version: "audio-index-run-snapshot-v1";
    capturedAt: string;
    jobs: readonly Readonly<{
        id: string;
        sourceMediaId: string;
        sourceHash: string;
        status: string;
        stage: string;
        attemptCount: number;
        lastErrorCode: string | null;
    }>[];
    readiness: AudioEvidenceDependency;
}>;
export declare function requiresAudioIndexForRequirements(requirements: readonly AudioRequirementForDependency[]): boolean;
/**
 * Audio runs in parallel with VisualInventory. It becomes a dependency only
 * immediately before a decision that consumes transcript evidence.  This
 * makes visual-only projects fast without allowing an audio/hybrid short-drama
 * requirement to be evaluated from a partial transcript set.
 */
export declare function evaluateAudioEvidenceDependency(input: Readonly<{
    requirements: readonly AudioRequirementForDependency[];
    jobs: readonly BoundAudioIndexJob[];
}>): AudioEvidenceDependency;
/**
 * A Run may pause once while ASR is pending, then refresh this snapshot before
 * its first audio-dependent decision. Once a terminal decision was captured,
 * subsequent explicit provider replays must not rewrite that audit record.
 */
export declare function shouldPersistAudioIndexRunSnapshot(existingJson: string | null | undefined, next: AudioIndexRunSnapshot): boolean;
/** Safe, concise text for a persisted candidate/coverage audit trail. */
export declare function summarizeUnavailableAudioEvidence(dependency: AudioEvidenceDependency): string | null;
/**
 * Capture the immutable inputs and outcomes observed at the decision point.
 * We intentionally exclude provider raw bodies, URLs and tokens.
 */
export declare function createAudioIndexRunSnapshot(input: Readonly<{
    jobs: readonly BoundAudioIndexJob[];
    readiness: AudioEvidenceDependency;
    capturedAt?: Date;
}>): AudioIndexRunSnapshot;
export declare function parseAudioIndexRunSnapshot(value: string | null | undefined): AudioIndexRunSnapshot | null;
