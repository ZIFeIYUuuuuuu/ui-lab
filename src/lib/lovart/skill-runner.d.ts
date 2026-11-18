import { type LovartArtifact, type LovartCaption } from "./parse";
/** 只依赖"能发请求"这一件事,便于注入假实现做测试。
 *  返回 unknown 而非泛型 T:泛型签名会让"返回具体对象字面量"的假实现无法赋值给它
 *  (TS 要求实现能满足任意 T),测试里就只能到处加断言。收窄放在 runner 内部做。 */
export type LovartRequestFn = (method: string, path: string, opts?: {
    body?: unknown;
    params?: Record<string, string | number | undefined>;
}) => Promise<unknown>;
export type LovartRunStatus = "done" | "abort" | "timeout" | "pending_confirmation";
export interface RunLovartSkillInput {
    request: LovartRequestFn;
    prompt: string;
    /** 复用已有 project;不给则新建 */
    projectId?: string;
    /** 已上传的 CDN URL(见 upload.ts) */
    attachments?: string[];
    /** 推理档位。⚠️首条消息即锁定到 thread,中途改不了 */
    mode?: "fast" | "thinking";
    includeTools?: string[];
    /** 固定轮询间隔。**不传就走自适应**(早期密、后期疏),传了就恒定用它。 */
    pollIntervalMs?: number;
    timeoutMs?: number;
}
export interface RunLovartSkillResult {
    threadId: string;
    projectId: string;
    status: LovartRunStatus;
    texts: string[];
    artifacts: LovartArtifact[];
    captions: LovartCaption[];
    captionFor(url: string): string | undefined;
    pollCount: number;
    pendingConfirmation?: unknown;
}
export declare function runLovartSkill(input: RunLovartSkillInput): Promise<RunLovartSkillResult>;
