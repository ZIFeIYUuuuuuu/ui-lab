/**
 * 电器套图知识层 — TS 首创(生产 Python 暂无对应,反哺生产时以本文件为源)。
 * 覆盖两块:
 *   1. 电器六技能(appliance-main/model/scene/detail/feature/benefit):每技能一图型,
 *      走与电商三技能同一条确定性管线(vision 锚点语义锁 + i2i 参考图视觉锁 +
 *      "EXACTLY as shown" 收尾 + 独立 negative/画幅;主图挂白底/占比质检)。
 *      六张连出即一套电器详情页素材("电器套图"的套图语义由类目承担,单技能单图控成本)。
 *   2. 品类自适应第三态:三电商技能收到电器参考图时切电器语系(场景/交互/卖点),
 *      解决"产品=可手持"的隐含假设在大家电上的全线失真(冷柜不能举到胸前)。
 *
 * 家用/商用双场景库:锚点 vision 同一次调用判 HOUSEHOLD/COMMERCIAL,场景按此选——
 * 种子客户 DreamPark(山东梦源制冷)为商用制冷(商超冷柜/风幕柜/岛柜),商用库以其类目为基准。
 * 模板槽位 {name} 渲染沿用 prompt.ts 的 fillTemplate;改措辞用 prompt-preview 预览器先看再上。
 */
import { COMMERCIAL_BEHAVIOR_LOCK, COMMERCIAL_PERSPECTIVE_LOCK } from "./commercial-safety";

// ── 品类三态与家用/商用限定 ────────────────────────────────────────────────
export type SubjectKind = "garment" | "product" | "appliance";
export type ApplianceContext = "household" | "commercial";

export const APPLIANCE_TOKEN = "APPLIANCE";

/** 电器描述指令(嵌进各锚点 prompt,一处改) */
export const APPLIANCE_DESC_DIRECTIVE =
  "describe it in 80-150 English words as an anchor for image generation: " +
  "exact form factor (upright/chest/countertop/multideck), overall proportions and " +
  "approximate size class, door type (glass/solid, hinged/sliding, number of doors), " +
  "body material and finish, all colors, any brand lettering and its position, " +
  "control panel and display, handles, interior layout (shelves/baskets/LED lighting) " +
  "if visible, and distinctive details.";

/** 电器六技能专用锚点:先判家用/商用,再按电器维度描述 */
export const ANCHOR_PROMPT_APPLIANCE =
  "This is an electrical appliance. First decide where it is typically used: " +
  `if in shops, supermarkets or restaurants (display coolers, multideck chillers, commercial freezers, deli showcases), start your reply with "${APPLIANCE_TOKEN} COMMERCIAL" on its own line; ` +
  `if in homes, start with "${APPLIANCE_TOKEN} HOUSEHOLD" on its own line. ` +
  `Then ${APPLIANCE_DESC_DIRECTIVE} ` +
  "Be precise and factual. Output only the token line and the description, no preamble.";

// ── 家用/商用场景库(场景图/模特图/UGC 共用,一处改) ──────────────────────────
export interface ApplianceVenueBank {
  /** 亚马逊场景图A(主场景) */
  sceneA: string;
  /** 亚马逊场景图B(副场景) */
  sceneB: string;
  /** 模特使用图/场景图的舞台 */
  stage: string;
  /** UGC 真实生活场景 */
  ugc: string;
}

export const APPLIANCE_VENUES: Record<ApplianceContext, ApplianceVenueBank> = {
  commercial: {
    sceneA:
      "a bright, clean supermarket or convenience store interior, the appliance standing in its natural retail position with a stocked interior, tiled floor, cool white retail lighting, shelves of everyday goods softly blurred in the background",
    sceneB:
      "a busy fresh-food market or neighborhood deli corner, the appliance in real working use, warm practical lighting, authentic everyday retail atmosphere",
    stage:
      "a bright, clean convenience store / supermarket interior with tiled floor and cool white retail lighting",
    ugc: "a small neighborhood shop or convenience store",
  },
  household: {
    sceneA:
      "a bright modern kitchen, the appliance in its natural spot, clean countertops, warm morning light from a window",
    sceneB:
      "a cozy open-plan dining and living area, the appliance placed where it would really be used, soft warm evening light, lived-in but tidy",
    stage: "a bright modern home kitchen with clean countertops and warm natural light",
    ugc: "a real lived-in home kitchen",
  },
};

