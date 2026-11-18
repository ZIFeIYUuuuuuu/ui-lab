/**
 * 本土化平台尺寸与规范适配
 */

export interface PlatformSpec {
  id: string;
  name: string;
  category: string; // 电商 | 社媒 | 本地生活 | 跨境 | 私域
  sizes: { label: string; width: number; height: number; use: string }[];
  tips: string[];
  accent?: string;
  /** 头像字签(app 图标式短名):缺省由 name 推导(取「/」前一段,短则整段),
   *  过长名(微信公众号/阿里国际站/Instagram 等)在此显式给短名。 */
  abbr?: string;
}

export const PLATFORMS: PlatformSpec[] = [
  {
    id: "xhs",
    name: "小红书",
    category: "社媒",
    accent: "#FF2442",
    sizes: [
      { label: "封面 3:4", width: 1242, height: 1660, use: "种草笔记封面" },
      { label: "九宫格", width: 1080, height: 1080, use: "九宫格图文" },
      { label: "竖版视频封面", width: 1080, height: 1920, use: "视频封面" },
    ],
    tips: ["标题醒目", "生活方式感", "种草文案", "适合手机端阅读"],
  },
  {
    id: "dy",
    name: "抖音",
    category: "社媒",
    accent: "#000000",
    sizes: [
      { label: "竖版视频封面", width: 1080, height: 1920, use: "短视频封面" },
      { label: "直播间背景", width: 1080, height: 1920, use: "直播背景" },
      { label: "主页头图", width: 1125, height: 633, use: "主页头图" },
    ],
    tips: ["强钩子文案", "商品卖点前置", "口播脚本", "直播间背景"],
  },
  {
    id: "tb",
    name: "淘宝/天猫",
    category: "电商",
    accent: "#FF4400",
    sizes: [
      { label: "商品主图", width: 800, height: 800, use: "商品主图" },
      { label: "详情页首屏", width: 750, height: 1200, use: "详情页首屏" },
      { label: "活动海报", width: 1920, height: 760, use: "店铺海报" },
    ],
    tips: ["白底图/场景图", "促销氛围", "卖点图", "SKU图"],
  },
  {
    id: "jd",
    name: "京东",
    category: "电商",
    accent: "#E1251B",
    sizes: [
      { label: "商品主图", width: 800, height: 800, use: "商品主图" },
      { label: "详情页", width: 790, height: 1200, use: "详情页" },
    ],
    tips: ["品质感", "参数突出", "白底图"],
  },
  {
    id: "pdd",
    name: "拼多多",
    category: "电商",
    accent: "#E02E24",
    sizes: [
      { label: "商品主图", width: 750, height: 750, use: "商品主图" },
      { label: "活动海报", width: 750, height: 1000, use: "活动海报" },
    ],
    tips: ["强价格感", "促销利益点突出", "信息密度高", "活动标签明显"],
  },
  {
    id: "wxgzh",
    name: "微信公众号",
    abbr: "公众号",
    category: "私域",
    accent: "#07C160",
    sizes: [
      { label: "头图", width: 900, height: 500, use: "公众号头图" },
      { label: "朋友圈海报", width: 1080, height: 1920, use: "朋友圈海报" },
      { label: "社群转发图", width: 1080, height: 1080, use: "社群转发图" },
    ],
    tips: ["朋友圈海报", "公众号头图", "私域活动长图"],
  },
  {
    id: "sph",
    name: "视频号",
    category: "社媒",
    accent: "#FA5151",
    sizes: [
      { label: "视频封面", width: 1080, height: 1920, use: "视频号封面" },
    ],
    tips: ["封面清晰", "标题吸睛"],
  },
  {
    id: "mt",
    name: "美团/大众点评",
    category: "本地生活",
    accent: "#FFB300",
    sizes: [
      { label: "门店活动图", width: 750, height: 1000, use: "门店活动" },
      { label: "团购套餐图", width: 750, height: 750, use: "团购套餐" },
      { label: "菜单图", width: 750, height: 1000, use: "菜单图" },
    ],
    tips: ["门店活动图", "团购套餐图", "菜单图", "到店引导海报"],
  },
  {
    id: "ali",
    name: "阿里国际站",
    abbr: "阿里",
    category: "跨境",
    accent: "#FF7300",
    sizes: [
      { label: "商品主图", width: 800, height: 800, use: "商品主图" },
      { label: "场景应用图", width: 800, height: 800, use: "场景图" },
      { label: "白底图", width: 800, height: 800, use: "白底图" },
    ],
    tips: ["商品主图", "场景应用图", "细节图", "白底图"],
  },
  {
    id: "amazon",
    name: "亚马逊",
    category: "跨境",
    accent: "#FF9900",
    sizes: [
      { label: "主图", width: 2000, height: 2000, use: "白底主图" },
      { label: "场景图", width: 2000, height: 2000, use: "场景图" },
    ],
    tips: ["白底主图", "场景应用图", "细节图", "产品结构分析图"],
  },
  {
    id: "ins",
    name: "Instagram",
    abbr: "IG",
    category: "跨境",
    accent: "#E1306C",
    sizes: [
      { label: "方形", width: 1080, height: 1080, use: "帖子图" },
      { label: "竖版", width: 1080, height: 1350, use: "竖版帖子" },
      { label: "Story", width: 1080, height: 1920, use: "快拍" },
    ],
    tips: ["视觉统一", "国际审美"],
  },
  {
    id: "shopify",
    name: "Shopify/独立站",
    abbr: "独立站",
    category: "跨境",
    accent: "#95BF47",
    sizes: [
      { label: "产品页主图", width: 1600, height: 1600, use: "产品页首图" },
      { label: "产品详情横图", width: 1920, height: 1080, use: "详情页场景图" },
      { label: "移动端卖点图", width: 1080, height: 1350, use: "移动端详情模块" },
    ],
    tips: ["首图清晰", "场景图解释用途", "卖点模块可复用", "适合落地页转化"],
  },
  {
    id: "tiktok",
    name: "TikTok",
    abbr: "TT",
    category: "跨境",
    accent: "#25F4EE",
    sizes: [
      { label: "竖版视频", width: 1080, height: 1920, use: "短视频广告" },
      { label: "视频封面", width: 1080, height: 1920, use: "视频首帧/封面" },
    ],
    tips: ["前三秒钩子", "产品快速出镜", "字幕大而清晰", "适合15秒脚本"],
  },
  {
    id: "meta",
    name: "Meta/Facebook",
    category: "跨境",
    accent: "#1877F2",
    sizes: [
      { label: "Feed方图", width: 1080, height: 1080, use: "Facebook/Instagram Feed" },
      { label: "竖版广告", width: 1080, height: 1920, use: "Reels/Stories广告" },
      { label: "横版广告", width: 1200, height: 628, use: "链接广告" },
    ],
    tips: ["多版本测试", "CTA清晰", "避免夸大承诺", "适合再营销素材"],
  },
];

