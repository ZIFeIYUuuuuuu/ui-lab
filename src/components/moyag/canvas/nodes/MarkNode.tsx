"use client";

import { memo, useEffect, useRef } from "react";
import { Hash } from "@/components/moyag/icons";
import type { NodeProps } from "@xyflow/react";
import type { FlowCanvasNodeData } from "@/lib/canvas/adapters";
import { firstString } from "./common";

interface EditableNodeProps {
  onDataChange?: (id: string, patch: Partial<FlowCanvasNodeData>, options?: { commit?: boolean }) => void;
}

// 文字批注气泡(空白处点放)。视觉与编号标记同族:蓝色圆徽(对齐 Lovart,弃用旧橙色定位针);
// 图片上的编号标记徽标见 AssetNode(metadata.markNumber)。
export const MarkNode = memo(function MarkNode({ id, data, selected, onDataChange }: NodeProps & EditableNodeProps) {
  const node = data as FlowCanvasNodeData;
  const meta = (node.metadata || {}) as { label?: string };
  const label = firstString(meta.label, node.label) || "批注";
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || document.activeElement === ref.current) return;
    if (ref.current.innerText !== label) ref.current.innerText = label;
  }, [label]);

  const commitLabel = () => {
    const nextLabel = ref.current?.innerText || "批注";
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
    <div className="flex items-center gap-1.5">
      <span className={`grid size-7 shrink-0 place-items-center rounded-full bg-[#C94E58] text-white shadow-md ring-2 ${selected ? "ring-[#E87D70]" : "ring-white"}`}>
        <Hash className="size-4" />
      </span>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        onBlur={commitLabel}
        onMouseDown={(event) => {
          if (document.activeElement === ref.current) event.stopPropagation();
        }}
        className="nodrag max-w-[220px] whitespace-pre-wrap break-words rounded-md border border-border bg-card px-2 py-1 text-[12px] text-card-foreground shadow-sm outline-none focus:border-[#E87D70]"
        style={{ cursor: "text" }}
      />
    </div>
  );
});
