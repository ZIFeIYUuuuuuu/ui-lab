"use client";

import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { FlowCanvasNodeData } from "@/lib/canvas/adapters";

export const FreedrawNode = memo(function FreedrawNode({ data, selected }: NodeProps) {
  const node = data as FlowCanvasNodeData;
  const meta = (node.metadata || {}) as { path?: string; color?: string };
  const width = Number(node.width || 10);
  const height = Number(node.height || 10);

  return (
    <div className={selected ? "rounded ring-1 ring-primary/50" : ""}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block", overflow: "visible" }}>
        <path d={meta.path || ""} fill={meta.color || "#111827"} />
      </svg>
    </div>
  );
});
