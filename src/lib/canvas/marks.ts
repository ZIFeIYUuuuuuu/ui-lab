/**
 * 画布编号标记(Lovart 对齐) — 纯函数层。
 * 标记存于图片元素 metadata.markNumber(适配器对未知键透传,天然随画布状态持久化/迁移安全);
 * 编号移除留缺口不重排——历史消息里的"标记N"不能改指别的图。
 * 联动:画布打标 → 对话框出编号芯片 → 发送时首个标记自动作参考图,全部标记以名册块附进真实指令;
 * 图像直出模式则把全部标记图作为多参考图(/api/canvas/[id]/generate 的 referenceImageUrls 通道)。
 */

import { MAX_REFERENCE_IMAGES } from "./reference-limits";

export interface MarkedCanvasImage {
  id: string;
  mark: number;
  label: string;
  url: string;
}

/** 发送/取图/口播人像格共用的参考图形态(手动挂的参考图、@提及、画布详情)。 */
export interface ChatAssetLike {
  url: string;
  label: string;
}

/**
 * 参考图三级优先级的**唯一实现**:assetContext(手动挂/@提及/画布详情) >
 * lastUploaded(本轮刚上传批次的首张) > 编号最小的在册标记。
 *
 * ⚠️ lastUploaded 是"指向当前标记里最新那张"的指针,只有它仍对应一张**在册标记**才算数:
 * 代表它的标记一旦被移除(用户删掉刚上传的参考图),这个指针即失效、必须让位 —— 否则发送时
 * 仍会把那张已删的幽灵图当参考(客户 P1)。三处调用点(portraitRef / 发送 referenceUrl /
 * 自动命名 referenceName)全走这里,优先级与"在册闸"不可能再各写各的、彼此漂移。
 *
 * ⚠️ 满额上传的边角:上传落画布但没拿到编号(已有 6 个标记、额度用尽)时,调用方须把它挂成
 * assetContext(见 CanvasChatPanel 上传回填),不要写进 lastUploaded —— 否则它在册闸这关过不了、
 * 会被误判成幽灵图而让位给最老那张。assetContext 一档不设在册闸,正是留给这种"在画布上但无编号"的图。
 */
export function resolveReference(
  assetContext: ChatAssetLike | null,
  lastUploaded: ChatAssetLike | null,
  markedImages: readonly MarkedCanvasImage[] | undefined,
): ChatAssetLike | null {
  if (assetContext) return { url: assetContext.url, label: assetContext.label };
  const marks = markedImages ?? [];
  if (lastUploaded && marks.some((m) => m.url === lastUploaded.url)) {
    return { url: lastUploaded.url, label: lastUploaded.label };
  }
  const first = marks[0];
  return first ? { url: first.url, label: first.label } : null;
}

/** 从元素 metadata 读标记号;非正整数一律视为未标记 */
export function markNumberFrom(metadata: unknown): number | null {
  const meta = (metadata || {}) as Record<string, unknown>;
  const value = Number(meta.markNumber);
  return Number.isInteger(value) && value > 0 ? value : null;
}

/** 下一个编号 = 现存最大 + 1 */
export function nextMarkNumber(existing: Array<number | null | undefined>): number {
  let max = 0;
  for (const value of existing) {
    if (typeof value === "number" && Number.isFinite(value) && value > max) max = value;
  }
  return max + 1;
}

/** 打标记这一下的结果。`refused` 是**必须有**的第三态:没有它,超额只能在服务端安静地截掉。 */
export type MarkToggleOutcome =
  | { kind: "cleared" }
  | { kind: "marked"; mark: number }
  | { kind: "refused"; cap: number };

/**
 * 打/取消标记的容量判定。
 *
 * 为什么要有上限:标记 = 本轮送给模型的参考图,而上游多模态通道一条消息只认 `MAX_REFERENCE_IMAGES` 张。
 * 裁剪本来发生在服务端 `collectReferenceUrls`(`.slice(0, cap)`),**而且是静默的** ——
 * 用户手动标到第 7 张,界面上 7 个徽标、芯片行 7 个,发出去只有 6 张,少的那张没有任何交代。
 * 本仓明令禁止静默截断,所以闸前移到「打标记那一刻」,当场拒绝并说清楚。
 *
 * ⭐ 取消标记(current 非空)**任何时候都放行**,包括额度已满时 —— 否则满额后用户既不能加、
 * 又不能减,被锁死在当前这几张上,而"换一张参考图"恰恰是最常见的操作。
 *
 * 两个集合分开传,与 `addReferenceImages` 同源:
 *   allMarks     —— 发号用,要避开所有已占号(含视频身上的历史标记),否则发重号。
 *   refMarkCount —— 算额度用,只数真会被送出去的那些(视频带标记也进不了 referenceImageUrls)。
 */
export function planMarkToggle(
  current: number | null,
  allMarks: Array<number | null | undefined>,
  refMarkCount: number,
  cap: number = MAX_REFERENCE_IMAGES,
): MarkToggleOutcome {
  if (current) return { kind: "cleared" };
  if (Math.max(0, Math.trunc(refMarkCount)) >= cap) return { kind: "refused", cap };
  return { kind: "marked", mark: nextMarkNumber(allMarks) };
}

/** 名册块的起始标记行。生成与剥离共用同一字面量,两边不会漂移。 */
export const MARKS_PROMPT_HEADER = "[画布标记引用]";

/**
 * 发送给 agent 的标记名册块(附在真实指令后,用户可见文本不变)。
 * attachedMark 传入实际作为参考图附上的标记号(null=本轮参考图另有其图或未附)。
 */
export function marksPromptBlock(marks: MarkedCanvasImage[], attachedMark?: number | null): string {
  if (!marks.length) return "";
  const lines = marks.map((m) => `标记${m.mark} = 画布图片「${m.label}」`);
  const attached = attachedMark ? `\n(标记${attachedMark} 的图片已作为本轮参考图附上。)` : "";
  return `\n\n${MARKS_PROMPT_HEADER}\n${lines.join("\n")}\n用户消息中提到的"标记N"即指上述画布图片。${attached}`;
}

/**
 * 剥掉客户端附加的名册块,还原用户原话。名册是脚手架不是用户说的话 ——
 * 意图分类的纯句判定(master.ts ruleClassify)必须拿原话来判,否则参考图芯片钉着时
 * 用户亲手打的「确认」永远过不了纯确认正则(prod 实证 2026-08-20:确认轮被降级成
 * 规划轮,确认携带保险丝被结构性缴械,大脑谎报「已生成完成」)。
 * 名册恒为后缀,从首个块头截到末尾;用户自己在正文里打出这个字面量属自伤,截掉无害。
 */
export function stripMarksPromptBlock(message: string): string {
  const at = message.indexOf(`\n\n${MARKS_PROMPT_HEADER}\n`);
  return at >= 0 ? message.slice(0, at) : message;
}
