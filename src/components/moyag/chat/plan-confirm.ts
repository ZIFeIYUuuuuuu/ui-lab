import { AGENT_HISTORY_LIMIT, confirmPromptForPlanText, isClarificationReply, mentionsPlanConfirmation } from "@/lib/canvas-agent/protocol";

export const PLAN_REGISTERED_STEP = "创意策略";
export const PLAN_EXECUTED_STEP = "方案执行完毕";

export function shouldOfferPlanConfirmation(input: {
  awaitingConfirmation: boolean;
  planRegisteredThisTurn: boolean;
  planExecutedThisTurn: boolean;
  assistantText: string;
  /** 本轮本来就是用户点击确认按钮发起的。确认轮不再用正文话术兜底重新武装门。 */
  confirmationTurn?: boolean;
}): boolean {
  if (input.planExecutedThisTurn) return false;
  // 补问轮与确认按钮互斥:即使服务端残留了旧的 awaitingConfirmation 标志，
  // 只要最后一条助手消息仍在要用户补料，就不能把「确认生成」按钮摆出来。
  if (isClarificationReply(input.assistantText)) return false;
  if (input.awaitingConfirmation || input.planRegisteredThisTurn) return true;
  if (input.confirmationTurn) return false;
  return mentionsPlanConfirmation(input.assistantText);
}

type HistoryMessage = {
  role?: unknown;
  kind?: unknown;
  step?: unknown;
  content?: unknown;
};

/**
 * 从服务端保存的对话历史恢复待确认方案。
 * 「创意策略」是 propose_plan 成功登记的权威证据；之后若出现「方案执行完毕」，
 * 则说明这份方案已经被消费，不能再恢复确认按钮。
 */
export function pendingPlanFromHistory(
  history: readonly unknown[],
  limit = AGENT_HISTORY_LIMIT
): string | null {
  const recent = history.slice(-limit);
  for (let index = recent.length - 1; index >= 0; index--) {
    const message = recent[index] as HistoryMessage | null;
    if (!message || typeof message !== "object" || message.kind !== "step") continue;
    if (message.step === PLAN_EXECUTED_STEP) return null;
    if (message.step !== PLAN_REGISTERED_STEP) continue;

    for (let replyIndex = recent.length - 1; replyIndex > index; replyIndex--) {
      const reply = recent[replyIndex] as HistoryMessage | null;
      if (!reply || typeof reply !== "object") continue;
      if (reply.kind === "step" || reply.role !== "assistant") continue;
      if (typeof reply.content === "string" && reply.content.trim()) {
        return confirmPromptForPlanText(reply.content);
      }
    }
    return confirmPromptForPlanText("");
  }
  return null;
}
