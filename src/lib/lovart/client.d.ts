export declare const LOVART_PREFIX = "/v1/openapi";
export declare class LovartError extends Error {
    readonly status?: number | undefined;
    readonly code?: number | undefined;
    constructor(message: string, status?: number | undefined, code?: number | undefined);
}
export type LovartHeaders = {
    "X-Access-Key": string;
    "X-Timestamp": string;
    "X-Signature": string;
    "X-Signed-Method": string;
    "X-Signed-Path": string;
};
/** 签名。ts 传字符串秒级时间戳;path 必须是不带 query 的路径。 */
export declare function signHeaders(secretKey: string, accessKey: string, method: string, path: string, ts: string): LovartHeaders;
export interface LovartClientOptions {
    accessKey: string;
    secretKey: string;
    baseUrl?: string;
    /** 总尝试次数(不是"额外重试次数") */
    retries?: number;
    retryDelayMs?: number;
    timeoutMs?: number;
}
export interface LovartRequestOptions {
    body?: unknown;
    params?: Record<string, string | number | undefined>;
    timeoutMs?: number;
}
export declare class LovartClient {
    private readonly accessKey;
    private readonly secretKey;
    private readonly baseUrl;
    private readonly retries;
    private readonly retryDelayMs;
    private readonly timeoutMs;
    constructor(opts: LovartClientOptions);
    /** 发一次请求,返回信封里的 data。失败抛 LovartError。 */
    request<T = unknown>(method: string, path: string, opts?: LovartRequestOptions): Promise<T>;
}
