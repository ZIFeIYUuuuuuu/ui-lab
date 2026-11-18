/**
 * 印字数据装配 — 本功能"不编造"承诺的执行点。
 *
 * ⭐ 白名单不是事后校验,是**由构造保证**:这两个函数只接收 ConfirmedPrintData
 * (= 确认门里逐条回显给用户、用户看过才点确认的那批数据),没有第二个数据入口。
 * 因此"模型偷偷往图上加一条参数"在结构上就不可能发生,不依赖任何 prompt 自觉。
 *
 * 缺数据一律返回 null,让这张图按留白版交付——绝不用占位文案把版面填满,
 * 那正是竞品把"没有的规格"补满当事实呈现的做法,也是我们明确不做的事。
 */
import type { ComposeAccent, ComposeData, ComposeSpecRow } from "./svg-templates";
import { lintSpecRows, readDimAxes, readSizeDims } from "../sanity-lint";
import { resolveFunctions } from "../category-schema";

// R4:原「参数以实物为准,上架前请核对」默认脚注已删——免责声明属于交付 UI(warnings),
// 烤进像素等于交付一张不能直接上架的图。svg 层保留 footnote 字段供显式使用。

const MAX_POINTS = 4;
const MAX_SPEC_ROWS = 6;
/** 量化参数栏格数上限(与确认门回显上限一致:回显了就印得下,不食言) */
const MAX_GRID_TILES = 6;

/** 印字前统一过一遍物理自洽 lint:规划(planAmazonSet)与印字必须看同一份数据 */
function lintedSpecs(confirmed: ConfirmedPrintData): ComposeSpecRow[] {
  const rows = (confirmed.specs ?? [])
    .filter((row) => row && typeof row.label === "string" && typeof row.value === "string")
    .map((row) => ({ label: row.label.trim(), value: row.value.trim() }))
    // 半条参数(只有名没有值)不印:印出来就是个悬空的表头,读者会当成"该项为空"
    .filter((row) => row.label && row.value);
  return lintSpecRows(confirmed.category ?? "generic", rows).kept;
}

/** 已经过用户确认(确认门回显过)的印字数据。这是印上图的唯一合法来源。 */
export interface ConfirmedPrintData {
  points?: string[];
  specs?: ComposeSpecRow[];
  /** 品类 id(确认门回显过的那份;九图规划与参数 lint 都吃它) */
  category?: string;
  /**
   * 确认过的功能名(功能图)。只存 label,**图标不随客户端传** ——
   * 真正拿去印的那份由 `resolveFunctions(category, functions)` 回表解析,
   * 表里没有的名字一律丢弃,客户端伪造不出一条徽章。
   */
  functions?: string[];
  /**
   * vision 按这件商品推断的使用场景(英文,进出图 prompt 决定背景)。
   * 它**不是 claim**、不印在图上,所以不走"只印确认过的"那条铁律;
   * 但它进 prompt,故消费方必须过 `readInferredScene` 清洗。
   */
  scene?: string;
  /**
   * 适用场景标签(⑧)。**印在图上**,故与卖点同规:只认确认门回显过的那份,
   * 形状收口在 `readAudienceTags`,能不能印由商家过目决定。
   */
  audience?: string[];
  /** 快出:vision 判「对这件产品不合理」的图型;planAmazonSetFast 据此跳槽 */
  skipTypes?: string[];
  /** 快出:第 5 张变体选型(wearing|stacked|held|detail;白名单收口在抽取层) */
  variantType?: string;
  /** 交付命名用中文品名(经确认门往返;fastDisplayName 消费) */
  productNoun?: string;
  /**
   * 每条卖点的说明(Task B,两级卖点图)。**按 index 与 points 对齐**,vision 一并产出并经确认门回显。
   * 空串/缺项 = 那条只印标题(单级),不代填。
   */
  pointDetails?: string[];
  /**
   * 每张补充照的角色(state/detail/step),与 detail_images 等长。
   * **在确认门算一次、随回传往返** —— 生成侧绝不重判,否则同一批照片两次分配可能不同,
   * 「确认的方案 = 生成并计费的方案」当场破掉。
   */
  photoRoles?: string[];
}

/** 从任意来源的数组里读出干净的参数行 */
export function readSpecRows(raw: unknown): ComposeSpecRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is Record<string, unknown> => Boolean(r) && typeof r === "object")
    .map((r) => ({ label: String(r.label ?? "").trim(), value: String(r.value ?? "").trim() }))
    .filter((r) => r.label && r.value);
}

/**
 * points 与 pointDetails 成对读:**先 zip 再滤空**,被剔的卖点带走自己的说明。
 * ⚠️ pointDetails 是位置数组(下标即语义),绝不能各自 filter —— 那会整体前移、说明错位到别的卖点。
 * 只滤 text 为空的(`__` 占位留到 cleanPointPairs 再剔,两处都成对剔,全程对齐)。
 */
