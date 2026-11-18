export declare const TRANSITION_ENGINE_VERSION = "transition-engine-v1";
export declare const TRANSITION_CATALOG_VERSION = "transition-catalog-v1";
export declare const DEFAULT_TRANSITION_TEMPLATE_ID = "cut-v1";
export type TransitionKind = "cut" | "fade" | "dissolve" | "short-wipe";
export type TransitionDirection = "left" | "right" | "up" | "down";
export type TransitionEasing = "linear" | "ease-in-out" | "ease-out";
export type TransitionParameters = Readonly<{
    direction?: TransitionDirection;
    easing?: TransitionEasing;
    color?: string;
}>;
export type TransitionTemplate = Readonly<{
    id: string;
    version: string;
    kind: TransitionKind;
    name: string;
    description: string;
    minDurationMs: number;
    maxDurationMs: number;
    defaultDurationMs: number;
    defaultParameters: TransitionParameters;
}>;
export type TransitionDecisionOrigin = "user" | "model" | "system";
export type TransitionDecision = Readonly<{
    origin: TransitionDecisionOrigin;
    reason: string;
    usedFallback: boolean;
}>;
export type TransitionClip = Readonly<{
    clipId: string;
    trackId: string;
    startPts: string;
    endPts: string;
    sourceMediaHash: string;
    sourceStartPts: string;
    sourceEndPts: string;
    sourcePtsPerSecond: number;
}>;
export type TransitionRequest = Readonly<{
    transitionId?: string;
    templateId: string;
    fromClipId: string;
    toClipId: string;
    durationMs?: number;
    parameters?: unknown;
    decision?: TransitionDecision;
    provenance?: readonly string[];
}>;
export type TransitionSpec = Readonly<{
    transitionId: string;
    templateId: string;
    fromClipId: string;
    toClipId: string;
    startPts: string;
    endPts: string;
    durationMs: number;
    parameters: TransitionParameters;
    decision: TransitionDecision;
    sourceMediaHashes: Readonly<{
        from: string;
        to: string;
    }>;
    provenance: readonly string[];
    deterministicHash: string;
}>;
export type TransitionPlan = Readonly<{
    planType: "transition";
    version: string;
    projectId: string;
    timelineRevisionId: string;
    ptsPerSecond: number;
    transitions: readonly TransitionSpec[];
    clipManifest: readonly TransitionClip[];
    provenance: readonly string[];
    warnings: readonly string[];
    status: "ready" | "blocked";
    deterministicHash: string;
}>;
export type TransitionPlanInput = Readonly<{
    projectId: string;
    timelineRevisionId: string;
    clips: readonly TransitionClip[];
    requests: readonly TransitionRequest[];
    existingTransitions?: readonly TransitionSpec[];
    ptsPerSecond: number;
    provenance?: readonly string[];
}>;
export type TransitionModelSelectionInput = Readonly<{
    fromClipId: string;
    toClipId: string;
    availableTemplateIds?: readonly string[];
    credentialsAvailable?: boolean;
    context?: TransitionModelContext;
}>;
export type TransitionModelContext = Readonly<{
    fromSummary?: string;
    toSummary?: string;
    beatId?: string;
    beatSummary?: string;
    tags?: readonly string[];
    requestedDurationMs?: number;
}>;
export type TransitionModelRequest = Readonly<{
    fromClipId: string;
    toClipId: string;
    context?: TransitionModelContext;
    availableTemplates: readonly Readonly<{
        id: string;
        version: string;
        kind: TransitionKind;
        name: string;
        description: string;
    }>[];
}>;
export type TransitionModelProvider = (request: TransitionModelRequest, signal?: AbortSignal) => Promise<unknown>;
export type TransitionModelSelection = Readonly<{
    templateId: string;
    parameters: TransitionParameters;
    reason: string;
    usedFallback: boolean;
    provenance: readonly string[];
}>;
export type TransitionValidationResult = Readonly<{
    valid: boolean;
    errors: readonly string[];
}>;
export declare function stableJson(value: unknown): string;
export declare function deterministicHash(value: unknown): string;
export declare function parsePts(value: string): bigint | null;
export declare function formatPts(value: bigint): string;
export declare function isTransitionColor(value: unknown): value is string;
export declare function validateTransitionParameters(kind: TransitionKind, parameters: TransitionParameters): string[];
