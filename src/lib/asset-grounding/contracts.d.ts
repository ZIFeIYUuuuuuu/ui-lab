export declare const ASSET_GROUNDING_SNAPSHOT_VERSION = "asset-grounding-snapshot-v2";
export declare const LEGACY_ASSET_GROUNDING_SNAPSHOT_VERSION = "asset-grounding-snapshot-v1";
export declare const ASSET_VISUAL_MEMORY_VERSION = "asset-visual-memory-v1";
/**
 * Identity grouping is deliberately a runtime/snapshot concern for now.  We
 * keep the original AssetProfile ids in the snapshot for auditability and
 * derive this stable versioned key when a worker needs to compare references.
 */
export declare const ASSET_IDENTITY_VERSION = "asset-identity-v1";
export type AssetVisualMemory = Readonly<{
    version: typeof ASSET_VISUAL_MEMORY_VERSION;
    source: "multimodal_model";
    status: "user_confirmed";
    kind: string;
    canonicalName: string;
    aliases: readonly string[];
    description: string;
    distinguishingFeatures: readonly string[];
    visualCues: readonly string[];
    confidence: number;
    model: string;
    promptVersion: string;
    referenceContentSha256: string;
    inputHash: string;
    responseSha256: string;
}>;
export declare function parseAssetVisualMemory(value: unknown): AssetVisualMemory | null;
export declare function normalizeAssetVisualMemory(value: AssetVisualMemory): AssetVisualMemory;
export type AssetGroundingProfile = Readonly<{
    id: string;
    kind: string;
    name: string;
    aliases: readonly string[];
    referenceUrls: readonly string[];
    contentSha256: string;
    visualMemory: AssetVisualMemory | null;
}>;
export type AssetGroundingSnapshot = Readonly<{
    version: typeof ASSET_GROUNDING_SNAPSHOT_VERSION | typeof LEGACY_ASSET_GROUNDING_SNAPSHOT_VERSION;
    profiles: readonly AssetGroundingProfile[];
    links: readonly Readonly<{
        assetProfileId: string;
        sourceMediaId: string;
        status: "confirmed";
        provenance: string;
        confidence: number | null;
    }>[];
    contentSha256: string;
}>;
export type AssetIdentityGroup = Readonly<{
    canonicalIdentityId: string;
    identityKey: string;
    representativeProfileId: string;
    profileIds: readonly string[];
    profiles: readonly AssetGroundingProfile[];
    referenceUrls: readonly string[];
    referenceSetSha256: string;
}>;
export declare function createAssetGroundingSnapshot(input: Readonly<{
    profiles: readonly (Omit<AssetGroundingProfile, "visualMemory"> & {
        visualMemory?: AssetVisualMemory | null;
    })[];
    links: AssetGroundingSnapshot["links"];
}>): AssetGroundingSnapshot;
export declare function parseAssetGroundingSnapshot(value: string | null | undefined): AssetGroundingSnapshot | null;
export declare function confirmedAssetSourceMediaIds(snapshot: AssetGroundingSnapshot | null | undefined): string[];
/**
 * Return the deterministic identity key used for bounded asset verification.
 * Only user-confirmed multimodal memory is eligible for automatic merging.
 * Profiles without that memory remain independent, even when their display
 * names happen to match; this prevents two unrelated people with the same
 * name from being silently collapsed.
 */
export declare function assetIdentityKey(profile: AssetGroundingProfile): string;
export declare function canonicalAssetIdentityId(profile: AssetGroundingProfile): string;
/**
 * Collapse duplicate reference profiles into one verification identity while
 * retaining all original rows for audit and user-facing editing.  The merged
 * reference set is the only set sent to the provider, so two uploads of the
 * same person cannot create two model decisions for the same window.
 */
export declare function groupAssetGroundingProfiles(profiles: readonly AssetGroundingProfile[]): readonly AssetIdentityGroup[];
export declare function assetIdentityGroupMap(profiles: readonly AssetGroundingProfile[]): Map<string, Readonly<{
    canonicalIdentityId: string;
    identityKey: string;
    representativeProfileId: string;
    profileIds: readonly string[];
    profiles: readonly AssetGroundingProfile[];
    referenceUrls: readonly string[];
    referenceSetSha256: string;
}>>;
export declare function sha256(value: string): any;
