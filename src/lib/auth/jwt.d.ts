export interface TokenPayload {
    sub: string;
    tenant_id: string;
    role: string;
    jti?: string;
}
export declare function createAccessToken(payload: TokenPayload, jti?: string): Promise<string>;
export declare function decodeAccessToken(token: string): Promise<TokenPayload>;
/**
 * 读出 token 的 jti,即使已过期。用于登录「同一设备」判定:那一刻旧 token 往往刚好过期,
 * 但我们只需它的 jti 证明「这台浏览器持有的正是当前有效会话」。
 * 安全性:只在**签名有效**时返回 jti。jose 先验签名再验声明,故 JWTExpired 只会在签名已过后抛出——
 * 捕获它 = 签名可信、仅过期。签名无效/结构损坏 → 返回 null(不可信,不予豁免)。
 */
export declare function readSessionIdAllowingExpired(token: string): Promise<string | null>;