export function readAlignedPoints(rawPoints: unknown, rawDetails: unknown): { points: string[]; pointDetails: string[] } {
  const pts = Array.isArray(rawPoints) ? rawPoints.map((p) => String(p ?? "").trim()) : [];
  const dts = Array.isArray(rawDetails) ? rawDetails.map((d) => String(d ?? "").trim()) : [];
  const paired = pts.map((text, i) => ({ text, desc: dts[i] ?? "" })).filter((x) => x.text);
  return { points: paired.map((x) => x.text), pointDetails: paired.map((x) => x.desc) };
}

export function readPoints(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((p) => String(p ?? "").trim()).filter(Boolean);
}

/**
 * 读"可以印上图的数据"。返回 null = 没有任何经用户过目的数据 → 这一套不印字。
 *
 * ⭐⭐ 这个函数是反编造承诺的**唯一闸门**,设计要点是「认键的存在,不认数组长度」:
 * `confirmed_print` 这个键只要出现,就代表确认门确实跑过、用户确实看过那一屏,
 * 哪怕里面是空的——空就是"门里没给你看任何字",那就一个字都别印。
 *
 * 曾经的洞(对抗审查两个 agent 各自复现):判据写成"数组非空才算数",于是门回显 0 条时
 * 前端干脆不发这个键,服务端就落回"出图时现场再 vision 一次",把用户没见过的卖点印上去。
 * 触发条件很日常(方案时没挂参考图 / 那次 vision 抽风),后果正是我们对外攻击竞品的那件事。
 * 所以此处**绝不允许**再引入"拿不到就现场推断"的兜底分支。
 * (原住 service.ts;九图规划也要同一份判据,故移到纯层。行为逐字未动。)
 */
export function readConfirmedPrint(overrides?: Record<string, unknown>): ConfirmedPrintData | null {
  const ov = overrides ?? {};
  const gate = ov.confirmed_print;
  if (gate && typeof gate === "object" && !Array.isArray(gate)) {
    const g = gate as Record<string, unknown>;
    return {
      ...readAlignedPoints(g.points, g.pointDetails),
      specs: readSpecRows(g.specs),
      functions: readPoints(g.functions),
      audience: readPoints(g.audience),
      photoRoles: readPoints(g.photoRoles),
      skipTypes: readPoints(g.skipTypes),
      ...(typeof g.scene === "string" ? { scene: g.scene } : {}),
      ...(typeof g.category === "string" ? { category: g.category } : {}),
      ...(typeof g.variantType === "string" ? { variantType: g.variantType } : {}),
      ...(typeof g.productNoun === "string" ? { productNoun: g.productNoun } : {}),
    };
  }
  // 直连调用方(没走确认门)显式给的数据 = 调用方自己提供的内容,可印
  const { points, pointDetails } = readAlignedPoints(ov.selling_points, ov.point_details);
  const specs = readSpecRows(ov.spec_table);
  const functions = readPoints(ov.functions);
  const audience = readPoints(ov.audience);
  const photoRoles = readPoints(ov.photoRoles);
  if (points.length || specs.length || functions.length || audience.length) {
    return {
      points,
      pointDetails,
      specs,
      functions,
      audience,
      photoRoles,
      ...(typeof ov.category === "string" ? { category: ov.category } : {}),
    };
  }
  return null;
}

interface Size {
  width: number;
  height: number;
}

/** R2:候选文案的 __ 数值空没填就照抄过来的卖点不许上图(印"保温__小时"比不印更糟) */
function cleanPoints(confirmed: ConfirmedPrintData): string[] {
  return (confirmed.points ?? [])
    .map((t) => (typeof t === "string" ? t.trim() : ""))
    .filter((t) => t && !t.includes("__"));
}

/** 成对清洗:先 zip(points, pointDetails)再滤空/`__`,被剔的卖点带走自己的说明,绝不错位。 */
function cleanPointPairs(confirmed: ConfirmedPrintData): { text: string; desc?: string }[] {
  const details = Array.isArray(confirmed.pointDetails) ? confirmed.pointDetails : [];
  return (confirmed.points ?? [])
    .map((t, i) => ({
      text: typeof t === "string" ? t.trim() : "",
      desc: typeof details[i] === "string" ? details[i].trim() : "",
    }))
    .filter((p) => p.text && !p.text.includes("__"))
    .map((p) => (p.desc ? { text: p.text, desc: p.desc } : { text: p.text }));
}

export function buildInfographicData(
  confirmed: ConfirmedPrintData,
  accent: ComposeAccent,
  size: Size
): ComposeData | null {
  const points = cleanPoints(confirmed)
    .slice(0, MAX_POINTS)
    .map((text) => ({ text }));
  if (!points.length) return null;
  return { kind: "infographic", width: size.width, height: size.height, accent, points };
}

export function buildSpecsData(
  confirmed: ConfirmedPrintData,
  accent: ComposeAccent,
  size: Size
): ComposeData | null {
  const specTable = lintedSpecs(confirmed).slice(0, MAX_SPEC_ROWS);
  if (!specTable.length) return null;
  return { kind: "specs", width: size.width, height: size.height, accent, specTable };
}

