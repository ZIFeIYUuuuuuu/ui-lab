import type { IngestOptions, IngestedArtifact } from "./ingest";
import type { LovartArtifact } from "./parse";
import type { RunLovartSkillInput, RunLovartSkillResult } from "./skill-runner";
export interface LovartDirectInput {
    message: string;
    userId?: string;
    assetOwner: string | null;
    referenceImageUrls?: string[];
}
export interface LovartChargeInput {
    userId: string;
    /** 按**实际产出张数**计,不是按次 */
    units: number;
}
export interface LovartDirectDeps {
    runSkill: (input: Omit<RunLovartSkillInput, "request">) => Promise<RunLovartSkillResult>;
    uploadReference: (url: string) => Promise<string>;
    ingest: (artifacts: LovartArtifact[], assetOwner: string | null, opts: IngestOptions) => Promise<IngestedArtifact[]>;
    charge: (input: LovartChargeInput) => Promise<void>;
    refund: (input: LovartChargeInput) => Promise<void>;
}
export interface LovartDirectImage {
    url: string;
    key: string;
    caption?: string;
    whitened: boolean;
}
export interface LovartDirectResult {
    status: "succeeded" | "failed";
    texts: string[];
    images: LovartDirectImage[];
    threadId?: string;
    error?: string;
    /** 已实际扣掉的张数。调用方在自己的后续步骤失败时据此退费。 */
    chargedUnits?: number;
}
export declare function runLovartDirect(input: LovartDirectInput, deps: LovartDirectDeps): Promise<LovartDirectResult>;
