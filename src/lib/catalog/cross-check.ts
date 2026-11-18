/**
 * 视觉读数 × 文本层 交叉校验。
 *
 * 为什么这道闸值钱且免费:实测目录文本层的中文全丢,但 ASCII 的型号与尺寸骨架是活的
 * (`DP-LC-02-1260` / `1260*730*2030` 都在)。于是每一行都有第二信源,不一致就亮灯。
 * 它逮的正是最贵的那类错 —— 静默的错读数(`630*730*2030` vs `630* 0*2030`)。
 *
 * **冲突不阻断落库**:亮灯是给用户看的提示,不是拒收。哪边对由用户看原页图裁决 ——
 * 两边都可能错(文本层会掉字、视觉会读串),代码没资格判。
 */
import type { VariantDraft } from "@/lib/catalog/extract";
import { modelTokens } from "@/lib/catalog/detect";

export type ConflictCode = "model-not-in-text" | "dimension-mismatch";

export const CONFLICT_LABEL: Record<ConflictCode, string> = {
  "model-not-in-text": "这个型号在文件文本里找不到，请对照原页确认",
  "dimension-mismatch": "尺寸与文件文本里的不一致，请对照原页确认",
};

/** 比对前把所有空白抹掉:文本层是 `-layout` 出来的,列对齐会插入任意空格,
 *  `1260 * 730 * 2030` 与 `1260*730*2030` 是同一个值。 */
function squash(s: string): string {
  return s.replace(/\s+/g, "");
}

export function crossCheckVariants(
  variants: VariantDraft[],
  pageText: string,
): Record<string, ConflictCode[]> {
  const out: Record<string, ConflictCode[]> = {};
  if (!Array.isArray(variants) || variants.length === 0) return out;
  const raw = typeof pageText === "string" ? pageText : "";
  const hay = squash(raw);
  // 文本层这一页整个是空的(扫描件/纯图页)= 没有第二信源。此时一条都不报:
  // 全亮灯等于全不亮,用户会直接学会无视它。
  if (!hay) return out;

  /**
   * 这一页的**型号列**到底有没有抽出来。
   *
   * ⚠️2026-08-19 真机误报逼出来的:目录第 47 页(工作台系列)文本层只有尺寸列,
   * 型号列一个字符都没有(与中文全丢同一个字体/编码原因)。视觉把 LD-12L2F 读得完全正确,
   * 闸却把三行全标成「文件文本里找不到」——**把「这一页没有型号信源」错当成「视觉读错了」**。
   *
   * 「整页文本为空就不报」那条守卫的推理,本来就该按**信号**分别成立而不是按页:
   * 同一页可以尺寸有信源、型号没信源。没有信源时保持沉默,才不会把用户训练成无视黄灯。
   */
  const pageHasModelSource = modelTokens(raw).length > 0;

  for (const v of variants) {
    const model = squash(v.model || "");
    // 型号是这一行在审阅界面里的唯一身份。空型号连挂都挂不上,报了也无处显示。
    if (!model) continue;
    if (pageHasModelSource && !hay.includes(model)) {
      // 型号都对不上,说明视觉把整行读串了。再报一次尺寸不一致是同一个根因的回声,
      // 只会让审阅界面变吵 —— 一行只报根因。
      out[v.model] = ["model-not-in-text"];
      continue;
    }
    const codes: ConflictCode[] = [];
    const dim = squash(v.dimension || "");
    // 尺寸空 = 没读到,不是读错(提示词第 2 条明确让模型看不清就留空)。不报。
    if (dim && !hay.includes(dim)) codes.push("dimension-mismatch");
    if (codes.length) out[v.model] = codes;
  }
  return out;
}