export function getPlatform(id: string): PlatformSpec | undefined {
  return PLATFORMS.find((p) => p.id === id);
}

export function platformsByCategory(cat: string): PlatformSpec[] {
  return PLATFORMS.filter((p) => p.category === cat);
}

export const PLATFORM_CATEGORIES = [
  "电商",
  "社媒",
  "本地生活",
  "跨境",
  "私域",
] as const;

/** 场景模板（灵感库） */
export interface SceneTemplate {
  id: string;
  name: string;
  icon: string; // lucide icon name
  desc: string;
  platforms: string[];
  deliverables: string[];
  prompt: string;
}

export const SCENE_TEMPLATES: SceneTemplate[] = [
  {
    id: "cross-border-product",
    name: "外贸产品视觉",
    icon: "Globe2",
    desc: "外贸/跨境SKU全套素材：主图、白底图、场景图、卖点图、广告视频方案",
    platforms: ["ali", "amazon", "shopify", "tiktok", "meta"],
    deliverables: ["主图生成方案", "白底图处理方案", "场景图生成方案", "卖点图模块", "广告视频素材方案"],
    prompt: "帮我把一个外贸产品资料生成主图、白底图、场景图、卖点图和广告素材方案",
  },
  {
    id: "ecom-new",
    name: "电商上新",
    icon: "ShoppingBag",
    desc: "新品上架全套素材：主图、详情页、卖点图、活动海报",
    platforms: ["tb", "jd", "pdd"],
    deliverables: ["商品主图", "详情页首屏", "卖点长图", "活动海报"],
    prompt: "我要上架一款新品，帮我做一套电商上新素材",
  },
  {
    id: "xhs-seed",
    name: "小红书种草",
    icon: "BookOpen",
    desc: "种草笔记封面与图文：爆款标题、九宫格、生活方式感",
    platforms: ["xhs"],
    deliverables: ["小红书封面", "九宫格图文", "种草文案"],
    prompt: "帮我做一套小红书种草素材，封面要爆款风格",
  },
  {
    id: "dy-video",
    name: "抖音短视频",
    icon: "Video",
    desc: "短视频分镜、关键帧、口播脚本、直播间背景",
    platforms: ["dy"],
    deliverables: ["短视频分镜", "关键帧", "口播文案", "直播间背景"],
    prompt: "帮我做一套抖音短视频视觉和分镜",
  },
  {
    id: "local-event",
    name: "餐饮活动",
    icon: "UtensilsCrossed",
    desc: "门店活动：KV、小红书、朋友圈、立牌、团购图",
    platforms: ["xhs", "wxgzh", "mt"],
    deliverables: ["活动KV", "小红书封面", "朋友圈九宫格", "门店立牌", "团购图"],
    prompt: "我是一家餐饮店，周末要做活动，帮我做一套物料",
  },
  {
    id: "local-promo",
    name: "本地生活推广",
    icon: "MapPin",
    desc: "到店引导、团购套餐、节日活动、点评种草图",
    platforms: ["mt", "xhs"],
    deliverables: ["门店活动图", "团购套餐图", "点评种草图"],
    prompt: "帮我做本地生活推广素材，美团和点评用的",
  },
  {
    id: "brand-system",
    name: "品牌视觉系统",
    icon: "Palette",
    desc: "Logo方向、标准色、字体、包装概念、VI手册",
    platforms: [],
    deliverables: ["Logo方向", "标准色", "品牌字体", "包装概念", "VI手册"],
    prompt: "我要做一个新品牌，帮我生成品牌视觉系统",
  },
  {
    id: "package",
    name: "包装设计",
    icon: "Package",
    desc: "包装mockup：瓶身、纸袋、礼盒、天地盖",
    platforms: [],
    deliverables: ["包装概念", "瓶身mockup", "礼盒mockup"],
    prompt: "帮我设计产品包装并出mockup",
  },
  {
    id: "festival",
    name: "节日营销",
    icon: "PartyPopper",
    desc: "节日主题KV、海报、社媒图、活动长图",
    platforms: ["xhs", "wxgzh", "tb"],
    deliverables: ["节日KV", "活动海报", "社媒图"],
    prompt: "帮我做节日营销活动素材",
  },
  {
    id: "live",
    name: "直播间视觉",
    icon: "Radio",
    desc: "直播间背景、贴片、商品卡、强钩子文案",
    platforms: ["dy"],
    deliverables: ["直播间背景", "贴片", "商品卡"],
    prompt: "帮我做直播间视觉素材",
  },
  {
    id: "private",
    name: "私域朋友圈",
    icon: "MessageCircle",
    desc: "朋友圈海报、社群转发图、私域活动长图",
    platforms: ["wxgzh"],
    deliverables: ["朋友圈海报", "社群转发图", "私域活动长图"],
    prompt: "帮我做私域朋友圈和社群素材",
  },
];

