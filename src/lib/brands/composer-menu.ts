/**
 * 输入框品牌菜单的**视图模型** —— 纯函数,没有 React、没有 fetch。
 *
 * 为什么逻辑必须落在这里:本仓 vitest 是 environment:"node" 且没装 jsdom,组件跑不了测试。
 * Look 线为此付过学费 —— 客户端那一行没有任何测试拦得住,最后是靠把逻辑拎成纯函数才测上。
 * BrandPicker.tsx 只负责渲染,判断一律走这里。
 */

/** 面板渲染需要的最小品牌信息(已从 /api/brands 的原始行归一化过) */
export interface BrandOption {
  id: string;
  name: string;
  /** 第一个标准色,做列表左侧小圆点;取不到为 null,由渲染方给回退色 */
  swatch: string | null;
}

export interface BrandMenuEntry extends BrandOption {
  checked: boolean;
}

/** 「不使用品牌」那一条:它没有 id,也没有色卡——**不要**为了凑成同一个类型给它塞 id:null,
    那会让渲染方每处都要 `as string` 才能用,类型就白分了。 */
export interface BrandNoneEntry {
  name: string;
  checked: boolean;
}

export interface BrandMenuModel {
  /** 固定副栏那一条,不跟着列表滚走 */
  none: BrandNoneEntry;
  brands: BrandMenuEntry[];
  /** 一个品牌都没有:面板渲染空态 */
  empty: boolean;
}

export const BRAND_NONE_LABEL = "不使用品牌";

/**
 * 输入框那颗 chip 上的文字。**只有两态**:真的在用某个品牌 → 带名字;其余一律灰的「品牌」。
 *
 * 为什么「关掉了」与「没绑品牌」不该分开写:
 * chip 报的是**结果**(这张画布的图会不会带品牌),不是原因。这两种情况对出图的影响完全相同,
 * 分成两种文案只是把内部状态泄露给用户,还得让人多学一个词。
 * 「为什么没有」有两个更合适的去处 —— 菜单(关掉时「不使用品牌」上有勾)与 tooltip。
 *
 * 另外两条真机教训:`品牌已关闭 · 梦源制冷 DreamPark` 占掉 chip 的 max-w-[220px] 一大半,
 * 把旁边的画面风格 chip 挤出可视区;而那个名字在关闭态并不代表任何生效中的东西。
 *
 * 这样也终于与旁边的 LookChip 同构(`画面风格` / `风格 · X`),两颗 chip 只需学一次。
 */
export function brandChipLabel(applied: { name: string } | null, brandOff: boolean): string {
  return !brandOff && applied ? `品牌 · ${applied.name}` : "品牌";
}

/** JSON 字段安全解析成非空字符串数组(坏值返回空数组,不抛) */
function safeStringArray(json: unknown): string[] {
  if (typeof json !== "string" || !json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim().length > 0) : [];
  } catch {
    return [];
  }
}

/**
 * 把 /api/brands 的原始返回归一化成 BrandOption[]。
 * **防御性**:这些是库里用户可填的数据,缺 id/name 的行直接丢掉 ——
 * 渲染一条点不动的空品牌,比少一条更糟。
 */
export function toBrandOptions(rows: unknown): BrandOption[] {
  if (!Array.isArray(rows)) return [];
  const out: BrandOption[] = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const r = row as { id?: unknown; name?: unknown; colorPalette?: unknown };
    const id = typeof r.id === "string" ? r.id.trim() : "";
    const name = typeof r.name === "string" ? r.name.trim() : "";
    if (!id || !name) continue;
    out.push({ id, name, swatch: safeStringArray(r.colorPalette)[0] ?? null });
  }
  return out;
}

/**
 * 勾表示「**这个正在被用**」,不是「这个被绑定了」。两条不可省的规则:
 *
 *  1. brandOff 开着 → 勾在「不使用品牌」,任何品牌都不勾(此时确实一个都没在用)。
 *  2. appliedBrandId 落不到列表里(绑了个池内品牌、或脏数据)→ **一条都不勾**,
 *     不许退化成勾第一条。界面不能宣称系统没在做的事。
 *
 * appliedBrandId=null 且 brandOff=false(有多个品牌又没设默认,pickBrand 拒绝猜)同样一条都不勾:
 * 那是「还没选」,不是「选了不用」——勾到「不使用品牌」上会让人去找是谁关的,而根本没人关过。
 */
export function buildBrandMenu(input: {
  brands: BrandOption[];
  appliedBrandId: string | null;
  brandOff: boolean;
}): BrandMenuModel {
  const { brands, appliedBrandId, brandOff } = input;
  return {
    none: { name: BRAND_NONE_LABEL, checked: brandOff },
    brands: brands.map((b) => ({ ...b, checked: !brandOff && b.id === appliedBrandId })),
    empty: brands.length === 0,
  };
}
