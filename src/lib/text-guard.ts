/**
 * 出图/出片「不烤字」守卫 — 生成通道默认不渲染文字。
 *
 * ── 根因(通道能力边界,不是提示词没写好)──────────────────────────────────
 * 扩散/多模态模型把文字当**视觉纹理**画,不做字形查表。拉丁字母只有 ~52 个高频字形,
 * 模型能把短词拼对;中文常用字数千、每个都是复杂笔画结构,模型学到的只是"中文=密集方块笔画",
 * 没学到字形身份。于是只要让模型画中文,输出几乎必然是"看着像中文、逐字都不是字"的火星文。
 * 这类失败**无法靠"把字写对"这种要求收敛**——模型没有"我这个字画错了"的概念。
 * 故策略(用户 2026-07-28 拍板):生成端默认**一律不烤字**,文案改走画布可编辑文字层。
 *
 * ── 为什么走 prompt 而不是 negativePrompt ────────────────────────────────
 * ⚠️血泪:本守卫第一版钉在 negativePrompt 上,**在主力通道上是彻底的空转**。
 * 实测(见 image-provider.ts / video-provider.ts):`negativePrompt` 只有少数 provider 真的往上游发——
 *   图片:仅 DataEyes 拼进 prompt 尾部;pollinations/aiping/mige/dalle/lovart **全部静默丢弃**;
 *   视频:仅 mige/lovart 有 negative_prompt 字段位,而**默认通道 DataEyes 压根不读它**
 *        (它把 body 交给各 vendor adapter 构造,七个 adapter 无一引用 negativePrompt)。
 * 也就是说:靠 negativePrompt 下发 = 免费兜底通道和整条视频主路全裸奔。
 * 而**每个 provider 都必然发 `prompt`** —— 所以守卫钉在 prompt 上才叫真的钉住了。
 *
 * 另一层理由:主力通道(gpt-image-2 / gemini-nanobanana / Seedance)都是**指令跟随**模型,
 * 一句明确的祈使句远比 "Avoid: <一串名词>" 有效;而往正向 prompt 里塞
 * "garbled/gibberish/malformed glyphs" 这类名词还有"别想大象"的反效果——
 * 提高了文字这个概念的显著性,反而更容易招来它要禁的东西。故这里只用祈使句,不堆名词。
 *
 * ── 边界:禁的是「加上去的字」,不是产品自带的品牌标识 ───────────────────
 * i2i 商品图必须保住产品本身的 logo/铭牌/包装印字,裸禁 "text/lettering/logo" 会让模型
 * 抹掉或糊掉真实品牌(这与 kb.ts 现有口径一致:它只禁 "logo overlay",并要求避免 "distorted logo")。
 * 所以句子里显式写明"产品本身自带的字/标识原样保留"。
 *
 * ── 例外 ────────────────────────────────────────────────────────────────
 * 少数功能的**交付物本身就是字形**(AI 字体/书法艺术字 src/lib/font/prompt.ts),
 * 对它们守卫必须让路,否则等于让功能自杀。走 `allowText: true` 显式豁免,默认不豁免。
 */

/**
 * ⚠️指令刻意写短(两句)。两个理由:
 * ① 长指令被跟随得更差,尾部长篇大论会稀释 prompt 里真正的画面描述;
 * ② pollinations 通道把**整个 prompt 塞进 URL 路径**(image-provider.ts 的 `/prompt/${encodeURIComponent}`),
 *    中文一个字编码成 9 字节,守卫每多 100 字就吃掉近 300 字节 URL 预算,长中文 prompt 会顶穿 ~2048 上限。
 * 每次改这两个常量都要记得:它会挂在**每一条** prompt 尾巴上。
 */

