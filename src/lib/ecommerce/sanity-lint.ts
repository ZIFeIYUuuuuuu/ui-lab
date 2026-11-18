/**
 * 参数物理自洽 lint(spec R3)— 拦「忠实摘录了错来源」的参数。
 *
 * spec-parse 只保证"没编造",保证不了"说的是这件产品":把别的 SKU 的供应商表粘进来,
 * 摘录得再忠实、印出来也是错的。这里用品类物理常识做最后一道剔除,原则是**只剔确定
 * 矛盾,不剔"我看不懂"**:单位解析不出、字段不齐、品类没有规则,一律放行——lint 的
 * 假阳性会剔掉用户真给的参数,比漏检更伤(参见 packList 守卫跨通道误伤的教训)。
 * 已知局限:幻影字段(如给水杯写"托盘直径")物理上无从证伪,拦不住,只能靠确认门回显。
 */
import type { ComposeDimLine, ComposeSpecRow } from "./compose/svg-templates";

export interface SpecLintResult {
  kept: ComposeSpecRow[];
  /** 被剔行 + 用户能读懂的矛盾说明(定位到字段) */
  rejected: { row: ComposeSpecRow; reason: string }[];
}

/** "9.5cm"/"95mm"/"0.2m" → cm;解析不出返回 null(放行信号) */
export function parseCm(value: string): number | null {
  const m = /([\d.]+)\s*(mm|cm|m)\b/i.exec(value);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  const unit = m[2].toLowerCase();
  return unit === "mm" ? n / 10 : unit === "m" ? n * 100 : n;
}

/** "220ml"/"1.2L"/"220毫升" → ml */
export function parseMl(value: string): number | null {
  const m = /([\d.]+)\s*(ml|毫升|l|升)/i.exec(value);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  const unit = m[2].toLowerCase();
  return unit === "ml" || unit === "毫升" ? n : n * 1000;
}

const has = (label: string, ...chars: string[]) => chars.every((c) => label.includes(c));
/** 口径:含"口"且含"径"(兼容"杯口直径") */
const isMouth = (l: string) => has(l, "口", "径");
/**
 * 横向尺度:身径/瓶径(圆柱件) 或 宽度(方形件)。
 *
 * ⭐ 原先只认「身/瓶 + 径」,于是行李箱按 schema 老老实实填了「高度/宽度/厚度」仍解不开 S7,
 * 而降级话术还在喊「补高度与宽度就能升级」—— 用户照做、照样不灵,是**明说能解锁却解不开**的失信。
 * 判据只此一份,别在品类 schema 里另写。
 * ⚠️必须排除「口径」:杯口直径不是身宽,它另有 isMouth 且参与「口径 > 身径」的自洽 lint。
 */
const isBody = (l: string) =>
  !isMouth(l) && (((l.includes("身") || l.includes("瓶")) && l.includes("径")) || l.includes("宽"));
const isHeight = (l: string) => l.includes("高");
const isVolume = (l: string) => l.includes("容量") || l.includes("容积");

function find(rows: ComposeSpecRow[], pred: (label: string) => boolean): ComposeSpecRow | undefined {
  return rows.find((r) => pred(r.label));
}

/** 按品类规则剔除物理矛盾行;占位符规则(R2)品类无关。generic 无物理规则=其余原样保留。 */
export function lintSpecRows(categoryId: string, rows: ComposeSpecRow[]): SpecLintResult {
  if (!rows.length) return { kept: [], rejected: [] };

  const rejected: SpecLintResult["rejected"] = [];
  const reject = (row: ComposeSpecRow, reason: string) => {
    if (!rejected.some((r) => r.row === row)) rejected.push({ row, reason });
  };

  // R2(品类无关):确认门候选文案自带 __ 数值空,用户没填数就照抄过来的行不许上图——
  // 印一个"保温__小时"比不印更糟。由构造挡在唯一 lint 口,规划/回显/印字三处同源。
  for (const row of rows) {
    if (row.label.includes("__") || row.value.includes("__")) {
      reject(row, `「${row.label} ${row.value}」还留着未填写的占位符 __,补上具体数值才会印`);
    }
  }
  if (categoryId !== "drinkware") {
    return { kept: rows.filter((r) => !rejected.some((x) => x.row === r)), rejected };
  }

  const mouth = find(rows, isMouth);
  const body = find(rows, isBody);
  const height = find(rows, isHeight);
  const volume = find(rows, isVolume);

  // 规则一:口径不可能大于身径。哪条错无从判定,两条一起剔并同时点名。
  const mouthCm = mouth && parseCm(mouth.value);
  const bodyCm = body && parseCm(body.value);
  if (mouth && body && mouthCm && bodyCm && mouthCm > bodyCm) {
    const reason = `口径(${mouth.value})大于身径(${body.value}),两者至少一处有误`;
    reject(mouth, reason);
    reject(body, reason);
  }

  // 规则二:容量不可能明显超出 π(身径/2)²·高 的包络圆柱(1.5 倍容差吃解析毛刺)。
  const volMl = volume && parseMl(volume.value);
  const heightCm = height && parseCm(height.value);
  if (volume && volMl && bodyCm && heightCm) {
    const cylMl = Math.PI * (bodyCm / 2) ** 2 * heightCm; // 1cm³=1ml
    if (volMl > cylMl * 1.5) {
      reject(volume, `容量(${volume.value})超出按身径×高度算出的体积上限(约${Math.round(cylMl)}ml),请核对`);
    }
  }

  return { kept: rows.filter((r) => !rejected.some((x) => x.row === r)), rejected };
}

