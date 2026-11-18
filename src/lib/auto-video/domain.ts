import { BEVERAGE_CREATIVE_CASES, beverageCreativeScript, planBeverageCreative, type BeverageCreativeCaseId, type BeverageCreativePlan } from "./creative-planning";
import { studioAssetKey } from "@/lib/auto-video/media";
import { isPublicHttpsUrl } from "@/lib/public-url";
import { guardPrompt, stripBakedTextDirectives } from "@/lib/text-guard";

// Container duration may include one final audio packet past a 15-second cut.
export const MAX_REPLICA_REFERENCE_SECONDS = 15.05;

export const AUTO_VIDEO_TYPES = [
  {
    id: "ugc",
    label: "UGC 种草",
    structure: "真人第一视角痛点开场 -> 手持产品自然出镜 -> 亲自使用 -> 可观察体验结果 -> 低压行动引导",
    hook: "像用户随手记录一样，在前 20% 时长内说出具体痛点，不使用品牌广告式片头",
    visualDirection: "手机实拍质感、轻微手持、生活化环境、自然光；人物和产品持续保持身份一致",
    voiceover: "第一人称真实分享，口语短句，只陈述输入中提供的体验和卖点",
    cta: "以个人推荐或进一步了解收尾，避免硬性叫卖",
    negative: "禁止棚拍广告腔、夸张转场、凭空增加功效证明、无人产品轮播",
  },
  {
    id: "product-demo",
    label: "产品演示",
    structure: "产品清晰亮相 -> 一个核心功能的完整操作 -> 关键细节特写 -> 使用结果 -> 明确行动引导",
    hook: "前 20% 时长直接展示产品解决问题的动作或结果，不以人物闲聊开场",
    visualDirection: "稳定近景与微距为主，操作步骤连续可读，产品外观、包装和使用方式保持准确",
    voiceover: "解释动作与功能，句子和画面同步，不添加输入之外的参数或认证",
    cta: "围绕已演示功能给出了解或购买动作",
    negative: "禁止跳过操作过程、用纯口播代替演示、虚构测试数据、遮挡产品关键部位",
  },
  {
    id: "scene",
    label: "场景种草",
    structure: "目标用户与使用场景建立 -> 场景中的具体困扰 -> 产品自然介入 -> 场景改善 -> 行动引导",
    hook: "前 20% 时长让目标人群和真实使用情境同时可识别",
    visualDirection: "以环境和人物行为推动叙事，产品只在需要时介入，空间、时间与人物动作连续",
    voiceover: "从场景需求出发描述产品价值，不脱离当前场景罗列卖点",
    cta: "邀请用户在相同场景中尝试或了解产品",
    negative: "禁止孤立产品棚拍、无关生活镜头拼贴、场景与目标市场错位、硬切成参数说明片",
  },
  {
    id: "before-after",
    label: "前后对比",
    structure: "同一主体的使用前状态 -> 产品和使用动作 -> 同条件下的使用后状态 -> 差异强调 -> 行动引导",
    hook: "前 20% 时长建立可比较的问题状态，并预告将展示真实变化",
    visualDirection: "前后保持同一人物、机位、光线和构图；变化仅限商品合理影响的部分",
    voiceover: "清楚区分使用前、过程和使用后，不把主观体验包装成未经提供的量化结论",
    cta: "基于可见差异邀请了解产品",
    negative: "禁止更换人物或场景制造假对比、过度美化后景、虚构时间跨度和百分比效果",
  },
  {
    id: "talking-head",
    label: "口播带货",
    structure: "人物直视镜头提出利益钩子 -> 最多三条卖点 -> 产品近景或手持佐证 -> 可信理由 -> 明确行动引导",
    hook: "前 20% 时长由人物直接说出目标人群和核心利益，不使用空泛问候",
    visualDirection: "人物中近景为主，口型和语音同步，产品以手持或插入特写提供证据",
    voiceover: "销售表达直接但可信，最多三个信息点，只使用输入中允许的承诺",
    cta: "用单一、明确的下一步结束，不重复喊口号",
    negative: "禁止无人物口播、信息点堆叠、口型不同步、未经提供的价格优惠或绝对化承诺",
  },
] as const;

