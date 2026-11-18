/**
 * 「这一档能不能不用人看就直接入库」的判据。
 *
 * 原设计是一律手工确认(spec §2 判断二),理由是不给静默错误留路径。
 * 2026-08-19 用户实测抽查反馈「基本都对」,据此放宽 —— 但放宽的依据是**证据**不是感觉:
 * 交叉校验拿文本层给视觉读数做第二信源,**两个独立来源逐字段一致**的那些行,
 * 与「AI 说它是对的」完全是两回事。
 *
 * ⚠️本文件唯一真正要守住的东西:**「没有冲突」不等于「两边一致」**。
 * crossCheckVariants 在没有信源时会安静返回空(第 47 页那种只有尺寸列的页),
 * 那是**证据缺席**。若把空冲突直接当成高置信度,这条线要堵的洞就原样挖回来了 ——
 * 所以下面显式要求「这一页确实有型号信源」,而不是只看冲突数为 0。
 */
import { crossCheckVariants } from "./cross-check";
import { modelTokens } from "./detect";
import type { VariantDraft } from "./extract";

export type AutoConfirmReason =
  | "no-variants"
  | "no-model-source"
  | "incomplete-rows"
  | "has-conflicts";

export interface AutoConfirmVerdict {
  ok: boolean;
  reason?: AutoConfirmReason;
}

export const AUTO_CONFIRM_REASON_LABEL: Record<AutoConfirmReason, string> = {
  "no-variants": "没读出型号表，无法核验",
  "no-model-source": "这一页的型号列没能从文件文本里抽出来，缺第二信源",
  "incomplete-rows": "有行缺型号或缺尺寸，那部分核验不了",
  "has-conflicts": "有字段与文件文本对不上",
};

export function autoConfirmable(variants: VariantDraft[], pageText: string): AutoConfirmVerdict {
  if (!Array.isArray(variants) || variants.length === 0) return { ok: false, reason: "no-variants" };

  // 证据缺席 ≠ 证据一致。这一页若压根没有型号信源,后面的「零冲突」毫无意义。
  if (modelTokens(typeof pageText === "string" ? pageText : "").length === 0) {
    return { ok: false, reason: "no-model-source" };
  }

  // 缺字段的行没法被第二信源验证。放它过去等于把「没验」记成「验过了」。
  const complete = variants.every((v) => !!v.model?.trim() && !!v.dimension?.trim());
  if (!complete) return { ok: false, reason: "incomplete-rows" };

  if (Object.keys(crossCheckVariants(variants, pageText)).length > 0) {
    return { ok: false, reason: "has-conflicts" };
  }
  return { ok: true };
}