/**
 * ⚠️三段式,缺一不可(第二段是 2026-07-28 修正的重点):
 *  ① 营销文案(标题/slogan/字幕)——一律不画,留干净空位,文案走画布文字层。
 *  ② **场景里本来就该有字的地方**(商品包装、货架标签、店招)——不能简单地"别画",
 *     否则货架上的商品变成一片空白包装,比火星文还假、电商根本不能用。
 *     正解是让它**以光学方式不可读**:虚焦/斜角/被遮挡/太远。真实商品摄影本来就长这样
 *     (背景招牌散景、包装侧面反光),观感自然,而看不清的字自然也就无所谓字形对不对。
 *  ③ 参考图里产品自带的 logo/铭牌/包装印字——原样保留,不许抹掉或重画。
 * ①禁的是"无中生有的文案",②治的是"场景里躲不掉的字",③保的是"人家真实的品牌"。
 */

/** 图片版。 */
export const NO_BAKED_TEXT_INSTRUCTION =
  "Do not add captions, headlines, slogans, or marketing copy; leave those areas clean. " +
  "Any text that naturally belongs in the scene (packaging, signage, labels) must stay " +
  "optically illegible — defocused, oblique, partly occluded, or too distant to read — " +
  "never sharp readable characters. Keep text physically on the product exactly as-is.";

/** 视频版:多点名字幕——视频模型字形更糊,还会逐帧跳字闪烁。 */
export const NO_BAKED_TEXT_INSTRUCTION_VIDEO =
  "Do not add captions, subtitles, titles, or marketing copy; leave those areas clean. " +
  "Any text that naturally belongs in the scene (packaging, signage, labels) must stay " +
  "optically illegible — defocused, oblique, partly occluded, or too distant to read — " +
  "never sharp readable characters. Keep text physically on the product exactly as-is.";

/**
 * 口播/数字人(可灵 avatar)专用文字保全指令 —— **刻意不用上面两条通用守卫**。
 *
 * ⚠️为什么不能套 NO_BAKED_TEXT_INSTRUCTION_VIDEO:那条是给「场景/产品视频从零生成」的,
 * 含「把场景里的字虚焦/斜角/遮挡弄得读不清」。可灵数字人吃的是**一张说话人像**,对它说
 * 「把画面文字虚焦」会让模型把人像/衣服连带糊掉——这正是 narration/engine.ts 反复警告的
 * 「花可灵的钱买 lp 的僵硬」换个方向再犯。口播的真实风险很窄:模型**重绘整帧**时把源人像里
 * 本就存在的字(T恤印字、背景招牌、手持包装)重画成火星文。
 *
 * 故本指令只做两件事,且都不碰表情/嘴部这条轴:
 *  ① 源图原有的**文字与标识**保持原样,不改写、不重绘;
 *  ② 不新增任何字幕/文案(可灵偶尔会自己脑补烧录字幕)。
 * ⚠️措辞刻意收窄(对抗审查 Part 1b):**不写「图案」、不写「完全不变」**——那是对整帧下
 * 「保持不动」的停滞指令,在把 prompt 当 cross-attention 条件的整帧重绘模型上,可能连微表情
 * 一起压死(=又一次「花可灵的钱买 lp 的僵硬」)。只钉「文字/标识」这条轴,把面子留给表情。
 * 绝不含「虚焦/读不清」这类会糊掉画面的措辞;绝不出现口型/嘴/唇/静止等会压死微表情的词
 * (narration/engine.test.ts 有不变量断言守着这条,连"不许等于通用视频守卫"都测)。
 * ⚠️效力未经真机验证:可灵官方定义 prompt 为「动作/情绪/运镜」,本指令对源区文字保真到底
 * 有没有权重只有 A/B 能证。故配了 NARRATION_TEXT_GUARD=off 急停(engine.ts),真机若见表情
 * 变木就地关掉,不必发版。
 */
export const NARRATION_TEXT_PRESERVE_INSTRUCTION =
  "画面里原有的文字、标识保持原样,不要改写或重绘;不要新增任何字幕或文案。";

/**
 * 把不烤字指令并进 prompt。
 * - 幂等:**任一变体**已在就不再追加。必须两个变体都查——LocalPlaceholderVideoProvider 会把
 *   已加视频版守卫的 prompt 再喂给图片服务,只查同变体会叠成两份。
 * - `allowText` 为真时原样返回(字形即交付物的功能,如 AI 字体)。
 */