/** 平台规范提示句(尺寸+风格要点):画布创意库「场景规范」tab / 灵感库平台卡共用。
 *  有数据时输出与原 ScenesTab 内联 platformHint 逐字一致(上提为单一事实源)。 */
export function buildPlatformHint(p: PlatformSpec): string {
  const sizes = p.sizes.map((z) => `${z.label} ${z.width}×${z.height}`).join("、");
  const tips = p.tips.slice(0, 3).join("、");
  return `请按「${p.name}」平台规范设计:${sizes}。风格要点:${tips}。`;
}

/** 场景 × 平台 组合 prompt:整套场景需求 + 该平台尺寸/风格规范拼成一条,供灵感库/创意库
 *  点某平台标签时直达画布预填。空 deliverables / 空 tips 优雅降级,不留 undefined 或残句。 */
export function buildScenePlatformPrompt(s: SceneTemplate, p: PlatformSpec): string {
  const sizes = p.sizes.map((z) => `${z.label} ${z.width}×${z.height}`).join("、");
  const tips = p.tips.slice(0, 3).join("、");
  const parts = [`${s.prompt}(平台:${p.name})。`];
  if (s.deliverables.length) parts.push(`交付物:${s.deliverables.join("、")}。`);
  parts.push(`请按「${p.name}」平台规范执行:${sizes}`);
  if (tips) parts.push(`;风格要点:${tips}`);
  parts.push("。");
  return parts.join("");
}
