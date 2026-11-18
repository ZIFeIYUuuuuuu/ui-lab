/**
 * 卖点弹性分组的纯逻辑(spec §②)。**故意不 import product/selling-points**:
 * catalog 与 product 是两条血脉,生产的 selling-points.ts 没有这里要的导出;跨血脉 import
 * 会把整条卖点线拽上生产。语义自洽即可,与那边的清洗同取向(非空、trim、封长度与条数)。
 *
 * 本层唯一契约同 extract.ts:**永不抛**。上游是视觉模型返回,坏形状就地丢。
 */

export interface PointGroup {
  label: string;
  items: string[];
}

/** 单条上限:与 extract.ts 的 FIELD_CLIP / start.ts 的 POINT_TEXT_MAX 同源,截存储型注入。 */
const ITEM_MAX = 200;
/** 单类目/单组的条数上限。 */
const LIST_MAX = 10;
/** 弹性分组的组数上限。目录再详尽也到不了,超出多半是模型在拆废话。 */
const GROUP_MAX = 8;
/** 组标签字数上限。 */
const LABEL_MAX = 20;

/** 分隔符:全角/半角逗号、顿号、分号。**数字之间的半角逗号排除**(千分位 `1,200` 不是分隔符)——
 *  否则 `承重1,200kg` 被拆成 `1`/`200kg` 落库并喂给大脑,与数字防臆造闸(spec 7.1)直接对冲。
 *  全角 `，`、`、`、`；` 从不用作千分位,但一并守也无害。 */
const SEP = /(?<!\d)[，、,;；](?!\d)/g;

/** 去重键:trim + 小写 + 去掉所有内部空白。让「Thickened  Steel Frame」与
 *  「thickened steel frame」视作同一条(治材质与核心功能大小写/空格不一致的重复)。 */
function dedupeKey(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, "");
}

/** 把「一整行逗号串」拆成原子短点。判据(spec §②):
 *  含 ≥2 个分隔符,**或** 长度>60 且含 ≥1 个分隔符 → 拆;否则原样单条。
 *  短句里的单个逗号是正常语气(「智能控制，省心」),拆了反而碎,所以不拆。
 *  永不抛:非串/空串返回空数组。 */
export function splitRunOnPoint(s: unknown): string[] {
  if (typeof s !== "string") return [];
  const t = s.trim();
  if (!t) return [];
  const sepCount = (t.match(SEP) || []).length;
  if (sepCount >= 2 || (t.length > 60 && sepCount >= 1)) {
    return t
      .split(SEP)
      .map((p) => p.trim())
      .filter(Boolean);
  }
  return [t];
}

/** 收敛一批原始项(可能含逗号串)成去重后的短点列表。
 *  seen 跨调用共享 —— 调用方按优先序依次喂各类目,先到的类目占住键。 */
function collect(raw: unknown, seen: Set<string>): string[] {
  const out: string[] = [];
  if (!Array.isArray(raw)) return out;
  for (const v of raw) {
    if (typeof v !== "string") continue;
    for (const piece0 of splitRunOnPoint(v)) {
      const piece = piece0.slice(0, ITEM_MAX);
      const k = dedupeKey(piece);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(piece);
      if (out.length >= LIST_MAX) return out;
    }
  }
  return out;
}

/** 固定类目按**优先序**跨类去重。入参是**已按优先序排好**的原始列表数组
 *  (start.ts 传 [材质, 核心功能, 使用场景]):同一条只留在优先序最高的那一类,
 *  其余类目不再重复(spec §②「治材质与核心功能互抄」)。
 *  每条先过 splitRunOnPoint 拆分,单条截 200、单类截 10。返回**同长同序**的列表数组。 */
export function packCanonicalLists(orderedRawLists: unknown): string[][] {
  if (!Array.isArray(orderedRawLists)) return [];
  const seen = new Set<string>();
  return orderedRawLists.map((rawList) => collect(rawList, seen));
}

/** 目录自有栏目 → 弹性分组。seedLists = 已定的固定类目(packCanonicalLists 的产物):
 *  组内 item 若与固定类目、或与更早的组重复,一律剔除(不重复展示已在上面出现过的内容)。
 *  整组内容都被去重掉 → 丢弃空组。label 空 → 丢弃该组。
 *  封顶:组≤8、label≤20 字、每组 item≤10。永不抛。 */
export function packGroups(rawGroups: unknown, seedLists: string[][]): PointGroup[] {
  const seen = new Set<string>();
  for (const list of seedLists) {
    if (!Array.isArray(list)) continue;
    for (const s of list) {
      const k = dedupeKey(typeof s === "string" ? s : "");
      if (k) seen.add(k);
    }
  }
  const out: PointGroup[] = [];
  if (!Array.isArray(rawGroups)) return out;
  for (const g of rawGroups) {
    if (!g || typeof g !== "object" || Array.isArray(g)) continue;
    const r = g as Record<string, unknown>;
    const label = typeof r.label === "string" ? r.label.trim().slice(0, LABEL_MAX) : "";
    if (!label) continue;
    // collect 用同一个 seen → 跨组也不重复
    const items = collect(r.items, seen);
    if (!items.length) continue;
    out.push({ label, items });
    if (out.length >= GROUP_MAX) break;
  }
  return out;
}
