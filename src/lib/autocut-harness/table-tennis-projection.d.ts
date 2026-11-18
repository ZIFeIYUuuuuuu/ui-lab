import { type JsonObject } from "./contracts";
export type TableTennisCatalogProjection = Readonly<{
    operationId: string;
    catalogDigest: string;
    directoryDigest: string;
    sourceSnapshotDigest: string;
    rallyIds: readonly string[];
}>;
export type TableTennisSelectionProjection = Readonly<{
    operationId: string;
    catalogOperationId: string;
    catalogDigest: string;
    directoryDigest: string;
    sourceSnapshotDigest: string;
    selectionDigest: string;
    rallyIds: readonly string[];
}>;
/**
 * Compact, durable receipt for one render review.  Review operations keep
 * this whitelisted identity/result in AutoCutOperation.resultJson rather than
 * persisting the contact-sheet bytes.  Keeping the shape here (alongside the
 * execution projection) gives the bridge and a restarted runtime one parser
 * for the same untrusted recovery boundary.
 */
export type TableTennisReviewProjection = Readonly<{
    reviewId: string;
    operationId: string;
    renderOperationId: string;
    renderJobId: string;
    timelineRevisionId: string;
    lineage: "recommended" | "user_selected";
    pass: number;
    phase: "technical" | "content";
    verdict: "pass" | "needs_review" | "revise" | "fail";
    reviewDigest: string;
    outputSha256: string;
    technicalStatus: string;
    contentStatus: string;
    catalogOperationId: string;
    catalogDigest: string;
    directoryDigest: string;
    sourceSnapshotDigest: string;
    rallyIds: readonly string[];
}>;
export type TableTennisReviewRecordInput = Readonly<Omit<TableTennisReviewProjection, "reviewDigest">>;
/** Build the canonical review receipt persisted by the editing adapter. */
export declare function createTableTennisReviewRecord(input: TableTennisReviewRecordInput): TableTennisReviewProjection;
/**
 * Safe, server-derived identity for one table-tennis output.  The raw
 * Operation result is deliberately not exposed by the Execution read route;
 * only these whitelisted ids/digests cross the browser boundary.
 */
export type TableTennisOutputLineageProjection = Readonly<{
    lineage: "recommended" | "user_selected";
    timelineOperationId: string | null;
    renderOperationId: string | null;
    timelineRevisionId: string | null;
    renderJobId: string | null;
    /** Hash of the exact RenderJob artifact, when the operation persisted it. */
    outputSha256?: string | null;
    catalogOperationId: string;
    catalogDigest: string;
    directoryDigest: string;
    sourceSnapshotDigest: string;
    rallyIds: readonly string[];
    /** Present only when the ordered selection operation was also recovered. */
    selectionDigest: string | null;
    /** Durable technical/content review receipts for this exact RenderJob. */
    reviews: readonly TableTennisReviewProjection[];
}>;
export type TableTennisExecutionProjection = Readonly<{
    catalog: TableTennisCatalogProjection | null;
    selection: TableTennisSelectionProjection | null;
    lineages: Readonly<{
        recommended: TableTennisOutputLineageProjection | null;
        userSelected: TableTennisOutputLineageProjection | null;
    }>;
}>;
/** Minimal internal shape accepted from the Prisma read repository. */
export type TableTennisProjectionOperation = Readonly<{
    id: string;
    kind: string;
    state: string;
    resultDigest: string | null;
    resultJson: string | null;
    targetRevisionId: string | null;
}>;
export type TableTennisProjectionOptions = Readonly<{
    /**
     * Production read paths set this flag.  Older in-memory recovery fixtures
     * may contain a deliberately sparse rally-id-only catalog, but a catalog
     * exposed to the browser or used for a RunManifest must carry the complete
     * PTS/state/contact contract and a recomputable selection digest.
     */
    requireCompleteCatalog?: boolean;
}>;
/**
 * Projects only verified table-tennis facts from succeeded Operations.
 * Invalid/corrupt results are omitted (fail closed), and resultJson is never
 * returned.  The caller should provide Operations in deterministic creation
 * order; later valid facts replace earlier facts for the same identity.
 */
export declare function projectTableTennisExecution(operations: readonly TableTennisProjectionOperation[], options?: TableTennisProjectionOptions): TableTennisExecutionProjection | null;
/**
 * Validate the persisted catalog shape independently of Prisma's outer
 * `resultDigest`.  The latter protects against accidental row truncation but
 * does not prove that a JSON payload still obeys the rally contract.  Sparse
 * pre-contract fixtures containing only rallyIds remain readable; every
 * production catalog carries the full shape and is checked strictly.
 */
export declare function assertTableTennisCatalogResultShape(result: JsonObject, options?: Readonly<{
    requireComplete?: boolean;
}>): void;
/**
 * Parse and verify the compact review receipt stored in a render_review
 * operation.  This is exported for the bridge/runtime, which receive the
 * same receipt through an Execution snapshot rather than directly from the
 * Prisma projection.
 */
export declare function parseTableTennisReviewRecord(value: unknown): TableTennisReviewProjection | null;
