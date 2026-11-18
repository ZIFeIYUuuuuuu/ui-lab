/**
 * 型号表要出哪几列 —— 由**这一页实际有什么**决定。
 *
 * 起因(2026-08-19 真机):表格原本写死六列(型号/尺寸(mm)/容积(L)/功率(W)/温度),那是照冷柜目录刻的。
 * 换成太空舱手册后:
 *   ① 容积 / 功率 / 温度 三列全空,却硬占着位置;
 *   ② 表头写死 `尺寸(mm)`,而该页的值是 `11.5×3.3×3.2m` —— **单位是米**。
 *
 * ②比①严重得多:空列只是难看,**错单位是在界面上说了一句原页不成立的话**,
 * 而用户"对照原页确认"时正是看着表头去理解那个数字的。所以这里两条铁律:
 *   - 没值的列不出;
 *   - 表头不替原页断言单位(固定列只写「尺寸」不写「尺寸(mm)」,额外列直接用原页标签)。
 *
 * 抽成纯模块而不是埋在 JSX 里:这是可判定的逻辑,埋进组件就只能靠眼睛验。
 */
import type { VariantDraft } from "./extract";

export interface VariantColumn {
  /** 表头文字。固定列用中性词(不带单位),额外列用原页标签原文。 */
  label: string;
  /** 可编辑的固定字段名;额外列为 null = 只读。
   *  额外列只读是有意的:它是原样保留的证据,而交叉校验只覆盖型号与尺寸 ——
   *  给一个没有第二信源可校验的值开编辑口,等于请用户凭印象改。 */
  field: keyof VariantDraft | null;
  get: (row: VariantDraft) => string;
}

/** 固定列。**标签一律不带单位** —— 单位由原页说了算,不由这张表断言。 */
const FIXED: { key: "model" | "dimension" | "volume" | "power" | "temperature"; label: string }[] = [
  { key: "model", label: "型号" },
  { key: "dimension", label: "尺寸" },
  { key: "volume", label: "容积" },
  { key: "power", label: "功率" },
  { key: "temperature", label: "温度" },
];

const has = (rows: VariantDraft[], key: (typeof FIXED)[number]["key"]) =>
  rows.some((r) => !!(r[key] ?? "").trim());

export function variantColumns(rows: VariantDraft[]): VariantColumn[] {
  const list = Array.isArray(rows) ? rows : [];
  const cols: VariantColumn[] = [];

  for (const c of FIXED) {
    // 型号列恒在:它是每一行在审阅界面、交叉校验、逐行编辑三处唯一的身份,
    // 空着也得留位置,否则那一行连"是谁"都指不出来。
    if (c.key !== "model" && !has(list, c.key)) continue;
    cols.push({ label: c.label, field: c.key, get: (r) => (r[c.key] ?? "") as string });
  }

  // 额外列按首次出现排序,标签去重。顺序稳定,用户不会因为换一行选中就看到列在跳。
  const seen = new Set<string>();
  for (const r of list) {
    for (const e of r.extra ?? []) {
      if (!e?.label || seen.has(e.label)) continue;
      seen.add(e.label);
      const label = e.label;
      cols.push({
        label,
        field: null,
        get: (row) => row.extra?.find((x) => x.label === label)?.value ?? "",
      });
    }
  }
  return cols;
}
