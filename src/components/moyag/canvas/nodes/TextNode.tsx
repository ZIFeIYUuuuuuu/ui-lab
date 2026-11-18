"use client";
import { memo, useEffect, useRef } from "react";
import type { NodeProps } from "@xyflow/react";
import type { FlowCanvasNodeData } from "@/lib/canvas/adapters";
import { firstString } from "./common";

interface EditableNodeProps {
  onDataChange?: (id: string, patch: Partial<FlowCanvasNodeData>, options?: { commit?: boolean }) => void;
}

// 文字节点:contentEditable 非受控,避免输入时 React 重渲染打断光标。
export const TextNode = memo(function TextNode({ id, data, selected, onDataChange }: NodeProps & EditableNodeProps) {
  const node = data as FlowCanvasNodeData;
  const meta = (node.metadata || {}) as {
    fontSize?: number;
    color?: string;
    align?: "left" | "center" | "right";
    weight?: number;
    fontFamily?: string;
    label?: string;
  };
  const text = firstString(node.content, node.label, meta.label) || "";
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || document.activeElement === ref.current) return;
    if (ref.current.innerText !== text) ref.current.innerText = text;
  }, [text]);

  const commit = () => {
    const nextText = ref.current?.innerText ?? "";
    onDataChange?.(
      id,
      {
        content: nextText,
        label: nextText,
        metadata: { ...meta, label: nextText },
      } as Partial<FlowCanvasNodeData>,
      { commit: true }
    );
  };

  return (
    <div className={`rounded ${selected ? "ring-2 ring-primary/50" : ""}`} style={{ minWidth: 48, width: node.width }}>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        data-text-placeholder="输入文字"
        onBlur={commit}
        onDoubleClick={() => ref.current?.focus()}
        onMouseDown={(event) => {
          if (document.activeElement === ref.current) event.stopPropagation();
        }}
        className="nodrag whitespace-pre-wrap break-words outline-none"
        style={{
          fontSize: Number(meta.fontSize || 18),
          color: meta.color || "inherit",
          textAlign: meta.align || "left",
          fontWeight: meta.weight || 400,
          fontFamily: meta.fontFamily || "inherit",
          padding: "2px 4px",
          lineHeight: 1.4,
          cursor: "text",
        }}
      />
    </div>
  );
});
