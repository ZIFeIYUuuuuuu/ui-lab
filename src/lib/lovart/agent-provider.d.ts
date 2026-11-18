/**
 * 把 Lovart Agent OpenAPI 包成现有 ImageProvider 形状,接进画布 agent 的出图链路。
 *
 * 为什么用适配器而不是改 run-turn:
 *   `executeGenerateImage` 与 `executeEcommerceShot` 都是**每次一张**的语义
 *   (后者返回 image_count: 1、带 imageIndex),正好落在 ImageProvider 的
 *   "一个 prompt → 一张图" 契约里。走适配器,**预扣/退费/落资产/落画布/并行调度
 *   全部一行不动** —— 那些是资金与一致性最敏感的代码。
 *
 * 与已删除的旧 `LovartImageProvider` 不是一回事:那个调的是 api.lovart.ai 上一个
 * 实测 404 的路由、用明文密钥头,从来不可能成功。这里叫 `lovart-agent` 以示区分。
 *
 * ⚠️ 它是 agent 形状:一次调用内部会做规划,所以比直调模型慢(实测单图 ~28s@Seedream 4.5)。
 *    也因此**拿不到参数级保证** —— 平台规范只能写进 prompt "求"它遵守,
 *    合规由 ingest 里的确定性闸兜底。
 */
import type { ImageGenerationRequest, ImageGenerationResult, ImageProvider, ProviderDescriptor } from "@/lib/image-provider";
import type { IngestedArtifact, IngestOptions } from "./ingest";
import type { RunLovartSkillInput, RunLovartSkillResult } from "./skill-runner";
import type { LovartArtifact } from "./parse";
export interface LovartCredentials {
    accessKey: string;
    secretKey: string;
}
export interface LovartAgentDeps {
    credentials: () => LovartCredentials | null;
    /** 省掉 request:传输实现由 deps 自己注入,调用方只描述意图 */
    runSkill: (input: Omit<RunLovartSkillInput, "request">) => Promise<RunLovartSkillResult>;
    uploadReference: (url: string, creds: LovartCredentials) => Promise<string>;
    ingest: (artifacts: LovartArtifact[], tenantOwner: string | null, opts: IngestOptions) => Promise<IngestedArtifact[]>;
}
export declare function needsWhiteBackgroundGate(prompt: string): boolean;
export declare class LovartAgentImageProvider implements ImageProvider {
    private readonly deps;
    readonly descriptor: ProviderDescriptor;
    constructor(deps: LovartAgentDeps);
    generate(request: ImageGenerationRequest): Promise<ImageGenerationResult>;
}