export function guardPrompt(
  prompt: string,
  opts: { video?: boolean; allowText?: boolean } = {},
): string {
  if (opts.allowText) return prompt;
  const base = prompt || "";
  if (base.includes(NO_BAKED_TEXT_INSTRUCTION) || base.includes(NO_BAKED_TEXT_INSTRUCTION_VIDEO)) return base;
  const instruction = opts.video ? NO_BAKED_TEXT_INSTRUCTION_VIDEO : NO_BAKED_TEXT_INSTRUCTION;
  return base ? `${base}\n\n${instruction}` : instruction;
}

// 字幕类**硬**名词:视频画面里出现即为「渲染字幕/花字」,单独命中即视为烤字指令。
const HARD_CAPTION_NOUN = /(字幕|花字|字幕条|角标|subtitle|caption|text overlay|lower third|title card)/i;
// **软**文字名词:可能是场景自带的字(货架/包装/招牌),也可能是要渲染的文案——单独不删,需佐证。
const SOFT_TEXT_NOUN = /(文案|字样|标语|标题|文字|大字|口号|slogan|headline)/i;
// 佐证①:带引号的短字面量(要渲染的那串字)。真实场景描述极少给引号字面量。
const QUOTED_LITERAL = /[“"「『‘][^”"」』’\n]{1,40}[”"」』’]/;
// 佐证②:渲染动词 × 画面方位——「打出/浮现…在画面中央」这类明确的叠字指令。
const RENDER_VERB = /(打出|浮现|显示|出现|闪现|叠加|弹出|标注|写着|滚动|加上|配上|reads?|appears?|flashes?|overlaid)/i;
const SCREEN_LOCUS = /(画面|屏幕|中央|正中|顶部|底部|下方|上方|左上|右上|左下|右下|片尾|片头|frame|screen|bottom|top)/i;
// 「文字/标题/字幕…:」冒号点名一段要渲染的字。
const CAPTION_COLON = /(标题|文字|字幕|文案|一句话|大字|口号)\s*[：:]/;
// 产品自带字(品牌/型号/包装)是合法主体,不能因带引号就误删(守卫③:产品印字原样保留)。
const PRODUCT_TEXT = /(产品|商品|牌|品牌|型号|包装盒|logo)/i;
// F9:产品/包装语境词——软名词**仅靠引号**佐证时,判定「这是场景/产品自带印字」而非叫模型渲染文案。
// ⚠️刻意与 PRODUCT_TEXT 分开、只作用于软名词分支:混进 PRODUCT_TEXT 会一起放宽「引号×渲染动词×
// 画面方位」那条 last rule(「包装中央打出『促销』」本该删的会漏删)。
const PACKAGING_CONTEXT = /(包装|瓶身|盒身|印有|印着|标签)/;
// 分句边界:中英句末标点 + 中英逗号 + 英文句点(后接空白) + 换行。分隔符随前句保留(lookbehind)。
const CLAUSE_SPLIT = /(?<=[。！？!?;；，,\n])|(?<=\.)(?=\s|$)/;
// 闭合引号跨度(切分屏蔽用)。⚠️必须按**同型**配对,且内容不许含同型开引号——初版一个字符类
// 通配所有引号,游离引号(55"/6.1" 英寸符、没配对的“)会与后面字幕字面量自己的引号配成一对,
// 把中间的分句边界全部屏蔽:合并出的巨型分句继承「字幕」硬名词,整段视觉描述连坐被删(过删,
// 比火星文更糟,对抗审查两 agent 各自实证)。直引号开闭同符,额外用词法收窄:前面不是数字
// (英寸/角秒符必然跟在数字后)、后面紧跟非空白,才算开引号。内容上限 200:口播级长字面量
// 也要罩住(80 时超长字幕退回旧切分=残片照漏)。引号内换行不屏蔽(跨行引号多半是游离引号)。
const QUOTE_SPAN =
  /“[^“”\n]{1,200}”|「[^「」\n]{1,200}」|『[^『』\n]{1,200}』|‘[^‘’\n]{1,200}’|(?<![0-9])"(?=\S)[^"\n]{1,200}"/g;

