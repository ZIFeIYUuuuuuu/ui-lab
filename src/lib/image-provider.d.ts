import { MAX_REFERENCE_IMAGES } from "@/lib/canvas/reference-limits";
export type ImageProviderKind = "aiping" | "dataeyes" | "mige" | "dalle" | "pollinations" | "local" | "lovart-agent" | "qwen";
export interface ImageGenerationRequest {
    provider?: ImageProviderKind;
    prompt: string;
    negativePrompt?: string;
    width?: number;
    height?: number;
    seed?: number;
    model?: string;
    referenceImageUrl?: string;
    /** 多参考图(连线互动/融合出图):与 referenceImageUrl 合并去重后按序喂给多模态通道。 */
    referenceImageUrls?: string[];
    /**
     * 资产归属段(存储改造 T4/T8 安全):经 ownerSegment 计算(租户 id/"pool"/"u-{userId}")。
     * 供参考图本地化(localizeReferenceUrl)的跨租户读盘守卫:参考图若是自家私有 asset-files key,
     * 其归属段必须 === 本段或 pool,否则拒绝读盘——堵「用他人私有 key 当参考图套图」跨租户读。
     */
    assetOwner?: string;
    /**
     * 显式允许「主通道失败/超时 → 免费 pollinations 真出图」兜底。仅画布快捷出图开启(用户诉求:
     * 统一走 DataEyes gpt-image-2,高延迟就用 pollinations)。默认不开,不影响 agent/资产/电商等
     * 付费质量链的既有回退(避免付费链静默掉到免费低质通道)。pollinations 是真出图、失败如实报错,
     * 不是 local 占位,不会重演 07-10 紫图假成功。
     */
    freeFallback?: boolean;
    /**
     * i2i 并投竞速路数(付费加速)。>1 时同时向前 N 个候选通道发同一请求,取最快成功者、
     * 其余立即 abort。耗时从串行的 t₁+t₂ 变成 min(t₁,t₂),削的是尾延迟而非均值。
     * 成本真实翻倍(上游按请求计费,abort 不退),这正是加速费的成本依据——不是人为设限再收费。
     * 默认 1(串行轮转),免费路径行为零变更。实际路数由 clampHedgeLanes 按可用候选数收敛。
     */
    hedgeLanes?: number;
    /** Receipt-tracked runs stop submitting if an earlier result is unknown. */
    stopOnUnknownSubmission?: boolean;
    /**
     * 显式豁免不烤字守卫。**仅限「文字本身就是交付物」的路径**,现有三个豁免口:
     * ① AI 字体/书法艺术字(src/lib/font/prompt.ts);② 视频定帧插针(video-studio/pinned-keyframe.ts);
     * ③ 对话出图的图上文字直出——run-turn 按 prompt 里的 TEXT TO RENDER 标记放行
     *   (wantsRenderedText,见 text-guard.ts;随行追加排版护栏+乱码质检,2026-08-19 翻面)。
     * 其余普通出图一律不要开:裸开=把无护栏无质检的火星文重新放回来。默认 false。
     */
    allowText?: boolean;
    /**
     * 发起方角色。生成冻结闸用它判定是否放行。
     * **缺省即视为不可信**:冻结期不带此字段的请求一律拒(fail-closed)——
     * 未枚举到的调用路径被拦下是正确行为,不是回归。
     */
    requesterRole?: string;
    options?: Record<string, unknown>;
}
/** 单次请求最多携带的参考图数,超出截断(多模态通道对图片数有限制,也防误传大数组)。
 * 定义搬到 canvas/reference-limits.ts:客户端上传多图时要用同一个数决定打几个标记,
 * 而客户端不能引本模块(整条 provider 链会被打进浏览器包)。此处 re-export 保持既有引用不变。 */
export { MAX_REFERENCE_IMAGES };
/**
 * 从 gemini/NanoBanana 的 chat 回包文本里提取生成图。
 * ⚠️主形态=markdown 内嵌 base64(生产 _extract_base64_from_markdown 同款):
 * `![image](data:image/png;base64,...)`,http 直链只是部分渠道的次形态。
 * 只认 http 的旧写法会把已扣费的成功生成误判成 failed(7-08 换装事故根因之一)。
 */
export declare function extractImageUrlFromChatContent(text: string): string;
/** 模型能不能吃参考图:nanobanana 走多模态天然能吃;openai 格式的要看注册表 i2i 位。
 *  千问图像(百炼):i2i 是官方文档写明的能力(3.0 系列 1-3 张参考图),按文档登记,不靠猜。 */
export declare function modelAcceptsReferenceImages(model: string): boolean;
/**
 * DataEyes 通道的默认生图模型。全局默认模型归别的通道(千问)时必须换回本通道能打的档,
 * 否则发出去的 model 会在 DataEyes 上 503 model_not_found —— 而那正是"改一个默认值"最容易炸的地方。
 */
export declare function dataeyesChannelDefaultImageModel(): string;
/**
 * 带参考图请求的候选模型链(**DataEyes 通道内部用**):调用方选的吃图模型 →
 * 配置的 i2i 默认(MODEL_DEFAULTS.image.i2i) → 本通道 pro 档 → gemini-2.5-flash-image 兜底。
 * ⚠️ 只收 DataEyes 能打的模型:默认生图模型已换成千问(另一个通道,见 QwenImageProvider),
 *    那种情况下把它过滤掉——把一个本通道打不出的模型留在链路里,等于每一轮都白等一次 503。
 * 「吃图」不再等同于 nanobanana:seedream 经 images/generations 的 `image` 入参同样吃图
 * (实测三形态 url/数组/data-base64 均有阴性对照),故按注册表能力位判,不按格式判。
 */
