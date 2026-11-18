/**
 * 电商三 skill 知识库 — 逐字对齐生产 ecommerce_kb.py(从未进 git,源取自生产工作树)。
 * 本模块只存知识(英文 prompt 模板 + 分角色设计规范 + 库 + 负面词),不含任何 IO/生成逻辑,
 * 编排见 ./service.ts。
 *
 * 电器扩展(TS 首创,生产暂无——反哺以 ./kb-appliance.ts 为源):电器六技能配置在本表合入,
 * 品类自适应升三态 garment/product/appliance(锚点一次 vision 调用顺带判家用/商用)。
 * 服装/普通产品两态的既有模板与行为逐字不变。
 *
 * 一致性双保险的两半:
 *   1. 参考图(视觉锁):生成时把原产品/服装图作 referenceImageUrl 传入(i2i)。
 *   2. 描述锚点(语义锁):先用 vision 写 80-150 词英文精确描述,嵌进每个 prompt,
 *      模板再以 "EXACTLY as shown in the reference image" 收尾。
 *
 * 模板槽位用 {name} 占位,渲染见 prompt.ts 的 fillTemplate。改措辞前先对照生产行为。
 */

import {
  ANCHOR_PROMPT_APPLIANCE,
  APPLIANCE_DESC_DIRECTIVE,
  APPLIANCE_SKILLS,
  APPLIANCE_TOKEN,
  STYLIST_APPLIANCE_TMPL,
  UGC_APPLIANCE_BASE,
  UGC_APPLIANCE_CLOSING,
  UGC_APPLIANCE_SHOTS,
  type ApplianceContext,
  type SubjectKind,
} from "./kb-appliance";
import { COMMERCIAL_BEHAVIOR_LOCK, COMMERCIAL_PERSPECTIVE_LOCK } from "./commercial-safety";

export { ANCHOR_PROMPT_APPLIANCE, APPLIANCE_TOKEN };
export type { ApplianceContext, SubjectKind };

// ── 锚点 vision prompt(产品版 / 服装版)──────────────────────────────────
export const ANCHOR_PROMPT_PRODUCT =
  "Describe this product in 80-150 English words as an anchor for image " +
  "generation: exact shape, material and finish, all colors, any brand " +
  "lettering and its position, distinctive details (buttons/ports/texture/" +
  "stitching), and accent colors. Be precise and factual. " +
  "Output only the description, no preamble.";

export const ANCHOR_PROMPT_GARMENT =
  "Describe this garment/wearable in 80-150 English words as an anchor for " +
  "image generation: color, fabric and sheen, fit/silhouette (oversize/slim/" +
  "cropped), collar/hood, closure (zipper/buttons), pockets (position and " +
  "style), drawstrings, any logo and its exact position, hem/cuff finish. " +
  "Be precise and factual. Output only the description, no preamble.";

// ── 品类自适应(举一反三):服装向技能收到非服装参考图时,先判品类再按对应维度描述 ──
export const NOT_GARMENT_TOKEN = "NOT_GARMENT";

/**
 * 细节特写共用铁律:微距只负责“放大原图里已有的局部”,不是重新设计产品。
 * 少了这句时,白底/场景图里的白色哑光产品会在特写里被模型换成米色陶土等新材质。
 */
export const DETAIL_MATERIAL_LOCK =
  "LOCAL ZOOM ONLY: crop or enlarge a part of the exact product shown in the reference image. " +
  "Do not redesign, recolor, re-texture or replace it. Preserve the exact material, color, " +
  "glaze/coating, finish, reflectivity, thickness and surface texture from the reference. " +
  "Do not introduce a different color, clay, terracotta, ceramic, stone, metal or any material " +
  "not visibly present in the reference. If the requested detail is not visible, enlarge the " +
  "nearest visible area instead of inventing it.";

/** 电器判定分支(嵌进两个自适应锚点,一处改):电器打标 APPLIANCE+家用/商用,按电器维度描述 */
const APPLIANCE_BRANCH =
  "If the main subject is an electrical appliance (fridge/freezer/display cooler/" +
  "washer/air conditioner/kitchen or home appliance), start your reply with " +
  `"${APPLIANCE_TOKEN} COMMERCIAL" (shop/supermarket/restaurant equipment) or ` +
  `"${APPLIANCE_TOKEN} HOUSEHOLD" (home appliance) on its own line, then ` +
  APPLIANCE_DESC_DIRECTIVE;

/** 服装向技能(UGC 上身/模特图)的自适应锚点:电器打标 APPLIANCE,其余非服装打标 NOT_GARMENT,
 * 服务层据此切电器展示/产品使用场景模板(服装与普通产品的描述指令逐字保留)。
 *
 * 2026-08-20 硬化(真机事故:白T平铺产品图被判 NOT_GARMENT → 整套上身图全变「手里举着衣服」):
 * ①开头点破「平铺/折叠/挂架/假模特=仍是可穿服装」——qwen3-vl-plus 对平铺服装产品图会摇摆
 * (同图同 prompt temp0.2 实测 3 跑 2 误);②NOT_GARMENT 改「只有明确不可穿才打标」+
 * 「存疑一律按可穿」——本技能是服装向,把服装误当产品(整套上身图作废)远贵于把产品误当服装。
 * 措辞以真图真模型探针为准:旧 2/3 误判,新 4/4 正确,非服装对照组 2/2 仍 NOT_GARMENT。 */
export const ANCHOR_PROMPT_GARMENT_ADAPTIVE =
  "First decide: is the main subject something a person can wear — any clothing/apparel " +
  "(t-shirt, shirt, hoodie, jacket, dress, pants, skirt, swimwear), shoes, bag, or hat? " +
  "Clothing shown as a product photo — laid flat, folded, on a hanger, or on a mannequin, " +
  "with no person in the frame — IS still wearable clothing. " +
  `${APPLIANCE_BRANCH} ` +
  `Only if the subject is clearly NOT wearable and NOT an appliance (e.g. a mug, a lamp, a gadget, bedding, a blanket, a towel set), start your reply with "${NOT_GARMENT_TOKEN}" on its own line, then describe the product ` +
  "in 80-150 English words as an anchor for image generation: exact shape, material and finish, all colors, " +
  "any brand lettering and its position, distinctive details (buttons/ports/texture), accent colors. " +
  "When unsure, treat it as wearable. " +
  "If it IS wearable, describe it in 80-150 English words: color, fabric and sheen, fit/silhouette, " +
  "collar/hood, closure, pockets, drawstrings, any logo and its exact position, hem/cuff finish. " +
  "Be precise and factual. Output only the token (when applicable) and the description, no preamble.";