/**
 * 引号跨度整体屏蔽后再切分(D5 残片漏网根治,2026-08-25)。
 * 字幕字面量自己带标点(“几秒搞定，不用等几个月”)时,引号内的逗号/句点会把指令句切碎:
 * 带名词的前半截被删,后半截(不用等几个月”浮现于画面中央)失去名词证据而漏网存活——被点名
 * 要渲染的那串字反而留在 prompt 里。做法:把闭合引号内的字符换成**等长**占位符算切点,
 * 再按同一批偏移切**原文**——判定仍吃原文,引号字面量证据(QUOTED_LITERAL)分毫不受影响。
 * CLAUSE_SPLIT 全是零宽断言(不消耗字符),split 各段严格拼回原串,偏移映射恒成立。
 */
function splitClausesOutsideQuotes(raw: string): string[] {
  const masked = raw.replace(QUOTE_SPAN, (m) => m[0] + "口".repeat(m.length - 2) + m[m.length - 1]);
  const parts = masked.split(CLAUSE_SPLIT);
  const clauses: string[] = [];
  let pos = 0;
  for (const part of parts) {
    clauses.push(raw.slice(pos, pos + part.length));
    pos += part.length;
  }
  return clauses;
}

/** 一个分句是不是「把字渲染进画面」的指令。见 stripBakedTextDirectives 文件注。 */
function isBakedTextDirective(clause: string): boolean {
  if (HARD_CAPTION_NOUN.test(clause)) return true; // 字幕/花字…单独即是
  if (CAPTION_COLON.test(clause)) return true; // 文字:/标题: 点名一段字
  const quoted = QUOTED_LITERAL.test(clause);
  const renderPlacement = RENDER_VERB.test(clause) && SCREEN_LOCUS.test(clause);
  if (SOFT_TEXT_NOUN.test(clause) && (quoted || renderPlacement)) {
    // F9:软名词带引号、但**没有任何渲染动词**(「印有/印着…『X』字样」这类**描述性**印字)、且句子
    //     是包装语境 → 那是场景/产品自带印字的**视觉画面**,不删(误删它比火星文更糟,与货架文案同类)。
    // ⚠️判据用 `!RENDER_VERB` 而非 `!renderPlacement`:「包装上打出『促销』」有渲染动词、只是缺画面方位词,
    //   仍是叫模型渲染,必须照删;只有连渲染动词都没有的纯描述句才算「场景印字」。
    // ⚠️刻意不掺 PRODUCT_TEXT:它宽到「产品/商品/品牌」几乎命中每条电商句,会把「商品文案『买一送一』
    //   醒目呈现」这类真烤字指令一起豁免(审查实证的模块自身 canonical failure);F9 只靠 PACKAGING_CONTEXT。
    if (quoted && !RENDER_VERB.test(clause) && PACKAGING_CONTEXT.test(clause)) return false;
    return true;
  }
  // 纯引号字面量 + 渲染动词 + 画面方位,但不是产品名 → 也是叠字指令
  if (quoted && renderPlacement && !PRODUCT_TEXT.test(clause)) return true;
  return false;
}