export type AutoVideoType = (typeof AUTO_VIDEO_TYPES)[number]["id"] | "custom";
export type AutoVideoMode = "generate" | "replica";
export type AutoSubtitleMode = "provider" | "off";

export const AUTO_VIDEO_MARKETS = ["中国", "北美", "欧洲", "日本", "韩国", "东南亚", "全球"] as const;
export const AUTO_VIDEO_LANGUAGES = ["中文", "英语", "日语", "韩语", "西班牙语", "葡萄牙语", "泰语", "印尼语"] as const;

export type AutoVideoCandidateInput = {
  videoType: AutoVideoType;
  customScript?: string;
};

export type AutoVideoInput = {
  projectId: string;
  mode: AutoVideoMode;
  videoType: AutoVideoType;
  variantCount?: 1 | 2 | 3 | 4;
  productImageUrl: string;
  referenceVideoUrl?: string;
  productInfo: string;
  platform?: "xiaohongshu";
  creativeCaseId?: BeverageCreativeCaseId;
  market: string;
  language: string;
  ratio: "9:16" | "16:9" | "1:1";
  duration: 5 | 8 | 10 | 15;
  subtitleMode: AutoSubtitleMode;
  customScript?: string;
  candidates?: AutoVideoCandidateInput[];
  revisionInstruction?: string;
  referenceAnalysis?: unknown;
};

export type AutoVideoPlan = {
  creative?: BeverageCreativePlan;
  title: string;
  videoType: AutoVideoType;
  hook: string;
  structure: string;
  visualDirection: string;
  voiceover: string;
  subtitles: string[];
  cta: string;
  prompt: string;
};

const AUTO_VIDEO_TYPE_IDS = new Set<string>([...AUTO_VIDEO_TYPES.map((item) => item.id), "custom"]);
const AUTO_VIDEO_MODES = new Set<string>(["generate", "replica"]);
const AUTO_SUBTITLE_MODES = new Set<string>(["provider", "off"]);
const AUTO_VIDEO_RATIOS = new Set<string>(["9:16", "16:9", "1:1"]);
const AUTO_VIDEO_DURATIONS = new Set<number>([5, 8, 10, 15]);
const REPLICA_STRUCTURE = "沿用参考片的叙事顺序、各段的作用及大致节奏。按新商品的真实用途改拍对应段落。";

export function parseAutoVideoInput(value: unknown): AutoVideoInput {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("请求参数无效");
  const input = value as Record<string, unknown>;
  const candidates = Array.isArray(input.candidates) ? input.candidates.map(parseCandidateInput) : undefined;
  const variantCount = toVariantCount(input.variantCount === undefined ? (candidates?.length || 1) : input.variantCount);
  const parsed = {
    projectId: stringValue(input.projectId),
    mode: stringValue(input.mode) as AutoVideoMode,
    videoType: (stringValue(input.videoType) || candidates?.[0]?.videoType || "") as AutoVideoType,
    variantCount,
    productImageUrl: stringValue(input.productImageUrl),
    referenceVideoUrl: optionalString(input.referenceVideoUrl),
    productInfo: stringValue(input.productInfo),
    ...(input.mode === "generate" && input.platform === "xiaohongshu" && {
      platform: "xiaohongshu" as const,
      creativeCaseId: BEVERAGE_CREATIVE_CASES.find((item) => item.id === input.creativeCaseId)?.id,
    }),
    market: stringValue(input.market),
    language: stringValue(input.language),
    ratio: stringValue(input.ratio) as AutoVideoInput["ratio"],
    duration: input.duration as AutoVideoInput["duration"],
    subtitleMode: stringValue(input.subtitleMode) as AutoSubtitleMode,
    customScript: optionalString(input.customScript),
    ...(candidates ? { candidates } : {}),
    revisionInstruction: optionalString(input.revisionInstruction),
    referenceAnalysis: input.referenceAnalysis,
  };
  validateAutoVideoInput(parsed);
  return parsed;
}

