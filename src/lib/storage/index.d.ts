import { type OssConfig, type OssCredentials } from "./oss-client";
export interface PutAssetInput {
    tenantId: string | null;
    category: string;
    bytes: Uint8Array;
    ext: string;
    contentType?: string;
}
export type OssPutFn = (key: string, bytes: Uint8Array, contentType?: string) => Promise<void>;
export interface PutAssetDeps {
    uploadsDir: string;
    /** null = OSS 未配置(disabled 形态) */
    ossPut: OssPutFn | null;
    now?: () => Date;
    uuid?: () => string;
}
export interface PutAssetResult {
    key: string;
    url: string;
    ossStatus: "stored" | "pending" | "disabled";
}
export declare const PENDING_LIST = ".oss-pending.jsonl";
/** key 生成:各段白名单校验,任何越界直接抛(宁可拒绝不可拼出怪 key) */
export declare function keyFor(tenantId: string | null, category: string, ext: string, now?: Date, uuid?: () => string): string;
/** key → 应用内 URL(鉴权门路由);DB/前端只见这条,后端形态变化零感知 */
export declare function assetUrl(key: string): string;
/**
 * 自家私有资产绝对 URL → 附带取件票的同 URL(递给供应商前现签);
 * 非自家形态/解析失败原样返回——对老 /api/uploads 与外链是无害恒等。
 *
 * 单斜杠相对路径(画布节点里实存的 `/api/asset-files/...` 老数据)先按 MOYAG_PUBLIC_ORIGIN
 * 补全再签:本函数的每个调用方都站在"把 URL 递给外部供应商"的接缝上,相对路径在那头
 * 必然拉不到(seedance 读盘路径不受影响,补全后 own-url 解析照样剥 origin)。
 * origin 未配置(本地开发)不造假地址,维持恒等——与 video-store.resolveOrigin 同口径。
 */
export declare function withProviderTicket(url: string, ttlSec?: number, nowSec?: number): string;
export declare function putAsset(input: PutAssetInput, deps: PutAssetDeps): Promise<PutAssetResult>;
/**
 * 往补传清单追加一条待传记录。经串行锁,避免与 flush 末尾的清单重写互相覆盖(灾备记录静默丢失)。
 * 自身失败不连坐调用方——清单写不进去也不该让一次已经花过钱的生成失败。
 */
export declare function queueOssPending(deps: {
    uploadsDir: string;
    now?: () => Date;
}, rec: {
    key: string;
    contentType?: string;
    size: number;
    error: unknown;
}): Promise<void>;
/**
 * pending 补传消费者(T8 审查:补上"只写不读"缺的一环——否则 OSS 抖动落的 pending 永不补,
 * 换卷即静默丢,灾备承诺被架空)。逐行读 .oss-pending.jsonl,本地件重传 OSS:成功剔除、
 * 仍失败保留待下轮、本地件已删则剔除(无源可补)。由 video-polling-worker 每轮触发。
 * 重入即返回(单飞);无清单/未配 OSS 秒退。
 */
export declare function flushOssPending(deps: {
    uploadsDir: string;
    ossPut: OssPutFn | null;
}): Promise<{
    flushed: number;
    remaining: number;
}>;
/**
 * 回填本地缓存时用的临时件后缀。约定只此一处:写的人(下载路由)和扫的人
 * (sweepStaleTempFiles)必须认同一个串,各写各的迟早对不上。
 */
export declare const TEMP_SUFFIX = ".tmp-";
/** 孤儿临时件的判定年龄。远大于任何一次在飞下载,不会误删正在写的件。 */
export declare const TEMP_MAX_AGE_MS: number;
/**
 * 清扫回填缓存留下的孤儿临时件。
 *
 * 为什么非有不可:写临时件+rename 保证了"绝不留残件顶替正片",但临时件本身得有人收。
 * 进程被 SIGTERM(蓝绿切换)或 OOM 打断时,调用方的 catch 根本不会执行;rm 自己也可能
 * EBUSY。每个孤儿最大 200MB,跨发布单调累积,而这块 40G 盘与生产 PostgreSQL 共用、
 * 已经把生产打挂过两次。且蓝绿切换后本地缓存天然为空,兜底回填是常态路径不是边角,
 * 所以孤儿也是常态。
 *
 * 只删够老的:正在写的临时件 mtime 是新的,不会被误伤。单个文件失败不影响其余。
 */
export declare function sweepStaleTempFiles(deps: {
    uploadsDir: string;
    maxAgeMs?: number;
    now?: () => number;
}): Promise<{
    removed: number;
}>;
export type OssGetFn = (key: string) => Promise<Uint8Array | null>;
/**
 * 流式取件:只交出响应体,不缓冲。
 *
 * 为什么不能都用 makeOssGet:它 `await res.arrayBuffer()`,整件进内存。图片无所谓,成片不行
 * ——单件上限 200MB(MAX_VIDEO_BYTES),而 vats.service 跑在 MemoryMax=12G 且无 swap 下,
 * 几十个并发下载就能把进程 OOM 掉。蓝绿发布后本地缓存天然是空的,那阵子兜底恰恰是**默认**
 * 路径而不是边角,所以这条必须与文件大小无关地占用常量内存。
 * size 取自 content-length(上游省略则为 null,调用方据此决定要不要发 Content-Length)。
 */
