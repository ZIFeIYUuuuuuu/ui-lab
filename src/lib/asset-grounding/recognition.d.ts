import { z } from "zod";
import { type AssetVisualMemory } from "./contracts";
export declare const ASSET_RECOGNITION_PROMPT_VERSION = "asset-recognition-prompt-v1";
export declare const ASSET_RECOGNITION_SCHEMA_VERSION = "asset-recognition-schema-v1";
export declare const ASSET_RECOGNITION_MAX_ITEMS = 8;
export declare const ASSET_RECOGNITION_MAX_REFERENCE_BYTES: number;
declare const suggestionSchema: any;
/**
 * Providers sometimes return the same contract with a harmless transport
 * wrapper (`data`, `result`, `items`) or use the human-facing Chinese labels
 * from the prompt. Normalize only the finite aliases we explicitly support;
 * anything else remains invalid and is rejected by the strict schema below.
 */
export declare function normalizeAssetRecognitionPayload(value: unknown, expectedIds: readonly string[], fileNameById?: Readonly<Record<string, string>>): unknown;
export type AssetRecognitionReference = Readonly<{
    id: string;
    fileName: string;
    sourceUrl: string;
    providerUrl: string;
    contentSha256: string;
    byteSize: number;
}>;
/**
 * Keep the provider contract small enough for one multimodal request while
 * allowing the upload UI to submit a whole folder. The returned batches keep
 * the original order so the caller can merge strict, one-to-one suggestions
 * without changing the user's review order.
 */
export declare function partitionAssetRecognitionReferences(references: readonly AssetRecognitionReference[]): Readonly<{
    id: string;
    fileName: string;
    sourceUrl: string;
    providerUrl: string;
    contentSha256: string;
    byteSize: number;
}>[][];
export type AssetRecognitionSuggestion = Readonly<z.infer<typeof suggestionSchema> & {
    referenceContentSha256: string;
    model: string;
    promptVersion: typeof ASSET_RECOGNITION_PROMPT_VERSION;
    schemaVersion: typeof ASSET_RECOGNITION_SCHEMA_VERSION;
    inputHash: string;
    responseSha256: string;
}>;
export type AssetRecognitionRequest = Readonly<{
    projectId: string;
    model: string;
    references: readonly AssetRecognitionReference[];
}>;
export declare function parseAssetRecognitionSuggestions(value: unknown, expectedIds: readonly string[], metadata: Readonly<{
    model: string;
    inputHash: string;
    responseSha256: string;
    referenceContentSha256ById: Readonly<Record<string, string>>;
}>): readonly AssetRecognitionSuggestion[];
export declare function assetRecognitionInputHash(input: AssetRecognitionRequest): string;
export declare function toConfirmedAssetVisualMemory(input: Readonly<{
    suggestion: AssetRecognitionSuggestion;
    name: string;
    kind: string;
    aliases: readonly string[];
    referenceContentSha256: string;
}>): AssetVisualMemory;
export declare class AssetRecognitionError extends Error {
    readonly code: "invalid_json" | "provider_failed" | "invalid_request";
    readonly retryable: boolean;
    constructor(code: AssetRecognitionError["code"], message: string, retryable?: boolean);
}
export declare function sha256(value: string | Buffer): any;
export {};
