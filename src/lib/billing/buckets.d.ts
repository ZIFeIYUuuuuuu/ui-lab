export type BucketSource = "subscription" | "recharge" | "signup" | "signup_invite" | "credit_code" | "refund" | "admin" | "legacy";
/** 只用到 creditBucket 的最小客户端形状(db 与 $transaction 回调参数都满足)。 */
export type BucketClient = {
    creditBucket: {
        create: (a: any) => Promise<any>;
        findMany: (a: any) => Promise<any[]>;
        updateMany: (a: any) => Promise<{
            count: number;
        }>;
    };
};
/** 充值批次有效期(天)。默认 365,置 0/负数 = 永不过期。 */
export declare function rechargeTtlDays(): number;
/** 过期清扫总开关:默认关(只出报告不动钱)。真清零要求显式 CREDIT_BUCKET_EXPIRY_ENFORCE=1。 */
export declare function expiryEnforced(): boolean;
/** 按源算出批次到期时刻。`from` 用于 subscription(本期结束时刻)与 recharge(now+TTL)。 */
export declare function expiresAtForSource(source: BucketSource, opts: {
    now: Date;
    periodEnd?: Date;
}): Date | null;
export interface GrantBucketInput {
    userId: string;
    source: BucketSource;
    amount: number;
    expiresAt?: Date | null;
    /** 关掉兜底 try/catch,让异常上抛(仅供测试/严格调用方)。默认吞掉,绝不打断主流程。 */
    strict?: boolean;
}
/**
 * 登记一个积分批次。best-effort:金额<=0 直接 no-op;异常默认吞掉。
 * 需要与其它写同事务时,把 tx 传进来(它就成了普通 insert,失败会随事务回滚——那是调用方的选择)。
 */
export declare function grantBucket(input: GrantBucketInput, client?: BucketClient): Promise<void>;
/**
 * FEFO 消费:按 expiresAt 升序(null 排最后)逐批扣减,累计扣到 amount 为止。
 * 同样 best-effort(从不抛),因为它是扣费成功后的影子动作——批次没跟上顶多过期判断略偏,
 * 绝不能因为影子表故障把一次已经扣成功的生成判成失败。
 */
export declare function consumeBuckets(userId: string, amount: number, client?: BucketClient): Promise<void>;
export interface ExpireBucketResult {
    /** 命中「已过期且仍有剩余」的批次数 */
    candidates: number;
    /** 实际清零并扣减用户余额的批次数(生效模式下) */
    expired: number;
    /** 从用户余额里烧掉的积分总量 */
    burnedCredits: number;
    /** 本次扫描的批次数(报告用) */
    scanned: number;
}
/**
 * 过期清扫。**默认 dry-run**:只统计不动钱;仅当 expiryEnforced() 为真才真正清零。
 *
 * 生效时对每个候选批次:
 *   ① CAS 把 remaining 清零(where id + remaining=读到值)→ 只有一个赢家,重放/并发幂等;
 *   ② 从 User.credits 扣减(夹到 min(remaining, 当前余额),绝不把余额打成负);
 *   ③ 落一条 reason="expire" 的负流水(账本不留白,余额变动可审计)。
 * ①②③ 同事务,进程死在任何一步都整体回滚,不出现「批清零了钱没扣」。
 */
export declare function expireCreditBuckets(now?: Date, limit?: number): Promise<ExpireBucketResult>;
/** 单用户批次快照(后台/自查用):列出未消费完的批次与到期时间。 */
export declare function listUserBuckets(userId: string): Promise<any>;
