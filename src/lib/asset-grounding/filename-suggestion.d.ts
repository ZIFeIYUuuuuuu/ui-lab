export type FilenameAssetProfile = Readonly<{
    id: string;
    kind: string;
    name: string;
    aliases: readonly string[];
    referenceUrls: readonly string[];
}>;
export type AssetFilenameSuggestion = Readonly<{
    fileName: string;
    normalizedName: string;
    suggestedName: string;
    suggestedKind: string;
    suggestedAliases: readonly string[];
    confidence: number;
    reason: string;
    matchedProfile: FilenameAssetProfile | null;
    alternatives: readonly Readonly<{
        profile: FilenameAssetProfile;
        confidence: number;
    }>[];
}>;
export declare function suggestAssetFromFilename(input: {
    fileName: string;
    profiles?: readonly FilenameAssetProfile[];
}): AssetFilenameSuggestion;
export declare function cleanAssetFileName(fileName: string): string;