// ── 电器版兜底槽位(对齐 prompt.ts 的 generic-safe 思路,不臆造参数) ────────────
export const APPLIANCE_DETAIL_PT =
  "the control panel, knobs and buttons, door hinge and seal, or the most premium-looking material junction of the appliance";

export const APPLIANCE_FEATURE_PT =
  "what this appliance is built to do, made visibly perceptible";

export const APPLIANCE_SP_FILLERS = [
  "Large Capacity",
  "Energy Efficient",
  "Quiet Operation",
  "Fast Cooling",
  "Easy to Clean",
];

// ── 三电商技能的电器品类变体(品类自适应第三态) ─────────────────────────────
// UGC:镜头语法与服装版一一对应(自拍/坐姿近景/广角/全景/俯拍),舞台换成电器交互;
// {venue} 槽由家用/商用场景库填,大家电绝不出现"举起/手持"。
export const UGC_APPLIANCE_BASE =
  "Authentic UGC-style photo, shot on a smartphone, candid amateur " +
  "framing, natural ambient lighting, realistic skin texture, genuine " +
  "social-media aesthetic — NOT a studio advertisement, no professional " +
  "lighting, no retouched perfection. Vertical 4:5 portrait format.\n" +
  "{model_desc} in a real everyday moment with this appliance: {anchor} " +
  COMMERCIAL_BEHAVIOR_LOCK;

export const UGC_APPLIANCE_CLOSING =
  "Keep the appliance EXACTLY as shown in the reference image — same colors, " +
  "same proportions, same logo placement, same door and panel details.";

export const UGC_APPLIANCE_SHOTS: Record<string, string> = {
  mirror_selfie:
    "Scene: {venue}, the appliance fully visible beside the person. Pose: " +
    "standing next to the appliance, one hand resting on its door handle or " +
    "just pulling it open, the other hand holding the phone for a casual " +
    "selfie-style shot. Framing: person and the FULL appliance both clearly " +
    "in frame for true scale, slight tilt, phone flash off. " +
    COMMERCIAL_PERSPECTIVE_LOCK,
  seated_candid:
    "Scene: {venue}, soft daylight or warm practical light. Pose: crouching " +
    "or leaning in front of the OPEN appliance, picking an item from inside, " +
    "genuinely mid-action. Framing: eye-level candid from a step away, the " +
    "open door and stocked interior clearly visible, as if a friend snapped " +
    "the moment.",
  street_wide:
    "Scene: {venue}, wide view showing the space around the appliance. Pose: " +
    "walking toward or past the appliance mid-stride, natural and unposed. " +
    "Framing: 0.5x ultra-wide smartphone lens look — low angle, mild " +
    "perspective distortion, the FULL appliance visible with the person for " +
    "scale, Gen-Z snapshot energy.",
  outdoor_full:
    "Scene: a bright doorway or entrance view into {venue}, natural daylight " +
    "spilling in. Pose: standing beside the appliance, one hand casually " +
    "presenting it, candid glance off-camera. Framing: shot from a few meters " +
    "away, phone-camera perspective, whole appliance and person in frame, " +
    "authentic snapshot feel.",
  indoor_high:
    "Scene: {venue}, warm practical lighting. Pose: leaning over the OPEN " +
    "appliance, reaching for an item inside. Framing: high-angle shot from " +
    "above looking into the stocked interior — shelves, baskets and contents " +
    "clearly visible, phone-camera realism, intimate everyday mood.",
};

// 造型师电器版:模特随柜展示(提供比例与温度感,绝不遮挡正面,不出现手持)
export const STYLIST_APPLIANCE_TMPL =
  "Professional lifestyle-editorial appliance photography with a model, " +
  "high-end commercial shoot, e-commerce hero quality. Vertical 3:4 portrait format.\n" +
  "MODEL: {model_desc}\n" +
  "FEATURING (hero appliance): {anchor}\n" +
  "{accessory_line}" +
  "SETTING: {setting}, with enough room to show the appliance in full at its true scale\n" +
  "The setting is an upscale, spacious environment with real architectural or scenic depth — NEVER a plain wall, seamless paper or empty studio backdrop; the background stays softly blurred and secondary, the hero always dominates.\n" +
  "POSE: {pose}, standing beside the appliance with one hand on the door " +
  "handle or presenting the open, stocked interior\n" +
  "The appliance is the absolute hero of the image — shown complete, " +
  "perfectly lit, brand lettering and panel details clearly readable; the " +
  "model provides human scale and warmth and never blocks the front of the " +
  "unit. Sharp focus, realistic skin texture, premium editorial finish.\n" +
  COMMERCIAL_BEHAVIOR_LOCK + "\n" +
  "Keep the hero appliance EXACTLY as shown in the reference image — same " +
  "colors, same proportions, same details.";

