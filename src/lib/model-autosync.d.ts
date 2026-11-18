/**
 * 上游模型清单自动同步 —— 让无限画布的图片/视频模型列表**自己跟上** DataEyes 的上新。
 *
 * 背景:上游(platform.dataeyes.ai /v1/models)一个月能加几十个模型,手工把名字抄进
 * model-registry.ts 等于每次上新都欠一次发版;实测 213 条里已有 ~40 个媒体模型没登记。
 *
 * 判定信号(只有两个,都不完美,所以规则保守 + 名字/能力标签双判):
 *   1. supported_endpoint_types —— 网关声明的能力标签:`image-generation`、`*-video`、
 *      `*-query`(异步视频任务)、`H3-video`、`ali-video-synthesis` 等。真实可用,但**不全**:
 *      gpt-image-2.6-*、gemini-nano-banana-2.1、ByteDance-Seedream-5.0-pro 这类只挂
 *      `openai`,拿标签判会漏。
 *   2. 模型名 —— 覆盖第 1 条的漏网之鱼(image/seedream/flux/nano-banana/… /t2v/i2v/video/…)。
 *
 * ⚠️ 上游清单**给不出"最新/最佳"信号**:213 条 created 全是同一个常量(1626777600),
 *    没有发布时间、没有评分。所以本模块只做"补齐(看见就列)",不做"自动选最新/最佳"。
 *    真的要按"最新/最佳"排,只能各自维护按家族的版本规则,属另一件事。
 *
 * ⚠️ 图片与视频的**可用性天差地别**:
 *    · 图片:未登记的名字会落到 DataEyes 出图通道的通用链(/images/generations + model 入参,
 *      见 image-provider.ts),所以自动补进来的图片模型**开箱能打**。
 *    · 视频:每家一条私有路径(seedance /kling /vidu /grok … 见 video-service.ts),
 *      清单里"在册"不代表端点收。故只自动启用**已适配家族**的新版本。
 *
 * 定策(2026-11-06):选择器**只列能用的**——打不了的一律不进列表(去掉灰显),但仍进同步报表,
 * 等人工接通道 / AUTO_NOT_USABLE 移除后自然出现在选择器里。
 */
import { type ModelEntry } from "@/config/model-registry";
import { type UpstreamModel } from "@/lib/model-availability";
export type MediaCategory = "image" | "video";
/** DataEyes 出图通道的报文形态(与 image-provider.ts 的 DataEyesModelEntry 对齐)。 */
export type DataEyesImageFormat = "openai" | "openai_nosize" | "nanobanana_openai";
/**
 * 判定一条上游记录是不是画布可用的媒体模型。纯函数,可测。
 * 返回 null = 不是生图/生视频模型(LLM/嵌入/语音…),不进选择器。
 */
export declare function classifyMediaModel(id: string, endpointTypes?: readonly string[]): MediaCategory | null;
/**
 * 推断 DataEyes 出图通道的报文形态。只对**未登记**的模型生效(登记的以 image-provider 注册表为准)。
 * 命名规律来自已登记条目的实测口径:seedream 4.5+ 不收 size;gemini 系走多模态 chat。
 */
export declare function inferDataEyesImageFormat(id: string): DataEyesImageFormat;
/** 把上游 id 变成可读显示名:`gpt-image-2.5-flare` → `GPT Image 2.5 Flare`。 */
export declare function prettifyName(id: string): string;
export interface ExcludedAutoModel {
    id: string;
    reason: string;
}
export interface BuildAutoEntriesResult {
    /** 可直接并入目录的条目 —— 一律 enabled:true(只列"能用"的,打不了的不进选择器)。 */
    entries: ModelEntry[];
    /** 已发现但视频通道未适配、需人工接通道的 id 清单(报表用)。 */
    needsAdapter: string[];
    /** 已发现但当前打不了、被排除出选择器的条目(id + 原因),供同步报表排查。 */
    excluded: ExcludedAutoModel[];
}
/**
 * 由上游快照组装自动条目。纯函数:existingIds = 手工登记的 id(上游在册也不重复登记)。
 */
export declare function buildAutoEntries(upstream: readonly UpstreamModel[], existingIds: ReadonlySet<string>): BuildAutoEntriesResult;
/**
 * 拉上游清单 → 组装 → 写进注册表动态层。失败(无凭据/网络抖)时**保留上一次的条目**,不清空。
 * catalog 路由每次都会调它,进程内 TTL 由 model-availability 把关,不走网络时开销是常数级。
 */
export declare function syncAutoModels(): Promise<ModelEntry[]>;
/** 最近一次同步里"在册但打不了、被排除出选择器"的条目(报表用)。 */
export declare function autoSyncExcluded(): ExcludedAutoModel[];
