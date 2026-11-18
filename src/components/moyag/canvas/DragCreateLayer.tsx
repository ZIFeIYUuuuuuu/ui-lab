"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useReactFlow } from "@xyflow/react";

type Point = { x: number; y: number };

interface DragCreateLayerProps {
  onComplete: (start: Point, end: Point, dragged: boolean) => void;
}

const CLICK_THRESHOLD = 4;

export function DragCreateLayer({ onComplete }: DragCreateLayerProps) {
  const { screenToFlowPosition } = useReactFlow();
  const ref = useRef<HTMLDivElement>(null);
  const drawing = useRef(false);
  const startScreen = useRef<Point>({ x: 0, y: 0 });
  const startFlow = useRef<Point>({ x: 0, y: 0 });
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  const localPoint = (event: ReactPointerEvent): Point => {
    const rect = ref.current?.getBoundingClientRect();
    return { x: event.clientX - (rect?.left || 0), y: event.clientY - (rect?.top || 0) };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    drawing.current = true;
    startScreen.current = localPoint(event);
    startFlow.current = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
    setBox({ left: startScreen.current.x, top: startScreen.current.y, width: 0, height: 0 });
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drawing.current) return;
    const current = localPoint(event);
    setBox({
      left: Math.min(startScreen.current.x, current.x),
      top: Math.min(startScreen.current.y, current.y),
      width: Math.abs(current.x - startScreen.current.x),
      height: Math.abs(current.y - startScreen.current.y),
    });
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drawing.current) return;
    drawing.current = false;
    const current = localPoint(event);
    const dist = Math.hypot(current.x - startScreen.current.x, current.y - startScreen.current.y);
    const endFlow = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    setBox(null);
    onComplete(startFlow.current, endFlow, dist >= CLICK_THRESHOLD);
  };

  return (
    <div
      ref={ref}
      className="absolute inset-0 z-30"
      style={{ cursor: "crosshair", touchAction: "none" }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {box && (box.width > 0 || box.height > 0) && (
        <div
          className="pointer-events-none absolute rounded-sm border border-dashed border-primary bg-primary/10"
          style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
        />
      )}
    </div>
  );
}