/**
 * 卖点图(Task B):印全部确认过的卖点,一栏多条两级。
 * pointIndex 保留在签名里(调用方仍传)但不再用于取单条——「一图一卖点」已改「一栏多条」。
 * pointDetails 按 index 对齐补成每条 desc;成对清洗保对齐,空/缺则那条只印标题(不代填)。
 */
export function buildFeatureData(
  confirmed: ConfirmedPrintData,
  _pointIndex: number,
  accent: ComposeAccent,
  size: Size
): ComposeData | null {
  const points = cleanPointPairs(confirmed).slice(0, MAX_POINTS);
  if (!points.length) return null;
  return { kind: "feature", width: size.width, height: size.height, accent, points };
}

/** 量化参数栏:lint 后 ≥4 条才成栏(判据与 planAmazonSet 同源同阈值)。 */
export function buildIconGridData(
  confirmed: ConfirmedPrintData,
  accent: ComposeAccent,
  size: Size
): ComposeData | null {
  const rows = lintedSpecs(confirmed);
  if (rows.length < 4) return null;
  return { kind: "icongrid", width: size.width, height: size.height, accent, specTable: rows.slice(0, MAX_GRID_TILES) };
}

/**
 * 功能徽章带:只印确认门回显过、且在品类候选表里真实存在的那几条。
 *
 * 两道收口叠在一起才够:`confirmed_print` 那个键保证"门跑过了",
 * `resolveFunctions` 保证"这个名字是我们表里的",少任何一道都能被塞进自造文案。
 */
export function buildFunctionsData(
  confirmed: ConfirmedPrintData,
  accent: ComposeAccent,
  size: Size
): ComposeData | null {
  const funcs = resolveFunctions(confirmed.category, confirmed.functions ?? []);
  if (!funcs.length) return null;
  return {
    kind: "functions",
    width: size.width,
    height: size.height,
    accent,
    points: funcs.map((f) => ({ text: f.label, icon: f.icon })),
  };
}

/**
 * 适用场景条(⑧):把商家确认过的场合标签渲染成一排徽章。
 *
 * 与功能图共用徽章带版式,但图标走 `pickIcon` 的关键词兜底 —— 场合是开放集合,
 * 不像功能那样有一张候选表可查;认不出就落 generic 图标,**绝不因为配不出图标就编个场合**。
 * 印字来源仍是 `confirmed_print`:门里没回显过的一个字都进不来。
 */
export function buildAudienceData(
  confirmed: ConfirmedPrintData,
  accent: ComposeAccent,
  size: Size
): ComposeData | null {
  const tags = (confirmed.audience ?? []).map((t) => String(t ?? "").trim()).filter(Boolean);
  if (!tags.length) return null;
  return {
    kind: "audience",
    width: size.width,
    height: size.height,
    accent,
    points: tags.map((text) => ({ text })),
  };
}

/**
 * 构造图:尺寸线 + 材质/规格卡合成一张(v2 第 3 档,取代原「量化参数栏 / 参数信息图 / 尺寸标注」三张)。
 *
 * 三者本来就是同一类信息——**印在图上的硬规格**。各占一个图位是拿三个位子讲同一件事,
 * 而 9 个位子里还欠着步骤图与适用场景条。合并后省下的两格正好给它们。
 * 参数与尺寸都拿不到时返回 null,由 planAmazonSet 降级成多角度并如实说明。
 */
export function buildStructureData(
  confirmed: ConfirmedPrintData,
  accent: ComposeAccent,
  size: Size
): ComposeData | null {
  const rows = lintedSpecs(confirmed);
  // 优先新三轴:商家给了 长×宽×高 组合值 → dimLines(可 2 可 3 轴)。
  // 拿不到组合值才回落旧两轴 readSizeDims(drinkware 那种「高度+身径」独立行,一字节不变)。
  const dimLines = readDimAxes(rows);
  const dims = dimLines.length ? null : readSizeDims(rows);
  if (!rows.length && !dimLines.length && !dims) return null;
  return {
    kind: "structure",
    width: size.width,
    height: size.height,
    accent,
    specTable: rows.slice(0, 6),
    ...(dimLines.length ? { dimLines } : {}),
    ...(dims ? { dims: { heightText: dims.heightText, widthText: dims.widthText } } : {}),
  };
}

/** 尺寸标注:高度+身径都在(lint 后)才有数据;印用户原文值,不改写单位。 */
export function buildDimensionsData(
  confirmed: ConfirmedPrintData,
  accent: ComposeAccent,
  size: Size
): ComposeData | null {
  const dims = readSizeDims(lintedSpecs(confirmed));
  if (!dims) return null;
  return {
    kind: "dimensions",
    width: size.width,
    height: size.height,
    accent,
    dims: { heightText: dims.heightText, widthText: dims.widthText },
  };
}