export function validateAutoVideoInput(input: AutoVideoInput) {
  if (!input || typeof input !== "object") throw new Error("请求参数无效");
  const variantCount = input.variantCount ?? 1;
  if (!isNonEmptyString(input.projectId)) throw new Error("请选择一个已保存项目");
  if (!AUTO_VIDEO_MODES.has(input.mode)) throw new Error("不支持当前自动剪辑模式");
  if (![1, 2, 3, 4].includes(variantCount)) throw new Error("一次最多生成 4 条候选视频");
  const candidates = resolveAutoVideoCandidates(input);
  if (candidates.length !== variantCount) throw new Error("候选配置数量必须与生成数量一致");
  candidates.forEach((candidate, index) => validateCandidateInput(candidate, index));
  if (!isPublicHttpsUrl(input.productImageUrl) && !studioAssetKey(input.productImageUrl)) throw new Error("商品主图需要可公开访问的 HTTPS 地址");
  if (input.mode !== "replica" && !isNonEmptyString(input.productInfo)) throw new Error("请填写商品卖点或替换要求");
  if (input.productInfo.trim().length > 4000) throw new Error("商品卖点或替换要求过长");
  if (!AUTO_VIDEO_MARKETS.includes(input.market as (typeof AUTO_VIDEO_MARKETS)[number])) throw new Error("不支持当前目标市场");
  if (!AUTO_VIDEO_LANGUAGES.includes(input.language as (typeof AUTO_VIDEO_LANGUAGES)[number])) throw new Error("不支持当前视频语言");
  if (input.mode === "replica" && !isPublicHttpsUrl(input.referenceVideoUrl) && !studioAssetKey(input.referenceVideoUrl)) {
    throw new Error("爆款复刻需要可公开访问的 HTTPS 参考视频地址");
  }
  if (input.revisionInstruction && input.revisionInstruction.length > 2000) throw new Error("修改要求过长");
  if (!AUTO_VIDEO_RATIOS.has(input.ratio)) throw new Error("不支持当前画幅比例");
  if (!AUTO_VIDEO_DURATIONS.has(input.duration)) throw new Error("时长仅支持 5、8、10 或 15 秒");
  if (!AUTO_SUBTITLE_MODES.has(input.subtitleMode)) throw new Error("不支持当前字幕模式");
}

function toVariantCount(value: unknown): 1 | 2 | 3 | 4 {
  if (value === 1 || value === 2 || value === 3 || value === 4) return value;
  throw new Error("一次最多生成 4 条候选视频");
}

export function getAutoVideoType(type: AutoVideoType) {
  return AUTO_VIDEO_TYPES.find((item) => item.id === type);
}

export function resolveAutoVideoCandidates(input: AutoVideoInput): AutoVideoCandidateInput[] {
  if (input.mode === "replica") {
    return Array.from({ length: input.variantCount ?? 1 }, () => ({
      videoType: "custom" as const,
      customScript: REPLICA_STRUCTURE,
    }));
  }
  if (input.candidates?.length) return input.candidates.map((candidate) => ({ ...candidate }));
  return Array.from({ length: input.variantCount ?? 1 }, () => ({
    videoType: input.videoType,
    ...(input.customScript ? { customScript: input.customScript } : {}),
  }));
}

