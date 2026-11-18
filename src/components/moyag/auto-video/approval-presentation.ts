import type { AgentExecutionApprovalRequest } from "@/lib/script-driven-editing/client";

export type ApprovalPresentation = Readonly<{
  title: string;
  description: string;
  actionLabel: string;
  budgetLabel: string | null;
}>;

const OPERATION_LABELS: Readonly<Record<string, string>> = Object.freeze({
  visual_inventory: "分析素材画面",
  candidate_selection: "筛选候选镜头",
  second_pass_analysis: "精确分析候选片段",
  script_matching: "匹配脚本与镜头",
  evidence: "核对脚本与素材证据",
  render: "生成最终成片",
});

export function formatUsdMinor(amountMinor: number): string {
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) return "费用待确认";
  return `$${(amountMinor / 100).toFixed(2)}`;
}

export function approvalPresentation(
  request: Pick<AgentExecutionApprovalRequest, "kind" | "operationType" | "requestedCallLimit" | "requestedAmountMinor">,
  options: Readonly<{ authorizeFinalRender?: boolean }> = {},
): ApprovalPresentation {
  const operation = request.operationType ? OPERATION_LABELS[request.operationType] || "继续智能剪辑" : "继续智能剪辑";
  const budgetLabel = request.requestedAmountMinor > 0
    ? `费用上限 ${formatUsdMinor(request.requestedAmountMinor)}`
    : null;
  const calls = request.requestedCallLimit > 0 ? `最多 ${request.requestedCallLimit} 次模型调用` : null;

  if (request.kind === "scope_budget") {
    return {
      title: `确认费用后${operation}`,
      description: [budgetLabel, calls, "实际费用按真实调用结算"].filter(Boolean).join(" · "),
      actionLabel: "确认费用",
      budgetLabel,
    };
  }
  if (request.kind === "preview_replace") {
    if (options.authorizeFinalRender) {
      return {
        title: "确认并生成成片",
        description: "确认后会使用这份剪辑预览并继续生成最终成片；模型与渲染费用按服务端请求结算，不再重复询问。",
        actionLabel: "确认并生成",
        budgetLabel: null,
      };
    }
    return {
      title: "使用新的剪辑预览",
      description: "确认后会更新当前时间线，但不会立即生成最终成片。",
      actionLabel: "使用预览",
      budgetLabel: null,
    };
  }
  if (request.kind === "final_render") {
    return {
      title: "生成最终成片",
      description: ["按当前已确认的时间线开始渲染", budgetLabel].filter(Boolean).join(" · "),
      actionLabel: "确认生成",
      budgetLabel,
    };
  }
  if (request.kind === "resume") {
    return {
      title: "继续上次的剪辑任务",
      description: ["从安全检查点继续，不会重复已完成的步骤", budgetLabel].filter(Boolean).join(" · "),
      actionLabel: "继续任务",
      budgetLabel,
    };
  }
  if (request.kind === "degradation") {
    return {
      title: "确认使用可用方案继续",
      description: "部分高级分析暂时不可用；确认后会保留现有结果并使用可用能力继续。",
      actionLabel: "确认继续",
      budgetLabel: null,
    };
  }
  return {
    title: "确认继续此步骤",
    description: [operation, budgetLabel, calls].filter(Boolean).join(" · "),
    actionLabel: "确认",
    budgetLabel,
  };
}
