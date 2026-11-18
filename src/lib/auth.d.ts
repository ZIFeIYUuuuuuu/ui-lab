export declare function ensureUser(): Promise<string>;
export declare function ensureTemplates(): Promise<void>;
export declare function ensureInspirations(): Promise<void>;
export declare function ensureSeedData(): Promise<void>;
export declare function getCurrentUser(): Promise<any>;
export interface RegisterInput {
    email?: string;
    phone?: string;
    password: string;
    name: string;
    tenantName?: string;
    /** 受邀入伙(增量2):给出即进此现有租户 role=member,不新建租户;由 register 路由校验邀请后传入。 */
    inviteTenantId?: string;
    /** 积分邀请码已通过路由预检的记录 id;给出即在事务内原子占用一次,并按其面额发放积分。 */
    creditCodeId?: string;
    /**
     * 路由按分支(无码默认 / 租户邀请 / 日封顶)算好的初始发放额;creditCodeId 存在时被码面额覆盖。
     * 默认 0——绝不因某条路径漏传而误发免费积分(fail-closed)。
     */
    grant?: number;
    /** 登录审计:注册即首次登录,由路由用 auditClientIp 采集;undefined/null 都按 null 落库。 */
    ip?: string | null;
}
/** 积分邀请码占用失败(并发抢尽 / 失效)。route 层映射成可区分的 400 文案。 */
export declare class CreditCodeClaimError extends Error {
    constructor(message?: string);
}
export declare function registerUser(input: RegisterInput): Promise<{
    user: {
        id: string;
        email: string;
        phone: string | null;
        name: string | null;
        avatar: string | null;
        credits: number;
        plan: string;
        role: string;
        tenantId: string | null;
        tenant: {
            id: string;
            name: string;
            slug: string;
        } | null;
    };
    token: string;
}>;
/** 账号已被其他设备占用(活跃窗口内)。route 层映射成 409。 */
export declare class SessionConflictError extends Error {
    readonly lastActiveAt: Date;
    constructor(message: string, lastActiveAt: Date);
}
export declare function loginUser(identifier: string, password: string, previousToken?: string | null, force?: boolean, ip?: string | null): Promise<{
    user: {
        id: string;
        email: string;
        phone: string | null;
        name: string | null;
        avatar: string | null;
        credits: number;
        plan: string;
        role: string;
        tenantId: string | null;
        tenant: {
            id: string;
            name: string;
            slug: string;
        } | null;
    };
    token: string;
}>;
export declare function getUserFromToken(token: string): Promise<{
    id: string;
    email: string;
    phone: string | null;
    name: string | null;
    avatar: string | null;
    credits: number;
    plan: string;
    role: string;
    tenantId: string | null;
    tenant: {
        id: string;
        name: string;
        slug: string;
    } | null;
} | null>;
/**
 * 登出:CAS 把「当前就是这枚 token」的会话写成吊销哨兵,别误吊别人刚顶上来的新会话。
 * 老/无效 token 静默 no-op。
 * ⚠️不能写 null:鉴权侧 null=「特性上线前的老 token,放行到下次登录」,置 null 等于登出即全量赦免,
 * 刚登出的 token(以及任何被盗副本)下一个请求又活了——这正是"登出不踢令牌"的根因。
 */
export declare function logoutSession(token: string): Promise<void>;
export interface UpsertAdminInput {
    email: string;
    password: string;
    name?: string;
    tenantName?: string;
}
/**
 * 建或提权一个 platform_admin。已存在(按 email)→改密+提权+激活;不存在→建平台运营租户+超管。
 * 用本库密码格式(hashPassword)存哈希;调用方需自行确保只在受信环境(CLI/受控接口)触发。
 */
export declare function upsertPlatformAdmin(input: UpsertAdminInput): Promise<{
    user: {
        id: string;
        email: string;
        phone: string | null;
        name: string | null;
        avatar: string | null;
        credits: number;
        plan: string;
        role: string;
        tenantId: string | null;
        tenant: {
            id: string;
            name: string;
            slug: string;
        } | null;
    };
    created: boolean;
}>;
