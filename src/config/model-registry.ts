/**
 * Model Registry — curated catalog of image and video generation models.
 * Ported from Python model_registry.py.
 */

/** 视频模型能力登记(模型说明书)。铁律:每个值必须有出处(上游文档/实测/通道代码行为),
 * 查不到宁可不填——缺省=未查证,下游一律回落旧保守行为;填错上限比不填还糟。 */
export interface VideoModelCaps {
  /** 管线有效时长范围(秒) */
  durationSec?: { min: number; max: number; default?: number };
  /** 图生视频(i2v)通道固定时长(秒),不随请求变(如 Vidu i2v adapter 硬编码 8s;t2v 不受此限)。
   * 有值时 i2v 路径据实锁定该时长,避免思考链/回执报一个上游不认的时长。undefined=不固定。 */
  i2vFixedDurationSec?: number;
  /** i2v 典型出片耗时(秒),供人脸改道/提交步骤给用户预告等待时间(慢通道必告知)。undefined=不预告。 */
  i2vTypicalLatencySec?: number;
  /** 支持的画幅枚举(如 "16:9"/"1:1";"adaptive"=跟随输入自适应) */
  ratios?: string[];
  /** 支持的分辨率档,从低到高 */
  resolutions?: Array<"480p" | "720p" | "1080p">;
  /** 是否自带音频输出;undefined=未查证 */
  audio?: boolean;
  /** 输入端是否接受照片级人脸首帧(图生视频):"blocked"=通道审核拒(如 Seedance),
   * "allowed"=实测可出片(如 Vidu),undefined/"unknown"=未查证。人脸自动改道据此判定。 */
  facesInInput?: "allowed" | "blocked" | "unknown";
  /** 值的出处,防拍脑袋 */
  evidence: string;
}

export interface ModelEntry {
  id: string;
  name: string;
  category: "image" | "video";
  format: "url" | "b64_json";
  vendor: string;
  async: boolean;
  enabled: boolean;
  params?: Record<string, unknown>;
  /** 视频模型能力(时长/画幅/分辨率/音频);图像模型不填 */
  caps?: VideoModelCaps;
  description?: string;
  /** true = 由上游模型清单自动同步而来(非手工登记,见 lib/model-autosync);用于排序与报表。 */
  auto?: boolean;
}

// DataEyes 条目的 id 以上游 /v1/models 清单为准(2026-07-08 拉取核对),别写语义化短名——钉定后会原样下发给网关
export const IMAGE_MODELS: ModelEntry[] = [
  // 千问图像(阿里云百炼,DashScope 原生协议)—— 生图默认模型(见根目录 models.config.ts)
  { id: "qwen-image-3.0", name: "千问图像 3.0", category: "image", format: "url", vendor: "bailian", async: false, enabled: true },

  // GPT Image family (DataEyes)
  { id: "gpt-image-1", name: "GPT Image 1", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "gpt-image-1.5", name: "GPT Image 1.5", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "gpt-image-2", name: "GPT Image 2", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "gpt-image-2-sp", name: "GPT Image 2 SP", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },

  // Grok Imagine (DataEyes)
  { id: "grok-imagine-image", name: "Grok Imagine", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },

  // FLUX series (DataEyes)
  { id: "flux-2-max", name: "FLUX 2 Max", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "flux-2-pro", name: "FLUX 2 Pro", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "flux-kontext-pro", name: "FLUX Kontext Pro", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "flux-kontext-max", name: "FLUX Kontext Max", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "flux-pro-1.1", name: "FLUX Pro 1.1", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },

  // Seedream series (DataEyes)
  { id: "ByteDance-Seedream-4.0", name: "Seedream 4.0", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "ByteDance-Seedream-4.5", name: "Seedream 4.5", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "ByteDance-Seedream-5.0", name: "Seedream 5.0", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },

  // Gemini / NanoBanana series (DataEyes)
  { id: "gemini-2.5-flash-image", name: "Gemini 2.5 Flash Image (NanoBanana)", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "gemini-3-pro-image-preview", name: "Gemini 3 Pro Image (NanoBanana Pro)", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "gemini-3-pro-image", name: "Gemini 3 Pro Image", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "gemini-3.1-flash-image", name: "Gemini 3.1 Flash Image", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "gemini-3.1-flash-image-preview", name: "Gemini 3.1 Flash Image Preview", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },
  { id: "gemini-3.1-flash-lite-image", name: "Gemini 3.1 Flash Lite Image", category: "image", format: "url", vendor: "dataeyes", async: false, enabled: true },

  // Mige provider
  { id: "mige-gpt-image-2", name: "Mige GPT Image 2", category: "image", format: "url", vendor: "mige", async: true, enabled: true },

  // Pollinations (free)
  { id: "pollinations", name: "Pollinations", category: "image", format: "url", vendor: "pollinations", async: false, enabled: true },

  // Stability AI
  { id: "stable-diffusion-3", name: "Stable Diffusion 3", category: "image", format: "b64_json", vendor: "stability", async: false, enabled: true },
  { id: "stable-diffusion-xl", name: "SDXL", category: "image", format: "b64_json", vendor: "stability", async: false, enabled: true },

  // DALL-E (OpenAI)
  { id: "dall-e-3", name: "DALL-E 3", category: "image", format: "url", vendor: "openai", async: false, enabled: true },

  // Local placeholder (debug/test)
  { id: "local", name: "Local Placeholder", category: "image", format: "url", vendor: "local", async: false, enabled: true, description: "Returns placeholder images for testing" },
];