/** 产品向技能(亚马逊)的自适应锚点:电器打标切电器场景库,其余产品描述指令逐字保留 */
export const ANCHOR_PROMPT_PRODUCT_ADAPTIVE =
  `${APPLIANCE_BRANCH} ` +
  "Otherwise describe this product in 80-150 English words as an anchor for image " +
  "generation: exact shape, material and finish, all colors, any brand " +
  "lettering and its position, distinctive details (buttons/ports/texture/" +
  "stitching), and accent colors. Be precise and factual. " +
  "Output only the token line (when applicable) and the description, no preamble.";

export interface ParsedAdaptiveAnchor {
  anchor: string;
  subjectKind: SubjectKind;
  /**
   * 仅 subjectKind=appliance 且 vision 真给了 HOUSEHOLD/COMMERCIAL 限定词时有值。
   * 裸 APPLIANCE(限定词缺失)保持 undefined = "没判出来",不在这里折成 household——
   * 缺省要留到真正用它的地方(prompt.ts 填 {venue} 时 `?? "household"`),
   * 否则"判出家用"和"没判出、按家用兜底"从此不可区分,思考链只能靠猜,一猜就是谎报。
   */
  applianceContext?: ApplianceContext;
}

/** 解析自适应锚点回包:剥 APPLIANCE/NOT_GARMENT 标并判定主体品类(缺标记默认 garment,由调用方按技能 kind 纠偏) */
export function parseAdaptiveAnchor(content: string): ParsedAdaptiveAnchor {
  const trimmed = content.trim();
  const appliance = new RegExp(
    `^\\s*${APPLIANCE_TOKEN}(?:[_\\s]+(COMMERCIAL|HOUSEHOLD))?\\b[:,.]?\\s*`,
    "i"
  ).exec(trimmed);
  if (appliance) {
    const qualifier = (appliance[1] || "").toLowerCase();
    return {
      anchor: trimmed.slice(appliance[0].length).trim(),
      subjectKind: "appliance",
      applianceContext: qualifier === "commercial" ? "commercial" : qualifier === "household" ? "household" : undefined,
    };
  }
  const m = new RegExp(`^\\s*${NOT_GARMENT_TOKEN}\\b[:,.]?\\s*`, "i").exec(trimmed);
  if (m) return { anchor: trimmed.slice(m[0].length).trim(), subjectKind: "product" };
  return { anchor: trimmed, subjectKind: "garment" };
}

// ── Skill 1 · amazon-listing · 亚马逊套图(7 图型,flagship = main)─────────
const AMAZON_MAIN =
  "Professional Amazon main product image. {anchor}\n" +
  "Pure white background (RGB 255,255,255), perfectly flat, uniform and seamless — " +
  "NO gradient, NO vignette, NO backdrop shading, NO grey tint. " +
  "Studio product photography, front-facing hero angle, the product fills 85% of " +
  "the frame, soft even lighting with only a subtle contact shadow directly beneath " +
  "the product, ultra sharp focus, high resolution, commercial quality.\n" +
  "ABSOLUTELY NO text, NO logo watermark, NO props, NO border, NO reflection clutter.\n" +
  "Keep the product EXACTLY as shown in the reference image — same colors, " +
  "same proportions, same details.";

// ⚠️两张信息图的底图与 compose/svg-templates.ts 的卡位是**一对配合关系**,改一边必须改另一边:
// 卖点图卡阵摆在下三分之一,故底图把产品推到上三分之二;参数表卡摆在右半,故底图把产品推到左半。
// 底图不留位 = 卡片压产品身上。
const AMAZON_INFOGRAPHIC =
  "Amazon product infographic base plate, premium e-commerce design. {anchor}\n" +
  "Layout: the product photographed large and hero-centered in the UPPER TWO THIRDS of a " +
  "clean light gradient background; the BOTTOM THIRD is deliberately kept as clean, " +
  "uncluttered negative space with no objects and no shadows falling into it. " +
  "Color scheme derived from the product itself (dominant color + one accent). " +
  "Soft studio lighting, gentle contact shadow under the product, premium commercial finish.\n" +
  // 信息层(卡片/图标/文案)由服务端确定性合成叠上去,这里只要一块干净底。
  // 演进史:最早让模型渲染 {sp1}-{sp4} → 火星文;改成"画空标签板" → 交付像半成品、板位全靠模型发挥;
  // 现在连板都不画,版式改由 compose/svg-templates.ts 出,位置像素级可控、文字永远正确。
  "Render NO text, NO letters, NO digits, NO icons, NO callouts, NO badges, NO panels " +
  "anywhere in the image — this is a clean photographic base plate only.\n" +
  "Keep the product EXACTLY as shown in the reference image.";

const AMAZON_SPECS =
  "Amazon product specification base plate, clean technical style. {anchor}\n" +
  "Layout: the product photographed on the LEFT HALF of a bright clean background, " +
  "precisely lit with an engineering-catalog feel; the RIGHT HALF is deliberately kept as " +
  "clean, empty negative space — no objects, no busy gradients, no shadows crossing into it. " +
  "Crisp focus, neutral cool tone, premium finish.\n" +
  // 参数表由服务端合成叠在右半;此处绝不能出现任何"参数样子"的东西,否则会与真参数表打架
  "Render NO text, NO letters, NO digits, NO tables, NO dimension lines, NO icons, " +
  "NO badges anywhere in the image — this is a clean photographic base plate only.\n" +
  "Keep the product EXACTLY as shown in the reference image.";

