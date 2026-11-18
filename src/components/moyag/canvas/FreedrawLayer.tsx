"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useReactFlow } from "@xyflow/react";
import { getStroke, getSvgPathFromStroke, strokeOptions } from "@/lib/canvas/freehand";

interface FreedrawLayerProps {
  color: string;
  size: number;
  onComplete: (points: Array<{ x: number; y: number }>, color: string, size: number) => void;
  /** 双击空白退出画笔模式 */
  onExit?: () => void;
}

export function FreedrawLayer({ color, size, onComplete, onExit }: FreedrawLayerProps) {
  const { getZoom, screenToFlowPosition } = useReactFlow();
  const ref = useRef<HTMLDivElement>(null);
  const drawing = useRef(false);
  const screenPoints = useRef<number[][]>([]);
  const flowPoints = useRef<Array<{ x: number; y: number }>>([]);
  const zoomRef = useRef(1);
  const [preview, setPreview] = useState("");

  const addPoint = (event: ReactPointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    screenPoints.current.push([event.clientX - rect.left, event.clientY - rect.top, event.pressure || 0.5]);
    flowPoints.current.push(screenToFlowPosition({ x: event.clientX, y: event.clientY }));
    setPreview(getSvgPathFromStroke(getStroke(screenPoints.current, strokeOptions(size * zoomRef.current))));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    drawing.current = true;
    zoomRef.current = getZoom();
    screenPoints.current = [];
    flowPoints.current = [];
    event.currentTarget.setPointerCapture(event.pointerId);
    addPoint(event);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drawing.current) addPoint(event);
  };

  const finish = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (flowPoints.current.length > 1) onComplete(flowPoints.current, color, size);
    screenPoints.current = [];
    flowPoints.current = [];
    setPreview("");
  };

  return (
    <div
      ref={ref}
      className="absolute inset-0 z-30"
      style={{ cursor: "crosshair", touchAction: "none" }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onPointerLeave={finish}
      onDoubleClick={() => onExit?.()}
    >
      {preview && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          <path d={preview} fill={color} />
        </svg>
      )}
    </div>
  );
}