/**
 * 视频专用:从 prompt 里**删掉**「把字幕/文案/标语渲染进画面」这类显式烤字分句,只留视觉描述。
 *
 * ── 为什么光有 guardPrompt 不够(2026-08-25 线上火星文复发根治)────────────────
 * `guardPrompt` 追加的是一句**软**约束(“别加字幕”)。可视频模型是指令跟随的:一旦 prompt 正文
 * 明确点名「字幕『几秒 VS 几个月』醒目呈现于画面中央」,模型听那句**更具体**的,照样把中文烤成
 * 火星文——软约束赢不了正文里的硬点名(实测:kling-v2-6 出片,字幕整块乱码)。系统提示词里那条
 * “视频不印字幕”也是软的,一旦用户把字幕写进 brief,大脑会忠实转录进 video prompt。
 * 唯一可靠的做法是**把硬点名从 prompt 里删掉**,让模型根本看不到「要渲染的那段字」。
 *
 * ── 两级判定:够狠又不误伤(对抗审查两轮收敛)───────────────────────────────
 * ① 硬名词(字幕/花字/角标/subtitle/caption…)单独命中即删——它们在视频描述里只为渲染字而存在。
 * ② 软名词(文案/字样/标语/标题/文字/大字…)可能是**场景自带的字**(货架文案、招牌标语、包装字样),
 *    单独不删——否则「货架上的商品文案清晰可见」这类**视觉画面**会被整句删掉(比火星文更糟)。
 *    只有当软名词**同时**带引号字面量、或「渲染动词×画面方位」、或「文字:」冒号点名时,才判为叠字指令。
 * ③ 产品名例外:「产品『XX牌保温杯』旋转」带引号但是合法主体,不删(守卫③产品印字原样保留)。
 * 切分含中英逗号与英文句点,故中文逗号长句、英文 prompt 里的字幕句也能被单独拎出(旧版对这两类整段失效)。
 * 全删空则退回原文——宁可让软守卫兜底,也绝不产出空 prompt 把出图搞挂。字幕真要出走后期文字层,不烤进 AI 视频。
 */
export function stripBakedTextDirectives(prompt: string): string {
  const raw = prompt || "";
  if (!raw.trim()) return raw;
  // TEXT TO RENDER 标记是 generate_image 专用协议(见下方);大脑违规把它写进视频 prompt 时先整体
  // 剥到行尾——留着会与追加的视频不烤字守卫互相拆台。必须在分句**之前**做:标记括号里的逗号会把
  // 它切成两半,后半截(nothing else): 「…」失去标记形态漏网存活。锚标点形态,叙述性提及不误伤。
  const deMarked = raw.replace(RENDERED_TEXT_LINE_RE, "");
  // 剥空(整条 prompt 就是标记行)时退回**原文走原分句过滤**,不能直接退 raw——那会把
  // 「标记行,字幕『X』浮现」这类单行混写里旧版本能删的硬指令也一并放行(对抗审查R1-1)。
  const src = deMarked.trim() ? deMarked : raw;
  const out = splitClausesOutsideQuotes(src).filter((c) => !isBakedTextDirective(c)).join("").trim();
  return out || raw;
}

// 场景内**该保持光学不可读**的载字物体(墙面/灯箱/横幅/招牌/门头/货架/菜单/路牌…)。这些字属于
// NO_BAKED_TEXT 守卫第②段治的对象(虚焦/斜角/太远读不清),**绝不能**因带引号点名就升级成清晰直出——
// 那正是火星文概率最高的位置(远景招牌上画清晰中文)。海报/封面/主视觉是设计画面本体,不在此列。
const SCENE_TEXT_SURFACE = /(墙面|墙上|灯箱|横幅|招牌|门头|门店|店铺|货架|菜单|路牌|站牌|广告牌|标牌)/;

