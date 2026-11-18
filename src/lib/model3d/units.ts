/**
 * 3D 模型的尺寸单位 —— 打样场景里最贵的一个"静默失败"就出在这里。
 *
 * 根子上的事实:**网格文件里的坐标是一串没有单位的数字**。
 * - STL / OBJ:格式本身**不带任何单位元数据**,100 到底是 100mm 还是 100m,文件里没写;
 * - FBX:有 UnitScaleFactor,但导入导出链路上会被折算掉;
 * - glTF/GLB:规范定义为米。
 *
 * 而切片器一律按**毫米**解释 STL。所以"这串数字代表什么单位"选错一次,
 * 打出来的件就差 10 倍或 1000 倍 —— 而且全程没有任何报错,用户要等到拿到实物才发现。
 * 比转换失败严重得多(转换失败至少会红)。
 *
 * 结论:导出打印文件前**必须让用户确认一次单位**,不能替他默默假设。
 * 这里只提供换算与"猜一个默认值",确认动作由 UI 强制。
 */

export type ModelUnit = "mm" | "cm" | "m";

/** 各单位换算到毫米的系数;毫米是切片器的基准口径。 */
export const UNIT_TO_MM: Record<ModelUnit, number> = { mm: 1, cm: 10, m: 1000 };

const UNITS: readonly string[] = ["mm", "cm", "m"];

/** 服务端校验用:只接受这三个值,其余一律拒(不能让请求塞进任意缩放系数)。 */
export function isModelUnit(value: unknown): value is ModelUnit {
  return typeof value === "string" && UNITS.includes(value);
}

/**
 * 按包围盒数量级猜一个默认单位。**只是猜**,UI 必须让用户确认。
 *
 * 判据来自两种主流建模习惯:
 * - 按 glTF 规范以米建模时,常见产品的数值很小(0.1 = 100mm);
 * - CAD / STL 那套习惯是"1 单位 = 1 毫米",数值就会很大(100 = 100mm)。
 * 分界取 3:2m 的大件仍判米,3 以上判毫米。厘米不参与猜测(相对少见),留给用户手选。
 */
export function guessUnit(maxExtent: number): ModelUnit {
  if (!Number.isFinite(maxExtent) || maxExtent <= 0) return "mm";
  return maxExtent < 3 ? "m" : "mm";
}

/** 把文件里的裸数字按所选单位换算成毫米。 */
export function realSizeMm(extents: number[], unit: ModelUnit): number[] {
  if (!Array.isArray(extents) || extents.length === 0) return [];
  if (extents.some((v) => !Number.isFinite(v))) return [];
  const k = UNIT_TO_MM[unit];
  return extents.map((v) => v * k);
}

/** 人读的尺寸串;太大自动改用米,免得一长串零反而看不清。 */
export function formatSizeMm(sizeMm: number[]): string {
  if (!Array.isArray(sizeMm) || sizeMm.length === 0) return "尺寸未知";
  const max = Math.max(...sizeMm);
  if (!Number.isFinite(max)) return "尺寸未知";

  const trim = (n: number) => {
    const r = Math.round(n * 100) / 100;
    return String(r);
  };
  if (max >= 1000) return `${sizeMm.map((v) => trim(v / 1000)).join(" × ")} m`;
  return `${sizeMm.map(trim).join(" × ")} mm`;
}
