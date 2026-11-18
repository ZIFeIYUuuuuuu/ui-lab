type ReferenceImporterConfig = {
    endpoint: string;
    token: string;
};
export type ImportedReferenceMedia = {
    url: string;
    title: string;
    size: number;
    durationSeconds: number;
    width: number | null;
    height: number | null;
    platform: "douyin" | "xiaohongshu";
};
export declare function getReferenceImporterConfig(): ReferenceImporterConfig | null;
export declare function parseReferenceShareInput(value: string): {
    readonly sourceUrl: any;
    readonly platform: "xiaohongshu";
};
export declare function requestReferenceImport(input: {
    sourceUrl: string;
    platform: "douyin" | "xiaohongshu";
}): Promise<ImportedReferenceMedia>;
export declare function requestReferenceClip(input: {
    sourceUrl: string;
    startSeconds: number;
    durationSeconds: number;
    platform: "douyin" | "xiaohongshu";
}): Promise<ImportedReferenceMedia>;
export {};
