/**
 * 卖点卡的展示准备(spec §④,审查后加固)。**纯函数**,products.tsx 只渲染它的产物。
 *
 * 三条要害(都是对抗审查逼出来的):
 * 1. **性能指标单独处理**:AI 没有写它的通道(spec 7.1),所以空时**不能**并进「画布过一轮
 *    卖点确认可补全」那句——那对性能指标是谎话。空且有型号表→指向型号表;空且无型号表→
 *    诚实提示「只收你手填」(那句原本常驻的护栏,别弄丢)。
 * 2. **展示端也跨类去重**,不只落库:存量脏行、以及 AI 确认后写进 coreFeatures 的内容,
 *    都没走过落库那道去重;放在这里,卡片对**任何来源**的数据都干净。材质>核心功能>使用场景 优先序。
 * 3. **被去重清空的类目消失**(不算「还没有」):它的内容在更高优先序的类目里显示了,
 *    再喊「还没有」就是又造一个假空(F6)。只有**本来就空**的类目才进 emptyLabels。
 *
 * 去重/拆分复用 point-groups 的 packCanonicalLists/packGroups(同一套被测逻辑),含千分位数字守卫。
 */
import { packCanonicalLists, packGroups, type PointGroup } from "./point-groups";

/** products.tsx 的 ProductRow 结构性满足它(六列 + extraPoints + variants 都是 string|null)。 */
export interface PointViewInput {
  coreFeatures: string | null;
  specifications: string | null;
  ingenuity: string | null;
  usageScenarios: string | null;
  materials: string | null;
  constraints: string | null;
  extraPoints: string | null;
  variants: string | null;
}

export interface PointViewRow {
  label: string;
  items: string[];
  /** 只有性能指标行会带:提醒「带数字的指标只收你填的」。 */
  note?: string;
}

export interface PointView {
  rows: PointViewRow[];
  /** 空的 **AI 可补全** 类目标签(不含性能指标),渲染层收成一行「可在画布卖点确认中补全」。 */
  emptyLabels: string[];
  /** 性能指标空 ∧ 型号表非空 → 渲染层显示「规格数字在型号表里」。 */
  specsInVariants: boolean;
  /** 性能指标空 ∧ 无型号表 → 渲染层显示诚实的「只收你手填,AI 不会猜」。 */
  specsManual: boolean;
}

const SPEC_NOTE = "带数字的指标只收你填的，AI 不会猜";

/** 固定六类:key、展示标签、去重优先序(小=先占键)。
 *  去重优先序按 spec §②(材质>核心功能>使用场景),其余排后;展示顺序另按 order 无关的固定序。 */
const FIELDS: { key: keyof PointViewInput; label: string; note?: string; prio: number }[] = [
  { key: "coreFeatures", label: "核心功能 / 结构", prio: 1 },
  { key: "specifications", label: "性能指标", note: SPEC_NOTE, prio: 5 },
  { key: "ingenuity", label: "巧思 / 一物多用", prio: 3 },
  { key: "usageScenarios", label: "使用场景", prio: 2 },
  { key: "materials", label: "材质", prio: 0 },
  { key: "constraints", label: "限制 / 兼容性", prio: 4 },
];
/** AI 可写的五类(spec 7.1 的 SELLING_POINT_FIELDS)——性能指标不在内,故空态措辞另处理。 */
const AI_WRITABLE = new Set<keyof PointViewInput>([
  "coreFeatures",
  "ingenuity",
  "usageScenarios",
  "materials",
  "constraints",
]);

/** JSON 串 → string[](不拆分,仅用于判「本来是否为空」)。 */
function rawList(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function parseGroups(raw: string | null): unknown {
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function hasVariants(raw: string | null): boolean {
  if (!raw) return false;
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) && v.length > 0;
  } catch {
    return false;
  }
}

export function buildPointView(input: PointViewInput): PointView {
  // 本来是否为空(去重前的原始形态)——决定「还没有」vs「被去重清空后消失」。
  const rawEmpty = new Map<keyof PointViewInput, boolean>();
  for (const f of FIELDS) rawEmpty.set(f.key, rawList(input[f.key]).length === 0);

  // 按优先序跨类去重(材质先占键),复用 packCanonicalLists(含拆分/千分位守卫/封顶)。
  const byPrio = [...FIELDS].sort((a, b) => a.prio - b.prio);
  const dedupedByPrio = packCanonicalLists(byPrio.map((f) => rawList(input[f.key])));
  const items = new Map<keyof PointViewInput, string[]>();
  byPrio.forEach((f, i) => items.set(f.key, dedupedByPrio[i]));

  // 弹性分组:与全部六类去重(种子取去重后的六类)。
  const seeds = FIELDS.map((f) => items.get(f.key) ?? []);
  const groups: PointGroup[] = packGroups(parseGroups(input.extraPoints), seeds);

  const specsDeduped = items.get("specifications") ?? [];
  const specsRawEmpty = rawEmpty.get("specifications") ?? true;
  const specsInVariants = specsDeduped.length === 0 && specsRawEmpty && hasVariants(input.variants);
  const specsManual = specsDeduped.length === 0 && specsRawEmpty && !hasVariants(input.variants);

  const rows: PointViewRow[] = [];
  const emptyLabels: string[] = [];
  for (const f of FIELDS) {
    const it = items.get(f.key) ?? [];
    if (it.length) {
      rows.push(f.note ? { label: f.label, items: it, note: f.note } : { label: f.label, items: it });
    } else if (AI_WRITABLE.has(f.key) && rawEmpty.get(f.key)) {
      // 只有 AI 可写且**本来就空**的才喊「还没有」;被去重清空的(rawEmpty=false)静默消失。
      emptyLabels.push(f.label);
    }
    // 性能指标空态由 specsInVariants/specsManual 承接,不进 emptyLabels。
  }
  for (const g of groups) rows.push({ label: g.label, items: g.items });

  return { rows, emptyLabels, specsInVariants, specsManual };
}