export type OssGetStreamFn = (key: string) => Promise<{
    body: ReadableStream<Uint8Array>;
    size: number | null;
} | null>;
interface CredentialSource {
    getCredentials(): Promise<OssCredentials>;
    /** 可选:STS 凭据过期时刻(epoch ms),签名直链用来给 URL 寿命封顶 */
    credentialExpiryMs?(): number;
}
/** 组一个真下载函数:签名 GET,404 → null(交由上层 404),其余非 2xx 抛 */
export declare function makeOssGet(cfg: OssConfig, provider: CredentialSource, fetchFn?: typeof fetch): OssGetFn;
/** 连接+响应头阶段的超时;body 传输不设上限(大件流式下发本来就慢)。 */
export declare const OSS_GET_HEADERS_TIMEOUT_MS = 60000;
/**
 * 同 makeOssGet 的签名与错误口径(404 → null,其余非 2xx 抛),但把响应体原样交出去,
 * 内存占用与件大小无关。复用同一个 buildSignedRequest,不另起一套签名。
 *
 * ⚠️超时只盖"连接+响应头"这一段,拿到响应头就解除:
 * - 沿用 makeOssGet 那个 AbortSignal.timeout(60s) 是错的——它是**整段**超时,连 body 传输
 *   一起算,200MB 的成片在慢管道上必被中途掐断;
 * - 但完全不设也是错的——OSS 抖动留下的半开连接会把这个 handler 永久钉住(这台机器有过
 *   瞬断记录),EMFILE 之下还会自我放大。
 * 所以用一个自己管的 AbortController:响应头到手即 clearTimeout,之后 body 爱传多久传多久。
 */
export declare function makeOssGetStream(cfg: OssConfig, provider: CredentialSource, fetchFn?: typeof fetch): OssGetStreamFn;
/** 流式取件到本地路径。true=已落地,false=OSS 上没有(交由上层 404/报错)。 */
export type OssGetToFileFn = (key: string, destPath: string) => Promise<boolean>;
/**
 * "把 key 下载成一个文件" —— 建在 makeOssGetStream 之上的**薄薄一层**,不另起签名/超时。
 *
 * 为什么值得单独有这个动词:ossGetStream 交出来的是流,而它的两个真实消费者要的都是
 * "落到路径 P"(asset-server.ensureLocal 的本地 miss 回落、model3d import-worker 取源文件)。
 * 让两边各自写一遍 pipeline + 临时文件 + rename,等于把下面这条容易写错的保证复制两份:
 *
 * ⭐先写临时文件再 rename,而不是直写目标路径:流式写是**可中断**的,直写时网络断在中途
 * 会留下一个大小不对的文件,而 ensureLocal 判本地命中只 stat 存在性、不比长度 ——
 * 下一次请求就会把这半截文件当完整资产原样吐给客户端(截断的 200,不是 404)。
 * rename 在同目录内是原子的:要么没有,要么完整。
 * (同一条道理 putAsset 里刚踩过,见上面"本地写失败要 rm 残件"那段。)
 *
 * ⭐临时名用 `.part-<uuid>-<原名>` 这种**前导点**形态,不用 `<原名>.part-<uuid>`:
 * 后缀形态会原样通过 auth/asset-access 的段白名单(实测 parseAssetKey 接受它),
 * 等于把下载到一半的文件放进了对外可取件的命名空间。那条白名单的前导点规则本来就是
 * 为"内部文件不进命名空间"设的,顺着它写就自动被挡在外面。
 */
export declare function makeOssGetToFile(getStream: OssGetStreamFn): OssGetToFileFn;
/** 对象是否在桶上 + 它存的 content-type;404→exists:false;其余非 2xx 抛(交调用方降级) */
export type OssHeadFn = (key: string) => Promise<{
    exists: boolean;
    contentType: string | null;
}>;
export declare function makeOssHead(cfg: OssConfig, provider: CredentialSource, fetchFn?: typeof fetch): OssHeadFn;
/** 签名直链;null = 此刻不宜发直链(STS 余命不足),调用方走本地流 */
export type OssSignGetUrlFn = (key: string, ttlSec: number) => Promise<{
    url: string;
    expiresAtSec: number;
} | null>;
export declare function makeOssSignGetUrl(cfg: OssConfig, provider: CredentialSource, publicEndpointOverride?: string, nowSec?: () => number): OssSignGetUrlFn;
/** 组一个真上传函数:签名 PUT 到桶,非 2xx 抛错(putAsset 里转 pending) */
export declare function makeOssPut(cfg: OssConfig, provider: CredentialSource, fetchFn?: typeof fetch): OssPutFn;
/** 与既有 /api/uploads 同一物理基座(prod 蓝绿下即 shared 卷) */
export declare function resolveUploadsDir(): string;
export interface Storage {
    putAsset(input: PutAssetInput): Promise<PutAssetResult>;
    assetUrl(key: string): string;
    /** null = OSS 未配置(本地开发);资产门用它做本地 miss 回落 */
    ossGet: OssGetFn | null;
    /** null = OSS 未配置;大件(成片下载)走它,避免整件进内存 */
    ossGetStream: OssGetStreamFn | null;
    /**
     * null = OSS 未配置。**凡是"取回来只为落盘"的消费者都该用它** —— 它在 ossGetStream 之上
     * 补了临时文件 + rename 的原子保证,免得每个消费者各写一遍(写漏了就是半截文件冒充完整资产)。
     * ossGet 保留给真需要 bytes 在手的场景(/api/uploads 的 legacy 兜底直接把字节当响应体)。
     */
    ossGetToFile: OssGetToFileFn | null;
    /** null = OSS 未配置;upload-store 等自组 putAsset deps 时复用同一装配 */
    ossPut: OssPutFn | null;
    /** null = OSS 未配置;资产门 302 直链前探对象是否在桶上 */
    ossHead: OssHeadFn | null;
    /** null = OSS 未配置;资产门给媒体标签签发的 302 直链 */
    ossSignGetUrl: OssSignGetUrlFn | null;
}
/** env 装配的默认单例:仿 getMailer() 前例——配置齐走 OSS 双写,否则纯本地 */
export declare function getStorage(): Storage;
export {};
