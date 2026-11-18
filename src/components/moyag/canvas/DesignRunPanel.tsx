"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Loader2,
  Workflow,
  XCircle,
} from "lucide-react";
import { authFetch } from "@/store/auth";
import { cn } from "@/lib/utils";
import type { DesignGraphProjection, DesignRunView } from "@/lib/canvas-agent/design-workflow";

interface DesignRunResponse {
  run: DesignRunView | null;
  projection: DesignGraphProjection | null;
}

const ACTIVE_STATUSES = new Set(["awaiting_confirmation", "confirmed", "executing", "awaiting_async"]);

const STATUS_LABEL: Record<string, string> = {
  awaiting_confirmation: "待确认",
  confirmed: "已确认",
  executing: "执行中",
  awaiting_async: "后台生成中",
  completed: "已完成",
  partial: "部分完成",
  failed: "失败",
  superseded: "已替换",
  pending: "等待",
  ready: "就绪",
  running: "执行中",
  done: "完成",
  skipped: "跳过",
  passed: "通过",
  review: "待复核",
};

function StepIcon({ status }: { status: string }) {
  if (status === "done" || status === "completed" || status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />;
  }
  if (status === "failed") return <XCircle className="size-3.5 shrink-0 text-destructive" />;
  if (status === "running" || status === "executing") {
    return <Loader2 className="size-3.5 shrink-0 animate-spin text-sky-500" />;
  }
  return <Circle className="size-3.5 shrink-0 text-muted-foreground/70" />;
}

export function DesignRunPanel({ canvasId }: { canvasId: string }) {
  const [data, setData] = useState<DesignRunResponse | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      try {
        const response = await authFetch(`/api/canvas/${encodeURIComponent(canvasId)}/design-run`, {
          cache: "no-store",
        });
        if (!response.ok) {
          if (!cancelled) timer = setTimeout(load, 5000);
          return;
        }
        const next = (await response.json()) as DesignRunResponse;
        if (cancelled) return;
        setData(next);
        const status = next.run?.status;
        if (status && ACTIVE_STATUSES.has(status)) {
          timer = setTimeout(load, 2000);
        } else {
          timer = setTimeout(load, 5000);
        }
      } catch {
        if (!cancelled) timer = setTimeout(load, 5000);
      }
    };

    void load();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [canvasId]);

  const run = data?.run;
  if (!run) return null;

  return (
    <section className="pointer-events-auto absolute right-4 top-4 z-40 hidden w-[320px] overflow-hidden rounded-lg border border-white/10 bg-[#202020]/95 text-white shadow-2xl backdrop-blur-md lg:block">
      <button
        type="button"
        className="flex h-11 w-full items-center gap-2 px-3 text-left"
        onClick={() => setCollapsed((value) => !value)}
        aria-expanded={!collapsed}
      >
        <Workflow className="size-4 text-sky-400" />
        <span className="min-w-0 flex-1 truncate text-xs font-semibold">设计工作流</span>
        <span className="rounded bg-white/8 px-1.5 py-0.5 text-[10px] text-white/70">
          {STATUS_LABEL[run.status] ?? run.status}
        </span>
        {collapsed ? <ChevronUp className="size-3.5 text-white/55" /> : <ChevronDown className="size-3.5 text-white/55" />}
      </button>

      {!collapsed && (
        <div className="max-h-[42vh] overflow-y-auto border-t border-white/8 px-3 py-2">
          {run.plan.subject && (
            <div className="mb-2 rounded-md border border-sky-400/20 bg-sky-400/8 px-2.5 py-2">
              <div className="flex items-center gap-1.5 text-[10px] text-sky-300">
                <span>商品主体</span>
                <span className="text-white/35">
                  {run.plan.subject.source === "reference_image"
                    ? "参考图锁定"
                    : run.plan.subject.source === "product_library"
                      ? "产品库"
                      : "文字定义"}
                </span>
              </div>
              <div className="mt-0.5 truncate text-[11px] font-medium text-white/90">
                {[run.plan.subject.name, run.plan.subject.category].filter(Boolean).join(" · ")}
              </div>
              {run.plan.subject.invariants.length > 0 && (
                <div className="mt-1 line-clamp-2 text-[10px] leading-4 text-white/48">
                  保持不变：{run.plan.subject.invariants.join("、")}
                </div>
              )}
            </div>
          )}
          <div className="space-y-0.5">
            {run.steps.map((step, index) => (
              <div key={step.id} className="relative flex min-h-8 items-start gap-2 py-1.5">
                {index < run.steps.length - 1 && (
                  <span className="absolute left-[6px] top-5 h-[calc(100%-4px)] w-px bg-white/10" />
                )}
                <span className="relative z-10 mt-0.5">
                  <StepIcon status={step.status} />
                </span>
                <span className="min-w-0 flex-1 truncate text-[11px] text-white/88">{step.title}</span>
                {step.attempts > 1 && (
                  <span className="shrink-0 text-[10px] text-amber-300">第 {step.attempts} 轮</span>
                )}
                <span className={cn("shrink-0 text-[10px]", step.status === "failed" ? "text-destructive" : "text-white/45")}>
                  {STATUS_LABEL[step.status] ?? step.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