const AMAZON_MULTIANGLE =
  "Amazon product multi-angle display image, 2x2 grid layout on a clean " +
  "light-gray background. {anchor}\n" +
  "Four views of the SAME product: front view (top-left), side view (top-right), " +
  "top view (bottom-left), back view (bottom-right). Render NO text and NO labels " +
  "in any cell — the four viewing angles must read from the imagery alone. " +
  "Identical lighting direction, identical scale and identical distance-to-camera " +
  "across all four views, identical product in every cell, thin subtle grid " +
  "dividers, professional catalog style.\n" +
  "Keep the product EXACTLY as shown in the reference image in ALL four views.";

const AMAZON_LIFESTYLE =
  "Lifestyle product photography for Amazon listing. {anchor}\n" +
  "Scene: {scene}.\n" +
  "The product is the clear hero of the shot — perfectly in focus, well lit, " +
  "positioned at a natural golden-ratio point; the environment is softly blurred " +
  "(shallow depth of field), realistic natural lighting, authentic lived-in feel, " +
  "editorial photography quality, styled props kept minimal and clearly secondary, " +
  "warm inviting color grade, NO text or graphics.\n" +
  COMMERCIAL_BEHAVIOR_LOCK + "\n" +
  "Keep the product EXACTLY as shown in the reference image.";

/**
 * 细节特写底图。
 *
 * ⚠️两处刻意不用"暗底":
 * ① 明暗档位那段(见 FEATURE_TONES 上方注释)已经论证过,暗光渲染是**主体色漂移的高发地带**;
 * ② 色差闸的阈值 30 是拿 v1 那批槽位的真图标定的,`detail` 不在标定集里,而 v2 起它**恒渲染**
 *    —— 每套图都拿一张未标定的暗底微距去撞那道闸,闸的失败动作是重出一次(真花钱)。
 * 故改成柔和亮调中性底,与全套主调一致。
 *
 * {inset_space} 只在这张要叠实拍插图时填内容:插图贴在右列(见 composeHeroInsets 的几何,
 * 横向 67%-95%、纵向居中),而微距构图默认铺满画面 = 插图直接压在产品身上。
 * 这就是 AMAZON_INFOGRAPHIC 上方那条「底图不留位 = 卡片压产品身上」的同一条规矩。
 */
const AMAZON_DETAIL =
  "Extreme close-up macro product photography for Amazon listing. {anchor}\n" +
  "Focus on: {detail}.\n" +
  DETAIL_MATERIAL_LOCK + "\n" +
  "Soft directional studio lighting that emphasizes surface texture and " +
  "craftsmanship, very shallow depth of field, luxurious tactile feel, " +
  "razor-sharp focus on the featured detail with visible micro-texture and crisp " +
  "specular highlights, clean softly lit neutral backdrop that " +
  "makes the material stand out, NO text.\n" +
  "{inset_space}" +
  "Keep the product EXACTLY as shown in the reference image.";

/**
 * 功能图底图。与 `svg-templates.ts` 的 `functionsBody` 是一对配合关系:
 * 徽章带压在**底部一条 176px 的横带**上(距下缘 48px),故底图必须把产品推到上方、
 * 底部整条留干净负空间。改一边必须改另一边(同 AMAZON_INFOGRAPHIC 上方那条注释)。
 *
 * 明暗跟卖点图同规走亮调:暗景是主体色漂移高发地带,而这张也进色差闸。
 */
const AMAZON_FUNCTIONS =
  "Amazon feature-badge base plate, clean premium e-commerce design. {anchor}\n" +
  "Layout: the product photographed large and hero-centered in the UPPER TWO THIRDS of a " +
  "clean, bright, softly lit gradient background; the BOTTOM STRIP of the frame is " +
  "deliberately kept as clean, uncluttered negative space with no objects and no shadows " +
  "falling into it. Soft studio lighting, gentle contact shadow under the product.\n" +
  // 徽章(图标+短语)由服务端确定性合成叠上去 —— 模型画图标必出火星文,画徽章必编功能
  "Render NO text, NO letters, NO digits, NO icons, NO badges, NO seals, NO panels " +
  "anywhere in the image — this is a clean photographic base plate only.\n" +
  "Keep the product EXACTLY as shown in the reference image.";

/** 要叠实拍插图时追加的留位子句(与 composeHeroInsets 的右列几何配套) */
export const DETAIL_INSET_SPACE =
  "Composition: keep the subject within the LEFT TWO THIRDS of the frame; the RIGHT THIRD " +
  "is deliberately kept as clean, uncluttered backdrop with no part of the product and no " +
  "bright highlights in it.\n";

const AMAZON_HERO =
  "Amazon secondary hero image, premium e-commerce photography. {anchor}\n" +
  "The product photographed from a flattering three-quarter angle on a clean light " +
  "gradient background, soft studio lighting, gentle contact shadow, crisp focus on " +
  "form and materials, commercial quality.\n" +
  "Render NO text, NO icons, NO badges anywhere in the image.\n" +
  "Keep the product EXACTLY as shown in the reference image.";

/**
 * 卖点图负空间的明暗档位(spec §④)。
 *
 * 原先模板写死 deep-toned:暗景不是选择而是唯一模板,于是整套九张里两张卖点图与亮场
 * 全套跳戏;而且暗光渲染正是主体色漂移(spec §①,紫箱渲成近黑)的高发地带。
 * 拆成参数后默认 light 随全套主调,dark 保留为**用户显式要**的高级感选项。
 */
export const FEATURE_TONES = {
  light: "clean, bright, softly lit, uncluttered",
  dark: "clean, deliberately deep-toned, uncluttered",
} as const;
export type FeatureTone = keyof typeof FEATURE_TONES;
export const DEFAULT_FEATURE_TONE: FeatureTone = "light";

/**
 * 未知档位一律落默认:档位是引导知识,拿不准宁可跟全套走,不抛错。
 *
 * ⚠️必须用 hasOwn 而不是 `in`:`in` 查原型链,`"constructor"`/`"toString"`/`"__proto__"`
 * 全部命中,于是 `featureTone("constructor")` 返回 `"function Object() { [native code] }"`
 * 并被原样拼进出图 prompt。`feature_theme` 来自客户端 overrides、全程不校验,
 * 后果是两张卖点图一起烧成废图且零告警。
 */
export function featureTone(theme: unknown): string {
  const key = typeof theme === "string" ? theme.toLowerCase() : "";
  return Object.prototype.hasOwnProperty.call(FEATURE_TONES, key)
    ? FEATURE_TONES[key as FeatureTone]
    : FEATURE_TONES[DEFAULT_FEATURE_TONE];
}

