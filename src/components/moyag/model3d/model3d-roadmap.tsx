/**
 * 「3D入口」的路线图禁用位 —— **恰好三处**(spec §8 拍板),纯展示、点不动、不写日期。
 *
 * 为什么给三个灰格子单独开一个模块、还配一个校验器:
 *
 *  ① **上限就是这条规矩的全部内容。** 一处「即将上线」是路线图,四处是货架上摆空盒。
 *     用户扫一眼得到的结论会从「这产品在往下做」翻成「这产品大半没做完」,而每多一格
 *     都在稀释旁边那些**真入口**的可信度。三这个数是拍过板的,不是审美偏好,
 *     所以它得由测试守着,而不是靠后来人记得。
 *  ② **日期是承诺。** 这三格恰恰是还没排期的能力;写了日期再跳票,赔进去的是整块界面的信任。
 *     于是校验器把「像日期的字」判红 —— 判据落在数据上,谁往 label 里补一句「Q4 上线」都会当场红。
 *  ③ 能力真上线时**换成真入口,而不是并排摆着** —— 那时这一格从数组里删掉,不是加一格。
 *
 * 这些格子刻意不接任何 onClick:组件的 props 里根本没有那条路,不是"忘了禁用",
 * 是**类型上就点不动**。`disabled` 管鼠标与 Tab 序,`aria-disabled` 管读屏,两个都要。
 */
import type { ReactElement } from "react";

/** 三处落位。一处一格,不许两格挤在同一处(挤在一起就是"这一排全是空的")。 */
export type RoadmapPlacement = "createMode" | "exportRow" | "bottomStrip";

export interface RoadmapSlot {
  id: string;
  placement: RoadmapPlacement;
  /** 位上的能力名。**不写日期**(见头注 ②)。 */
  label: string;
  /** 底部细条那一格里并列的几项;另外两格没有。 */
  items?: string[];
  /** 状态词。只有这两个:排上队的说「即将上线」,还在纸上的说「规划中」。 */
  note: string;
}

/** 拍板过的上限。改它 = 改产品决定,不是改常量 —— 测试会拦。 */
export const ROADMAP_SLOT_CAP = 3;

const ALLOWED_NOTES = ["即将上线", "规划中"];

/**
 * 「像日期」的字。宁可误伤:一个能力名里出现年/月/季度/半年,几乎只可能是在排期。
 * 用 ASCII 数字为主 —— 「C4D 工程」这类数字是能力名的一部分,不是排期
 * (中文数字同理:曾经的「BOM·三视图」就是,所以这条规则不能收紧成「一个数字都不许有」)。
 */
const DATE_LIKE = /\d{4}\s*年|\d{1,2}\s*月|[Qq][1-4]|[Hh][12]\b|20\d{2}|[上下]半年|\d+\s*(天|周|个月|季度)/;

export const MODEL3D_ROADMAP_SLOTS: RoadmapSlot[] = [
  { id: "sketch-to-cad", placement: "createMode", label: "草图→CAD", note: "即将上线" },
  { id: "c4d-project", placement: "exportRow", label: "C4D 工程", note: "即将上线" },
  {
    id: "engineering-suite",
    placement: "bottomStrip",
    label: "工程能力",
    // 原为「BOM·三视图」。三视图已随 caddraw-20260814 上线,导出排上就是它的**真入口**
    // (「导出图纸 · DXF/PDF」),按头注 ③ 从预告里撤掉 —— 对着已经交付的东西说「规划中」,
    // 稀释的是旁边那些真入口的可信度。BOM 仍未开工(被装配体数据模型挡着),留在这里。
    items: ["工程检查", "BOM", "逆向建模"],
    note: "规划中",
  },
];

/** 按落位取那一格。取不到就抛 —— 界面上少一格是能看出来的,静默返回 undefined 才难查。 */
export function roadmapSlot(placement: RoadmapPlacement): RoadmapSlot {
  const hit = MODEL3D_ROADMAP_SLOTS.find((slot) => slot.placement === placement);
  if (!hit) throw new Error(`路线图缺少落位:${placement}`);
  return hit;
}

/**
 * 校验一组禁用位。返回**人话问题清单**,空数组 = 合规。
 * 不抛异常:它的用处是在测试里把违规讲清楚,而不是在用户面前把页面炸掉。
 */
export function validateRoadmapSlots(slots: RoadmapSlot[]): string[] {
  const problems: string[] = [];
  if (slots.length > ROADMAP_SLOT_CAP) {
    problems.push(`路线图禁用位最多 ${ROADMAP_SLOT_CAP} 处,现在有 ${slots.length} 处`);
  }
  const seen = new Set<RoadmapPlacement>();
  for (const slot of slots) {
    if (seen.has(slot.placement)) problems.push(`落位「${slot.placement}」上有不止一格`);
    seen.add(slot.placement);
    const text = [slot.label, slot.note, ...(slot.items || [])].join(" ");
    if (DATE_LIKE.test(text)) problems.push(`「${slot.label}」写了日期,禁用位不许承诺时间`);
    if (!ALLOWED_NOTES.includes(slot.note)) {
      problems.push(`「${slot.label}」的状态词只能是 ${ALLOWED_NOTES.join(" / ")}`);
    }
  }
  return problems;
}

/** 一格禁用位。没有 onClick 这个 prop —— 类型上就点不动(见头注)。 */
export function RoadmapChip({ slot, className = "" }: { slot: RoadmapSlot; className?: string }): ReactElement {
  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      data-roadmap-slot={slot.id}
      title={`${slot.label} · ${slot.note}`}
      className={`cursor-not-allowed select-none rounded-md border border-dashed border-border/70 bg-muted/30 px-2 py-1 text-[11px] text-muted-foreground/70 ${className}`}
    >
      {slot.items?.length ? slot.items.join(" · ") : slot.label}
      <span className="ml-1 text-muted-foreground/60">· {slot.note}</span>
    </button>
  );
}
