import type { ModelingRouteDecision } from "@/lib/model3d/input-route";

const STATUS_LABEL: Record<ModelingRouteDecision["status"], string> = {
  ready: "可提交",
  guide: "需先转格式",
  planned: "规划中",
  unsupported: "不可用",
};

const STATUS_CLASS: Record<ModelingRouteDecision["status"], string> = {
  ready: "border-primary/30 bg-primary/5",
  guide: "border-[#C94E58]/35 bg-[#C94E58]/10",
  planned: "border-border bg-muted/35",
  unsupported: "border-destructive/30 bg-destructive/5",
};

const STATUS_TEXT_CLASS: Record<ModelingRouteDecision["status"], string> = {
  ready: "text-primary",
  guide: "text-[#C94E58]",
  planned: "text-muted-foreground",
  unsupported: "text-destructive",
};

/** 输入判型结果卡。纯展示,不产生任务,也不隐藏任何能力差异。 */
export function ModelingRouteCard({ decision }: { decision: ModelingRouteDecision }) {
  return (
    <section
      data-modeling-route={decision.id}
      data-modeling-route-status={decision.status}
      className={`space-y-2 rounded-lg border p-2.5 ${STATUS_CLASS[decision.status]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={`text-[10px] font-medium ${STATUS_TEXT_CLASS[decision.status]}`}>{decision.badge}</p>
          <p className="mt-0.5 text-[12px] font-semibold leading-4 text-foreground">{decision.title}</p>
        </div>
        <span className={`shrink-0 text-[10px] ${STATUS_TEXT_CLASS[decision.status]}`}>
          {STATUS_LABEL[decision.status]}
        </span>
      </div>

      <p className="text-[10px] leading-4 text-muted-foreground">{decision.summary}</p>

      {decision.chips.length ? (
        <div className="flex flex-wrap gap-1">
          {decision.chips.map((chip) => (
            <span key={chip} className="rounded border border-border/70 bg-background/70 px-1.5 py-0.5 text-[9px] text-muted-foreground">
              {chip}
            </span>
          ))}
        </div>
      ) : null}

      {decision.limitations.length ? (
        <p className="text-[10px] leading-4 text-muted-foreground">
          {decision.limitations.join(" · ")}
        </p>
      ) : null}
    </section>
  );
}