// 卖点编辑图底图:面板(卖点大字)由 compose/svg-templates.ts 确定性合成叠在左三分之一,
// 与信息图/参数图同一套「底图留位、文字后合成」的配合关系(见 AMAZON_INFOGRAPHIC 上的注释)。
const AMAZON_FEATURE =
  "Amazon feature highlight base plate, editorial e-commerce style. {anchor}\n" +
  "Layout: a dramatic close-up of {detail}, photographed large on the RIGHT TWO THIRDS " +
  "of the frame with soft directional lighting that emphasizes texture and craftsmanship; " +
  "the LEFT THIRD is deliberately kept as {tone} negative space " +
  "with no objects and no highlights.\n" +
  "Render NO text, NO letters, NO icons, NO panels anywhere in the image — " +
  "this is a clean photographic base plate only.\n" +
  "Keep the product EXACTLY as shown in the reference image.";

const AMAZON_STATE =
  "Amazon product function demonstration photo. {anchor}\n" +
  "The product is {state}. Clean bright studio setting, the operating mechanism clearly " +
  "visible and in sharp focus, professional product photography.\n" +
  "Render NO text, NO extra objects.\n" +
  "Keep the product's colors, materials and details EXACTLY as in the reference image — " +
  "only its open/in-use state differs from the reference.";

// 尺寸标注底图:标注线与数字由服务端合成(左侧竖线=高度,底部横线=身径),
// 模型只负责一块居中留边距的白底主体——模型自画的线永远对不准,数字更不许它写。
const AMAZON_SIZEBASE =
  "Amazon dimension diagram base plate. {anchor}\n" +
  "The complete product centered in a full front view on a pure white background, " +
  "filling about 70% of the frame height, with generous clean margins on the left side " +
  "and below the product, even studio lighting, minimal shadow.\n" +
  "Render NO text, NO dimension lines, NO arrows, NO rulers — measurements are " +
  "composited later.\n" +
  "Keep the product EXACTLY as shown in the reference image.";

/**
 * 构造图底图(v2 第 3 档)。= 尺寸图底 + **右侧再留一条竖带**给材质/规格卡。
 *
 * 与 `structureBody` 是一对配合关系:左侧竖线与底部横线量尺寸(几何沿用 dimensions),
 * 右侧 x∈[72%,96%] 那条竖带放规格卡。产品必须让开那条带,否则卡片压在产品身上
 * (同 AMAZON_INFOGRAPHIC 上方那条规矩)。
 *
 * ⚠️**仍然不做引线标注**:合成器不知道产品在像素上的哪儿(尺寸线能用只是因为这块底图
 * 强制产品居中、几何是押中的)。「这是 304 内胆」必须指着内胆,盲画的引线指向空气,
 * 比不画更伤信任。真引线要等分割能力,不在本档。
 */
const AMAZON_STRUCTURE =
  "Amazon product specification diagram base plate. {anchor}\n" +
  "The complete product in a full front view on a pure white background, positioned " +
  "slightly LEFT of centre and filling about 65% of the frame height, with generous " +
  "clean margins on the left side and below it; the RIGHT QUARTER of the frame is " +
  "deliberately kept as empty white space with no part of the product in it. " +
  "Even studio lighting, minimal shadow.\n" +
  "Render NO text, NO dimension lines, NO arrows, NO rulers, NO tables, NO labels — " +
  "every measurement and every word is composited later.\n" +
  "Keep the product EXACTLY as shown in the reference image.";

const AMAZON_HANDSCALE =
  "Amazon true-scale reference photo. {anchor}\n" +
  "The product held in a natural adult hand at chest height, realistic hand proportions, " +
  "both the hand and the entire product fully visible, clean light background, " +
  "so the product's real-world size reads clearly from the grip.\n" +
  "Render NO text.\n" +
  "Keep the product EXACTLY as shown in the reference image, at its true physical scale " +
  "relative to the hand.";

// ── Skill 2 · ugc-lifestyle · UGC 上身图(底座+镜头+收尾,flagship = mirror)───
// 2026-08-20 上身强制:参考图是平铺服装产品照时,i2i 会被"EXACTLY as shown"拽回平铺形态
// (真机整套手持事故的另一半根因)。底座把「真穿在身上/绝不手持」写成硬约束,收尾把
// 一致性约束改为「设计一致但按穿着形态渲染」,negative 追加(仅服装模式,见 prompt.ts:
// 产品/电器模式手持才是对的,不能共用这份禁令)。
const UGC_BASE =
  "Authentic UGC-style outfit photo, shot on a smartphone, candid amateur " +
  "framing, natural ambient lighting, realistic skin texture, genuine " +
  "social-media aesthetic — NOT a studio advertisement, no professional " +
  "lighting, no retouched perfection. Vertical 4:5 portrait format.\n" +
  "{model_desc} WEARING on their body: {anchor}\n" +
  "Styled with {bottoms}.\n" +
  "The featured garment is actually worn on the model's body, draped naturally " +
  "with realistic fabric folds and true-to-size fit. The model is NEVER holding " +
  "the garment up to the camera and never presenting it flat; clothing is worn on " +
  "the body, while a bag or carried accessory is worn or carried naturally — on the " +
  "shoulder, in hand or crossbody. " +
  COMMERCIAL_BEHAVIOR_LOCK;

const UGC_CLOSING =
  "Keep the garment EXACTLY as shown in the reference image — same color, " +
  "same fit and length, same logo placement, same pocket and drawstring details — " +
  "but rendered as naturally WORN clothing on a real body, not as the flat " +
  "product-photo presentation of the reference.";

/** 服装模式专属 negative 追加(prompt.ts 只在 garment 分支拼):封死手持/平铺出图的退路 */
export const UGC_GARMENT_NEGATIVE_EXTRA =
  ", garment held up to camera, holding clothes in hands, flat folded unworn garment";

export const UGC_SAME_MODEL =
  "The person must be the SAME person as in the second reference image — " +
  "same face, same hair, same body type.";

