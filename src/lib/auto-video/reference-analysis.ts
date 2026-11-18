export const REFERENCE_PLATFORMS = ["auto", "wechat-video", "douyin", "xiaohongshu"] as const;

export type ReferencePlatform = (typeof REFERENCE_PLATFORMS)[number];

export type ReferenceShot = {
  timing: string;
  purpose: string;
  composition: string;
  action: string;
  replaceable: string;
  adaptedAction?: string;
  sound?: string;
};

export type ReferenceAnalysis = {
  platform: Exclude<ReferencePlatform, "auto">;
  platformReason: string;
  creativeType: string;
  hook: string;
  pacing: string;
  captionStyle: string;
  referenceSound?: string;
  shots: ReferenceShot[];
  preserve: string[];
  replace: string[];
  platformGuidance: string[];
  risks: string[];
};

const PLATFORM_PROFILES: Record<Exclude<ReferencePlatform, "auto">, { label: string; guidance: string[] }> = {
  "wechat-video": {
    label: "视频号",
    guidance: ["强调真实可信、信息完整和稳定观看节奏", "开场直接交代主题，避免夸张诱导与过密跳剪", "字幕清楚易读，行动引导克制且与商品有关"],
  },
  douyin: {
    label: "抖音",
    guidance: ["前 1 秒给出可见钩子，信息点短而集中", "节奏紧凑但保留商品动作的完整可读性", "字幕突出关键词，行动引导单一明确"],
  },
  xiaohongshu: {
    label: "小红书",
    guidance: ["以真实生活场景、使用过程和经验分享建立信任", "优先解释为什么适合当前场景，不堆砌卖点", "字幕采用易收藏的短句结构，行动引导保持低压"],
  },
};

export function referencePlatformLabel(platform: ReferencePlatform) {
  if (platform === "auto") return "自动识别";
  return PLATFORM_PROFILES[platform].label;
}

export function referencePlatformGuidance(platform: ReferencePlatform) {
  return platform === "auto" ? "先依据参考视频的真实画面判断平台表达方式。" : PLATFORM_PROFILES[platform].guidance.join("；");
}

export function detectReferenceShareLink(value: string) {
  const shareUrl = extractReferenceShareUrl(value);
  if (!shareUrl) return null;
  try {
    const hostname = new URL(shareUrl).hostname.toLowerCase();
    if (hostname === "v.douyin.com" || hostname.endsWith(".douyin.com") || hostname === "iesdouyin.com" || hostname.endsWith(".iesdouyin.com")) return "抖音";
    if (hostname === "xhslink.com" || hostname.endsWith(".xhslink.com") || hostname === "xiaohongshu.com" || hostname.endsWith(".xiaohongshu.com")) return "小红书";
    if (hostname === "channels.weixin.qq.com" || hostname.endsWith(".weixin.qq.com")) return "视频号";
  } catch {
    return null;
  }
  return null;
}