export declare function buildI2IModelCandidates(model?: string): string[];
/** 并投路数硬帽:再多路收益递减(min 已被最快通道锁死),成本却线性涨。 */
export declare const MAX_HEDGE_LANES = 3;
/**
 * 把请求的并投路数收敛到「实际能打出来的路数」。
 * ⚠️计费必须以本函数的返回值为准,不能以用户请求值为准:候选链只有 2 个通道时收 3 路的钱
 * 就是收了打不出的路,那是假加速。route 层可先用 buildI2IModelCandidates().length 预算。
 */
export declare function clampHedgeLanes(requested: unknown, availableCandidates: number): number;
/** 合并单数/复数参考图字段:保序、去重、截断。返回空数组 = 纯文生图。 */
export declare function collectReferenceUrls(req: Pick<ImageGenerationRequest, "referenceImageUrl" | "referenceImageUrls">): string[];
/**
 * 参考图本地化:发给多模态通道前统一转 data URI。
 * 网关代下载外链受策略限制(实测 DataEyes gemini 拒绝非 80/443 端口,自家 :3000
 * 转存件全灭=换装/融合 i2i 静默失败),与生产 _coerce_image_ref 同思路:上游零下载假设。
 * data: 原样;自家 /api/uploads/ 读盘;其余 http(s) 本地抓一把;失败退回原 URL 不拦路。
 */
export declare function localizeReferenceUrl(url: string, io?: {
    readFile?: (p: string) => Promise<Buffer>;
    fetchImpl?: typeof fetch;
}, allowedOwner?: string): Promise<string>;
export interface GeneratedImage {
    url: string;
    width?: number;
    height?: number;
    seed?: number;
    providerAssetId?: string;
}
export interface ImageGenerationResult {
    /** All attempted upstream submissions were definitely rejected. Absence means uncertain. */
    submissionRejected?: true;
    provider: string;
    status: "succeeded" | "failed";
    images: GeneratedImage[];
    raw?: Record<string, unknown>;
    billing?: {
        costMicros: number | null;
    };
}
export interface ProviderDescriptor {
    name: string;
    displayName: string;
    description: string;
}
export interface ImageProvider {
    readonly descriptor: ProviderDescriptor;
    generate(request: ImageGenerationRequest): Promise<ImageGenerationResult>;
}
export declare function isDevImageFreeOnlyEnabled(): boolean;
export declare function resolveImageProviderAttemptOrder(preferred?: ImageProviderKind): ImageProviderKind[];
/** 宽/高就近归一到 16 的倍数(下限 16):上游图像接口的硬约束,见 generateOpenAIFormat 内注释。 */
export declare function snapDimension16(n: number): number;
/**
 * 图像通道的 base/key,**与 vision/视频解耦**。DATAEYES_API_KEY 被 image/vision/video 四通道共用,
 * 直接改它会连累视频(海外 key 打国内视频 base → 401)。所以出图优先读 DATAEYES_IMAGE_*,
 * 缺省才回落共享的 DATAEYES_BASE_URL / DATAEYES_API_KEY —— 只让出图能独立指海外 gemini。
 */
export declare function resolveImageBaseUrl(): string;
export declare function resolveImageKey(): string;
/** 千问图像模型判据。命中即按模型前缀钉死本通道(见 ImageGenerationService.generate)。 */
export declare function isQwenImageModel(model?: string | null): boolean;
/** 名字点名的出图通道;没点名(DataEyes 家族或空)返回 undefined = 交给默认通道链。 */
export declare function resolveImageChannel(model?: string | null): ImageProviderKind | undefined;
/**
 * 把画布给的宽高折算成千问的 size 串。越界时**等比收敛**(先夹长宽比、再夹面积),不动构图;
 * 缺省/非法返回 undefined = 交给模型按提示词自荐分辨率(协议允许)。
 */
export declare function buildQwenImageSize(width?: number, height?: number): string | undefined;
/** 组装 content:参考图对象在前、文字在后(文档:1-3 个 {"image"} + 恰好 1 个 {"text"})。 */
export declare function buildQwenImageContent(prompt: string, referenceUrls?: string[]): Array<Record<string, string>>;
/** 从千问同步回包取图 URL:output.choices[0].message.content[].image。 */
export declare function parseQwenImageResult(data: unknown): string;
export declare class ImageGenerationService {
    private providers;
    constructor();
    register(provider: ImageProvider): void;
    getProvider(name: string): ImageProvider | undefined;
    listProviders(): ProviderDescriptor[];
    /** Generate an image, trying the requested provider then falling back through the chain. */
    generate(rawRequest: ImageGenerationRequest): Promise<ImageGenerationResult>;
    /** 单个 provider 意外抛错(mige 提交 fetch 等历史上无 catch 的路径)不打断降级链,收敛成 failed。 */
    private safeGenerate;
}
/** Global singleton */
export declare const imageGenerationService: ImageGenerationService;