// ── UGC 产品模式(非服装参考图时自动切换):上身/穿搭语系换成真实使用/手持场景,镜头键与服装版一一对应 ──
const UGC_PRODUCT_BASE =
  "Authentic UGC-style product photo, shot on a smartphone, candid amateur " +
  "framing, natural ambient lighting, realistic skin texture, genuine " +
  "social-media aesthetic — NOT a studio advertisement, no professional " +
  "lighting, no retouched perfection. Vertical 4:5 portrait format.\n" +
  "{model_desc} in daily life with, and as the clear focus: {anchor}\n" +
  "If it is something a person wears (eyewear, a watch, jewellery, a hat, a bag, shoes) it is naturally WORN where such an item is worn; otherwise it is casually used or held. " +
  COMMERCIAL_BEHAVIOR_LOCK;

const UGC_PRODUCT_CLOSING =
  "Keep the product EXACTLY as shown in the reference image — same colors, " +
  "same proportions, same logo placement, same details.";

const UGC_PRODUCT_SHOTS: Record<string, string> = {
  mirror_selfie:
    "Scene: casual bedroom or desk corner, morning light from a window, " +
    "slightly lived-in room visible in the background. Pose: holding the " +
    "product up near chest height so it reads clearly, the other hand holding " +
    "the phone for a casual selfie-style shot. Framing: product clearly the " +
    "focus, slight tilt, phone flash off. " +
    COMMERCIAL_PERSPECTIVE_LOCK,
  seated_candid:
    "Scene: cozy cafe, sitting at a wooden table near the window, the product " +
    "placed or held on the table as the visual focus, a coffee cup nearby, " +
    "soft daylight, blurred cafe interior behind. Pose: relaxed, one hand " +
    "touching or presenting the product naturally. Framing: eye-level candid, " +
    "as if a friend across the table took it.",
  street_wide:
    "Scene: urban street or crosswalk, city buildings and soft crowd blur in " +
    "the background, daylight. Pose: walking mid-stride while carrying or " +
    "using the product naturally. Framing: 0.5x ultra-wide smartphone lens " +
    "look — low angle, mild perspective distortion, Gen-Z street-snap energy, " +
    "product clearly visible.",
  outdoor_full:
    "Scene: park or waterfront walkway, greenery and open sky, golden-hour or " +
    "soft overcast light. Pose: using or holding the product naturally " +
    "outdoors, candid glance off-camera. Framing: shot from a few meters " +
    "away, phone-camera perspective, authentic outdoor snapshot feel, product " +
    "in clear focus.",
  indoor_high:
    "Scene: sitting on a couch or a rug at home with the product in use, warm " +
    "cozy indoor lighting, a blanket or books nearby for lived-in atmosphere. " +
    "Pose: seated cross-legged, product held or placed in front, relaxed " +
    "smile toward the camera. Framing: high-angle shot from above emphasizing " +
    "the product's top and details, intimate cozy mood.",
};

const UGC_SHOTS: Record<string, string> = {
  mirror_selfie:
    "Scene: full-length mirror selfie in a bedroom, morning light from a " +
    "window, slightly lived-in room visible in the background (bed, desk). " +
    "Pose: standing relaxed, one hand holding the phone covering part of the " +
    "face, the other hand casually in a pocket or adjusting the jacket. " +
    "Framing: full outfit visible in the mirror, slight tilt, phone flash off. " +
    COMMERCIAL_PERSPECTIVE_LOCK,
  seated_candid:
    "Scene: cozy cafe, sitting at a wooden table near the window, a coffee cup " +
    "and phone on the table, soft daylight, blurred cafe interior behind. " +
    "Pose: relaxed seated posture, looking slightly away from camera or " +
    "laughing naturally, mid-shot from chest up showing the outfit details. " +
    "Framing: eye-level candid, as if a friend across the table took it.",
  street_wide:
    "Scene: urban street or crosswalk, city buildings and soft crowd blur in " +
    "the background, daylight. Pose: walking toward or past the camera " +
    "mid-stride, dynamic and energetic. Framing: 0.5x ultra-wide smartphone " +
    "lens look — low angle, mild perspective distortion, legs elongated, " +
    "Gen-Z street-snap energy, full body in frame.",
  outdoor_full:
    "Scene: park or waterfront walkway, greenery and open sky, golden-hour or " +
    "soft overcast light. Pose: natural standing or leaning pose, full body " +
    "visible, candid glance off-camera, hair slightly moved by wind. Framing: " +
    "full-body shot from a few meters away, phone-camera perspective, authentic " +
    "outdoor snapshot feel.",
  indoor_high:
    "Scene: sitting on a couch or a rug at home, warm cozy indoor lighting, a " +
    "blanket or books nearby for lived-in atmosphere. Pose: seated cross-legged " +
    "or hugging knees, looking up toward the camera with a relaxed smile. " +
    "Framing: high-angle shot from above, emphasizing the collar/hood and upper " +
    "details, intimate cozy mood.",
};

// ── Skill 3 · ai-stylist · 模特图(flagship = editorial_model)─────────────
const STYLIST_TMPL =
  "Professional fashion model photography for e-commerce, editorial quality, " +
  "high-end commercial shoot. Vertical 3:4 portrait format.\n" +
  "MODEL: {model_desc}\n" +
  "WEARING (hero garment): {anchor}\n" +
  "STYLED WITH: {styling}\n" +
  "{accessory_line}" +
  "SETTING: {setting}\n" +
  "The setting is an upscale, spacious environment with real architectural or scenic depth — NEVER a plain wall, seamless paper or empty studio backdrop; the background stays softly blurred and secondary, the hero always dominates.\n" +
  "POSE: {pose}\n" +
  "The garment is the absolute hero of the image — perfectly fitted, fabric " +
  "texture and drape clearly visible; styling accessories stay visually " +
  "secondary. Sharp focus, realistic skin texture, premium editorial finish.\n" +
  COMMERCIAL_BEHAVIOR_LOCK + "\n" +
  "Keep the hero garment EXACTLY as shown in the reference image — same color, " +
  "same cut and length, same details.";

