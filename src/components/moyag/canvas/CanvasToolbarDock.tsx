"use client";

import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { clampPosition, parseStoredPosition } from "@/lib/canvas/toolbar-position";
import { CanvasToolbar } from "./CanvasToolbar";

interface CanvasToolbarDockProps {
  activeTool: string;
  onTool: (action: string) => void;
}

const STORAGE_KEY = "moyag:canvas-toolbar-pos";

function loadPosition(): { x: number; y: number } | null {
  if (typeof window === "undefined") return null;
  try {
    return parseStoredPosition(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function CanvasToolbarDock({ activeTool, onTool }: CanvasToolbarDockProps) {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(() => loadPosition());
  const wrapRef = useRef<HTMLDivElement>(null);
  const grabOffset = useRef<{ x: number; y: number } | null>(null);

  const clamp = useCallback((x: number, y: number) => {
    const wrap = wrapRef.current;
    const parent = wrap?.parentElement;
    if (!wrap || !parent) return { x, y };
    return clampPosition({ x, y }, { maxX: parent.clientWidth - wrap.offsetWidth, maxY: parent.clientHeight - wrap.offsetHeight });
  }, []);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if ((event.target as HTMLElement).closest("button, input, textarea, a, select")) return;
      const wrap = wrapRef.current;
      const parent = wrap?.parentElement;
      if (!wrap || !parent) return;
      const wrapRect = wrap.getBoundingClientRect();
      const parentRect = parent.getBoundingClientRect();
      grabOffset.current = { x: event.clientX - wrapRect.left, y: event.clientY - wrapRect.top };
      if (!position) setPosition(clamp(wrapRect.left - parentRect.left, wrapRect.top - parentRect.top));
      event.currentTarget.setPointerCapture(event.pointerId);
      event.preventDefault();
    },
    [clamp, position]
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!grabOffset.current) return;
      const parent = wrapRef.current?.parentElement;
      if (!parent) return;
      const parentRect = parent.getBoundingClientRect();
      setPosition(clamp(event.clientX - parentRect.left - grabOffset.current.x, event.clientY - parentRect.top - grabOffset.current.y));
    },
    [clamp]
  );

  const endDrag = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (!grabOffset.current) return;
    grabOffset.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // pointer capture may already be released by the browser
    }
    setPosition((current) => {
      if (current) {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
        } catch {
          // ignore storage failures
        }
      }
      return current;
    });
  }, []);

  // 存储坐标是过去视口下的提示,当前容器才是权威:挂载即夹回界内(否则大窗口时代拖出的
  // 坐标会把工具栏定位到 overflow-hidden 容器外,凭空消失且刷新不自愈),此后容器/工具栏
  // 每次变尺寸(窗口缩放/面板重排)再夹一次。layout effect=paint 前夹,部分越界的恢复不闪跳。
  // 容器 0 尺寸(隐藏/未布局)不是约束,跳过不夹——否则会把坐标错钉到 (0,0) 且丢掉原位。
  // 夹取结果不写回存储:窗口恢复原尺寸时原位复原。
  useLayoutEffect(() => {
    const reclamp = () => {
      const parent = wrapRef.current?.parentElement;
      if (!parent || parent.clientWidth === 0 || parent.clientHeight === 0) return;
      setPosition((current) => {
        if (!current) return current;
        const next = clamp(current.x, current.y);
        return next.x === current.x && next.y === current.y ? current : next;
      });
    };
    reclamp();
    const wrap = wrapRef.current;
    const parent = wrap?.parentElement;
    if (!wrap || !parent || typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", reclamp);
      return () => window.removeEventListener("resize", reclamp);
    }
    const observer = new ResizeObserver(reclamp);
    observer.observe(parent);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [clamp]);

  const style: CSSProperties = position
    ? { position: "absolute", left: position.x, top: position.y, zIndex: 35 }
    : { position: "absolute", left: "50%", bottom: 16, transform: "translateX(-50%)", zIndex: 35 };

  return (
    <div
      ref={wrapRef}
      data-canvas-toolbar-dock
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className="cursor-grab touch-none active:cursor-grabbing"
    >
      <CanvasToolbar activeTool={activeTool} onTool={onTool} />
    </div>
  );
}
