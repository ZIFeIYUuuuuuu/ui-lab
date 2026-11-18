"use client";

import type { CSSProperties } from "react";
import type { Guide } from "@/lib/canvas/helper-lines";
import { buildGuideGeometry, GUIDE_MARK_RADIUS_PX } from "@/lib/canvas/guide-geometry";

interface HelperLinesOverlayProps {
  guides: Guide[];
  tx: number;
  ty: number;
  zoom: number;
  width: number;
  height: number;
}

const overlayStyle: CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  pointerEvents: "none",
  zIndex: 6,
};

// 参考线只跨越【参与对齐的元素】,不通屏;每个参与点打一个 ×。
//
// 为什么不画通屏线:对齐这件事的信息量全在「跟谁对齐」上,而一条横贯屏幕的细线恰好把
// 这个信息抹掉了——用户只知道「有东西对上了」,不知道对上的是哪个。
//
// 颜色走 var(--guide),**不许**套 hsl():token 是 oklch,套上就是非法颜色,
// 整条声明作废、stroke 回落成 none,线会完全隐形而没有任何报错。有闸看着这条
// (scripts/check-canvas-css-vars.mjs)。
export function HelperLinesOverlay({ guides, tx, ty, zoom, width, height }: HelperLinesOverlayProps) {
  if (!guides.length) return null;

  const { lines, marks } = buildGuideGeometry(guides, { tx, ty, zoom });
  const r = GUIDE_MARK_RADIUS_PX;

  return (
    <svg data-canvas-helper-lines width={width} height={height} style={overlayStyle}>
      <g stroke="var(--guide)" strokeWidth={1} shapeRendering="crispEdges">
        {lines.map((line) => (
          <line
            key={`l:${line.x1},${line.y1},${line.x2},${line.y2}`}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
          />
        ))}
      </g>
      <g stroke="var(--guide)" strokeWidth={1.5} strokeLinecap="round">
        {marks.map((mark) => (
          <g key={`m:${mark.cx},${mark.cy}`}>
            <line x1={mark.cx - r} y1={mark.cy - r} x2={mark.cx + r} y2={mark.cy + r} />
            <line x1={mark.cx - r} y1={mark.cy + r} x2={mark.cx + r} y2={mark.cy - r} />
          </g>
        ))}
      </g>
    </svg>
  );
}
