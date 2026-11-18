/** 单账号单会话策略的两个 env 旋钮,集中一处供登录闸与鉴权共用(DRY)。 */
/** 特性总开关。默认 on;SINGLE_SESSION_MODE=off 一键停用(登录闸旁路 + 鉴权不校验指纹)。 */
export declare function isSingleSessionOn(): boolean;
/** 活跃窗口毫秒数。默认 20 分钟;SINGLE_SESSION_WINDOW_MINUTES 可调,下限 1 分钟,非法回落默认。 */
export declare function sessionWindowMs(): number;
/**
 * 会话吊销哨兵:登出/改密后写入 activeSessionJti 的值。
 * 第一性:JWT 无状态,吊销必须靠服务端状态,而该状态列已存在——设计缺陷只在
 * 「null=放行一切」的老 token 迁移语义,登出置 null 等于把吊销写成了全量赦免。
 * 哨兵值不可能等于任何 token 的 jti(uuid),故写入后所有存量 token 一律失效;
 * 登录闸把哨兵视同「无活跃会话」(不弹顶号确认),鉴权把哨兵失配按 invalid(401 重登)
 * 而非 kicked 返回,避免误报「已在其他设备登录」。
 */
export declare const REVOKED_PREFIX = "revoked:";
export declare function newRevokedSentinel(): string;
export declare function isRevokedSentinel(v: string | null | undefined): boolean;