export const VIDEO_MODELS: ModelEntry[] = [
  // Seedance (DataEyes)
  {
    id: "doubao-seedance-2-0-260128", name: "Seedance 2.0", category: "video", format: "url", vendor: "dataeyes", async: true, enabled: true,
    caps: {
      durationSec: { min: 4, max: 15, default: 5 },
      ratios: ["16:9", "4:3", "1:1", "3:4", "9:16", "21:9", "adaptive"],
      resolutions: ["480p", "720p", "1080p"],
      audio: true,
      facesInInput: "blocked",
      evidence: "火山方舟 Seedance 2.0 文档(2026-07-16 核对):duration 4-15 默认5;ratio 7 枚举;1080p 仅标准版;generate_audio 默认开(人声/音效/BGM)。i2v 人脸首帧提交阶段 400 拒 InputImageSensitiveContentDetected.PrivacyInformation(2026-07-17 实测)",
    },
  },
  {
    id: "doubao-seedance-2-0-fast-260128", name: "Seedance 2.0 Fast", category: "video", format: "url", vendor: "dataeyes", async: true, enabled: true,
    caps: {
      durationSec: { min: 4, max: 15, default: 5 },
      ratios: ["16:9", "4:3", "1:1", "3:4", "9:16", "21:9", "adaptive"],
      resolutions: ["480p", "720p"],
      audio: true,
      facesInInput: "blocked",
      evidence: "火山方舟 Seedance 2.0 文档(2026-07-16 核对):参数同标准版,但 fast/mini 最高 720p。人脸政策同标准版(blocked)",
    },
  },
  // Kling series —— 直连可灵北京站(直通,不经 DataEyes)。vendor "kling" 由 kling-video-provider
  // 按 model-id 前缀 kling-v* 钉死路由;model_name 即 id(原样下发给可灵开放平台)。
  // 提交体 duration 固定 "5"(std 档),故管线有效时长即 5s(上游真实上限未查证,查不到不填死)。
  { id: "kling-v2-6", name: "Kling 2.6", category: "video", format: "url", vendor: "kling", async: true, enabled: true,
    caps: { durationSec: { min: 5, max: 5, default: 5 }, evidence: "kling-video-provider.ts 直连提交体固定 duration=5(std 档);model_name kling-v2-6 沿用既有 KLING_ADAPTER 默认名" } },
  { id: "kling-v2-5-turbo", name: "Kling 2.5 Turbo", category: "video", format: "url", vendor: "kling", async: true, enabled: true,
    caps: { durationSec: { min: 5, max: 5, default: 5 }, evidence: "kling-video-provider.ts 直连提交体固定 duration=5(std 档);model_name kling-v2-5-turbo 待首发真机核验(用户 2026-08-23 指定档位)" } },

  // Vidu series (DataEyes)
  // vidu 两条:通道 Math.min(duration,16) 封顶,管线有效上限 16s(上游真实范围未查证,min 未知不填死)
  { id: "viduq3-pro", name: "Vidu Q3 Pro", category: "video", format: "url", vendor: "dataeyes", async: true, enabled: true,
    caps: { durationSec: { min: 1, max: 16 }, i2vFixedDurationSec: 8, i2vTypicalLatencySec: 377, facesInInput: "allowed", evidence: "video-provider.ts vidu 通道 Math.min(duration,16)(t2v 有效上限);i2v 的 buildI2VBody 硬编码 duration=8。i2v 接受照片级 AI 模特脸首帧并出片,约 377s(2026-07-17 实测,人脸自动改道目标通道)" } },
  { id: "viduq3-turbo", name: "Vidu Q3 Turbo", category: "video", format: "url", vendor: "dataeyes", async: true, enabled: true,
    caps: { durationSec: { min: 1, max: 16 }, evidence: "video-provider.ts vidu 通道 Math.min(duration,16)(管线有效上限)" } },

  // Vidu Q3 参考生视频(阿里云 MaaS 专属端点 = vendor alimaas,**不是** DataEyes)。
  // 2026-08-04 核对:DataEyes 163 条清单里 vidu 家族只有上面那两条通用版,
  // ad/drama 垂直调优版返回 model_not_found,故这两条只能走阿里云侧,不可混编。
  // id 带 `vidu/` 命名空间前缀,是与 DataEyes 裸名分流的判据(见 alimaas-provider.isAliMaasModel)。
  { id: "vidu/viduq3-ad_reference2video", name: "Vidu Q3 参考生视频 · 广告", category: "video", format: "url", vendor: "alimaas", async: true, enabled: true,
    description: "多参考图(最多 3 张)主体一致性生成,广告场景垂直调优",
    caps: {
      durationSec: { min: 5, max: 5, default: 5 },
      resolutions: ["720p"],
      evidence: "2026-08-04 真机探针:model id 有效(错 id 回 404 Model not exist),协议为 DashScope 异步(提交 /api/v1/services/aigc/video-generation/video-synthesis,轮询 /api/v1/tasks/{id})。时长/分辨率仅由上游样例证实 duration=5 + size 1280*720 + resolution 720P,区间**未实测**,故按已证值钉死(同 kling 通道口径);放宽需真机验收后再改",
    },
  },
  { id: "vidu/viduq3-drama_reference2video", name: "Vidu Q3 参考生视频 · 短剧", category: "video", format: "url", vendor: "alimaas", async: true, enabled: true,
    description: "多参考图(最多 3 张)主体一致性生成,短剧场景垂直调优",
    caps: {
      durationSec: { min: 5, max: 5, default: 5 },
      resolutions: ["720p"],
      evidence: "2026-08-04 真机探针:model id 有效(提交返回 PENDING),协议与能力口径同 ad 版",
    },
  },

  // 万相 Wan 3.0(直连百炼公网 DashScope,见 wan-direct-provider)。能力值来自 2026-10-13 真机探针:
  // 用越界值触发校验并读取上游原文(任务全部 FAILED、未计费)——
  // duration「-1 or in [2,30]」、resolution「'1080P','720P' or '480P'」、
  // ratio「'21:9','16:9','4:3','1:1','3:4','9:16' or 'adaptive'」、
  // media 必须为数组且元素 {type,url}(type 枚举见 provider 头注)。
  // 支持图生视频(media[type=first_frame]),但**不认 data: 内联**,首帧必须公网 URL。
  { id: "wan3.0-video", name: "万相 3.0 视频", category: "video", format: "url", vendor: "wan-direct", async: true, enabled: true,
    caps: {
      durationSec: { min: 2, max: 30, default: 5 },
      resolutions: ["480p", "720p", "1080p"],
      ratios: ["21:9", "16:9", "4:3", "1:1", "3:4", "9:16", "adaptive"],
      evidence: "2026-10-13 真机探针(百炼公网 video-synthesis,越界值回报的枚举/区间):duration -1 或 [2,30];resolution 1080P/720P/480P;ratio 21:9/16:9/4:3/1:1/3:4/9:16/adaptive;input.media 必须为 list 且 media.url 只认 http/https。音频能力未查证,留空",
    } },

  // 万相 3.0「Prime」档(直连百炼。2026-11-06 真机:用 wan-direct 同款报文提交
  // video-synthesis,回 200 PENDING(对照假模型名回 400 Model not exist)—— 路由与模型均存在。
  // 时长/分辨率/画幅枚举未逐个查证,留空 = 下游回落保守默认(别照抄非 Prime 档的枚举)。
  // 带参考图会按 wan-direct i2v 报文(media[type=first_frame])提交;Prime 的 i2v 支持未查证。
  { id: "wan3.0-video-prime", name: "万相 3.0 视频 Prime", category: "video", format: "url", vendor: "wan-direct", async: true, enabled: true,
    caps: {
      evidence: "2026-11-06 真机探针(百炼公网 video-synthesis,同 wan-direct 报文回 200 PENDING;假模型名回 400 Model not exist)。能力枚举未查证,故不填",
    } },

  // ── 百炼 MaaS 托管的第三方视频(2026-11-06 定策:百炼有的走百炼;见 lib/media-channel-preference) ──
  // 通道 = alimaas(百炼 MaaS 专属端点,DashScope 异步协议;id 带命名空间前缀,见 alimaas-provider)。
  // 实测:这些 id 提交 video-synthesis 回 200 PENDING(路由与模型 id 均正确),
  // 但随后 `FAILED: "The product is not activated …"` —— 百炼账号侧**未开通对应产品**。
  // 按仓库惯例(别列一个保证失败的选项)先 enabled:false —— 不在选择器里露出;在百炼控制台开通(并充值)后改回 true 才会上架。
  { id: "kling/kling-v3-video-generation", name: "可灵 3.0 视频(百炼)", category: "video", format: "url", vendor: "alimaas", async: true, enabled: false,
    description: "百炼侧产品未开通(需在百炼控制台开通可灵并充值);开通后改 enabled:true 即上架",
    caps: { evidence: "2026-11-06 真机探针(百炼 MaaS video-synthesis):提交回 200 PENDING,假模型名回 404 Model not exist;随后 FAILED \"The product is not activated\"。时长/分辨率/画幅未查证,不填" } },
  { id: "kling/kling-v3-turbo-video-generation", name: "可灵 3.0 Turbo 视频(百炼)", category: "video", format: "url", vendor: "alimaas", async: true, enabled: false,
    description: "百炼侧产品未开通(需在百炼控制台开通可灵并充值);开通后改 enabled:true 即上架",
    caps: { evidence: "2026-11-06 百炼 /api/v1/models 在册(Kling Video 3.0 Turbo);通道同 kling-v3-video-generation(未单独实测,同家族)" } },
  { id: "kling/kling-v3-omni-video-generation", name: "可灵 3.0 Omni 视频(百炼)", category: "video", format: "url", vendor: "alimaas", async: true, enabled: false,
    description: "百炼侧产品未开通(需在百炼控制台开通可灵并充值);开通后改 enabled:true 即上架",
    caps: { evidence: "2026-11-06 百炼 /api/v1/models 在册(Kling Video 3.0 Omni);通道同 kling-v3-video-generation(未单独实测,同家族)" } },
  { id: "MiniMax/MiniMax-H3", name: "MiniMax H3(百炼)", category: "video", format: "url", vendor: "alimaas", async: true, enabled: false,
    description: "百炼侧产品未开通(需在百炼控制台开通 MiniMax 并充值);开通后改 enabled:true 即上架",
    caps: { evidence: "2026-11-06 真机探针(百炼 MaaS video-synthesis):提交回 200 PENDING;随后 FAILED \"The product is not activated\"。能力未查证" } },

  // Grok Imagine Video (DataEyes,本次上游更新新增)
  { id: "grok-imagine-video", name: "Grok Imagine Video", category: "video", format: "url", vendor: "dataeyes", async: true, enabled: true },
  { id: "grok-imagine-video-1.5", name: "Grok Imagine Video 1.5", category: "video", format: "url", vendor: "dataeyes", async: true, enabled: true },

  // 海螺 Hailuo (MiniMax,本次上游更新新增;两步取件)
  { id: "MiniMax-Hailuo-2.3", name: "Hailuo 2.3 海螺", category: "video", format: "url", vendor: "hailuo", async: true, enabled: true, params: { duration: 6, resolution: "768P" } },

  // 即梦 Jimeng (火山;上游清单未见恢复,通道待验证不启用)
  { id: "jimeng_t2v_v30", name: "Jimeng T2V 3.0 即梦", category: "video", format: "url", vendor: "jimeng", async: true, enabled: false, description: "上游模型清单未见,通道恢复后再启用" },

  // Runway
  { id: "runway-gen3", name: "Runway Gen-3", category: "video", format: "url", vendor: "runway", async: true, enabled: true },

  // Pika
  { id: "pika-2.0", name: "Pika 2.0", category: "video", format: "url", vendor: "pika", async: true, enabled: true },

  // Local placeholder
  { id: "local-video", name: "Local Placeholder (Video)", category: "video", format: "url", vendor: "local", async: false, enabled: true, description: "Returns placeholder videos for testing" },
];

