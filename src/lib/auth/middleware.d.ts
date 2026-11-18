export interface AuthUser {
    id: string;
    email: string;
    tenantId: string | null;
    role: string;
}
/**
 * Extract and validate Bearer token from request.
 * Returns null if no valid token — caller decides whether auth is required.
 */
export declare function authenticate(request: Request): Promise<AuthUser | null>;
/** 资产取件 Cookie 名:<img>/<video> 发不了 Bearer,前端 store 在 setAuth/logout 同步它 */
export declare const ASSET_COOKIE = "moyag_at";
/**
 * Bearer 优先、资产 Cookie 兜底 —— 仅供 /api/asset-files 取件路由使用。
 * Cookie 值就是同一枚 jwt,走与 Bearer 完全相同的校验(decode+活跃用户),无独立信任面。
 */
export declare function authenticateWithAssetCookie(request: Request): Promise<AuthUser | null>;
/**
 * Require authentication. Throws Response (401) if not authenticated.
 *
 * 401 一律带统一 code(2026-09-14 会话失效弹登录窗前置):用 resolveAuth 而非
 * authenticate(后者把 reason 压扁成 null),才能区分「被顶下线」与「未登录/过期」。
 * code 语义 = 前端 authFetch 弹登录窗的唯一凭据(见 store/auth.ts):
 *   · SESSION_KICKED  —— 被别处登录顶下线(非哨兵指纹失配),文案专属;
 *   · SESSION_EXPIRED —— 匿名 / token 过期 / 吊销哨兵,统一"请重新登录"。
 */
export declare function requireAuth(request: Request): Promise<AuthUser>;
/**
 * 要求平台管理员。非 platform_admin 抛 403,未登录抛 401。后台管理端点用。
 */
export declare function requirePlatformAdmin(request: Request): Promise<AuthUser>;
/**
 * 要求租户管理员(tenant_admin 或 platform_admin)且有归属租户。邀请成员等租户级管理端点用。
 * 未登录 401、非管理员 403、管理员但无租户 400(无处可邀请)。返回收窄了 tenantId 非空的 user。
 */
export declare function requireTenantAdmin(request: Request): Promise<AuthUser & {
    tenantId: string;
}>;
/**
 * 携带身份则用真实用户;否则退回演示用户(保留本地/演示既有行为)。
 * 部署置 AUTH_GATE_MODE=enforce 时强制要求真实 bearer token。
 */
export declare function requireAuthOrDemo(request: Request): Promise<AuthUser>;
/**
 * Verify that a resource belongs to the user's tenant.
 * platform_admin bypasses the check.
 */
export declare function assertTenantOwnership(user: AuthUser, resourceProjectId?: string | null): Promise<void>;
