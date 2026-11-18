"use client";
import { memo, type KeyboardEvent, type MouseEvent } from "react";
import { Handle, Position, useConnection, useStore, type NodeProps } from "@xyflow/react";
import { Loader2, Play, Sparkles, X } from "@/components/moyag/icons";
import type { FlowCanvasNodeData } from "@/lib/canvas/adapters";
import { FUSION_ELEMENT_TYPE, collectFusionInputDetails, shouldHighlightAsFusionTarget } from "@/lib/canvas/fusion";
import { isPlainEnterSubmit } from "@/lib/ime-composition";
import { useFusionStatus } from "../fusionStatusContext";

/** 融合出图预估价:对齐 credits.ts 的 CREDIT_COST.image 默认值(env 可调价,真实扣费以生成回执为准)。 */
const FUSION_RUN_CREDITS = 10;

interface ConnectionPromptNodeProps extends NodeProps {
  onPromptChange?: (nodeId: string, patch: Record<string, unknown>) => void;
  onRun?: (nodeId: string) => void;
  onRemove?: (nodeId: string) => void;
}

// 连线互动指令节点(connection-label):挂在图片连线中间,收多张输入图+文字指令,出融合图。
export const ConnectionPromptNode = memo(function ConnectionPromptNode({
  id,
  data,
  selected,
  onPromptChange,
  onRun,
  onRemove,
}: ConnectionPromptNodeProps) {
  const node = data as FlowCanvasNodeData;
  const meta = (node.metadata || {}) as Record<string, unknown>;
  const prompt = typeof meta.prompt === "string" ? meta.prompt : "";
  const { runningId, errorById } = useFusionStatus();
  const running = runningId === id;
  const error = errorById[id];

  // 有效输入数与运行清单同源:走 collectFusionInputDetails(去重+地址闸),不再自己数一套(第三套 walker)
  const origin = typeof window !== "undefined" ? window.location.origin : undefined;
  const inputCount = useStore((s) => collectFusionInputDetails(id, s.edges, s.nodes, { origin }).length, (a, b) => a === b);
  // 拖线中且起点是图片时,本融合节点是合法追加输入的落点 → 高亮
  const highlight = useConnection((c) =>
    c.inProgress && c.fromNode
      ? shouldHighlightAsFusionTarget({ fromNodeId: c.fromNode.id, fromData: c.fromNode.data, selfId: id, selfType: FUSION_ELEMENT_TYPE })
      : false
  );

  const canRun = !runningId && !!prompt.trim() && inputCount >= 1;

  const handleTextKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isPlainEnterSubmit(event)) {
      event.preventDefault();
      if (canRun) onRun?.(id);
    }
  };
  const stopMouseDown = (event: MouseEvent) => event.stopPropagation();

  return (
    <div
      data-fusion-node
      className={`group overflow-hidden rounded-xl border bg-card shadow-md transition-shadow ${
        highlight
          ? "border-primary ring-2 ring-primary/50"
          : selected
            ? "border-primary ring-2 ring-primary/30"
            : "border-border"
      }`}
      style={{ width: node.width, minHeight: node.height }}
    >
      {/* 与 AssetNode 同规:锚点走 inline style 放大常显(避开 Tailwind v4 translate/RF transform 冲突)。
          className 保留 !-left-1.5 供几何契约测试锚定。 */}
      <Handle
        type="target"
        position={Position.Left}
        className="!-left-1.5 transition-transform hover:!scale-110"
        style={{
          width: 15,
          height: 15,
          background: "#C94E58",
          border: "2px solid #fff",
          borderRadius: "9999px",
          // !-left-1.5 = left:-6px;+6px 抵消后骑在左边缘中点
          transform: "translate(calc(-50% + 6px), -50%)",
          boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
          zIndex: 30,
          opacity: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span data-anchor-plus className="pointer-events-none text-[9px] font-bold leading-none text-white">
          +
        </span>
      </Handle>
      <div className="flex h-8 items-center justify-between border-b border-border/60 px-3">
        <div className="flex items-center gap-1.5 text-[11px] font-medium">
                    连线互动
        </div>
        <div className="flex items-center gap-1.5">
          <span data-fusion-input-count className="rounded bg-muted px-1.5 py-0.5 text-[9px] text-muted-foreground">
            {inputCount} 图输入
          </span>
          <button
            type="button"
            title="删除节点"
            aria-label="删除节点"
            onMouseDown={stopMouseDown}
            onClick={(event) => {
              event.stopPropagation();
              onRemove?.(id);
            }}
            className="grid size-5 place-items-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="size-3" />
          </button>
        </div>
      </div>
      <div className="p-2">
        <textarea
          data-fusion-prompt
          value={prompt}
          placeholder="输入指令,如:把图1的服装穿到图2的模特身上"
          onChange={(event) => onPromptChange?.(id, { prompt: event.target.value })}
          onKeyDown={handleTextKeyDown}
          onMouseDown={stopMouseDown}
          disabled={running}
          className="nodrag nowheel h-[52px] w-full resize-none rounded-md border border-border bg-background px-2 py-1.5 text-[11px] leading-snug outline-none placeholder:text-muted-foreground/60 focus:border-primary/60 disabled:opacity-60"
        />
        {error && (
          <div className="mt-1 truncate text-[10px] text-destructive" title={error}>
            {error}
          </div>
        )}
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-[9px] text-muted-foreground">Enter 生成 · Shift+Enter 换行</span>
          <button
            data-fusion-run
            type="button"
            disabled={!canRun}
            onMouseDown={stopMouseDown}
            onClick={(event) => {
              event.stopPropagation();
              onRun?.(id);
            }}
            className="flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {running ? <Loader2 className="size-3 animate-spin" /> : <Play className="size-3" />}
            {running ? "生成中…" : `生成 · ${FUSION_RUN_CREDITS}积分`}
          </button>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!-right-1.5 transition-transform hover:!scale-110"
        style={{
          width: 15,
          height: 15,
          background: "#C94E58",
          border: "2px solid #fff",
          borderRadius: "9999px",
          // !-right-1.5 = right:-6px;-6px 抵消后骑在右边缘中点
          transform: "translate(calc(50% - 6px), -50%)",
          boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
          zIndex: 30,
          opacity: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span data-anchor-plus className="pointer-events-none text-[9px] font-bold leading-none text-white">
          +
        </span>
      </Handle>
    </div>
  );
});