/**
 * 运行时自动发现的模型(DataEyes 上游清单同步,见 lib/model-autosync)。
 *
 * 为什么不直接写进上面的数组:上游上新模型是按天的节奏,写死就等于每次都要发版。
 * 这一层是进程内的、由 catalog 路由惰性刷新的——单进程 standalone 部署下等价于全站共享,
 * 重启后首次访问目录时按上游清单重建。与手工登记的条目同形,因此 getModel/enabledCatalog
 * 都能像普通模型一样解析到它们。
 */
const dynamicModels: ModelEntry[] = [];

/** 全量覆盖动态条目(每次同步给的是上游全量,所以是覆盖不是追加)。 */
export function setDynamicModels(entries: ModelEntry[]): void {
  dynamicModels.length = 0;
  dynamicModels.push(...entries);
}

/** 当前进程内已同步的动态条目(只读快照,给测试/报表用)。 */
export function dynamicModelEntries(): ModelEntry[] {
  return [...dynamicModels];
}

/** 手工登记 + 自动同步的全部条目,可按类别过滤。 */
function registryModels(category?: "image" | "video"): ModelEntry[] {
  const all = [...IMAGE_MODELS, ...VIDEO_MODELS, ...dynamicModels];
  return category ? all.filter((m) => m.category === category) : all;
}

/** Get all enabled models for a category */
export function enabledCatalog(category?: "image" | "video"): ModelEntry[] {
  return registryModels(category).filter((m) => m.enabled);
}

/** Get a specific model by ID */
export function getModel(id: string): ModelEntry | undefined {
  return registryModels().find((m) => m.id === id);
}

/** Get models by vendor */
export function modelsByVendor(vendor: string): ModelEntry[] {
  return registryModels().filter((m) => m.vendor === vendor && m.enabled);
}

/** List available vendors */
export function listVendors(): string[] {
  const vendors = new Set(registryModels().map((m) => m.vendor));
  return [...vendors].filter((v) => registryModels().some((m) => m.vendor === v && m.enabled));
}