/**
 * 图片侧 auto-TTR 判据(2026-08-26,G6):这条 prompt 是否在**要求把一段具体的字渲染进设计画面**。
 *
 * ── 为什么图片侧不 strip、而是「升级」──────────────────────────────────────
 * 视频侧对烤字指令是**删除**(字幕永远走后期文字层,画面不烤字);图片侧**不能删**——电商快出靠
 * brief 里的文字指令出整版设计稿,用户在对话里点名「海报上写着 X」时那段字就是交付物。所以图片侧
 * 的正解是:大脑忘写 TEXT TO RENDER 标记时,**检出**这类烤字指令 → 升级成 TTR 待遇(放行 allowText、
 * 追加排版护栏、启用乱码质检),而不是让软守卫把它压成火星文。接线在 run-turn 出图路(executeGenerateImage)。
 *
 * ── 三条收窄(审查两轮逼出,别放宽)────────────────────────────────────────
 * ① 复用 isBakedTextDirective 逐分句判定:天然继承货架/招牌场景字(软名词无佐证)、产品名、F9 包装印字都不命中。
 * ② **该分句必须自带引号字面量**——没有具体要渲染的字就升级=白白摘掉 NO_BAKED_TEXT 守卫、平添火星文面。
 * ③ 整句命中 SCENE_TEXT_SURFACE(墙/横幅/招牌…)直接否决:场景载字物体该保持光学不可读,不许强制清晰直出。
 * ⚠️与 xhscover 的 detectImplicitRenderedText 互补:那条要「≥2 CJK 引号 + 封面/海报类交付物名词」专收整版排字;
 *   本条收单条带引号的烤字指令(1 引号即可,如「海报右上角写着『开业大吉』」),后者漏的前者补。
 */
export function wantsImageTextRender(prompt: string): boolean {
  const raw = prompt || "";
  if (!raw.trim()) return false;
  if (SCENE_TEXT_SURFACE.test(raw)) return false; // 场景招牌/横幅/墙面:保持光学不可读,不升级
  return splitClausesOutsideQuotes(raw).some((c) => isBakedTextDirective(c) && QUOTED_LITERAL.test(c));
}

// ── 图上文字直出(2026-08-19 翻面) ─────────────────────────────────────────
// 头注的「让模型画中文几乎必出火星文」于快出模式(亚马逊套图整张设计稿直出)已被生产推翻——
// 通道能把字画对,前提是给排版护栏并配乱码质检兜底。对话出图据此开第三个豁免口:
// 大脑要印字时在 prompt 里写一行 TEXT TO RENDER 标记,executeGenerateImage(run-turn.ts)
// 据此放行 allowText、追加下方护栏、并启用乱码质检(garbled-text-check.ts)。
// 判据落在 prompt 不落工具 schema(铁律:不给 agent 工具 schema 加参数;先例=白底闸)。

/** 标记短语。系统提示词给大脑的逐字模板:
 * `TEXT TO RENDER (print exactly these characters, nothing else): 「…」` */
export const RENDERED_TEXT_MARKER = "TEXT TO RENDER";

// 检测锚到模板的标点形态(短语后紧跟 "(" 或半/全角冒号),叙述性提及不算——
// 裸短语会把 "no text to render anywhere" 这类否定句反向豁免:守卫被丢+白烧质检(对抗审查A1)。
// 从 RENDERED_TEXT_MARKER 派生,模板常量与真闸不许各自漂移。
const RENDERED_TEXT_RE = new RegExp(`${RENDERED_TEXT_MARKER.split(" ").join("\\s+")}\\s*[(（:：]`, "i");

// 标记行整剥(视频剥字用):模板即单独一行,标记后同行内容全是「要印的字」,一并剥。
// ⚠️词间/锚点前空白只认横向 [^\S\n]:`\s` 会跨换行,把「no text to render\n(合法括注)」
//   这类叙述性否定句连下一行一起误吞(对抗审查R1-3)。锚点含全角（,IME 变体不漏(R1-4)。
// 两分支:①标记行自带闭引号」→ 只吃本行,绝不碰下一行;②行内没闭引号(引号跨行/字面量
//   整个落到下一行)→ 连带吃掉下一行末个」之前的部分,要印的字不许漏进视频 prompt(R1-2)。
const RENDERED_TEXT_LINE_RE = new RegExp(
  `${RENDERED_TEXT_MARKER.split(" ").join("[^\\S\\n]+")}[^\\S\\n]*[(（:：](?:[^\\n]*」[^\\n」]*|[^\\n]*(?:\\n[^\\n]*」)?)`,
  "gi",
);

/** 这条 prompt 是否声明了要把文字渲染进画面。 */
export function wantsRenderedText(prompt: string): boolean {
  return RENDERED_TEXT_RE.test(prompt || "");
}