export function extractReferenceShareUrl(value: string) {
  const candidate = value.match(/https?:\/\/[^\s<>"'，。！？；：]+/i)?.[0]?.replace(/[),.，。！？；：]+$/, "") || value.trim();
  try {
    const url = new URL(candidate);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

export function referenceShareLinkMessage(platform: string) {
  return `${platform}分享链接不是可读取的视频文件。请上传已获授权的原始 MP4/WebM，或通过该平台官方授权导入自有视频。`;
}

export function buildReferenceAnalysisMessages(platform: ReferencePlatform, productBrief?: string) {
  return {
    system: [
      "你是严谨的短视频拆解导演。你必须观看用户提供的参考视频本身，而不是根据文件名、URL 或常识猜测。",
      "拆解可观察的脚本：开场如何吸引注意、每段承担的叙事任务、产品如何使用和出现、如何收尾。区分实际观察与改拍方案。",
      "参考音频可辨认时提炼它在各段的作用，无法辨认时标明，不猜原话。不得编造品牌、参数、价格、效果或平台来源。",
      ...(productBrief === undefined ? [] : [
        "结合新商品图和用户说明，为每段提供 adaptedAction 和 sound。沿用各段的叙事作用和大致节奏。动作适用时沿用，功能不同就改成真实的使用动作，并同步调整手势、道具、景别与声音。例如原片用笔写字来展示用途，新商品是尺子，就用尺子对齐物体并测量，在画面中看见零刻度对齐、另一端读数，去掉原来的笔。每段只给一套明确动作，禁止提供二选一或使用新商品时继续做旧商品的演示。",
        "sound 写出改拍后的具体声音及发生时机。有原片口播承担信息传递时，按新产品事实写自然、清晰的口播。没有语言信息的段落用与动作同步的实声和环境声。不要添加低语、无意义人声或无关音效。",
      ]),
      "输出必须是合法 JSON，不能包含 Markdown、解释或代码块。",
      "shots 最多 6 段。preserve 与 replace 只写后续商品复刻可执行的边界。",
    ].join("\n"),
    user: [
      `目标平台：${referencePlatformLabel(platform)}。${referencePlatformGuidance(platform)}`,
      "请返回这个 JSON 结构：",
      JSON.stringify({
        platform: "wechat-video | douyin | xiaohongshu",
        platformReason: "基于可观察画面节奏和表达方式的简短理由",
        creativeType: "视频的可观察创意类型",
        hook: "前段画面钩子",
        pacing: "镜头节奏",
        captionStyle: "画面中文字的可观察样式；若无则写无明显字幕",
        referenceSound: "参考音频中可辨认的口播作用、环境声及节奏；无法辨认时如实标明",
        shots: [{
          timing: "0-2 秒", purpose: "叙事目的", composition: "原镜头构图/景别", action: "原片可观察动作", replaceable: "可替换的商品相关元素",
          ...(productBrief === undefined ? {} : { adaptedAction: "适用于新商品的具体动作、道具与景别", sound: "改拍后的对应环境声、动作声或实际口播词" }),
        }],
        preserve: ["人物、场景、镜头顺序等需要保留的事实"],
        replace: ["商品、商品相关文字、商品相关口播或 CTA"],
        platformGuidance: ["适配目标平台的执行要求"],
        risks: ["复刻时不能改变或不能凭空添加的内容"],
      }),
      ...(productBrief === undefined ? [] : [`新商品要求：${productBrief}`]),
    ].join("\n"),
  };
}

export function parseReferenceAnalysis(raw: string, requestedPlatform: ReferencePlatform): ReferenceAnalysis {
  const value = parseJsonRecord(raw);
  const platform = normalizePlatform(value.platform, requestedPlatform);
  const profile = PLATFORM_PROFILES[platform];
  return {
    platform,
    platformReason: text(value.platformReason, "根据参考视频的可观察画面进行判断"),
    creativeType: text(value.creativeType, "商品展示"),
    hook: text(value.hook, "以参考视频的开场画面为准"),
    pacing: text(value.pacing, "以参考视频镜头节奏为准"),
    captionStyle: text(value.captionStyle, "以参考视频画面文字为准"),
    ...(text(value.referenceSound, "") && { referenceSound: text(value.referenceSound, "") }),
    shots: array(value.shots).map(normalizeShot).filter((shot) => shot !== null).slice(0, 6),
    preserve: strings(value.preserve, ["人物、场景、构图、运镜、镜头顺序与节奏"]).slice(0, 8),
    replace: strings(value.replace, ["商品、商品相关文字、卖点、口播与 CTA"]).slice(0, 8),
    platformGuidance: strings(value.platformGuidance, profile.guidance).slice(0, 5),
    risks: strings(value.risks, ["不新增人物、场景、镜头或未经提供的商品事实"]).slice(0, 5),
  };
}

function parseJsonRecord(raw: string) {
  const candidate = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const json = candidate.match(/\{[\s\S]*\}/)?.[0] || candidate;
  try {
    const value = JSON.parse(json);
    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  } catch {
    throw new Error("视频分析模型没有返回可用的结构化结果");
  }
}

function normalizePlatform(value: unknown, requested: ReferencePlatform): Exclude<ReferencePlatform, "auto"> {
  if (requested !== "auto") return requested;
  const normalized = String(value || "").toLowerCase();
  if (normalized.includes("xiaohongshu") || normalized.includes("小红书")) return "xiaohongshu";
  if (normalized.includes("wechat") || normalized.includes("视频号")) return "wechat-video";
  return "douyin";
}

function normalizeShot(value: unknown): ReferenceShot | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const purpose = text(record.purpose, "");
  const action = text(record.action, "");
  if (!purpose && !action) return null;
  return {
    timing: text(record.timing, "片段"),
    purpose: purpose || "画面推进",
    composition: text(record.composition, "以参考画面为准"),
    action: action || "以参考动作与节奏为准",
    replaceable: text(record.replaceable, "商品相关元素"),
    ...(text(record.adaptedAction, "") && { adaptedAction: text(record.adaptedAction, "") }),
    ...(text(record.sound, "") && { sound: text(record.sound, "") }),
  };
}

function text(value: unknown, fallback: string) {
  const normalized = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  return (normalized || fallback).slice(0, 180);
}

function array(value: unknown) {
  return Array.isArray(value) ? value : [];
}

function strings(value: unknown, fallback: string[]) {
  const normalized = array(value)
    .filter((item): item is string => typeof item === "string")
    .map((item) => text(item, ""))
    .filter(Boolean);
  return normalized.length ? normalized : fallback;
}