export function buildAutoVideoPlan(
  input: AutoVideoInput,
  referenceAnalysis?: string,
  candidate = resolveAutoVideoCandidates(input)[0],
): AutoVideoPlan {
  const planInput: AutoVideoInput = {
    ...input,
    videoType: candidate.videoType,
    customScript: candidate.customScript,
    variantCount: 1,
    candidates: undefined,
  };
  validateAutoVideoInput(planInput);
  const replica = planInput.mode === "replica";
  const creative = !replica && planInput.videoType !== "custom" ? planBeverageCreative({
    platform: planInput.platform, productInfo: planInput.productInfo, duration: planInput.duration, caseId: planInput.creativeCaseId,
  }) : undefined;
  const profile = replica || creative ? undefined : getAutoVideoType(planInput.videoType);
  const structure = replica
    ? REPLICA_STRUCTURE
    : creative ? beverageCreativeScript(creative)
    : planInput.videoType === "custom"
    ? planInput.customScript!.trim()
    : profile!.structure;
  const replacement = replica
    ? "不得套用 UGC、口播、场景种草等预设结构。有改拍分镜时，以其中适用于新商品的动作与声音为依据。原动作适用时沿用。功能不同时，明确哪一段在演示商品用途，为这一段选一个能看懂、能看到结果的真实动作，连同手势、道具和构图一起换掉。用户只说换商品时，优先演示新商品的主要用途。比如用小尺测量物体：把尺子平放，用零刻度对齐纸张一端，另一端用手指指出读数，让两端与刻度同时可见。从开头到结尾只用尺子和手，移除原笔，不写字、不画线。商品形态以商品图为准，卖点以用户提供的事实为准。"
    : "围绕商品建立原创营销短视频，不使用与视频类型不一致的叙事方式。";
  const revision = planInput.revisionInstruction?.trim() ? `本次微调：${planInput.revisionInstruction.trim()}。` : "";
  const subtitleLines = replica ? [] : [
    `${planInput.productInfo.trim().slice(0, 42)}`,
    localizedCta(planInput.language),
  ];
  const prompt = [
    `Create a ${planInput.duration}-second ${planInput.ratio} marketing video for ${planInput.market}.`,
    `Language for spoken dialogue and on-screen text: ${planInput.language}.`,
    creative ? `Target platform: 小红书. Shot plan has priority.\n${structure}` : replica
      ? `Mode: adapt the reference video's script to the new product. Required structure: ${structure}`
      : `Video type: ${planInput.videoType === "custom" ? "custom script" : profile!.label}. Required structure: ${structure}.`,
    profile ? `Required hook: ${profile.hook}. Visual grammar: ${profile.visualDirection}. Voiceover style: ${profile.voiceover}. CTA style: ${profile.cta}.` : replica || creative ? "" : "Follow the supplied custom script in its original order without replacing it with a preset narrative.",
    planInput.productInfo.trim() ? `Product and claims: ${planInput.productInfo.trim()}.` : "",
    replacement,
    replica ? "生成与改拍画面同步的自然声音。有分镜声音方案时结合画面执行。仅在动作发生处配实际材质的轻响，如尺子触桌、纸面摩擦，声音随动作开始和停止。安静场景只需轻微室内底噪。不要添加背景音乐或夸张音效，除非用户提出或原片明确以音乐带节奏。有口播才用清晰、自然的声音念指定台词。避免气声低语、无意义人声或突兀音效。" : "",
    referenceAnalysis ? `Reference analysis: ${referenceAnalysis}.` : "",
    planInput.subtitleMode === "provider" ? "Generate readable, concise on-screen subtitles in the requested language." : "Do not render subtitles into the video image.",
    "Use the supplied product image as the replacement product reference. Preserve product identity accurately. Do not introduce unrelated products, logos, languages, or claims.",
    profile ? `Negative constraints: ${profile.negative}.` : replica ? "" : "Do not add claims, products, scenes, or dialogue that are absent from the custom script and product input.",
    revision,
  ].filter(Boolean).join("\n");
  // 不烤字守卫:自动剪辑走 auto-video/provider.ts 直连上游,绕开了 VideoGenerationService 的出口守卫,
  // 必须在这里补。⚠️subtitleMode==="provider" 是用户显式勾了「模型内嵌字幕」,此时不能再加守卫
  // (否则 prompt 一边要字幕一边禁字幕,自相矛盾)——那条路的字幕本就由 line 214 单独交代。
  // ⚠️注意 polish.ts 的缺省方向相反(不给值 → "provider"),那条路要字幕是显式意图。
  // ⭐先剥硬点名再拼软守卫(与 video-provider.ts 出口同款,2026-08-25):自定义脚本/参考拆解里
  // 「字幕『X』出现在画面中央」这类正文硬点名会压过软守卫,必须整句删掉。已知代价:上面那句
  // 模板行 "Do not render subtitles…" 含硬名词也会被剥——禁字幕职责由追加的守卫指令原样接管。
  const guardedPrompt = guardPrompt(
    planInput.subtitleMode === "provider" ? prompt : stripBakedTextDirectives(prompt),
    {
      video: true,
      allowText: planInput.subtitleMode === "provider",
    },
  );
  return {
    ...(creative && { creative }),
    title: creative?.title || (replica ? "爆款复刻" : planInput.videoType === "custom" ? "自定义脚本" : profile!.label),
    videoType: planInput.videoType,
    hook: replica ? "复用参考视频的开场钩子、人物和商品出现节奏" : profile?.hook || "严格按自定义脚本的第一个叙事动作开场",
    structure,
    visualDirection: replica ? "沿用参考片的叙事节奏，按新商品用途调整动作、道具与景别" : profile?.visualDirection || "按自定义脚本的镜头顺序执行",
    voiceover: creative ? "以分镜中动作和环境实声为准" : replica ? "按分镜生成同步的环境声和动作声，有台词时用自然清楚的口播" : profile?.voiceover || planInput.customScript!.trim(),
    subtitles: subtitleLines,
    cta: subtitleLines[1] ?? "",
    prompt: guardedPrompt,
  };
}