/**
 * 排版护栏——生产快出管线 FAST_BRIEF_TAIL 配方的通用化(⚠️该符号活在 prod 血统的
 * ecommerce/prompt.ts,本树 origin/main 尚未合入,别在这棵树上 grep 它)。
 * 去掉了电商专属的产品一致性/认证条款——产品一致性由锚点句负责,认证红线是电商管线的领域规则:
 * 逐字渲染、字形清晰、全落画面内、四边安全边距、缩字不裁、不印未要求的字。
 * 刻意不含 garbled/gibberish 之类名词(「别想大象」,与上方守卫同理由);
 * 也刻意不含标记短语本身,否则追加护栏会把不带标记的 prompt 变成带标记。
 */
export const RENDERED_TEXT_GUARDRAIL =
  "Render every requested text string exactly as written, character for character — no re-spelling, " +
  "no translation, and no extra words, labels or slogans beyond what was requested. " +
  "All lettering must be sharp, cleanly formed and highly legible. " +
  "Every piece of text must sit fully inside the canvas with a safe margin of at least 5% on all " +
  "four sides — never let a headline or label touch or run past the edge; shrink the type to fit " +
  "instead of clipping. No watermark.";

/** 把排版护栏并进带字 prompt。幂等,空入参不产生前导空行(同 guardPrompt 约定)。 */
export function appendRenderedTextGuardrail(prompt: string): string {
  const base = prompt || "";
  if (base.includes(RENDERED_TEXT_GUARDRAIL)) return base;
  return base ? `${base}\n\n${RENDERED_TEXT_GUARDRAIL}` : RENDERED_TEXT_GUARDRAIL;
}

// ── G2 隐式富文字放行(保守版) + 合成标记(小红书封面导演层) ────────────────────
// 大脑忘写 TEXT TO RENDER 标记时,「整版排字」的 prompt 也应放行(allowText+护栏+乱码质检),
// 否则出口守卫会把 NO_BAKED_TEXT 拍在整版文字设计尾部反向压制(合规率实测仅 5/41)。
// ⚠️但绝不能全局放行:货架/包装/招牌类场景本该有字、且该字必须光学不可读——一旦误放行,
//   NO_BAKED_TEXT 那句被摘掉,模型认真去画中文招牌 → 火星文回归(videoresidual 车刚清完的账)。
//   故判据保守:引号串 ≥2 **且** 命中交付物名词,两条同时成立才放行。
//   ⚠️只数 CJK 引号「」『』(不含直引号):英寸符 55"/6.1" 不会被误当引号,天然免疫。
const CJK_QUOTE_G = /「[^」\n]{1,40}」|『[^』\n]{1,40}』/g;
// 交付物名词:整版排字的载体才有的词。招牌/字样/包装等场景词**刻意不在此列**(见上·火星文防线)。
const DELIVERY_NOUN = /封面|海报|大字报|主视觉|KV|banner|灵感板|moodboard|页面设计稿|网页设计稿/i;

/** 无显式标记、但明显是「整版排字」的 prompt(保守判据)。命中则等同 wantsRenderedText 放行。 */
export function detectImplicitRenderedText(prompt: string): boolean {
  const p = prompt || "";
  if (wantsRenderedText(p)) return false; // 已有显式标记,不重复
  const quotes = p.match(CJK_QUOTE_G) || [];
  if (quotes.length < 2) return false;
  return DELIVERY_NOUN.test(p);
}

/** 从引号串反推一行 TEXT TO RENDER 标记,补回「print exactly…」的 exactness 契约与质检基准。 */
export function synthesizeRenderedTextMarker(prompt: string): string {
  const p = prompt || "";
  const quotes = (p.match(CJK_QUOTE_G) || []).map((q) => q.slice(1, -1)).filter((s) => s.trim());
  if (!quotes.length) return "";
  const uniq = Array.from(new Set(quotes));
  return `\n${RENDERED_TEXT_MARKER} (print exactly these characters, nothing else): ${uniq.map((s) => `「${s}」`).join("")}`;
}
