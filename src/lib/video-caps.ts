/**
 * 视频模型能力护栏 — 基于 model-registry 登记的 caps 做时长钳制/画幅吸附/分辨率封顶。
 * 纯函数无 IO;能力未登记(caps 缺省)时一律回落旧行为,零回归。
 * 原则:花钱的参数不许静默改——凡调整必须带人话说明,由调用方走思考链+回执告知用户。
 */
import { enabledCatalog, getModel, type VideoModelCaps } from "@/config/model-registry";

export type { VideoModelCaps } from "@/config/model-registry";

/** 能力未登记时的旧钳制区间(run-turn 历史行为,保守放行) */
export const LEGACY_DURATION_RANGE = { min: 3, max: 15 } as const;

/** alimaas 参考生视频的参考图张数上限(样例证实 3 张,更多未证)。
 * ⚠️钉在本叶子模块而非 alimaas-provider:client 组件(VideoComposer)也要引用它,而
 * alimaas-provider 的 generate() 里有 `await import("@/lib/storage")` —— bundler 按**动态图**
 * 解析,client 引它必把 fs/promises 拖进浏览器包,next build 当场红(审查#2实锤)。 */
export const ALIMAAS_MAX_MEDIA = 3;

export function videoModelCaps(modelId?: string | null): VideoModelCaps | undefined {
  if (!modelId) return undefined;
  return getModel(modelId)?.caps;
}

/**
 * 参考生视频 / 参考生图类模型(必须给 ≥1 张参考图):命名判据 `reference2video` / `reference2image`。
 *
 * ⚠️ 钉在这个 client 可安全引用的叶子模块:偏好面板据它放行百炼 t2v 模型(Kling 3.0 / MiniMax H3)、
 *    挡住"必须带图"的参考生模型,而 alimaas-provider 的 generate() 里有动态 import(storage → fs),
 *    client 引它会把 fs 拖进浏览器包(next build 当场红,同 ALIMAAS_MAX_MEDIA 的教训)。
 */
export function videoModelNeedsReferenceImage(modelId?: string | null): boolean {
  return /reference2(?:video|image)/i.test(String(modelId ?? ""));
}

export interface DurationClampResult {
  sec: number;
  /** 有值=发生了调整,内容是给用户看的人话说明 */
  adjusted?: string;
}

/** 时长钳制:有登记按登记,没登记按旧区间。措辞按方向分叉(低于下限≠"超出") */
export function clampDurationToCaps(requestedSec: number, caps?: VideoModelCaps): DurationClampResult {
  const requested = Math.round(requestedSec);
  const range = caps?.durationSec ?? LEGACY_DURATION_RANGE;
  const sec = Math.min(range.max, Math.max(range.min, requested));
  if (sec === requested) return { sec };
  const source = caps?.durationSec ? "模型" : "通道保守值(模型能力未登记)";
  const adjusted =
    requested > range.max
      ? `请求 ${requested} 秒超出${source}上限 ${range.max} 秒,已调整为 ${sec} 秒`
      : `请求 ${requested} 秒不足${source}最低 ${range.min} 秒,已抬到 ${sec} 秒`;
  return { sec, adjusted };
}

/** 画幅吸附:从模型登记的比例枚举里选与 width/height 最接近的一档;
 * 未登记回落旧二元推导(16:9|9:16)。修复点:旧推导把 1:1 塌缩成 16:9。 */
