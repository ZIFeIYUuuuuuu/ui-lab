/**
 * 产品目录检测 —— 纯函数,只吃逐页文本层,不碰 IO。
 *
 * 为什么检测走文本层而提取必须走页面图:实测 DreamPark 目录全书 50,785 字符、
 * **CJK 字符数 = 0**(中文品名/系列/特点一个字都没抽出来),且数字会静默掉字
 * (`630*730*2030` 抽成 `630* 0*2030`)。但 ASCII 的型号与尺寸骨架是活的 ——
 * 于是「是不是目录、哪几页有产品」零成本可判,而「产品叫什么、规格是多少」只能看图。
 *
 * 本文件只回答前一个问题。它**不判读数对错**:掉了字的行照样算产品页
 * (那是 cross-check 的活),否则真正需要人核对的那一页反而被检测漏掉。
 */

export interface CatalogDetection {
  isCatalog: boolean;
  /** 1-based PDF 页号 */
  productPages: number[];
  modelCount: number;
}

/** 少于这么多产品页不当目录:VI 手册里偶然出现一个尺寸标注很常见,不该因此触发几十次视觉调用 */
export const CATALOG_MIN_PRODUCT_PAGES = 3;

/** 尺寸三元组 W*D*H。两处刻意的放宽,都是拿真目录跑探针逼出来的:
 *
 *  ① 中段写 `\d{1,4}` 而不是 `\d{2,4}`:文本层会把 `730` 掉成 `0`(`630* 0*2030`),
 *     那种行**仍然是**产品页,必须命中 —— 读数对错交给 cross-check,不在这里判。
 *
 *  ② 每一段都允许 `数字(/数字)*`:目录里同一型号常有多档尺寸,写成
 *     `1260/1366*750/800*2030`(宽两档、深两档)、`1200*600/700/800*800`(深三档)。
 *     只认三段纯数字时,拿真目录跑探针实测 51 页里第 12/29/47 三页**整页漏判** ——
 *     而第 12 页的型号是 `DP-LCKP-A/B/C/D`(末段是字母、无 2 位连续数字),
 *     过不了 MODEL_HAS_DIGITS;第 29/47 页那一列干脆写的是「1.2m kitchen workbench」
 *     这种描述而非型号码。三页两条路同时落空,尺寸这一条是它们唯一的出路。 */
const DIMENSION_RE = /\b\d{2,4}(?:\/\d{2,4})*\s*\*\s*\d{1,4}(?:\/\d{1,4})*\s*\*\s*\d{2,4}(?:\/\d{2,4})*\b/g;

/** 型号形状:字母段 + 至少一个连字符段。 */
const MODEL_RE = /\b[A-Z]{1,5}[0-9]{0,2}(?:-[A-Z0-9]{1,8}){1,3}\b/g;

/** 型号必须自带 ≥2 位连续数字。没有这条,认证页的 `LOW-E` / `CB-CE` / `RoHS-II` 会被当成型号,
 *  把一整页认证书判成产品页。
 *
 *  ⚠️**这条挡不住带真型号的认证书**。DreamPark 那份的 UDEM 证书页上印着几百个真型号
 *  (`DP-LC-01-600; DP-LC-01-1200; …`),真跑探针时它没被误判,但原因是**那一页是扫描图、
 *  文本层只有 1 个字符**,不是本规则识破了它 —— 换一份有文本层的证书页就会误判。
 *  这里不再加规则去猜:代价只是多花一次视觉调用,而视觉那一道会判定「不是产品页」
 *  (提示词第 3 条 → name 返回空 → 不落草稿)。宁可宽进严出,也不要在这层写一堆
 *  猜文档语义的启发式 —— 那种规则挡错东西的时候是静默的。 */
const MODEL_HAS_DIGITS = /\d{2,}/;

function countMatches(text: string, re: RegExp): number {
  // 带 /g 的正则在 String.match 下不保留 lastIndex,但仍复用同一个对象 ——
  // 显式用 match(不用 test/exec)就不会踩到 lastIndex 粘连。
  return (text.match(re) ?? []).length;
}

/** 一页文本层里所有「长得像型号」的 token。
 *  导出给 cross-check 复用 —— 那边要判断「这一页到底有没有型号信源」,
 *  两处各写一套正则必然漂移,而漂移的后果是误报或漏报,两种都很贵。 */
export function modelTokens(text: string): string[] {
  if (typeof text !== "string" || !text) return [];
  return (text.match(MODEL_RE) ?? []).filter((m) => MODEL_HAS_DIGITS.test(m));
}

