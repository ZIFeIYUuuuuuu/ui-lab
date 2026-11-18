/**
 * 模型可用性判定 —— 无限画布 Agent 的模型选择器据此隐藏不可用模型。
 *
 * 判定信号(按强度;判不出来一律 fail-open,不让一次网络抖动清空整个选择器):
 *   1. runtime  真实调用的硬结果:成功=可用;model_not_found 一类硬失败=短期不可用
 *   2. config   通道缺凭据 = 本机根本打不出去(镜像各 provider 的取 key 逻辑)
 *   3. upstream DataEyes /models 在册 id(TTL 缓存;拉取失败保留上一次结论)
 *   4. default  三个信号都没结论 = 可用
 *
 * ⚠️ 这里绝不做花钱的出图探针:选择器渲染不能触发计费。真机付费探针只走
 *    scripts/audit-model-availability.mjs(AUDIT_IMAGEGEN=1),人工跑。
 *
 * 缓存是**进程内**的:单进程 standalone 部署下等价于全站共享,重启后重新学习。
 */
import type { ModelEntry } from "@/config/model-registry";
export type AvailabilitySource = "runtime" | "config" | "upstream" | "default";
export interface ModelAvailability {
    /** false = 不显示在选择器里 */
    available: boolean;
    /** 不可用原因(可用时为 null) */
    unavailableReason: string | null;
    /** 该结论依据的时间;纯配置/默认判定为 null */
    checkedAt: string | null;
    source: AvailabilitySource;
}
/** 上游 /v1/models 的一条记录。supported_endpoint_types 是网关声明的能力标签
 *  (image-generation / *-video / *-query …),自动同步据此 + 模型名判定类别。 */
export interface UpstreamModel {
    id: string;
    endpointTypes: string[];
}
/** 该模型是否豁免上游清单屏蔽(见上)。 */
export declare function upstreamGateExempt(model: string): boolean;
/** 惰性刷新上游清单;有缓存就直接返回,不阻塞。 */
export declare function ensureDataEyesModelList(): Promise<void>;
export declare function modelAvailability(model: ModelEntry): ModelAvailability;
/**
 * 上游清单快照(id + 能力标签);清单未知时返回 null。
 * 调用方应先用 ensureDataEyesModelList() 确保已(惰性)刷新。
 */
export declare function upstreamCatalogSnapshot(): UpstreamModel[] | null;
export type AvailableModelEntry = ModelEntry & ModelAvailability;
/** 给 catalog 里每个模型挂上可用性;DataEyes 会顺带(惰性)刷新上游清单。 */
export declare function annotateCatalogAvailability(models: ModelEntry[]): Promise<AvailableModelEntry[]>;
export declare function recordModelSuccess(model: string | null | undefined): void;
export declare function recordModelFailure(model: string | null | undefined, reason: string): void;
/**
 * 真实出图结果入账。只认硬信号:成功算可用,model_not_found 一类算不可用;
 * 超时/内容拒绝/供应商抖动都不动状态 —— 那些不代表模型不存在。
 */
export declare function recordImageModelResult(model: string | null | undefined, result: {
    status: string;
    raw?: unknown;
}): void;
export declare function recordVideoModelResult(model: string | null | undefined, result: {
    status: string;
    raw?: unknown;
}): void;
/** 仅测试用:清空进程内状态。 */
export declare function _resetModelAvailabilityForTest(): void;
/** 仅测试用:直接注入上游清单,免联网。 */
export declare function _setUpstreamModelsForTest(ids: string[] | null): void;
/** 仅测试用:注入带能力标签的上游清单,免联网。 */
export declare function _setUpstreamCatalogForTest(rows: UpstreamModel[] | null): void;