export interface SizeDims {
  heightCm: number;
  widthCm: number;
  /** 原文值,标注图上印用户给的字,不做改写 */
  heightText: string;
  widthText: string;
}

/** 尺寸标注图的数据源:高度与身径都齐且解析得出才给;口径不当身径用。 */
export function readSizeDims(rows: ComposeSpecRow[]): SizeDims | null {
  const height = find(rows, isHeight);
  const body = find(rows, isBody);
  if (!height || !body) return null;
  const h = parseCm(height.value);
  const w = parseCm(body.value);
  if (!h || !w) return null;
  return { heightCm: h, widthCm: w, heightText: height.value.trim(), widthText: body.value.trim() };
}

/** 尺寸类标签(组合值无单位时用它兜底判定「这串数字是尺寸」)。刻意窄:`分格`/`电池` 不该命中。 */
const DIM_LABEL = /尺寸|长\s*宽|外径|dimension|size/i;
/** 包装/物流尺寸不是产品尺寸——同一套图里若两者都给,产品尺寸优先。 */
const DIM_PKG_LABEL = /包装|箱规|外箱|物流|运输/;
/** 单轴 token:纯数字(≤6 位,顺带封顶 ReDoS 与天文数字)+ 可选长度单位(含中文),**别的一律不是轴**。
 *  用正则字面量:字符串/模板拼会把 `\d` 的反斜杠吃掉。`330ml`(非长度单位)/`约25cm`(带前缀)/
 *  `30 max`(带尾巴)全部落空 → 不当尺寸。 */
