/**
 * 灵感库风格卡「悬停预览浮层」的定位(纯几何,可单测)。
 * 浮层 portal 到 body、fixed 定位:默认贴卡右侧一个 gap;右缘放不下翻到卡左侧;
 * 左侧仍放不下(窄视口)则贴右侧并钳进视口右缘。垂直与卡顶对齐,再钳进视口上下缘;
 * 浮层比视口高时顶到上缘 margin。返回视口坐标 + 落在哪一侧(side 供箭头/动画方向用)。
 * 只算数、不碰 DOM:调用方量出卡片 rect 与浮层实测高度后传入。
 */

/** 只取定位需要的字段(DOMRect 的子集),便于测试直接构造。 */
export interface AnchorRect {
  left: number;
  top: number;
  right: number;
}
export interface PreviewSize {
  width: number;
  height: number;
}
export interface Viewport {
  width: number;
  height: number;
}
export interface PreviewPlacement {
  left: number;
  top: number;
  side: "left" | "right";
}

export function placeStylePreview(
  anchor: AnchorRect,
  preview: PreviewSize,
  viewport: Viewport,
  gap = 12,
  margin = 16
): PreviewPlacement {
  // 横向:先试右侧,放不下试左侧,都放不下贴右缘钳进视口
  const rightLeft = anchor.right + gap;
  let side: "left" | "right";
  let left: number;
  if (rightLeft + preview.width <= viewport.width - margin) {
    side = "right";
    left = rightLeft;
  } else {
    const leftLeft = anchor.left - gap - preview.width;
    if (leftLeft >= margin) {
      side = "left";
      left = leftLeft;
    } else {
      // 两侧都放不下(窄视口):右对齐留 margin,尽量完全可见;浮层比视口还宽时(右对齐后 left<0
      // 戳出左缘)左对齐钳到 margin,保左上角与按钮可见
      side = "right";
      const rightAligned = viewport.width - margin - preview.width;
      left = rightAligned >= 0 ? rightAligned : margin;
    }
  }
  // 纵向:与卡顶对齐,钳进 [margin, vh-margin-H];浮层比视口高时 maxTop 退化为 margin(顶到上缘)
  const maxTop = Math.max(margin, viewport.height - margin - preview.height);
  const top = Math.min(Math.max(margin, anchor.top), maxTop);
  return { left, top, side };
}
