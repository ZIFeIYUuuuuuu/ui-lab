/** 能跑 user/creditTransaction 写操作的最小客户端形状 —— db 与 $transaction 回调参数都满足 */
type CreditsClient = {
    user: {
        update: (a: any) => Promise<any>;
        findUnique: (a: any) => Promise<any>;
    };
    creditTransaction: {
        create: (a: any) => Promise<any>;
    };
};
/** charge 侧多用一个 updateMany(条件扣款),单列以免把 refund 的形状放宽 */
type CreditsClientRW = CreditsClient & {
    user: {
        updateMany: (a: any) => Promise<{
            count: number;
        }>;
    };
};
export declare const CREDIT_COST: {
    /** 单张图片:供应商 ¥0.2~0.5,定价 10 积分(¥1)。电商套图/Agent 运行按产出张数 ×image。 */
    readonly image: number;
    /** 单次抠图:阿里云视觉智能/本地语义/像素兜底统一按次计费,默认 10 积分。 */
    readonly cutout: number;
    /** 单条视频:供应商 ¥1~3,定价 60 积分(¥6)。 */
    readonly video: number;
    /** 单个 3D 模型:供应商 ¥2.2,定价 150 积分(¥15,对齐 3D 需求文档 ¥15~25)。 */
    readonly model3d: number;
    /** 单支口播视频(克隆音色 TTS+口型出片):供应商 lp 档 ≈¥0.02/秒+TTS 忽略不计,
     * 定价对齐 video 60 积分(2026-07-24 口径:一支一价,内部分段不按段乘)。 */
    readonly narration: number;
    /** 可灵短稿口播(≤12s,真微表情):官方 ¥0.4/秒(std),12s 顶格成本 ¥4.8。
     * 与 lp 档同倍率(60 积分/¥3 成本=20 积分每¥)→ 4.8×20≈96,取整 100(2026-08-03 老板拍板:按可灵成本加价)。
     * 预扣按「脚本估算会走哪个引擎」定档;实测超限降档回 lp 时执行器退差价,绝不中途加价。 */
    readonly narrationKling: number;
    /** 单次自动剪辑出片:纯本机 ffmpeg 裁切拼接,无供应商成本,边际成本只是自家 CPU,
     * 所以远低于 video。暂定 10 积分(¥1)防白嫖,真实定价待老板拍;置 0 即免费且不落账。 */
    readonly render: number;
    /** 单次 CAD 参数化建模(首建含一次大模型出规格;参数重建免费——那是功能核心,收费等于废掉)。
     * 纯本机内核无供应商成本,暂定 10 积分防白嫖(对齐 render 先例);置 0 即免费且不落账。真实定价待老板拍。 */
    readonly cad: number;
    /** 单次转格式(纯本机重编码,零供应商成本,毫秒级):**默认 0 = 免费且不落账**
     * (Andrew 拍板,对齐 render/cad「置 0 即免费」先例;转个格式收费观感伤留存)。
     * 运营要收费改 env CREDIT_COST_CONVERT 即可,执行器的 charge/refund 契约对 >0 自动生效。 */
    readonly convert: number;
    /**
     * i2i 并投竞速(付费加速)每多打一路的价钱。同时向 N 个通道发同一请求取最快返回,
     * 落败路的上游调用照样计费、abort 不退,所以每多一路的边际成本 ≈ 一次出图。
     * 故与 image 同价:多付一张图的钱,换真实少等一截尾延迟——不是人为设限再收费解除。
     * 收几路的钱以服务端 clampHedgeLanes 的实际路数为准,不以前端请求值为准。
     */
    readonly accelerateLane: number;
};
export type ChargeReason = "image"
/** 出图 + 并投加速的合并单笔(账本可按此 reason 筛出加速消费做对账)。 */
 | "image_accelerated" | "cutout"
/** 转格式(本机重编码,默认 0 积分;置 >0 时才落账)。 */
 | "convert" | "video" | "model3d" | "narration" | "render" | "cad" | "ecommerce" | "agent" | "recharge" | "refund" | "admin" | "signup" | "signup_invite"
/** 订阅月度额度发放(正 delta,非用量)。 */
 | "subscription"
/** 积分批次过期清零(负 delta,非用量;P1-7)。 */
 | "expire";
export interface LedgerMeta {
    reason: ChargeReason | string;
    /** 关联对象类型(videoTask | model3dTask | asset | creditOrder …),便于对账溯源。 */
    refType?: string;
    refId?: string;
    /**
     * 成本归属(P0-3)。消费类流水带上这些字段才能算毛利;纯「钱的搬运」(充值/退款/调账)
     * 不传,落 null。全部可选 = 现有调用点零改动也能编译,再按需逐个补。
     */
    provider?: string | null;
    modelName?: string | null;
    imageCount?: number | null;
    videoSeconds?: number | null;
    gpuSeconds?: number | null;
    /** 上游采购成本估算,单位 1e-6 元(整数,避免浮点漂移)。null=仓库未登记。 */
    estimatedCostMicros?: number | null;
}
/** 余额不足:携带所需与当前余额,路由据此返回 402 + 引导充值。 */
export declare class InsufficientCreditsError extends Error {
    readonly required: number;
    readonly balance: number;
    constructor(required: number, balance: number);
}
export declare function getBalance(userId: string): Promise<number>;
/**
 * 原子扣费:一次条件更新完成"校验余额+扣款",count===0 抛 InsufficientCreditsError。
 * 同事务落一条负流水。cost<=0 直接返回当前余额(不写账本),便于价目为 0 的动作无副作用通过。
 */
export declare function charge(userId: string, cost: number, meta: LedgerMeta, 
/**
 * 可选:加入调用方已开着的事务。用途是把"扣费"与"任务认领行"绑成一次原子写 ——
 * 否则扣费先落、任务行要等供应商调用(分钟级)返回后才落库,进程死在中间就是
 * 钱扣了、行没有、账本那条负流水还指不向任何东西,任何对账程序都发现不了。
 * 余额不足在事务内抛,认领行随之回滚,不留半截。
 */
tx?: CreditsClientRW, options?: {
    deferBucketConsumption?: boolean;
}): Promise<{
    balanceAfter: number;
}>;
/**
 * 退费/补偿:原子加账 + 落一条正流水。amount<=0 no-op。
 * ⚠️幂等由调用方保证(异步任务只在"转终态失败的赢家"里退一次),本原语每调一次就加一次。
 */
export declare function refund(userId: string, amount: number, meta: LedgerMeta, 
/**
 * 可选:加入调用方**已经开着**的事务,而不是自己再开一个。
 *
 * 为什么需要:对账 worker 的形态是「先把任务 CAS 成 failed,再退款」。两条独立事务之间
 * 进程一死(OOM / 部署 SIGKILL),任务就永远停在 failed —— 而 failed 已不在 INFLIGHT
 * 扫描窗口里,**没有任何代码路径会再回来退这笔钱**,用户静默损失一次生成的积分。
 * 传 tx 进来,标记与退款同生共死,那个窗口就不存在了。
 */
tx?: CreditsClient, options?: {
    deferBucketGrant?: boolean;
}): Promise<{
    balanceAfter: number;
}>;
export {};
