/**
 * 生图 / 生视频通道偏好(2026-11-06 用户定策):
 *   **百炼有的 → 走百炼;百炼没有、DataEyes 有的(多为国外最新模型)→ 走 DataEyes。**
 *
 * 出处:百炼 `GET /api/v1/models` 全量 373 条(2026-11-06 拉取核对)+ 端点实测补充。
 * 用途:① 给模型定通道(vendor);② 报表里列"百炼有但我们还没接"的工作面。
 *
 * ⚠️ 两张清单的**模型 id 不一样**:百炼给第三方模型带命名空间前缀
 *    (`kling/kling-v3-video-generation`、`vidu/viduq3-pro_text2video`、`MiniMax/MiniMax-H3`),
 *    DataEyes 用裸名(`kling-v3`、`viduq3-pro`)。前缀是干净的分界线(裸子串会把两通道搅在一起,
 *    见 alimaas-provider 头注的事故教训)。所以这里按"百炼 id / 命名空间"登记;命中即"百炼优先"。
 *
 * ⚠️ 百炼目录也**不是穷尽的**:`wan2.7-t2v/i2v/r2v` 不在 373 条目录里,但视频端点收这些名字
 *    (回 403 仅免费额度,而不是 404 Model not exist)。故除精确表外另给一组"前缀已确认"的家族。
 *
 * ⚠️ **通道存在 ≠ 账号可用**:2026-11-06 实测,百炼托管的第三方视频产品(Kling / MiniMax)
 *    提交回 200 PENDING,随后 `FAILED: "The product is not activated …"` —— 需在百炼控制台
 *    开通对应产品(并充值)后才出片。这是账号侧动作,不是通道/代码问题。
 */
/** 生图 / 生视频的归属通道。 */
export type MediaChannel = "bailian" | "dataeyes";
/** 百炼托管的具体通道(= 我们这边的 vendor 值)。 */
export type BailianMediaVendor = "alimaas" | "wan-direct" | "bailian";
/**
 * 百炼 **MaaS 专属端点**托管的第三方视频模型命名空间前缀(独立 host + 独立密钥, 走 alimaas)。
 * 实测 2026-11-06:这些 id 提交 `/api/v1/services/aigc/video-generation/video-synthesis`
 * 回 200 PENDING(对照假名回 404 Model not exist)→ 通道与模型 id 均正确。
 */
export declare const BAILIAN_MAAS_VIDEO_NAMESPACES: readonly string[];
/** 百炼**自研**视频家族前缀(万相,直连百炼公网 DashScope, 走 wan-direct)。 */
export declare const BAILIAN_NATIVE_VIDEO_PREFIXES: readonly string[];
/** 百炼在册的媒体模型总清单(含我们尚未接通道的),报表用。 */
export declare function bailianMediaCatalog(): {
    image: string[];
    video: string[];
};
/** 该 id 命中百炼 MaaS 视频命名空间时返回该前缀,否则 null。纯函数,可测。 */
export declare function bailianMaasNamespaceFor(id?: string | null): string | null;
/** 该 id 是否属于百炼自研视频家族(万相)。纯函数,可测。 */
export declare function isBailianNativeVideo(id?: string | null): boolean;
/**
 * 该模型(按**百炼 id 或我们的裸名**)是否属于百炼。命中即"百炼优先",别送去 DataEyes。
 * 纯函数,可测。
 */
export declare function bailianServesMediaModel(id: string, category: "image" | "video"): boolean;
/** 定策下的期望通道。DataEyes 只兜"百炼没有"的那部分。 */
export declare function preferredMediaChannel(id: string, category: "image" | "video"): MediaChannel;
/**
 * 百炼优先时该走哪条具体通道(我们的 vendor 值);百炼不服务则 null。
 * alimaas = 百炼 MaaS 第三方视频;wan-direct = 百炼自研万相;bailian = 百炼图像通道。
 */
export declare function bailianVendorFor(id: string, category: "image" | "video"): BailianMediaVendor | null;
