import type { Look } from "./types";

/**
 * 内置 Look 种子目录。
 *
 * 生成方式:按**摄影维度**组合(光线 × 背景 × 机位 × 后期 × 道具),不是想名字。
 * 名字是给人看的,判据是解析后的英文词集 —— `catalog.test.ts` 里有一条断言钉死
 * 「任何两条 Look 的解析结果不得相同」,所以换个中文名凑数在这里过不了闸。
 * 这正是我们批评竞品「10 万个风格」的那件事,不能自己犯。
 *
 * ⚠️「白底商品」类在**白底合规主图**(亚马逊主图/电器主图)上会被豁免掉(平台合规 > 风格表达,
 * 见 ecommerce/prompt.ts 的 brandExemptImageType)。这不是 bug:那张图要求主体外纯白
 * 且系统跑白底占比质检,灌任何风格都等于白烧一次生成。这些 Look 用在其它白底场景。
 */
export const SEED_LOOKS: Look[] = [
  // —— 白底商品 ——
  { id: "white-studio-standard", name: "标准白底棚拍", category: "白底商品", terms: ["纯白背景", "柔光棚拍", "正面平视", "通透"] },
  { id: "white-studio-45", name: "白底四十五度", category: "白底商品", terms: ["纯白背景", "柔光棚拍", "四十五度", "通透"] },
  { id: "white-hard-shadow", name: "白底硬光投影", category: "白底商品", terms: ["纯白背景", "硬光", "四十五度", "高对比"] },
  { id: "white-hero-low", name: "白底低角度", category: "白底商品", terms: ["纯白背景", "影棚三点光", "低角度", "高对比"] },
  { id: "white-matte", name: "白底哑光", category: "白底商品", terms: ["纯白背景", "柔光棚拍", "正面平视", "哑光质感"] },
  { id: "white-glossy", name: "白底高光泽", category: "白底商品", terms: ["纯白背景", "影棚三点光", "四十五度", "高光泽"] },
  { id: "white-cyclorama", name: "弧形无缝白", category: "白底商品", terms: ["无缝弧形背景", "柔光棚拍", "居中对称", "通透"] },
  // ⚠️不带「极简道具」:主图规则是主体外**一件道具都不许有**,极简也是有。留白构图 + avoid 丰富陈设
  // 已经把「别堆东西」说清楚了。这条不是洁癖 —— 有它,「白底商品」整类才敢当白底主图的替代方案
  // (catalog.test 里有一条断言钉死该类零冲突)。
  { id: "white-negative-space", name: "白底大留白", category: "白底商品", terms: ["纯白背景", "柔光棚拍", "留白构图"], avoid: ["丰富陈设"] },

  // —— 场景生活 ——
  { id: "scene-window-morning", name: "窗边晨光", category: "场景生活", terms: ["自然窗光", "室内场景", "四十五度", "暖调"] },
  { id: "scene-golden-outdoor", name: "黄金时刻户外", category: "场景生活", terms: ["黄金时刻", "户外实景", "广角环境", "暖调"] },
  { id: "scene-overcast-outdoor", name: "阴天户外", category: "场景生活", terms: ["阴天漫射", "户外实景", "广角环境", "低饱和"] },
  { id: "scene-wood-home", name: "木桌居家", category: "场景生活", terms: ["木纹台面", "自然窗光", "四十五度", "生活痕迹"] },
  { id: "scene-marble-luxe", name: "大理石轻奢", category: "场景生活", terms: ["大理石台面", "柔光棚拍", "四十五度", "高光泽"] },
  { id: "scene-concrete-industrial", name: "水泥工业", category: "场景生活", terms: ["水泥背景", "硬光", "低角度", "冷调"], avoid: ["暖调", "可爱"] },
  { id: "scene-fabric-soft", name: "布艺柔和", category: "场景生活", terms: ["布纹背景", "柔光棚拍", "正面平视", "柔焦"] },
  { id: "scene-neon-night", name: "夜色霓虹", category: "场景生活", terms: ["霓虹", "室内场景", "低角度", "高对比"] },
  { id: "scene-candle-mood", name: "烛光氛围", category: "场景生活", terms: ["烛光", "室内场景", "局部特写", "暖调"] },
  { id: "scene-wild-nature", name: "自然野趣", category: "场景生活", terms: ["户外实景", "自然元素", "广角环境", "胶片颗粒"] },

  // —— 质感特写 ——
  { id: "macro-material", name: "微距材质", category: "质感特写", terms: ["微距特写", "侧逆光", "高对比", "哑光质感"] },
  { id: "macro-condensation", name: "冰镇水珠", category: "质感特写", terms: ["局部特写", "侧逆光", "水珠", "冷调"] },
  { id: "macro-metal-sheen", name: "金属光泽", category: "质感特写", terms: ["局部特写", "影棚三点光", "高光泽", "高对比"] },
  { id: "macro-textile", name: "织物纹理", category: "质感特写", terms: ["微距特写", "自然窗光", "低饱和", "浅景深"] },
  { id: "macro-wood-grain", name: "木质纹理", category: "质感特写", terms: ["微距特写", "侧逆光", "暖调", "哑光质感"] },
  { id: "macro-rim-light", name: "逆光轮廓", category: "质感特写", terms: ["逆光", "局部特写", "高对比", "浅景深"] },
  { id: "macro-top-light", name: "顶光质感", category: "质感特写", terms: ["顶光", "局部特写", "高对比"] },

  // —— 平铺构图 ——
  { id: "flat-minimal", name: "极简平铺", category: "平铺构图", terms: ["平铺俯拍", "纯色背景", "极简道具", "留白构图"], avoid: ["丰富陈设"] },
  { id: "flat-rich", name: "丰富陈设平铺", category: "平铺构图", terms: ["平铺俯拍", "木纹台面", "丰富陈设", "暖调"] },
  { id: "flat-marble", name: "大理石平铺", category: "平铺构图", terms: ["平铺俯拍", "大理石台面", "极简道具", "通透"] },
  { id: "flat-botanical", name: "自然元素平铺", category: "平铺构图", terms: ["平铺俯拍", "自然元素", "阴天漫射", "低饱和"] },
  { id: "flat-symmetry", name: "对称平铺", category: "平铺构图", terms: ["平铺俯拍", "纯色背景", "居中对称", "高对比"] },
  { id: "flat-fabric", name: "布纹平铺", category: "平铺构图", terms: ["平铺俯拍", "布纹背景", "柔光棚拍", "柔焦"] },

  // —— 人物上身 ——
  { id: "model-studio", name: "影棚模特", category: "人物上身", terms: ["影棚三点光", "纯色背景", "正面平视", "通透"] },
  { id: "model-street", name: "街头实拍", category: "人物上身", terms: ["户外实景", "自然窗光", "广角环境", "胶片颗粒"] },
  { id: "model-home-natural", name: "居家自然", category: "人物上身", terms: ["室内场景", "自然窗光", "四十五度", "生活痕迹"] },
  { id: "model-backlit", name: "逆光人像", category: "人物上身", terms: ["逆光", "户外实景", "浅景深", "暖调"] },
  { id: "model-muted-fashion", name: "低饱和时装", category: "人物上身", terms: ["纯色背景", "柔光棚拍", "低角度", "低饱和"] },
  { id: "model-detail-crop", name: "上身局部", category: "人物上身", terms: ["局部特写", "自然窗光", "浅景深", "哑光质感"] },

  // —— 氛围光影 ——
  { id: "mood-cool-minimal", name: "冷调极简", category: "氛围光影", terms: ["纯色背景", "柔光棚拍", "留白构图", "冷调"], avoid: ["暖调", "丰富陈设"] },
  { id: "mood-warm-cozy", name: "暖调温馨", category: "氛围光影", terms: ["室内场景", "黄金时刻", "柔焦", "暖调"] },
  { id: "mood-dramatic", name: "高对比戏剧", category: "氛围光影", terms: ["硬光", "水泥背景", "低角度", "高对比"] },
  { id: "mood-film-retro", name: "胶片复古", category: "氛围光影", terms: ["胶片颗粒", "自然窗光", "低饱和", "柔焦"] },
  { id: "mood-clean-airy", name: "通透清爽", category: "氛围光影", terms: ["渐变背景", "柔光棚拍", "居中对称", "通透"] },
  { id: "mood-low-key", name: "暗调低沉", category: "氛围光影", terms: ["烛光", "布纹背景", "高对比", "浅景深"] },
  { id: "mood-misty-soft", name: "晨雾柔光", category: "氛围光影", terms: ["阴天漫射", "户外实景", "柔焦", "低饱和"] },
  { id: "mood-neon-cyber", name: "霓虹赛博", category: "氛围光影", terms: ["霓虹", "水泥背景", "广角环境", "冷调"] },
  { id: "mood-top-minimal", name: "顶光极简", category: "氛围光影", terms: ["顶光", "纯白背景", "居中对称", "极简道具"] },
  { id: "mood-gradient-soft", name: "渐变柔和", category: "氛围光影", terms: ["渐变背景", "柔光棚拍", "正面平视", "柔焦"] },
  { id: "mood-edge-light", name: "侧逆勾边", category: "氛围光影", terms: ["侧逆光", "纯色背景", "四十五度", "高对比"] },
];
