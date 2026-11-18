/**
 * 进程内滑动窗口限流器 — 逐行对齐 Python 生产 rate_limit.py。
 *
 * 单实例/单进程适用(:3000 单容器)。计数存内存、重启清零。按客户端 IP 计,
 * 只挡登录/注册暴力破解与刷注册,不是边缘/WAF 级,但足以拦住平凡滥用。
 *
 * 客户端 IP 是否可信取决于部署拓扑,由 RATE_LIMIT_TRUST_PROXY 显式控制:
 *   信任(默认,保持既有行为)→ 取 x-real-ip / XFF 末段。仅在「确实在会覆写转发头的可信反代之后」
 *     时才成立(如生产走 Caddy,header_up X-Real-IP {remote_host} 覆盖客户端伪造值,取到真 IP)。
 *   RATE_LIMIT_TRUST_PROXY=0 → 直连暴露、无可信反代(如按 IP:3000 直连的隔离栈):任何转发头都可被
 *     客户端逐请求伪造,采信即等于「每请求换一个假 x-real-ip = 无限刷」绕过限流。故一律不信任、
 *     退回单一 "direct" 桶,宁可按端点全局限流(略过严)也不给伪造头开无限口子。
 * 默认沿用信任以不改动其它部署(尤其反代后)的既有行为;直连部署应显式置 0。
 */
export declare class RateLimitError extends Error {
    readonly retryAfter: number;
    constructor(retryAfter: number);
}
/** 从请求头解析客户端 IP。不信任代理头时(直连暴露)一律回退 "direct",防伪造头绕过限流。 */
export declare function clientIp(req: Request): string;
/**
 * 登录审计用客户端 IP。与限流的信任面**刻意不同**,不吃 RATE_LIMIT_TRUST_PROXY:
 * 限流采信伪造头=全站防线崩,直连暴露拓扑必须不信任(该开关管的就是这);而审计被伪造只污染
 * 伪造者自己那一行的展示,不信任的代价却是正常 WAF/反代流量全记 null=功能归零(生产实测踩过)。
 * 口径:x-real-ip 优先(会覆写的反代写入),否则 XFF 末段(最近一跳代理所记);isIP 严校验,
 * 非法串/缺头一律 null,绝不让垃圾载荷或 "direct" 桶名持久化进管理后台。
 * 治本=安全组收口直连端口后,伪造面整体消失。
 */
export declare function auditClientIp(req: Request): string | null;
/** 记一次命中;窗口内超过 limit 次抛 RateLimitError。now 可注入便于测试。 */
export declare function checkRateLimitKey(key: string, limit: number, windowSeconds: number, now?: number): void;
/** 原子预占多次命中；用于一个请求会创建多个独立付费任务的场景。 */
export declare function checkRateLimitKeyCost(key: string, cost: number, limit: number, windowSeconds: number, now?: number, reservationKey?: string): void;
/**
 * 退还该 key 最近一次命中——用于"预扣配额后下游失败,不该真占用"的场景(如 3D 提交供应商失败)。
 * 无命中则 no-op。同 key 时间戳可替换(只按窗口内计数,不追究归属),并发下退还聚合计数仍正确。
 */
export declare function refundRateLimitKey(key: string): void;
/** bucket + IP 组合键限流(对齐 Python check_rate_limit) */
export declare function checkRateLimit(bucket: string, req: Request, limit: number, windowSeconds: number, now?: number): void;
/** bucket + IP 成本限流:一个请求预占多次命中(如批量提交 N 个付费任务) */
export declare function checkRateLimitCost(bucket: string, req: Request, cost: number, limit: number, windowSeconds: number, now?: number, reservationKey?: string): void;
/** 测试用:清空计数 */
export declare function _resetRateLimit(): void;