const DIM_AXIS_TOKEN = /^(\d{1,6}(?:\.\d{1,3})?)\s*(mm|cm|m|inch|in|"|毫米|厘米|米|英寸)?$/i;
const DIM_SEP = /[×✕xX*]/;
/** case(b) 独立行标签:整词锚定。`保温时长`/`带宽`/`最高温度`/`宽高比` 一律不命中(旧实现裸子串放它们进来了)。 */
const AX_LEN = /^长(度|边)?$/;
const AX_WID = /^宽(度|边)?$/;
const AX_HGT = /^高(度)?$/;

function parseAxisToken(tok: string): { num: string; unit: string } | null {
  const m = DIM_AXIS_TOKEN.exec((tok ?? "").trim());
  return m ? { num: m[1], unit: m[2] ?? "" } : null;
}

/**
 * 从参数行抠出 2-3 个尺寸轴,喂三轴箭头渲染器(structureBody→dimLinesBody)。
 * 数据是**商家给的真数**,不编;印原文数值,不换算单位(与 readSizeDims 同口径)。
 *
 * ⭐ 经对抗审查重写(2026-08-18),按「拆分逐段严校 + 跨行择优」而非一条大正则:
 * - 每段必须是「纯数字 + 可选长度单位」,`6×330ml`(六瓶装)/`2×1000mAh`/`40×30 max` 全部落空;
 * - 跨行择优(有单位 > 3 轴 > 非包装 > 产品),诱饵行 `3×5` 与包装尺寸盖不过真产品尺寸;
 * - case(b) 独立行**必须 长/宽/高 三者齐全**才认,保住 drinkware(高+径)/luggage(高+宽)走旧 readSizeDims 两轴;
 * - 段数 >3 或非组合值直接跳过 ⇒ 十万位输入秒回,无 ReDoS。
 */
export function readDimAxes(rows: ComposeSpecRow[]): ComposeDimLine[] {
  // case(a):组合值 "L×W×H"。跨所有行取最佳候选。
  let best: { nums: string[]; units: string[]; score: number } | null = null;
  for (const row of rows) {
    const val = (row.value ?? "").trim();
    if (!DIM_SEP.test(val)) continue;
    const parts = val.split(DIM_SEP);
    if (parts.length < 2 || parts.length > 3) continue;
    const parsed = parts.map(parseAxisToken);
    if (parsed.some((p) => !p)) continue;
    const nums = parsed.map((p) => p!.num);
    const units = parsed.map((p) => p!.unit);
    const hasUnit = units.some(Boolean);
    const label = row.label ?? "";
    // 无单位时只认尺寸类标签,防 `3×5 分格` 之类被当尺寸
    if (!hasUnit && !DIM_LABEL.test(label)) continue;
    const score =
      (hasUnit ? 4 : 0) + (nums.length === 3 ? 2 : 0) + (DIM_PKG_LABEL.test(label) ? -8 : 0) + (/产品|商品/.test(label) ? 1 : 0);
    if (!best || score > best.score) best = { nums, units, score };
  }
  if (best) {
    const shared = best.units.find(Boolean) ?? "";
    const txt = (i: number) => `${best!.nums[i]}${best!.units[i] || shared}`;
    return best.nums.length === 3
      ? [{ axis: "h", text: `长${txt(0)}` }, { axis: "d", text: `宽${txt(1)}` }, { axis: "v", text: `高${txt(2)}` }]
      : [{ axis: "h", text: txt(0) }, { axis: "v", text: txt(1) }];
  }

  // case(b):独立的 长/宽/高 三行都在才认(2 行以下留给 readSizeDims,保住既有两轴)。
  const pick = (re: RegExp): string | null => {
    for (const row of rows) {
      if (!re.test((row.label ?? "").trim())) continue;
      const p = parseAxisToken(row.value ?? "");
      if (p) return `${p.num}${p.unit}`;
    }
    return null;
  };
  const L = pick(AX_LEN);
  const W = pick(AX_WID);
  const H = pick(AX_HGT);
  if (L && W && H) {
    return [{ axis: "h", text: `长${L}` }, { axis: "d", text: `宽${W}` }, { axis: "v", text: `高${H}` }];
  }
  return [];
}

/**
 * 快出模式编造红线(2026-08-19 用户拍板,2026-08-20 修订):编造「合理估值」可以,**夸大不行**。
 * 硬挡:绝对化用语 / 平台禁词 / 他人商标。此处是 EXTRACT prompt 负词之外的
 * **确定性兜底**——vision 偶发不听话时最后一道闸。命中返回给商家看的理由,未命中返回 null。
 *
 * 🔄 认证类 2026-08-20 用户拍板「全放开」:**给了就印**(游乐设施 3C/EN71 恰是最硬卖点,
 * 不分真假一律剔=吃掉商家核心信息)。「印」放开、「编」仍闭:EXTRACT 负词只许输出
 * 产品/标签上**可见**或商家**给的**认证,简报尾负词同口径(never invent)。此处词表遂摘认证条。
 *
 * 词表刻意**宁窄勿宽**:兜底闸误伤正常表述(如 "BPA free")比漏网更伤——漏网还有 prompt 层负词
 * 挡着,误伤则把好卖点静默吃掉且无人发觉。禁词/商标表初始为空,按运营反馈逐条补。
 */
const RED_LINE_RULES: { re: RegExp; reason: string }[] = [
  // 绝对化:刻意**不含**裸 `best`/裸 `100%` —— "Best For Travel"/"100% Cotton" 是正常文案,
  // 挡它们=静默吃掉好卖点且无人发觉(对抗审查实测误伤)。保留中文广告法词 + No.1 + guarantee。
  { re: /(第一|最[好佳强优]|顶级|No\.?\s*1|全网|绝对|bestseller|guarantee[d]?)/i, reason: "绝对化用语" },
  // 平台禁词 / 他人商标:初始空表,运营确认一条补一条(占位数组保留结构,别删)
];

export function violatesRedLine(text: string): string | null {
  const t = (text ?? "").trim();
  if (!t) return null;
  for (const rule of RED_LINE_RULES) {
    if (rule.re.test(t)) return rule.reason;
  }
  return null;
}