// ── 电器六技能模板(每技能一图型) ────────────────────────────────────────────
// appliance-main:白底合规主图。占比写 85% 对齐质检门槛(borderWhitePct≥97 / 最长边≥80)。
export const APPLIANCE_MAIN_TMPL =
  "Professional e-commerce main product image of an appliance. {anchor}\n" +
  "Pure white background (RGB 255,255,255), studio product photography, " +
  "slight three-quarter front angle showing the front and one side, the " +
  "appliance fills about 85% of the frame, soft even studio lighting from a " +
  "large top softbox with gentle side fill, clean highlights on metal and " +
  "glass with no color cast, a subtle natural ground shadow, true-to-life " +
  "proportions, ultra sharp focus, high resolution, commercial quality.\n" +
  "ABSOLUTELY NO text, NO logo watermark, NO props, NO border, NO reflection clutter.\n" +
  "Keep the appliance EXACTLY as shown in the reference image — same colors, " +
  "same proportions, same panel and door details.";

export const APPLIANCE_MODEL_TMPL =
  "Lifestyle model photography for an appliance product page. {anchor}\n" +
  "Scene: {venue}, clean and realistic.\n" +
  "A real, natural-looking Asian adult interacting with the appliance in a " +
  "believable way — opening the door, taking an item out, or checking the " +
  "control panel — relaxed and genuinely at ease, hands in clear natural " +
  "contact with the appliance.\n" +
  "The appliance stays the visual hero: shown in full, perfectly lit, true " +
  "to its real size relative to the person; shallow depth of field keeps " +
  "the environment soft.\n" +
  "Mixed natural window light and warm interior light, commercial lifestyle " +
  "photography quality, realistic skin texture, NO text or graphics.\n" +
  COMMERCIAL_BEHAVIOR_LOCK + "\n" +
  "Keep the appliance EXACTLY as shown in the reference image — same colors, " +
  "same proportions, same details.";

export const APPLIANCE_SCENE_TMPL =
  "E-commerce lifestyle scene photography for an appliance. {anchor}\n" +
  "Scene: {venue}. The appliance is placed exactly where it would really be " +
  "used, true to its real size and proportions.\n" +
  "A few tasteful context props (fresh food, bottled drinks, greenery — " +
  "matching what this appliance actually stores or does) placed nearby " +
  "without blocking the product.\n" +
  "Shot like a REAL, ordinary, lived-in home interior — soft natural daylight " +
  "from a window, warm inviting everyday tone, believable realistic " +
  "interior-design photography (clean and tidy but not a studio).\n" +
  "Rule-of-thirds composition with the appliance as the clear focal point, " +
  "background softly blurred, editorial e-commerce detail-page quality.\n" +
  "Absolutely NO smoke, NO fog, NO mist, NO steam, NO haze, NO dramatic or " +
  "cinematic lighting, NO rim/back light glow, NO dark moody studio backdrop, " +
  "NO glowing or sci-fi effects, NO lens flare, NO text or graphics.\n" +
  "Keep the appliance EXACTLY as shown in the reference image.";

export const APPLIANCE_DETAIL_TMPL =
  "Extreme close-up macro photography of an appliance for an e-commerce " +
  "detail page. {anchor}\n" +
  "Focus on: {detail}.\n" +
  "LOCAL ZOOM ONLY: crop or enlarge a part of the exact appliance shown in the reference image. " +
  "Do not redesign, recolor, re-texture or replace it. Preserve the exact material, color, coating, " +
  "finish, reflectivity, thickness and surface texture from the reference. Do not introduce clay, " +
  "terracotta, ceramic, stone or any material not visibly present in the reference.\n" +
  "Hard rim light outlining the edges plus soft fill revealing surface " +
  "quality — brushed metal, tempered glass or matte plastic textures " +
  "rendered tactile and true; very shallow depth of field, razor-sharp on " +
  "the featured part, dark or subtly graded solid backdrop fully out of " +
  "focus, industrial product photography style, NO text.\n" +
  "Keep the appliance EXACTLY as shown in the reference image — same " +
  "materials, same colors, same details.";

