import type { CanvasChatPanelMessage } from "./MessageRenderer";

export interface ChatRound {
  user: CanvasChatPanelMessage | null;
  steps: CanvasChatPanelMessage[];
  finals: CanvasChatPanelMessage[];
}

/** 等待类进度步的标签特征(后端 run-turn 每 60s 报一条「🎬 视频生成中」) */
const WAIT_STEP_MARK = "视频生成中";

/**
 * 等待进度是"状态"不是"事件":连续同标签的等待步渲染时只留最新一条,
 * 思考链不再堆「已等待 61s/122s/…」流水账。只折叠连续段——
 * 同一轮先后生成两个视频时,各自的等待段各保留一条。
 */
export function collapseWaitSteps(steps: CanvasChatPanelMessage[]): CanvasChatPanelMessage[] {
  const collapsed: CanvasChatPanelMessage[] = [];
  for (const step of steps) {
    const prev = collapsed[collapsed.length - 1];
    if (prev && prev.step === step.step && (step.step || "").includes(WAIT_STEP_MARK)) {
      collapsed[collapsed.length - 1] = step;
    } else {
      collapsed.push(step);
    }
  }
  return collapsed;
}

/**
 * 把平铺消息流按"用户消息开新轮"分组;轮内 kind==="step" 的进思考链折叠,其余是正文。
 * 开头缺 user 的历史消息归入首轮(user 为 null),保证渲染不丢消息。
 */
export function groupMessagesIntoRounds(messages: CanvasChatPanelMessage[]): ChatRound[] {
  const rounds: ChatRound[] = [];
  let current: ChatRound | null = null;

  for (const message of messages) {
    if (message.role === "user") {
      current = { user: message, steps: [], finals: [] };
      rounds.push(current);
      continue;
    }
    if (!current) {
      current = { user: null, steps: [], finals: [] };
      rounds.push(current);
    }
    if (message.kind === "step") current.steps.push(message);
    else current.finals.push(message);
  }

  return rounds;
}
