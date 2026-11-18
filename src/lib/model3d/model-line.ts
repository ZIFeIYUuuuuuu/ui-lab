/**
 * 一行 3D 模型属于哪条线,以及它**能做什么**。
 *
 * 这是 段 C 唯一会**对客户撒谎**的地方,所以判据写在这里、只写一次:
 *
 *  - 网格线(图生 3D / 上传件)拿到的是三角形汤。它没有特征、没有尺寸、改不了参数,
 *    更**产不出 STEP**。给它挂一个「导出 STEP」按钮,等于承诺一份我们造不出来的制造件 ——
 *    对方工程师打开才发现,那时赔进去的是「面向制造企业」这个定位本身。
 *  - 参数线(CadModel)才有特征树,尺寸是输入,STEP 是精确实体。
 *
 * ⚠️ **判据落在 CadModel 血统上,不能落在 `Asset.type`。**
 * 段 A 的 service.ts 建 CAD 资产时 type 同样写 `"model3d"`(与 import 线逐字一致),
 * 拿 type 判会把每一个网格件都判成参数化 —— 正好是本文件要防的那种谎。
 * `CadModel.assetId` 是 @unique,一对一,是可靠的血统凭证。
 */

export type ModelLine = "parametric" | "mesh";

export interface ModelLineVerdict {
  line: ModelLine;
  /** 能不能给它「导出 STEP」。网格件恒 false —— 这一条是本模块存在的理由。 */
  canExportStep: boolean;
  /** 能不能改参数。没有特征树就没有参数可改。 */
  canEditParams: boolean;
  /** 清单上那枚徽标的文字。 */
  badge: string;
}

/** 判定所需的最小行形态:只看血统,不看 type、不看文件名。 */
export interface ModelLineRow {
  assetId?: string | null;
  /** 该资产对应的 CadModel id(由 /api/cad/models 或 enrich 回填);有它即参数线。 */
  cadModelId?: string | null;
  /** 收下但**故意不用**:两条线的 type 都是 "model3d",它区分不了任何东西。 */
  type?: string | null;
}

export function classifyModelLine(row: ModelLineRow): ModelLineVerdict {
  // 缺字段不猜:没有血统就按网格线处理。保守方向 = 少给一个按钮,
  // 而乐观方向 = 给出一份产不出来的 STEP,两者代价不对称。
  const parametric = Boolean(row.cadModelId);
  return parametric
    ? { line: "parametric", canExportStep: true, canEditParams: true, badge: "参数化 · 可改尺寸" }
    : { line: "mesh", canExportStep: false, canEditParams: false, badge: "网格 · 展示/手板" };
}

// ---------------------------------------------------------------------------
// 导出缩放口径
// ---------------------------------------------------------------------------

/**
 * 缩放优先级(spec §5.2),**只在这里判一次**:
 *   显式真实尺寸 > 已确认单位 > 1×
 *
 * 为什么必须唯一:两处各自默默设置缩放,正是单位确认门要防的那个 10 倍/1000 倍打样事故 ——
 * 用户拿到实物才发现,而全程没有任何报错。所以界面不但要按这个顺序,还必须**说出当前生效的是哪一条**。
 */
export type ExportScaleSource = "realSize" | "unit" | "none";

export interface ExportScaleDescription {
  source: ExportScaleSource;
  /** 给人看的一句话。永远非空 —— 「没说」本身就是事故的温床。 */
  text: string;
}

const UNIT_LABEL: Record<string, string> = { mm: "毫米", cm: "厘米", m: "米" };

function usableSize(value: number[] | null | undefined): number[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  if (value.some((n) => typeof n !== "number" || !Number.isFinite(n))) return null;
  return value;
}