export const APPLIANCE_FEATURE_TMPL =
  "Feature-visualization image of an appliance for an e-commerce " +
  "selling-point section. {anchor}\n" +
  "Visualize the appliance's core function in action: {feature}. Use subtle, " +
  "physically plausible visual cues (soft cold-air flow, gentle frost " +
  "sparkle, glowing indicators or LED light — whichever matches the real " +
  "function), amplified for clarity but never exaggerated into fantasy.\n" +
  "Dark or deep-gradient background so the light effects read clearly, the " +
  "appliance at a three-quarter angle with the functional area as the focal " +
  "point, tech-style lighting with cool-warm contrast, e-commerce " +
  "selling-point image style, NO text or graphics.\n" +
  "Keep the appliance EXACTLY as shown in the reference image.";

export const APPLIANCE_BENEFIT_TMPL =
  "Single selling-point hero image of an appliance for an e-commerce detail " +
  "page. {anchor}\n" +
  "The selling point to communicate visually: {benefit}. Build the " +
  "composition around making this one benefit obvious through scene, " +
  "comparison or emphasis — never through rendered text.\n" +
  "Keep roughly the top quarter of the frame as clean, uncluttered negative " +
  "space (plain background) reserved for marketing copy to be added later " +
  "in post-production.\n" +
  "The appliance is shown complete and clearly, simple clean background " +
  "with a soft gradient, strong visual hierarchy, e-commerce poster style.\n" +
  "ABSOLUTELY NO text, NO lettering, NO typography anywhere in the image.\n" +
  "Keep the appliance EXACTLY as shown in the reference image.";

// ── 六技能配置(形状对齐 kb.ts 的 EcommerceSkillKb,由 kb.ts 合入 ECOMMERCE_SKILLS) ──
export interface ApplianceSkillDef {
  flagship: string;
  aspect: [number, number];
  negative: string;
  template: string;
  labelCn: string;
}

export const APPLIANCE_SKILLS: Record<string, ApplianceSkillDef> = {
  "appliance-main": {
    flagship: "main",
    aspect: [1024, 1024], // 1:1 平台主图规范
    negative:
      "text, watermark, logo overlay, props, border, extra objects, illustration style, cluttered reflections, tilted perspective, distorted proportions",
    template: APPLIANCE_MAIN_TMPL,
    labelCn: "电器主图",
  },
  "appliance-model": {
    flagship: "model",
    aspect: [1024, 1280], // 4:5 人物竖版
    negative:
      "studio-perfect advertisement look, plastic AI face, extra fingers, floating hands, wrong hand contact, distorted appliance proportions, person holding the appliance in the air, text, watermark",
    template: APPLIANCE_MODEL_TMPL,
    labelCn: "模特使用图",
  },
  "appliance-scene": {
    flagship: "scene",
    aspect: [1024, 1024], // 1:1 详情页场景
    negative:
      "text, watermark, cluttered props blocking the product, wrong scale, distorted proportions, illustration style, empty lifeless room, " +
      "smoke, fog, mist, steam, haze, atmospheric fog, dramatic lighting, cinematic lighting, rim light, backlight glow, moody dark background, " +
      "studio hero shot, spotlight, lens flare, glowing effects, neon, sci-fi, futuristic",
    template: APPLIANCE_SCENE_TMPL,
    labelCn: "场景图",
  },
  "appliance-detail": {
    flagship: "detail",
    aspect: [1024, 1024],
    negative:
      "text, watermark, full-product wide shot, cluttered background, illustration style, dust and scratches",
    template: APPLIANCE_DETAIL_TMPL,
    labelCn: "细节特写",
  },
  "appliance-feature": {
    flagship: "feature",
    aspect: [1024, 1024],
    negative:
      "text, watermark, exaggerated unrealistic effects, cartoon style, sci-fi hologram, cluttered composition, distorted proportions",
    template: APPLIANCE_FEATURE_TMPL,
    labelCn: "功能特写",
  },
  "appliance-benefit": {
    flagship: "benefit",
    aspect: [1024, 1280], // 4:5 竖版海报,顶部留文案位
    negative:
      "text, lettering, typography, watermark, busy background, cluttered composition, distorted proportions",
    template: APPLIANCE_BENEFIT_TMPL,
    labelCn: "卖点展示",
  },
};

/** 电器六技能的中文图型标签(节点名/思考链/套图清单用) */
export const APPLIANCE_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  Object.values(APPLIANCE_SKILLS).map((def) => [def.flagship, def.labelCn])
);

export function isApplianceSkill(skillId: string): boolean {
  return skillId in APPLIANCE_SKILLS;
}