export function closestSupportedRatio(width: number, height: number, caps?: VideoModelCaps): string {
  const numeric = (caps?.ratios ?? []).filter((r) => /^\d+:\d+$/.test(r));
  if (!numeric.length || !width || !height) return width >= height ? "16:9" : "9:16";
  const target = Math.log(width / height);
  let best = numeric[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const ratio of numeric) {
    const [a, b] = ratio.split(":").map(Number);
    const dist = Math.abs(target - Math.log(a / b));
    if (dist < bestDist) {
      bestDist = dist;
      best = ratio;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// 人脸首帧改道(Seedance 输入端拒人脸,Vidu 实测放行)
// ---------------------------------------------------------------------------

/** 该模型的输入端是否会拒绝照片级人脸首帧(caps.facesInInput === "blocked") */
export function videoModelBlocksFaces(modelId?: string | null): boolean {
  return videoModelCaps(modelId)?.facesInInput === "blocked";
}

/** 从注册表挑一个"输入端接受人脸首帧"的启用视频模型作改道目标;没有则 null。
 * 优先 Vidu(唯一实测放行);未来登记多个 allowed 时取注册表首个。 */
export function pickFaceCapableModel(): string | null {
  const allowed = enabledCatalog("video").filter((m) => m.caps?.facesInInput === "allowed");
  if (!allowed.length) return null;
  const vidu = allowed.find((m) => m.id.includes("vidu"));
  return (vidu ?? allowed[0]).id;
}

/** 人脸/隐私审核拒绝指纹:识别通道因人像内容拒绝的错误文本(快速失败兜底用)。
 * ⚠️收窄:不认顶层码 InputImageSensitiveContentDetected(它涵盖 logo/旗帜/武器等非人脸违规,
 * 子码 PrivacyInformation 才是人脸)、不认裸"人像/肖像/敏感内容"(电商模特域太常见,回显即误判)。
 * 只认人脸专属子码 + "人脸/真人/人像/肖像"搭拒绝语境 + 英文 face/portrait 搭拒绝动词。
 * 误判成人脸拒 = 给错引导(建议改道 Vidu 对非人脸敏感内容同样无解),故宁紧勿松。 */
const FACE_REJECTION_RE =
  /PrivacyInformation|人脸(检测|识别|信息)|(真人|人脸|人像|肖像)[^。\n]{0,10}(拒|禁止|不支持|不允许|不通过|违规|blocked?)|(reject|block|not\s+(allow|support|permit))[^.\n]{0,16}(face|portrait|human)|face[^.\n]{0,16}(reject|block|not\s+allow)/i;

export function isFaceRejection(text?: string | null): boolean {
  return typeof text === "string" && FACE_REJECTION_RE.test(text);
}

/** 秒数转用户可读的粗略等待预告(377→"约 6 分钟");无值/非正返回空串。慢通道必须告知用户预计时间。 */
export function latencyHint(sec?: number | null): string {
  if (!sec || sec <= 0) return "";
  const min = Math.round(sec / 60);
  return min <= 1 ? "约 1 分钟" : `约 ${min} 分钟`;
}

/** 查不到实测值时的保守回落(秒)。与 run-turn 原来那个裸 180 同值,只是现在它有名字、有一个家。 */
export const VIDEO_DEFAULT_LATENCY_SEC = 180;

/**
 * 这一次生成大概要等多久(秒)—— 聊天里的等待话术与画布占位卡的「预计约 N 分钟」共用它。
 *
 * 为什么要收成一个函数:两处曾各算一遍,聊天按模型实测值报「约 6 分钟」、画布写死「通常 1-3 分钟」,
 * 同一次生成两块屏幕说两个数。⚠️登记的 `i2vTypicalLatencySec` 是**图生视频**通道的实测值,
 * 文生视频拿它当预告就是把慢通道的账算到快通道头上,所以必须由调用方交代走的是哪条路。
 */
export function expectedVideoLatencySec(input: {
  model?: string | null;
  hasReferenceImage?: boolean;
}): number {
  if (!input.hasReferenceImage) return VIDEO_DEFAULT_LATENCY_SEC;
  const measured = videoModelCaps(input.model)?.i2vTypicalLatencySec;
  return measured && measured > 0 ? measured : VIDEO_DEFAULT_LATENCY_SEC;
}

/** 人脸拒兜底文案(预检漏判/vision 降级/大脑显式指定 blocked 模型时,不让用户吃含糊的"生成失败")。
 * 不自动重投:一次工具调用内重投会叠加延迟(被拒 ~1min + 改道 ~6min)易超 SSE 预算,交回大脑/用户决策。 */
export function faceRejectionMessage(modelId: string): string {
  const alt = pickFaceCapableModel();
  const altName = alt && alt !== modelId ? getModel(alt)?.name || alt : null;
  const suggest = altName ? `请改用支持人脸的通道(${altName})重试,` : "";
  return `参考图含人脸,${getModel(modelId)?.name || modelId}通道输入端拒绝人像;${suggest}或改用文生视频让模型生成新模特(不以写实人脸作首帧)`;
}

/** 分辨率封顶:按短边算出的档位若模型不支持,降到模型支持的最高可用档(如 fast 版无 1080p) */
export function capResolutionTier(
  tier: "480p" | "720p" | "1080p",
  caps?: VideoModelCaps
): "480p" | "720p" | "1080p" {
  const supported = caps?.resolutions;
  if (!supported?.length || supported.includes(tier)) return tier;
  const order: Array<"480p" | "720p" | "1080p"> = ["480p", "720p", "1080p"];
  for (let i = order.indexOf(tier); i >= 0; i--) {
    if (supported.includes(order[i])) return order[i];
  }
  return supported[supported.length - 1];
}