function localizedCta(language: string) {
  return ({
    "中文": "现在就了解更多",
    "英语": "Learn more now",
    "日语": "今すぐ詳細をチェック",
    "韩语": "지금 자세히 알아보세요",
    "西班牙语": "Descubre mas ahora",
    "葡萄牙语": "Saiba mais agora",
    "泰语": "ดูรายละเอียดเพิ่มเติมตอนนี้",
    "印尼语": "Pelajari selengkapnya sekarang",
  } as Record<string, string>)[language] || `Learn more now (${language})`;
}

export function buildAutoVideoSrt(plan: AutoVideoPlan, duration: number) {
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("字幕时长无效");
  const lines = plan.subtitles.filter(Boolean);
  const perLine = Math.max(1, Math.floor((duration * 1000) / Math.max(lines.length, 1)));
  return lines.map((line, index) => [
    String(index + 1),
    `${formatSrtTime(index * perLine)} --> ${formatSrtTime(Math.min(duration * 1000, (index + 1) * perLine - 80))}`,
    line,
    "",
  ].join("\n")).join("\n");
}

function formatSrtTime(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainderSeconds = seconds % 60;
  const remainderMilliseconds = milliseconds % 1000;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainderSeconds).padStart(2, "0")},${String(remainderMilliseconds).padStart(3, "0")}`;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && Boolean(value.trim());
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function optionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function parseCandidateInput(value: unknown): AutoVideoCandidateInput {
  const candidate = value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
  return {
    videoType: stringValue(candidate.videoType) as AutoVideoType,
    customScript: optionalString(candidate.customScript),
  };
}

function validateCandidateInput(candidate: AutoVideoCandidateInput, index: number) {
  if (!AUTO_VIDEO_TYPE_IDS.has(candidate.videoType)) throw new Error(`候选 C${index + 1} 的视频类型无效`);
  if (candidate.videoType === "custom" && !isNonEmptyString(candidate.customScript)) {
    throw new Error(`候选 C${index + 1} 的自定义脚本不能为空`);
  }
  if (candidate.customScript && candidate.customScript.length > 8000) {
    throw new Error(`候选 C${index + 1} 的自定义脚本过长`);
  }
}
