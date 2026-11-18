export interface OssCredentials {
    accessKeyId: string;
    accessKeySecret: string;
    securityToken?: string;
}
export interface OssConfig {
    bucket: string;
    endpoint: string;
    roleName: string;
}
export interface SignInput {
    method: "PUT" | "GET" | "HEAD" | "DELETE";
    bucket: string;
    key: string;
    date: string;
    contentMd5?: string;
    contentType?: string;
    ossHeaders?: Record<string, string>;
}
export declare function buildStringToSign(creds: OssCredentials, input: SignInput): string;
export declare function signOssAuthorization(creds: OssCredentials, input: SignInput): string;
/** 组一发可直接 fetch 的签名请求:URL 逐段编码,签名用 raw key */
export declare function buildSignedRequest(cfg: OssConfig, creds: OssCredentials, opts: {
    method: SignInput["method"];
    key: string;
    contentType?: string;
}, now?: Date): {
    url: string;
    headers: Record<string, string>;
};
/**
 * 内网/裸端点 → 浏览器可达的公网 https 端点。
 * 生产 OSS_ENDPOINT 是 `http://oss-…-internal.aliyuncs.com`(服务端内网免流量费),
 * 但签名直链是发给**浏览器**的:内网域名它够不着,http 会被 https 页面按混合内容拦截。
 * 显式覆盖(将来上 CDN 用)优先;否则剥 `-internal` 强制 https —— 阿里云内外网
 * 端点就是这一个后缀之差。
 */
export declare function publicOssEndpoint(endpoint: string, override?: string): string;
/**
 * V1 查询串签名(presigned GET URL):鉴权后把私有对象直链交给浏览器/播放器拉取。
 * 与上面 Header 签名的两处差别(官方规格):
 *   - StringToSign 的 Date 位放 **Expires(epoch 秒,绝对时刻)**;
 *   - STS 的 security-token 不走 x-oss-* 头,而是**作为子资源参与 CanonicalizedResource**,
 *     并原样进查询串 —— 漏掉这一条,签出的每张 URL 在真桶上都是 403。
 */
export declare function presignGetUrl(cfg: OssConfig, creds: OssCredentials, key: string, expiresSec: number, publicEndpointOverride?: string): string;
/** OSS_BUCKET+OSS_ENDPOINT 齐才启用;缺任一 → null(本地开发即禁用形态,storage 层走纯本地) */
export declare function ossConfigFromEnv(env: Record<string, string | undefined>): OssConfig | null;
type FetchLike = (url: string, init?: {
    signal?: AbortSignal;
}) => Promise<{
    ok: boolean;
    status: number;
    json(): Promise<unknown>;
}>;
/**
 * ECS RAM 角色 STS 凭据源:元数据取数 + 缓存 + 过期前提前刷新。
 * 刷新失败时若旧凭据未真过期则降级沿用(元数据服务抖动不该打断上传)。
 */
export declare class StsCredentialProvider {
    private cached;
    private expiresAt;
    private inflight;
    private readonly roleName;
    private readonly fetchFn;
    private readonly now;
    private readonly refreshAheadMs;
    constructor(opts: {
        roleName: string;
        fetchFn?: FetchLike;
        now?: () => number;
        refreshAheadMs?: number;
    });
    /** 当前缓存凭据的过期时刻(epoch ms);尚无缓存返回 0。
     *  签名直链要用:URL 的 Expires 写得再远,STS token 一死整张 URL 就 403,寿命必须封顶。 */
    credentialExpiryMs(): number;
    getCredentials(): Promise<OssCredentials>;
    private refresh;
}
export {};
