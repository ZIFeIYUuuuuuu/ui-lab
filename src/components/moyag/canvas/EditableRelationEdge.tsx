"use client";

import { useEffect, useState } from "react";
import { BaseEdge, EdgeLabelRenderer, getBezierPath, useStore, type EdgeProps } from "@xyflow/react";
import { isEnterKey, isImeCompositionKey } from "@/lib/ime-composition";
import {
  MAX_FUSION_INPUTS,
  fusionEdgeContext,
  shouldRenderEdgeBadge,
  type FusionEdgeContextResult,
} from "@/lib/canvas/fusion";

function resolveLabel(data: Record<string, unknown> | undefined, label: unknown): string | null {
  const v = data?.label || label || data?.instruction || data?.relation_type;
  return typeof v === "string" && v ? v : null;
}

// 融合入边的取材段编号:与主脑喂图顺序同源。context 稳定就不重渲染——
// 用 useStore + 逐字段相等,避免裸 useNodes()/useEdges() 那种「任意节点拖一帧、全部边重渲染」。
function ctxEqual(a: FusionEdgeContextResult | null, b: FusionEdgeContextResult | null): boolean {
  if (a === null || b === null) return a === b;
  return a.ordinal === b.ordinal && a.duplicate === b.duplicate && a.role === b.role;
}

export default function EditableRelationEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  label,
  data,
}: EdgeProps) {
  const origin = typeof window !== "undefined" ? window.location.origin : undefined;
  const ctx = useStore((s) => fusionEdgeContext(id, s.edges, s.nodes, { origin }), ctxEqual);

  const resolved = resolveLabel(data as Record<string, unknown> | undefined, label);
  const isFusion = ctx !== null;
  // 融合入边的静止文本以 ctx.role 为唯一真相(不再走 resolveLabel,免得两条取值链分叉);普通边照旧。
  const restingText = isFusion ? ctx.role ?? "" : resolved ?? "";

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(restingText);
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  useEffect(() => {
    if (!editing) setDraft(restingText);
  }, [restingText, editing]);

  const commit = () => {
    const trimmed = draft.trim();
    setEditing(false);
    if (isFusion) {
      // 融合入边允许清空:空串 = 删标签、回到「添加说明」。handler 与 flowToCanvas 都认空串。
      setDraft(trimmed);
      window.dispatchEvent(
        new CustomEvent("moyag:edge-label-commit", { detail: { edgeId: id, label: trimmed } })
      );
      return;
    }
    // 普通边保持旧行为:空串回落旧值,只有非空才派发
    const nextLabel = trimmed || resolved || "";
    setDraft(nextLabel);
    if (nextLabel) {
      window.dispatchEvent(
        new CustomEvent("moyag:edge-label-commit", { detail: { edgeId: id, label: nextLabel } })
      );
    }
  };

  const badgeVisible = shouldRenderEdgeBadge({ resolvedLabel: resolved, ctx });
  if (!badgeVisible) {
    return <BaseEdge path={edgePath} markerEnd={markerEnd} className="stroke-[#E87D70]" />;
  }

  const editor = (
    <input
      value={draft}
      autoFocus
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (isEnterKey(e)) commit();
        // Esc 也是输入法关候选词的键,不加守卫会把用户刚打的字丢掉
        if (!isImeCompositionKey(e) && e.key === "Escape") {
          setDraft(restingText);
          setEditing(false);
        }
      }}
      className="w-56 rounded border border-[#C94E58]/30 px-1 py-0.5 text-[10px] outline-none dark:border-[#C94E58]/40 dark:bg-neutral-800 dark:text-[#E87D70]"
    />
  );

  // ---- 融合入边:编号徽章 + 取材标签 ----
  if (isFusion) {
    const ordinal = ctx.ordinal;
    const overCap = ordinal !== null && ordinal > MAX_FUSION_INPUTS;
    const badgeTitle = ctx.duplicate
      ? "此图已由更早的连线输入,本条不重复计数"
      : overCap
        ? `超出 ${MAX_FUSION_INPUTS} 张上限,此图不参与生成`
        : ctx.role
          ? ctx.role
          : "双击填写这张图要参考什么";
    return (
      <>
        <BaseEdge path={edgePath} markerEnd={markerEnd} className="stroke-[#E87D70]" />
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-auto absolute flex max-w-[260px] -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border border-[#C94E58]/30 bg-white/95 py-1 pl-1 pr-2 text-[10px] text-[#C94E58] shadow-sm backdrop-blur dark:border-[#C94E58]/40 dark:bg-neutral-900/95 dark:text-[#E87D70]"
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
            title={badgeTitle}
            onDoubleClick={() => setEditing(true)}
          >
            {ctx.duplicate ? (
              <span
                data-fusion-ordinal
                className="grid h-4 min-w-4 place-items-center rounded-full bg-neutral-200 px-1 text-[9px] font-medium text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400"
              >
                重复
              </span>
            ) : (
              <span
                data-fusion-ordinal
                className={`grid size-4 place-items-center rounded-full text-[9px] font-semibold text-white ${
                  overCap ? "bg-[#C94E58]" : "bg-[#C94E58]"
                }`}
              >
                {ordinal}
              </span>
            )}
            {editing ? (
              editor
            ) : overCap ? (
              <span className="text-[#C94E58] dark:text-[#E87D70]">不参与生成</span>
            ) : ctx.role ? (
              <button type="button" onClick={() => setEditing(true)} className="block max-w-[200px] truncate">
                {ctx.role}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="text-[#E87D70]/80 hover:text-[#E87D70] dark:text-[#E87D70]/80"
              >
                添加说明
              </button>
            )}
          </div>
        </EdgeLabelRenderer>
      </>
    );
  }

  // ---- 普通边 / agent 关系线:逐字保持旧行为 ----
  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} className="stroke-[#E87D70]" />
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan pointer-events-auto absolute max-w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C94E58]/30 bg-white/95 px-2 py-1 text-[10px] text-[#C94E58] shadow-sm backdrop-blur dark:border-[#C94E58]/40 dark:bg-neutral-900/95 dark:text-[#E87D70]"
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          title={draft}
          onDoubleClick={() => setEditing(true)}
        >
          {editing ? (
            editor
          ) : (
            <button type="button" onClick={() => setEditing(true)} className="block max-w-[240px] truncate">
              {draft}
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