// 造型师产品模式(非服装参考图):模特手持/使用产品的高端人像,产品是绝对主角
const STYLIST_PRODUCT_TMPL =
  "Professional lifestyle-editorial product photography with a model, " +
  "high-end commercial shoot, e-commerce hero quality. Vertical 3:4 portrait format.\n" +
  "MODEL: {model_desc}\n" +
  "FEATURING (hero product): {anchor}\n" +
  "{accessory_line}" +
  "SETTING: {setting}\n" +
  "The setting is an upscale, spacious environment with real architectural or scenic depth — NEVER a plain wall, seamless paper or empty studio backdrop; the background stays softly blurred and secondary, the hero always dominates.\n" +
  "POSE: {pose}; if the product is something a person wears (eyewear, a watch, jewellery, a hat, a bag, shoes), it is naturally WORN where such an item is worn — on the face, head, wrist, neck, feet or shoulder — otherwise it is naturally held, presented or used\n" +
  "The product is the absolute hero of the image — perfectly lit, label and " +
  "details clearly visible, shown at a natural readable angle; the model's " +
  "styling stays visually secondary and never steals attention. Sharp focus, " +
  "realistic skin texture, premium editorial finish.\n" +
  COMMERCIAL_BEHAVIOR_LOCK + "\n" +
  "Keep the hero product EXACTLY as shown in the reference image — same " +
  "colors, same proportions, same details.";

const STYLIST_POSES = [
  "relaxed full-body standing pose, one hand in pocket, body turned slightly at an angle",
  "three-quarter framing, seated on a minimal stool or leaning against a structural column or railing, showing the garment's fit and shoulder line",
  "natural mid-stride walking moment, candid editorial energy",
];

export interface StylistPersona {
  nameCn: string;
  nameEn: string;
  style: string;
  setting: string;
  modelHint: string;
  fit: string;
}

// 人设库(目标人群不重叠,须与商品属性自洽)。5 通用 + 5 女装补充。
const STYLIST_PERSONAS: StylistPersona[] = [
  { nameCn: "极简都市精英", nameEn: "The Minimalist Executive",
    style: "Scandinavian minimalism x modern city",
    setting: "sunlit penthouse lounge with floor-to-ceiling windows, polished concrete and warm wood, distant city skyline softly blurred, premium airy depth",
    modelHint: "clean, composed, understated premium look", fit: "品质日常" },
  { nameCn: "海岸休闲生活家", nameEn: "The Coastal Casual",
    style: "coastal relaxed x vacation ease",
    setting: "luxury seaside resort terrace with white stone arches, ocean horizon softly blurred beyond, warm golden-hour light",
    modelHint: "sun-kissed, easygoing, natural", fit: "度假自由" },
  { nameCn: "街头潮流创意人", nameEn: "The Street Creative",
    style: "street trend x individual expression",
    setting: "modern art gallery atrium with polished floors and large-scale artwork softly out of focus, directional daylight, curated urban-luxe depth",
    modelHint: "expressive, edgy but refined", fit: "个性表达" },
  { nameCn: "运动健康倡导者", nameEn: "The Athletic Purist",
    style: "athletic performance x healthy lifestyle",
    setting: "premium wellness retreat interior with floor-to-ceiling windows onto greenery, pale stone and light wood receding in soft focus, fresh morning light",
    modelHint: "athletic build, healthy glowing skin, energetic calm", fit: "性能舒适" },
  { nameCn: "美式学院经典", nameEn: "The Ivy Classic",
    style: "American collegiate x timeless elegance",
    setting: "stately heritage library with tall wooden bookshelves and trace of leaded windows receding behind, warm refined light",
    modelHint: "polished, classic, poised", fit: "传统优雅" },
  { nameCn: "法式慵懒", nameEn: "The French Effortless",
    style: "French nonchalant x elevated basics",
    setting: "elegant Parisian apartment with tall French windows, herringbone parquet and ornate moldings stretching softly out of focus, gentle daylight",
    modelHint: "effortless, understated chic", fit: "松弛高级" },
  { nameCn: "韩系清冷", nameEn: "The Cool Minimalist",
    style: "Korean cool-tone minimalism",
    setting: "minimalist luxury flagship-store interior, pale stone and glass perspective lines receding in cool soft daylight, serene high-end depth",
    modelHint: "clean, cool, quiet", fit: "清冷高级" },
  { nameCn: "Y2K 辣妹", nameEn: "The Y2K It-Girl",
    style: "Y2K revival x playful bold",
    setting: "stylish designer loft with curated retro furniture and a soft neon accent glowing in the blurred background, bright playful light",
    modelHint: "playful, bold, youthful", fit: "潮流个性" },
  { nameCn: "职场知性", nameEn: "The Smart Professional",
    style: "workwear x intelligent elegance",
    setting: "executive lounge high above the city, floor-to-ceiling windows and warm wood paneling softly blurred, composed premium light",
    modelHint: "confident, intelligent, poised", fit: "职场信赖" },
  { nameCn: "户外机能", nameEn: "The Outdoor Functionalist",
    style: "gorpcore x technical function",
    setting: "dramatic mountain overlook with layered ridgelines fading into soft haze, open sky, fresh overcast light",
    modelHint: "active, grounded, capable", fit: "机能性能" },
];

// ── skill_id → 配置映射 ─────────────────────────────────────────────────────
export interface EcommerceSkillKb {
  /** 锚点用产品版/服装版/电器版 */
  kind: SubjectKind;
  /** 服装向技能的产品模式模板(参考图非服装时自动切换,缺省沿用服装版) */
  productMode?: {
    base?: string;
    closing?: string;
    shots?: Record<string, string>;
    template?: string;
  };
  /** 服装向技能的电器模式模板(参考图是电器时自动切换,形状同 productMode,缺项回落产品模式再回落服装版) */
  applianceMode?: {
    base?: string;
    closing?: string;
    shots?: Record<string, string>;
    template?: string;
  };
  flagship: string;
  aspect: [number, number];
  negative: string;
  anchorPrompt: string;
  /** 旗舰是主图 → 跑白底/占比校验(TS 侧质检模块移植中,见 service 的降级警告) */
  validateMain: boolean;
  /**
   * 出图后跑主体色一致性闸(spec §①)。**只对已标定过的技能开**——
   * 2026-08-14 拿生产真图标定,结论是这道闸的适用面比想象中窄:
   *   · amazon-listing(紫箱九槽,8 张纯产品图):真缺陷 ΔE 38.1 被拦,其余 8 张 3.7–21.6 全过 ✓
   *   · ai-stylist / ugc-lifestyle / appliance-*:误杀 4/14 —— 造型师「美式学院经典」35.0、
   *     电器「功能特写」43.4 与 39.5、「细节特写」33.5,全是暗调打光/暖色造型把均值拖走,
   *     产品本身没漂。误杀值(43.4)甚至高于真缺陷值(38.1),**没有任何阈值能把两者分开**。
   * 根因有二:① 均值被背景与打光支配;② 近白剔除会把**白色产品**自己剔掉(白球鞋整只消失)。
   * 要覆盖这些技能,得换算法(主色聚类取众数、白件另走一路)并重新标定,不是调阈值能了的事。
   */
  validateSubjectColor?: boolean;
  templates?: Record<string, string>;
  base?: string;
  closing?: string;
  sameModel?: string;
  shots?: Record<string, string>;
  template?: string;
  poses?: string[];
  personas?: StylistPersona[];
  defaults: Record<string, string>;
}

