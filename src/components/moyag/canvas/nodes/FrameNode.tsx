"use client";

import { memo, useEffect, useRef } from "react";
import { NodeResizer, type NodeProps } from "@xyflow/react";
import { Minimize2 } from "@/components/moyag/icons";
import type { FlowCanvasNodeData } from "@/lib/canvas/adapters";
import { useIsDropTarget } from "../dropTargetContext";
import { firstString } from "./common";

interface EditableNodeProps {
  onDataChange?: (id: string, patch: Partial<FlowCanvasNodeData>, options?: { commit?: boolean }) => void;
  /** 缩放起点。CanvasFlow 靠它和当前值比对,判断哪条边在动。 */
  onResizeStart?: (id: string, params: { x: number; y: number; width: number; height: number }) => void;
  /** 缩放结束。持久化尺寸由 CanvasFlow 从 store 读【吸附后】的值写一次。 */
  onResizeEnd?: (id: string) => void;
}

export const FrameNode = memo(function FrameNode({ id, data, selected, width: nodeW, height: nodeH, onDataChange, onResizeStart, onResizeEnd }: NodeProps & EditableNodeProps) {
  const node = data as FlowCanvasNodeData;
  const meta = (node.metadata || {}) as { label?: string };
  const label = firstString(meta.label, node.label) || "画板";
  const width = Number(nodeW ?? node.width ?? 400);
  const height = Number(nodeH ?? node.height ?? 300);
  const isDropTarget = useIsDropTarget(id);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current || document.activeElement === ref.current) return;
    if (ref.current.innerText !== label) ref.current.innerText = label;
  }, [label]);

  const commitLabel = () => {
    const nextLabel = ref.current?.innerText || "画板";
    onDataChange?.(
      id,
      {
        label: nextLabel,
        metadata: { ...meta, label: nextLabel },
      } as Partial<FlowCanvasNodeData>,
      { commit: true }
    );
  };

  return (
    <>
      <NodeResizer
        isVisible={selected}
        minWidth={120}
        minHeight={90}
        lineClassName="!border-primary/50"
        handleClassName="!h-2 !w-2 !rounded-sm !border-primary !bg-background"
        onResizeStart={(_, params) => onResizeStart?.(id, params)}
        // 拖动过程不再写 data:渲染读 store(nodeW/nodeH),吸附也发生在 store 那一侧。
        // 每帧写 data 会把未吸附的尺寸落进持久化镜像,存的和看到的不是一个。
        onResizeEnd={() => onResizeEnd?.(id)}
      />
      <div
        style={{ width, height, pointerEvents: "none" }}
        className={`rounded-lg border-2 bg-background/20 transition-colors ${isDropTarget ? "border-orange-400 bg-orange-100/30" : selected ? "border-primary" : "border-border"}`}
      />
      <div className="pointer-events-auto absolute -top-7 left-0 flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-[12px] font-medium text-muted-foreground shadow-sm">
        <span
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          onBlur={commitLabel}
          onMouseDown={(event) => {
            if (document.activeElement === ref.current) event.stopPropagation();
          }}
          className="nodrag min-w-6 outline-none"
          style={{ cursor: "text" }}
        />
        <button
          type="button"
          title="适应内容(缩到刚好包住画板里的元素)"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            window.dispatchEvent(new CustomEvent("moyag:fit-frame", { detail: { frameId: id } }));
          }}
          className="nodrag grid size-4 shrink-0 place-items-center rounded hover:bg-accent hover:text-foreground"
        >
          <Minimize2 className="size-3" />
        </button>
      </div>
    </>
  );
});
