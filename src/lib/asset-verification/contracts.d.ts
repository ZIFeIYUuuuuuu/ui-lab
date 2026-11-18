import { z } from "zod";
import type { AssetVisualMemory } from "@/lib/asset-grounding/contracts";
export declare const ASSET_VERIFICATION_PROMPT_VERSION = "asset-verification-prompt-v3-identity-window";
export declare const ASSET_VERIFICATION_SCHEMA_VERSION = "asset-verification-schema-v2-structured-json";
export declare const ASSET_VERIFICATION_MAX_PROFILES = 8;
export declare const ASSET_VERIFICATION_MAX_AGGREGATE_PROFILES = 256;
export declare const ASSET_VERIFICATION_MAX_REFERENCES_PER_PROFILE = 3;
export declare const ASSET_VERIFICATION_MAX_TOTAL_REFERENCE_BYTES: number;
/** Maximum provider requests for one asset-verification batch in one job attempt. */
export declare const ASSET_VERIFICATION_MAX_PROVIDER_ATTEMPTS = 3;
export type AssetVerificationProfile = Readonly<{
    id: string;
    /** Stable identity key shared by duplicate AssetProfile rows. */
    canonicalIdentityId?: string;
    /** Original rows retained for audit; only one identity is sent to Qwen. */
    sourceProfileIds?: readonly string[];
    /** Digest of the merged reference set used for this decision. */
    referenceSetSha256?: string;
    kind: string;
    name: string;
    aliases: readonly string[];
    referenceUrls: readonly string[];
    contentSha256: string;
    visualMemory?: AssetVisualMemory | null;
}>;
export type AssetVerificationContext = Readonly<{
    snapshotSha256: string;
    profiles: readonly AssetVerificationProfile[];
}>;
export type ResolvedAssetReference = Readonly<{
    sourceUrl: string;
    providerUrl: string;
    contentSha256: string;
    byteSize: number;
}>;
export type ResolvedAssetVerificationProfile = Omit<AssetVerificationProfile, "referenceUrls"> & Readonly<{
    references: readonly ResolvedAssetReference[];
}>;
export type AssetVerificationDecision = "present" | "absent" | "uncertain";
declare const matchSchema: any;
/** The provider-facing schema binds identity by request order; persisted rows use assetProfileId. */
export declare const ASSET_VERIFICATION_RESPONSE_JSON_SCHEMA: any;
export type AssetVerificationMatch = Readonly<z.infer<typeof matchSchema>>;
export type AssetVerificationRequest = Readonly<{
    jobId: string;
    projectId: string;
    sourceMediaId: string;
    analysisWindowId: string;
    sourceInPts: bigint;
    sourceOutPts: bigint;
    sourceHash: string;
    proxySha256: string;
    proxyUrl: string;
    proxyExpiresAt: string;
    model: string;
    sampledFps: number;
    snapshotSha256: string;
    profiles: readonly ResolvedAssetVerificationProfile[];
}>;
export type AssetVerificationResult = Readonly<{
    matches: readonly AssetVerificationMatch[];
    model: string;
    promptVersion: typeof ASSET_VERIFICATION_PROMPT_VERSION;
    schemaVersion: typeof ASSET_VERIFICATION_SCHEMA_VERSION;
    inputHash: string;
    responseSha256: string;
    rawResponseRef: string;
}>;
export interface AssetVerificationAdapter {
    verify(input: AssetVerificationRequest): Promise<AssetVerificationResult>;
}
export declare class AssetVerificationError extends Error {
    readonly code: "asset_reference_invalid" | "asset_verification_failed";
    readonly retryable: boolean;
    constructor(code: AssetVerificationError["code"], message: string, retryable?: boolean);
}
export declare function parseAssetVerificationMatches(value: unknown, expectedProfileIds: readonly string[]): readonly AssetVerificationMatch[];
export declare function assetVerificationInputHash(input: AssetVerificationRequest): string;
/**
 * The persisted input hash is also the unique verification key. Keeping this
 * as a named API makes it explicit that requirements must reuse one identity ×
 * window decision rather than trigger one request per requirement.
 */
export declare function assetVerificationKey(input: AssetVerificationRequest): string;
export declare function sha256(value: string | Buffer): string;
export {};
