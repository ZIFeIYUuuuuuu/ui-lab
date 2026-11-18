import type { LovartArtifact } from "./parse";
export interface IngestPutInput {
    tenantId: string | null;
    category: string;
    bytes: Uint8Array;
    ext: string;
    contentType?: string;
}
export interface IngestPutResult {
    key: string;
    url: string;
    ossStatus: string;
}
export interface IngestDeps {
    fetchBytes: (url: string) => Promise<Uint8Array>;
    putAsset: (input: IngestPutInput) => Promise<IngestPutResult>;
    tenantId: string | null;
}
export interface IngestOptions {
    /** 只对白底类 skill 开(amazon-listing / appliance-main …)。
     *  ⚠️场景图实测仍会被染 2.85%,不可无差别启用 —— 见 postprocess.test.ts 的阴性对照。
     *  成套出图时传函数做**逐张**判定:整套只有主图该过闸,场景图/细节图过了会被染坏。 */
    whiten?: boolean | ((artifact: LovartArtifact, index: number) => boolean);
}
export interface IngestedArtifact {
    type: string;
    /** 我方 URL */
    url: string;
    key: string;
    /** 供应商原始 URL,留作追溯 */
    sourceUrl: string;
    whitened: boolean;
}
export declare function ingestArtifacts(artifacts: LovartArtifact[], deps: IngestDeps, opts?: IngestOptions): Promise<IngestedArtifact[]>;
