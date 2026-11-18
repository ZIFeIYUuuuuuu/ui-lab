/**
 * 首页空态提交钮的三入口轮播(2026-08-31 Andrew 定版)。
 *
 * 输入框没字时,提交钮展示三入口名、由 ‹ › 箭头手动切换(2026-08-31 起,原 3 秒自动轮播下架) —— 展示文字只是**预告**,
 * 不是判定结果:此时点击按钮的语义是「聚焦输入框」,不建项目、不跳转
 * (「无限画布」在没有项目时进画布视图是坏路径,误点不该产生副作用)。
 * 一旦打了字,立刻切回 route-intent 的判定去处面孔,点击=提交。
 *
 * 判断全部住在这里的纯函数里:本仓 vitest 无 jsdom,写在组件里的逻辑测不到。
 */
import {
  INTENT_DEST_LABEL, intentDestOf, type IntentDest, type IntentPick,
} from "./route-intent";

export interface EntryCarouselItem {
  dest: IntentDest;
  label: string;
}

/** 顺序即产品定版:无限画布 → 剪辑中心 → 3D入口。 */
export const ENTRY_CAROUSEL: readonly EntryCarouselItem[] = [
  { dest: "canvas", label: "无限画布" },
  { dest: "video-studio", label: "剪辑中心" },
  { dest: "model3d", label: "3D入口" },
];

/** 箭头计数 → 入口下标。负数/非整数也安全:左箭头会把计数减成负数,取模必须两侧都能绕。 */
export function carouselIndexAt(tick: number): number {
  const n = ENTRY_CAROUSEL.length;
  return ((Math.floor(tick) % n) + n) % n;
}

export type SubmitButtonFace =
  | { kind: "carousel"; index: number; label: string }
  | { kind: "dest"; dest: IntentDest; label: string };

/** 提交钮此刻的面孔。空判定用 trim,与 typeIntentText 的「空」同一把尺。 */
export function submitButtonFace(pick: IntentPick, tick: number): SubmitButtonFace {
  if (!pick.text.trim()) {
    const index = carouselIndexAt(tick);
    return { kind: "carousel", index, label: ENTRY_CAROUSEL[index].label };
  }
  const dest = intentDestOf(pick);
  return { kind: "dest", dest, label: INTENT_DEST_LABEL[dest] };
}