export const ECOMMERCE_SKILLS: Record<string, EcommerceSkillKb> = {
  "amazon-listing": {
    kind: "product",
    flagship: "main",
    aspect: [1024, 1024], // 1:1
    negative:
      "text, watermark, logo overlay, props, border, extra objects, illustration style, cluttered reflections",
    anchorPrompt: ANCHOR_PROMPT_PRODUCT,
    validateMain: true,
    // 唯一开色差闸的技能:这里的九槽全是纯产品图,是这道闸被真图标定过的唯一范围
    validateSubjectColor: true,
    templates: {
      main: AMAZON_MAIN,
      hero: AMAZON_HERO,
      feature: AMAZON_FEATURE,
      state: AMAZON_STATE,
      icongrid: AMAZON_INFOGRAPHIC, // 量化图标栏与卖点信息图同一块底:主体上二/三,下三分之一留负空间
      functions: AMAZON_FUNCTIONS,
      // 适用场景条与功能图共用同一块底图:两者都是"底部一条徽章带",
      // 底图要求也一模一样(产品在上、底部整条留净)。共用 ⇒ 一套图里两条带子天然同款。
      audience: AMAZON_FUNCTIONS,
      // 步骤图的"底图"只是拼照片失败时的兜底(正常路径整张由 composeStepStrip 覆盖):
      // 借用多角度那块干净网格底,至少交付的是一张能看的产品图,而不是空白。
      steps: AMAZON_MULTIANGLE,
      sizetruth: AMAZON_SIZEBASE,
      structure: AMAZON_STRUCTURE,
      handscale: AMAZON_HANDSCALE,
      infographic: AMAZON_INFOGRAPHIC,
      specs: AMAZON_SPECS,
      multiangle: AMAZON_MULTIANGLE,
      lifestyle: AMAZON_LIFESTYLE,
      detail: AMAZON_DETAIL,
    },
    // flagship(main) 只需 {anchor},无其它槽
    defaults: { lang: "English" },
  },
  "ugc-lifestyle": {
    kind: "garment",
    flagship: "mirror_selfie",
    aspect: [1024, 1280], // 4:5
    negative:
      "studio lighting, professional advertisement look, retouched plastic skin, AI face, extra fingers, garbled signage text, watermark",
    anchorPrompt: ANCHOR_PROMPT_GARMENT,
    validateMain: false,
    base: UGC_BASE,
    closing: UGC_CLOSING,
    sameModel: UGC_SAME_MODEL,
    shots: UGC_SHOTS,
    productMode: {
      base: UGC_PRODUCT_BASE,
      closing: UGC_PRODUCT_CLOSING,
      shots: UGC_PRODUCT_SHOTS,
    },
    applianceMode: {
      base: UGC_APPLIANCE_BASE,
      closing: UGC_APPLIANCE_CLOSING,
      shots: UGC_APPLIANCE_SHOTS,
    },
    defaults: {
      model_desc:
        "a good-looking but real, natural-looking young adult, average build, minimal makeup, everyday casual style",
      bottoms:
        "casual pieces that complete the outfit by the hero's type: if the hero is a dress or one-piece, add only clean everyday shoes and NO pants or leggings under it; if it is a top or outerwear, add well-matched casual bottoms and everyday sneakers; if it is bottoms, add a simple fitted top and everyday sneakers; if the hero itself is footwear, a bag or an accessory, keep a clean everyday outfit and wear or carry the hero naturally where it belongs",
    },
  },
  "ai-stylist": {
    kind: "garment",
    flagship: "editorial_model",
    aspect: [1024, 1365], // 3:4
    negative:
      "cheap seller-photo look, cluttered background, harsh direct flash, accessory overpowering the garment, distorted logo, extra fingers, plain empty wall background, seamless studio backdrop",
    anchorPrompt: ANCHOR_PROMPT_GARMENT,
    validateMain: false,
    template: STYLIST_TMPL,
    productMode: { template: STYLIST_PRODUCT_TMPL },
    applianceMode: { template: STYLIST_APPLIANCE_TMPL },
    poses: STYLIST_POSES,
    personas: STYLIST_PERSONAS,
    defaults: {
      model_desc:
        "a professional fashion model with a natural, premium editorial look, healthy skin",
      styling:
        "styling that completes the hero garment by its type: if the hero is a dress, gown or one-piece, add only elegant shoes and delicate minimal accessories and add NO trousers, pants or leggings under it; if it is a top or outerwear, pair with well-matched neutral bottoms and clean minimal shoes; if it is bottoms, pair with a fitted neutral top and clean minimal shoes; if the hero itself is footwear, a bag or an accessory, keep a clean minimal complementary outfit and wear or carry the hero naturally where such an item belongs, as the clear focus",
    },
  },
};

// 电器六技能合入(每技能一图型,六张连出即一套;主图挂白底质检,锚点走电器版判家用/商用)
for (const [skillId, def] of Object.entries(APPLIANCE_SKILLS)) {
  ECOMMERCE_SKILLS[skillId] = {
    kind: "appliance",
    flagship: def.flagship,
    aspect: def.aspect,
    negative: def.negative,
    anchorPrompt: ANCHOR_PROMPT_APPLIANCE,
    validateMain: def.flagship === "main",
    template: def.template,
    defaults: {},
  };
}