export function describeExportScale(input: {
  realSizeMm?: number[] | null;
  unit?: string | null;
}): ExportScaleDescription {
  const real = usableSize(input.realSizeMm);
  if (real) {
    const dims = real.map((n) => Math.round(n * 100) / 100).join(" × ");
    // 措辞刻意不写「你确认的」:参数线的毫米是内核建出来的,用户没确认过任何东西。
    // 这句话的职责是**说出当前按哪条规矩在缩放**,不是给来源栽一个出处。
    return { source: "realSize", text: `按真实尺寸导出:${dims} 毫米` };
  }
  const unit = input.unit && UNIT_LABEL[input.unit] ? input.unit : null;
  if (unit) {
    return { source: "unit", text: `按已确认的单位「${UNIT_LABEL[unit]}」换算后导出` };
  }
  return { source: "none", text: "按文件原始数值导出(未确认真实尺寸,切片器一律按毫米解释)" };
}

// ---------------------------------------------------------------------------
// 下载文件名
// ---------------------------------------------------------------------------

/** 路径分隔符 + Windows 保留字符。留一个下来,文件名就可能是一条路径。 */
const FILENAME_BANNED = /[/\\:*?"<>|]/g;
/** 名字段上限。整条文件名还要加尺寸、revision 与扩展名,留足余量。 */
const NAME_MAX = 40;
/** 名字被清空时的中性回退。绝不能产出空名或以点开头的名字。 */
const NAME_FALLBACK = "模型";

function safeNameSegment(raw: string | null | undefined): string {
  return String(raw ?? "")
    .replace(FILENAME_BANNED, "")
    .replace(/\s+/g, "")
    // 点要压掉:去掉分隔符之后 `../../x` 只剩 `....x`,那仍然是一个会被当成路径的形状。
    .replace(/\.+/g, "")
    .slice(0, NAME_MAX);
}

/**
 * 名字里那串**已经过期**的尺寸(「底座60x40x20」的 `60x40x20`)。
 *
 * 为什么必须剔掉而不是留着:下面会把**当下**的真尺寸拼进同一个文件名。两串互相矛盾的尺寸
 * 待在一起(`底座60x40x20_60x40x25_rev2.step`),比只有一串旧的还坏 —— 拿到文件的人无从判断
 * 哪一串作数,而这份文件是要交给工厂的。
 *
 * 只打「两个及以上数字用 x/×/* 连起来」和「贴着 mm 的数」这两种形状:
 * 「M8螺柱」「底座A」「3号盖」都不该被误伤,所以不碰单独出现的数字。
 */
const EMBEDDED_DIMS = /\d+(?:\.\d+)?(?:\s*[xX×*]\s*\d+(?:\.\d+)?)+|\d+(?:\.\d+)?\s*(?:mm|MM|毫米)/g;

/**
 * CAD 产物的下载文件名。
 *
 * **尺寸段一律从当下的 `extents` 现算,绝不从 `name` 里抄。** 2026-08-13 真机验收挖出来的:
 * 模型叫「底座60x40x20」,用户把高改成 25 之后名字没跟着变 —— 名字里那串尺寸当场变成假话,
 * 而真尺寸就显示在同一屏上。名字是 AI 写的散文:改不动旧数据,也拦不住提示词被绕过;
 * 现算的东西不会过期,所以判据落在数据上,不落在名字上。
 *
 * 拿不到 `extents` 就**不写尺寸段** —— 缺数据时编一个尺寸比不写坏得多:这份文件是要交给工厂的。
 * 带 revision 是因为同一个零件改几版都叫同一个名字,下载目录里会互相覆盖,
 * 而被覆盖的那一版与留下的那一版在文件管理器里长得一模一样。
 */
export function cadDownloadFilename(
  model: { name?: string | null; extents?: number[] | null; revision?: number | null },
  ext: string,
): string {
  const name = safeNameSegment(String(model.name ?? "").replace(EMBEDDED_DIMS, "")) || NAME_FALLBACK;

  const real = usableSize(model.extents);
  const dims = real ? real.map((n) => Math.round(n * 100) / 100).join("x") : "";

  const rev =
    typeof model.revision === "number" && Number.isFinite(model.revision) && model.revision >= 1
      ? `rev${Math.floor(model.revision)}`
      : "";

  const stem = [name, dims, rev].filter(Boolean).join("_");
  return `${stem}.${safeNameSegment(ext) || "bin"}`;
}
