"use client";
import { memo, useEffect, useState } from "react";
import { AlertTriangle } from "@/components/moyag/icons";
import { ThinkingOrb } from "@/components/moyag/fx/ThinkingOrb";
import type { NodeProps } from "@xyflow/react";

// 生成占位块(ghost tile):在飞视频任务的**派生视图**,由 CanvasFlow 的视频收编 sweep
// 按任务行状态增删改,自身不产生任何持久化(flowToCanvas 按 type==="generating" 过滤)。
// 状态语义:submitting=行已建供应商未接单;rendering=providerTaskId 已写;failed=终态失败未确认。
//
// ⚠️本组件**不做任何判断**:ETA 报几分钟、失败标题怎么写,全部由 video-reconcile 里的纯函数
// (ghostEtaMinutes / failedGhostText)定夺并有单测钉着。组件层在本仓没有测试,
// 把"该说什么"留在这里等于让没人看着的代码去替产品做决定。

export type GhostState = "submitting" | "rendering" | "failed";

export interface GeneratingNodeData {
  type: "generating";
  width: number;
  height: number;
  taskId: string;
  ghostState: GhostState;
  /** 口播任务(kling-avatar / bailian-liveportrait):文案与 ETA 口径不同于普通生视频。 */
  narration: boolean;
  /** 软 ETA(分钟)。缺省=这次拿不到可信的预计值,**不报数**,只显示已用时。 */
  etaMin?: number;
  /** 任务行创建时刻(ISO),已用时从这里起算。 */
  createdAt?: string;
  errorMessage?: string | null;
  /** 失败标签的标题(已按账本核实过要不要提退款)。缺省时回落纯「生成失败」。 */
  failedText?: string;
  label?: string;
  [key: string]: unknown;
}

/** 软 ETA 没到就按比例走,封顶 90%——进度条只许「在动」,不许撒谎报 100%。 */
function progressPercent(elapsedMin: number, etaMin: number): number {
  return Math.min(90, Math.max(6, Math.round((elapsedMin / etaMin) * 100)));
}

export const GeneratingNode = memo(function GeneratingNode({
  id,
  data,
  selected,
  onDismiss,
}: NodeProps & { onDismiss?: (taskId: string, nodeId: string) => void }) {
  const node = data as unknown as GeneratingNodeData;
  const w = Number(node.width || 300);
  const h = Number(node.height || 225);
  const createdMs = node.createdAt ? Date.parse(node.createdAt) : NaN;

  // 30s 心跳只为「已进行 X 分钟」换数;分钟粒度显示,不做秒级倒计时(软 ETA 不许诺精度)
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const elapsedMin = Number.isFinite(createdMs) ? Math.max(0, Math.floor((nowMs - createdMs) / 60_000)) : 0;

  if (node.ghostState === "failed") {
    const reason = String(node.errorMessage || "").slice(0, 40);
    return (
      <div
        style={{ width: w, minHeight: 56 }}
        className={`flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 ${selected ? "ring-2 ring-destructive/40" : ""}`}
      >
        <AlertTriangle className="size-4 shrink-0 text-destructive" />
        <div className="min-w-0 flex-1">
          <div className="text-[12px] font-medium text-destructive">{node.failedText || "生成失败"}</div>
          {reason ? <div className="truncate text-[11px] text-muted-foreground">{reason}</div> : null}
        </div>
        <button
          type="button"
          className="nodrag shrink-0 rounded-md border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-muted"
          onClick={() => onDismiss?.(node.taskId, String(id))}
        >
          关闭
        </button>
      </div>
    );
  }

  const submitting = node.ghostState === "submitting";
  // 等待态标题走英文流光(全站加载文案统一英文,与思考球配套);语义映射保持原四态
  const title = node.narration
    ? submitting
      ? "Composing…"
      : "Rendering…"
    : submitting
      ? "Submitting…"
      : "Generating…";
  // 报不出可信的预计值就只报已用时。写死一个「通常 1-3 分钟」在慢通道上就是骗人 ——
  // 一个更精确的谎比沉默更糟。
  const etaLine = node.etaMin
    ? elapsedMin > node.etaMin
      ? `比预计久一些,仍在渲染 · 已进行 ${elapsedMin} 分钟`
      : `预计约 ${node.etaMin} 分钟 · 已进行 ${elapsedMin} 分钟`
    : `已进行 ${elapsedMin} 分钟`;

  return (
    <div
      style={{ width: w, height: h }}
      className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-card/80 px-4 text-center ${selected ? "border-primary/60 ring-2 ring-primary/30" : "border-border"}`}
    >
      <ThinkingOrb size={36} />
      <div className="t-shimmer text-[13px] font-medium" data-text={title}>{title}</div>
      <div className="text-[11px] text-muted-foreground">{etaLine}</div>
      <div className="h-1 w-3/4 overflow-hidden rounded-full bg-muted">
        {node.etaMin ? (
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-700"
            style={{ width: `${progressPercent(elapsedMin, node.etaMin)}%` }}
          />
        ) : (
          // 没有 ETA 就没有百分比可言:整条脉动 = 「在跑」,不冒充进度
          <div className="h-full w-full animate-pulse rounded-full bg-primary/40" />
        )}
      </div>
      <div className="text-[11px] text-muted-foreground/70">可关闭页面,后台继续,完成自动落画布</div>
    </div>
  );
});