/** 带标签的规格,如 `Dimension:` / `Building Area:` / `重量：`。
 *  这是第三条信号,2026-08-19 加:HONGHUIYUAN 太空舱手册的规格词汇与冷柜目录毫无交集 ——
 *  型号是 `S5`(无连字符,过不了 MODEL_RE)、尺寸是 `11.5×3.3×3.25m`(小数+米,过不了 DIMENSION_RE),
 *  43 页判出 0 个产品页,数据齐整却整本进不来。
 *  这条信号**不猜格式**,只认「这一页在成组地列参数」这件事,因此对第三种、第四种目录也大概率成立。 */
const SPEC_LABEL_RE =
  /\b(dimensions?|building\s*area|weight|capacity|volume|power|voltage|size|area|净重|毛重|尺寸|外形尺寸|面积|建筑面积|重量|容积|功率)\s*[:：]/gi;

/** 一页里出现了几种**不同**的规格标签。
 *  要求「不同」而不是「几个」:同一个标签重复出现说明不了什么,而两种以上同时出现
 *  基本只会发生在参数表里。 */
function specLabelKinds(text: string): number {
  const hits = text.match(SPEC_LABEL_RE) ?? [];
  return new Set(hits.map((h) => h.toLowerCase().replace(/\s+/g, "").replace(/[:：]$/, ""))).size;
}

export interface PageSignals {
  page: number; // 1-based
  textChars: number;
  dimensionHits: number;
  modelTokenCount: number;
  specLabelKinds: number;
  hit: boolean;
}

/** 一页的原子信号向量。detectCatalog 与 explainDetection 共用此源,防两套判定漂移。
 *  hit 的定义与旧 isProductPage 逐字节一致(尺寸≥1 ∨ 带数字型号≥2 ∨ 规格标签种类≥2)。 */
function pageSignal(text: string, page: number): PageSignals {
  const t = typeof text === "string" ? text : "";
  const dimensionHits = countMatches(t, DIMENSION_RE);
  const modelTokenCount = modelTokens(t).length;
  const kinds = specLabelKinds(t);
  return {
    page,
    textChars: t.replace(/\s+/g, "").length,
    dimensionHits,
    modelTokenCount,
    specLabelKinds: kinds,
    hit: dimensionHits >= 1 || modelTokenCount >= 2 || kinds >= 2,
  };
}

/** 一页算不算产品页,三条信号任一成立即可:
 *  ① 有尺寸三元组;② 有 ≥2 个带数字的型号;③ 有 ≥2 种不同的带标签规格。
 *
 *  ②③ 都要求「≥2」是同一条推理:正文里提一句某型号、或写一句
 *  「covering an Area: 70000 square meters」都很常见,成组才是参数表。 */
function isProductPage(text: string): boolean {
  if (typeof text !== "string" || !text) return false;
  return pageSignal(text, 0).hit;
}

/** 逐页信号(诊断 / 手动引导用),不改变任何判定。 */
export function explainDetection(pageTexts: string[]): PageSignals[] {
  if (!Array.isArray(pageTexts)) return [];
  return pageTexts.map((t, i) => pageSignal(t, i + 1));
}

export interface TextProfile {
  pageCount: number;
  pagesWithText: number;
  totalChars: number;
  scanLike: boolean;
}

/** 有字页 = 去空白后 ≥25 字符;scanLike = 有字页占比 ≤20%(仅影响 422 文案与 OCR 按钮,
 *  永不封锁命中 / 手动路)。阈值不需大样本标定:目录页文本层几十到上千字,扫描页 0-1 字,鸿沟极大。 */
export function profilePageTexts(pageTexts: string[]): TextProfile {
  const pages = Array.isArray(pageTexts) ? pageTexts : [];
  let pagesWithText = 0;
  let totalChars = 0;
  for (const t of pages) {
    const n = (typeof t === "string" ? t : "").replace(/\s+/g, "").length;
    totalChars += n;
    if (n >= 25) pagesWithText += 1;
  }
  const pageCount = pages.length;
  return {
    pageCount,
    pagesWithText,
    totalChars,
    scanLike: pageCount > 0 && pagesWithText / pageCount <= 0.2,
  };
}

export function detectCatalog(pageTexts: string[]): CatalogDetection {
  if (!Array.isArray(pageTexts) || pageTexts.length === 0) {
    return { isCatalog: false, productPages: [], modelCount: 0 };
  }
  const productPages: number[] = [];
  let modelCount = 0;
  pageTexts.forEach((text, i) => {
    if (!isProductPage(text)) return;
    productPages.push(i + 1);
    modelCount += new Set(modelTokens(text)).size;
  });
  return {
    isCatalog: productPages.length >= CATALOG_MIN_PRODUCT_PAGES,
    productPages,
    modelCount,
  };
}