/** Return the KB config for an e-commerce skill, or null if not managed here. */
export function getEcommerceSkillKb(skillId: string): EcommerceSkillKb | null {
  return ECOMMERCE_SKILLS[skillId] ?? null;
}

/**
 * 这一轮**实际会拼出来的**图型。
 *
 * 电器六技能「一技能一图型」:`buildPromptFor` 对它们**直接丢掉传进来的 imageType**,
 * 一律按 `kb.flagship` 拼模板(prompt.ts 那句注释:「传错图型也按旗舰拼」)。
 * 所以对电器技能而言,调用方传什么都不是事实,`flagship` 才是。
 *
 * 不做这层归一会开一个真实的缺口:`generate_ecommerce_shot` 的 `image_type` 在工具 schema 里
 * 是**自由字符串**(只有 skill_id 有 enum),传 `{skill_id:"appliance-main", image_type:"scene"}`
 * 会拼出纯白主图模板、却既不豁免风格也不跑白底质检 —— 钱照扣,交付一张灌了风格的废主图。
 */
export function effectiveImageType(skillId: string, imageType: string): string {
  const kb = getEcommerceSkillKb(skillId);
  if (!kb) return imageType;
  // 「模板即图型」的技能:以 flagship 为准。判据取 kb 自身的形状(有 template、无 templates),
  // 而不是 `skillId.startsWith("appliance-")` —— 后者是名字,前者才是「它只有一个模板」这个事实。
  return kb.template && !kb.templates ? kb.flagship : imageType;
}

/**
 * 这张图是不是「必须纯白底、主体外不许有任何道具」的合规主图。
 *
 * **主图那条白底规则的唯一判据处**。它同时喂两个消费者:
 *   ① service.ts —— 生成后跑白底占比/主体占比质检(validateAndMaybeRegen);
 *   ② prompt.ts  —— 拼 prompt 时把品牌色与画面风格整段豁免掉(brandExemptImageType)。
 *
 * 为什么必须同源:这两件事本来就是同一个事实的两面 ——「要跑主图白底质检」等价于
 * 「这张图必须纯白」,而必须纯白就等价于「灌任何风格都只会把它做废」。
 * 先前它们各写各的:质检认 `kb.validateMain && imageType === "main"`,豁免认
 * `skillId === "amazon-listing"`。于是 `appliance-main`(纯白模板 + 跑质检)**不在豁免里**,
 * 风格真的被注进去、质检报警,而质检失败只落 warning、钱照扣不退 —— 用户白付一张废图。
 * 手维护的技能名单一定会漏下一个;判据落在事实来源上才不会漏。
 *
 * ⚠️**它不覆盖 amazon-listing 的 sizetruth**,后者另有一道**只看白底、不看占比**的质检
 * (service.ts 里 `item.imageType === "sizetruth"` 那段,设计目标 70% 留边距,套不了主图的 85% 闸),
 * 风格豁免也另走 prompt.ts 里那条独立分支。**别把 sizetruth 折进本函数** —— 折进来它就会
 * 连带套上主图的占比闸,而把 sizetruth 的判据换成本函数则会让它那道白底兜底整个消失。
 */
export function isWhiteBgComplianceShot(skillId: string, imageType: string): boolean {
  const kb = getEcommerceSkillKb(skillId);
  return Boolean(kb?.validateMain) && effectiveImageType(skillId, imageType) === "main";
}

/**
 * 这张图要不要跑主体色一致性闸(spec §①)。
 *
 * 判据只此一份 —— 与白底闸同构:开关落 KB 的 `validateSubjectColor`,**不许在调用方手写技能名**。
 * 白底闸当年的事故就是两个消费方各写各的判据(一边读 KB、一边硬编码 `skillId==="amazon-listing"`),
 * 于是 appliance-main 漏在豁免名单外(见 white-bg-gate.test.ts 头注)。这里从第一天就收一处。
 *
 * **两道白底闸的图型一律排除**(合规主图 + 尺寸标注底图):它们各自已有「质检→重生成→
 * 确定性强制白底」的完整链路,色差闸再重出一次会**把刚强制白底的成果换成一张没过白底质检的原图**
 * ——深色标注线糊在非白底上,正是那两道闸当初要修的问题原样回来。同一张图不叠两条重试链。
 */
export function isSubjectColorShot(skillId: string, imageType: string): boolean {
  const kb = getEcommerceSkillKb(skillId);
  if (!kb?.validateSubjectColor) return false;
  return !isWhiteBgComplianceShot(skillId, imageType) && !isSizeTruthWhiteBgShot(skillId, imageType);
}

/**
 * 尺寸标注底图 —— **第二道**白底闸,与上面那道并列而不合并。
 *
 * 它同样要求纯白底(标注线是深色细线,底不白就糊),但**不套主图的占比闸**:
 * 本图型设计目标就是 70% 高度 + 大留边,拿 85% 占比去卡它必然误判。两条规则各有阈值,
 * 合并会让它们一起被改错。
 *
 * ⚠️ 判据放这里的理由与 isWhiteBgComplianceShot 完全相同:**它有两个消费方**
 * (prompt.ts 的风格豁免 / service.ts 的质检),先前两边各手写一份
 * `skillId==="amazon-listing" && imageType==="sizetruth"`,而质检那份**只写进了套图入口、
 * 漏了单张入口** —— 于是画布 agent 单出一张尺寸标注图时白底质检根本不跑,标注线糊了也没人管。
 * 复制出来的第二份就是漂移的开始,所以这条判据只许有一个家。
 */
export function isSizeTruthWhiteBgShot(skillId: string, imageType: string): boolean {
  if (skillId !== "amazon-listing") return false;
  const type = effectiveImageType(skillId, imageType);
  // `structure` 是 v2 把尺寸标注并进来的那张:同样纯白底、同样叠深色细线与卡片,
  // 同样不该套主图的占比闸。漏登记它 = 新图型静默失去白底保护,而三道健康门一条都不会红。
  return type === "sizetruth" || type === "structure";
}
