/**
 * 首页对话框 → 工作台的**一次性交接**(与视图/组件解耦的极小模块)。
 *
 * 带 `dest` 是关键:没有它,三个去处就得各存一份文字、各带一套 TTL,必然漂移,
 * 而且「发给 3D 入口的交接被画布吃掉」这种事只能靠调用方自觉。带上之后接口层面就不可能。
 *
 * 取即清(`take`)而不是 peek/clear 两步:StrictMode 会把 effect 跑两遍,
 * 第二遍拿到 null 就天然只发一次。
 *
 * TTL 兜的是「首页寄存后没抵达工作台」——弹了登录没登、或中途走开,
 * 下次手动打开某个工作台不得被灌入一句几小时前的话。
 */
import type { IntentDest } from "@/lib/intent/route-intent";

export type HandoffDest = IntentDest;

let pending: { dest: HandoffDest; text: string; at: number } | null = null;

const HANDOFF_TTL_MS = 3 * 60_000;

export function setWorkspaceHandoff(dest: HandoffDest, text: string): void {
  const trimmed = text.trim();
  // 空白寄存 = 撤销上一份:别让一份旧交接活过一次空提交
  pending = trimmed ? { dest, text: trimmed, at: Date.now() } : null;
}

/** 取即清。dest 对不上 → 返回 null 且**保留**(那份交接是给别人的,不许顺手丢掉)。 */
export function takeWorkspaceHandoff(dest: HandoffDest): string | null {
  if (!pending) return null;
  if (Date.now() - pending.at > HANDOFF_TTL_MS) {
    pending = null;
    return null;
  }
  if (pending.dest !== dest) return null;
  const { text } = pending;
  pending = null;
  return text;
}

/** 目标空着就交出去;非空则**取走并丢弃**(那份交接已经过时,留着只会下次打开时突然发出来)。 */
function consumeIfIdle(dest: HandoffDest, idle: boolean): string | null {
  const text = takeWorkspaceHandoff(dest);
  return idle ? text : null;
}

/*
 * ————————————————— 三条支路各自的消费口 —————————————————
 *
 * 为什么不是一个共用的 `consumeHandoffIfIdle(dest, idle)`:那个形状把「什么算 idle」
 * 留给调用方现算,结果剪辑中心那处直接写死了 `true`,规则漏在被测单元之外 ——
 * 测试测的是助手,生产走的是另一条路,两边都绿而功能是坏的(终审挖出来的)。
 * 规则住进具名函数之后,写死就不再可能,测试也终于测的是生产走的那条路。
 *
 * 🚩 三处共同的硬约束:**看不见就别取**。挂载 ≠ 可见 —— 本仓有两处独立证据:
 *    3D 右栏是 `hidden xl:flex`(窄屏 DOM 在、人看不见),剪辑中心两个模式常挂载、
 *    靠 `display:none` 切换。在这些地方消费掉交接 = 那句话被静默吃掉且不可恢复。
 *    所以不可见时**返回 null 且不取**,留着等它真的露面。
 */

/** 画布:历史落定之前先别动(还不知道空不空);已有对话则消费并作废。 */
export function nextCanvasSeed(input: { loadingHistory: boolean; conversationCount: number }): string | null {
  if (input.loadingHistory) return null;
  return consumeIfIdle("canvas", input.conversationCount === 0);
}

/** 3D:那一栏真的可见时才发。窄屏下它是 CSS 隐藏的,发进去用户看不到,切浮层还会连同在飞的 SSE 一起卸掉。 */
export function nextCadSeed(input: { visible: boolean; messageCount: number }): string | null {
  if (!input.visible) return null;
  return consumeIfIdle("model3d", input.messageCount === 0);
}

/**
 * 剪辑中心:自动剪辑那一格**正显示着**、且输入框还空着,才预填。
 *
 * 调用方拿到的只是一段文本,请**直接 setChatInput**:走 onChange 会顺带
 * `workflow.setScriptText()` 喂脚本编译管线,把一句意图当脚本拆成一堆垃圾镜头。
 * (这是约定,不是结构保证 —— 组件本来就握着 workflow,没有任何东西拦得住它乱用。
 *  早先注释吹成「结构性不可能」是不实的,已改。)
 */
export function nextCutPrefill(input: { visible: boolean; currentInput: string }): string | null {
  if (!input.visible) return null;
  return consumeIfIdle("video-studio", input.currentInput.trim() === "");
}
