/**
 * 重型子进程并发闸(ffmpeg / pdftoppm / pdfimages / 3D 转换器 …)。
 *
 * 为什么需要它:全仓 14 个模块直接 spawn 外部程序,**没有任何全局上限**。它们都跑在
 * vats.service 这个 cgroup 里(MemoryMax=12G,**机器无 swap**),而 web 进程只有一个 ——
 * 够多的重活同时开(单次 blender 峰值约 1.69G,大视频 ffmpeg 也是几百 MB 起),
 * cgroup 一超就是整进程被 SIGKILL:**倒的不是那一个请求,是所有客户**。
 * 限的是「同时在跑几个」,不是「每秒来几个」—— 速率闸对这种形态毫无约束
 * (同 @/lib/concurrency 的头注释)。
 *
 * 🚨 **绝对不要拿它去包"探测二进制在不在"的那种调用**(`ffmpeg -version` 之类)。
 * 每个重活模块都先 `resolveFfmpeg()` 探一次路径,而那个探测是在重活**内部**发生的:
 * 若探测也要抢槽位,一个已持槽的任务就会等一个永远不会释放的槽 —— 池子一满即死锁。
 * 规矩:**只包真正干活的那一次调用**,探测走裸 execFile。
 *
 * 单进程内存计数就够:三个 unit(vats / render-worker / import-worker)各有各的
 * cgroup 内存预算,本来就该各限各的,不需要跨进程协调。
 */
export declare class SubprocessBusyError extends Error {
    readonly retryAfterSeconds: number;
    constructor(reason: "queue-full" | "timeout", retryAfterSeconds?: number);
}
/**
 * 判别"容量不足"与"真失败"。**必须有人用它** —— 否则闸一挤,上游那些
 * `catch { 一律当永久失败 }` 会把"稍后再试"记成"渲染失败/导入失败"并退款结案,
 * 用户得重新提交。容量是瞬时状态,不是终态。
 * 跨 chunk/跨 bundle 可能有多份类定义,故按 name 判而不用 instanceof。
 */
export declare function isSubprocessBusy(error: unknown): error is SubprocessBusyError;
export interface Limiter {
    run<T>(fn: () => Promise<T>): Promise<T>;
    stats(): {
        active: number;
        queued: number;
    };
}
export interface LimiterOptions {
    /** 同时在跑的重型子进程上限 */
    limit: number;
    /** 最多允许多少个在排队(超了快速失败,不无声堆到 OOM) */
    maxQueue: number;
    /** 排队等待上限;等不到就报错,别让请求吊死 */
    acquireTimeoutMs: number;
}
export declare function createLimiter(opts: LimiterOptions): Limiter;
/**
 * **重档**:整文件解码/编码/转换 —— blender、3D 转换脚本、整段 ffmpeg 转码、
 * 全片扫描(`-f null -`、逐帧 ffprobe)。这一档才是 OOM 的来源(blender 峰值约 1.69G)。
 *
 * 队列深度与等待上限必须**互相对得上**:持槽时长 H、并发 L、队列深 Q 时,
 * 队尾要等约 `(Q/L)·H`。原来 L=2/Q=6/等待 120s,而 ffmpeg 自己就跑 120s、
 * blender 跑 300s —— 队列里 3 号往后**必然**在还没轮到时就超时,
 * `maxQueue: 6` 是句空话。现在把等待放到 600s(覆盖 `(4/2+1)×300s`)、
 * 队列收到 4,让"排得上"与"排得到"一致。
 */
export declare const heavySubprocessLimiter: Limiter;
/**
 * **轻档**:单帧抽图、缩略图、`-c copy` 混流 —— 秒级、内存以十 MB 计。
 * 它们**不是** OOM 的来源,拿重档去关只会制造新故障:一个项目里 9 个视频的
 * 缩略图是并发发起的,用 2 并发去接就是一半的图永久 404。
 * 这一档存在的目的只有一个:防止"一次请求扇出 N 个进程"的 spawn 风暴,
 * 所以上限给得宽、等待给得短(等不到就说明真的忙,快速失败好过让页面吊死)。
 */
export declare const lightSubprocessLimiter: Limiter;
/**
 * **文档转换档**(soffice 转 PDF/CSV)。为什么不能塞进轻档:轻档的等待只有 20s,
 * 而 soffice 冷启动几秒、超时给到 120s —— 按本文件开头那条队列算术,
 * 6 个转换一占槽,轻档队列里的缩略图/抽帧/`-c copy` 就**必然**等不到而失败。
 * 它们是页面上一次扇出 9 个的活,被文档上传饿死是跨功能的回归。
 *
 * 本档自己的算术:H 最坏 120s、L=3、Q=2 → 队尾约等 `(2/3)×120 ≈ 80s`,压在 90s 等待之内,
 * 「排得上」与「排得到」对得齐。Q 给得小是有意的:这是**同步的上传请求**,
 * 排太久还不如快速失败让用户重试(路由 maxDuration 只有 300s)。
 */
export declare const officeConvertLimiter: Limiter;
/** 文档转换档:soffice。挤满时抛 SubprocessBusyError,**必须**被上游认出来当"稍后再试"。 */
export declare function runOfficeConvert<T>(fn: () => Promise<T>): Promise<T>;
/** 重档:包住**真正干活**的那一次调用(不要包 `-version` 探测,见文件头) */
export declare function runHeavySubprocess<T>(fn: () => Promise<T>): Promise<T>;
/** 轻档:秒级、小内存,但可能被一次请求扇出很多个 */
export declare function runLightSubprocess<T>(fn: () => Promise<T>): Promise<T>;
