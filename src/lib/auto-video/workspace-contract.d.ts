/**
 * Browser-facing contract for the automatic editing workspace.
 *
 * This is deliberately independent from transport details. The future adapter
 * can be backed by the script compiler and MediaIndex routes without changing
 * the canvas component's state model.
 */
export type MediaParseStatus = "unparsed" | "parsing" | "ready" | "failed";
export type SourceMedia = {
    id: string;
    name: string;
    mimeType: string;
    kind: "video" | "image";
    parseStatus: MediaParseStatus;
    previewUrl?: string;
    addedToCanvas: boolean;
};
export type PlatformProfile = {
    id: "douyin" | "xiaohongshu" | "tiktok" | "facebook";
    label: string;
    ratios: string[];
    defaultRatio: string;
    durationHint: string;
    safeAreaHint: string;
};
export type VisualExecutionScriptDraft = {
    id: string;
    sourceName: string;
    content: string;
    language: string;
};
export type StoryBeatDraft = {
    id: string;
    order: number;
    title: string;
    requirement: string;
    scriptQuote: string;
};
export type AutoEditingWorkspaceAdapter = {
    loadProjectMedia(projectId: string): Promise<SourceMedia[]>;
    analyseMedia(mediaId: string): Promise<MediaParseStatus>;
    compileScript(input: VisualExecutionScriptDraft, platform: PlatformProfile): Promise<StoryBeatDraft[]>;
};
