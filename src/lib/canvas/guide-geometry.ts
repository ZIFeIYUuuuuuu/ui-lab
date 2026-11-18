// 参考线的 flow→screen 换算。拎成纯函数是因为 overlay 组件依赖 xyflow 的 useStore(要 Provider),
// 而本仓 vitest 是 environment:"node" 无 jsdom、组件测不了;把会算错的部分搬到这里就测得动了。
//
// overlay 画在屏幕坐标系,所以线宽与 × 尺寸是固定屏幕像素,天然不随缩放变粗——
// 放大到 3x 时如果线也跟着粗 3 倍,参考线就从「提示」变成了「遮挡」。

import type { Guide } from "./helper-lines";

export const GUIDE_LINE_PAD_PX = 8; // 线段两端留白:正好在元素边界戛然而止会看着像误差
export const GUIDE_MARK_RADIUS_PX = 4;

export interface GuideTransform {
  tx: number;
  ty: number;
  zoom: number;
}

export interface GuideLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface GuideMark {
  cx: number;
  cy: number;
}

export function buildGuideGeometry(
  guides: Guide[],
  t: GuideTransform
): { lines: GuideLine[]; marks: GuideMark[] } {
  const lines: GuideLine[] = [];
  const marks: GuideMark[] = [];

  for (const guide of guides) {
    const vertical = guide.axis === "x";
    // 线自身的坐标走它那根轴的平移量,投影方向走另一根。两者张冠李戴的话,
    // 平移画布后线会整体偏移一个 (tx-ty),而缩放为 1、平移为 0 时又完全正确——最难发现的那类错。
    const coordPx = guide.coord * t.zoom + (vertical ? t.tx : t.ty);
    const alongOffset = vertical ? t.ty : t.tx;

    let min = Infinity;
    let max = -Infinity;
    for (const participant of guide.participants) {
      if (participant.from < min) min = participant.from;
      if (participant.to > max) max = participant.to;
      for (const mark of participant.marks) {
        const markPx = mark * t.zoom + alongOffset;
        marks.push(vertical ? { cx: coordPx, cy: markPx } : { cx: markPx, cy: coordPx });
      }
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) continue;

    const minPx = min * t.zoom + alongOffset - GUIDE_LINE_PAD_PX;
    const maxPx = max * t.zoom + alongOffset + GUIDE_LINE_PAD_PX;
    lines.push(
      vertical
        ? { x1: coordPx, y1: minPx, x2: coordPx, y2: maxPx }
        : { x1: minPx, y1: coordPx, x2: maxPx, y2: coordPx }
    );
  }

  // 相邻元素共边时,两个参与者会在同一点各打一个 ×;重合地画两遍只会更粗更亮,不传递信息。
  const seen = new Set<string>();
  const deduped = marks.filter((mark) => {
    const key = `${Math.round(mark.cx * 100)},${Math.round(mark.cy * 100)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { lines, marks: deduped };
}
