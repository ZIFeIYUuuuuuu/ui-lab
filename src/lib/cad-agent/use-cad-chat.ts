"use client";

/**
 * 「3D入口」参数化 CAD 线的 SSE 客户端 —— `POST /api/cad/agent` 的浏览器侧对手方。
 *
 * 为什么把逻辑全部摊在 React 之外(`pushSseChunk` / `reduceCadChat` / `createCadChatController`),
 * 只留 `useCadChat` 一层十几行的胶水:
 *
 *  · 本仓库**没有** jsdom / happy-dom / @testing-library,vitest 全局 `environment: "node"`
 *    (见 modern-video-studio.acceptance.test.ts 头注里那个已知缺口)。逻辑一旦写进组件的
 *    事件回调,眼下**没有任何测试兜得住它** —— 只剩源码 grep,而 grep 会替一个坏掉的功能站岗。
 *    所以判据落在纯函数上:分帧、归约、忙锁全都能在 node 里逐条跑真。
 *  · 顺带得到一条真规矩:状态转移是纯的,`useCadChat` 只负责把它塞进 `useState`。
 *
 * 三条本文件独有的纪律:
 *  ① **分帧只认 `\n\n`,不认 chunk 边界。** 网络给的分片与 SSE 的事件边界毫无关系,一个
 *     `data:` 的 JSON 被劈成两半是常态而不是异常。按 chunk 解析 = 高频丢帧,而且丢得很安静。
 *  ② **error 绝不清空正文。** 半截回复比空白面板有用,用户至少知道 AI 在往哪个方向想。
 *  ③ **busy 必须在所有出口归假。** 网络断、代理掐流、没有 done 就 EOF —— 任何一条漏掉,
 *     输入框就永久锁死,而用户看到的现象是「这个产品坏了」,不是「这一轮失败了」。
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { authFetch } from "@/store/auth";
import { MODEL3D_DEV_GATE, MODEL3D_DEV_NOTICE } from "@/lib/model3d/dev-gate";
import type { CadChatTurn } from "./store";
import type { CadBuildFailureDetail } from "./run-turn";

/** 视图消息 = 段 B 的 `CadChatTurn` + 一个纯客户端的瞬时状态位(落库的那份没有 status)。 */
export type CadChatMessage = CadChatTurn & {
  status?: "sending" | "streaming" | "error";
  failure?: CadBuildFailureDetail;
};

export interface CadChatState {
  messages: CadChatMessage[];
  /** 有请求在飞。输入框与发送键据此禁用。 */
  busy: boolean;
  /** 服务端在 done 里说的:有一份等着用户点头的方案。确认门的唯一真相源。 */
  awaitingConfirmation: boolean;
  /** 本轮的人话错误。与 messages 并存 —— 它不替换正文(见头注 ②)。 */
  error: string | null;
  /** 本轮出件的模型 id,工作台据此刷新清单。 */
  builtModelIds: string[];
  /** 本地消息 id 计数器。用它而不是随机数:纯函数要可复现。 */
  seq: number;
}

export function emptyCadChatState(): CadChatState {
  return { messages: [], busy: false, awaitingConfirmation: false, error: null, builtModelIds: [], seq: 0 };
}

const STREAM_CUT = "连接中断,这一轮可能没说完。可以再发一次。";
const GENERIC_ERROR = "这一轮没能完成,请稍后再试。";

// ————————————————————————————————— SSE 分帧 —————————————————————————————————

export interface SseFrame {
  event: string;
  data: string;
}

/**
 * 把一片网络数据并进缓冲区,吐出其中**完整**的帧,剩下的半截原样留在 buffer 里(见头注 ①)。
 *
 * 末尾落单的 `\r` 要留到下一片再判:`\r\n` 被切在正中间时,提前把它规范化成 `\n` 会与
 * 下一片开头的 `\n` 拼成一个假的 `\n\n`,凭空劈出一个帧边界。
 */
export function pushSseChunk(buffer: string, chunk: string): { buffer: string; frames: SseFrame[] } {
  let raw = buffer + chunk;
  let hold = "";
  if (raw.endsWith("\r")) {
    hold = "\r";
    raw = raw.slice(0, -1);
  }
  let rest = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  const frames: SseFrame[] = [];
  let cut = rest.indexOf("\n\n");
  while (cut >= 0) {
    const frame = parseSseBlock(rest.slice(0, cut));
    if (frame) frames.push(frame);
    rest = rest.slice(cut + 2);
    cut = rest.indexOf("\n\n");
  }
  return { buffer: rest + hold, frames };
}

/**
 * 流结束时把缓冲区里的残帧交付。服务端总是用 `\n\n` 收尾,但连接在最后一个空行**之前**
 * 断掉是真会发生的;不 flush 就等于把最后一个事件(常常正是 done)默默吃掉。
 */
export function flushSseBuffer(buffer: string): SseFrame[] {
  const frame = parseSseBlock(buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n"));
  return frame ? [frame] : [];
}

function parseSseBlock(block: string): SseFrame | null {
  let event = "";
  let data = "";
  for (const line of block.split("\n")) {
    if (!line || line.startsWith(":")) continue; // 空行与心跳注释
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) data += (data ? "\n" : "") + line.slice(5).trimStart();
  }
  if (!event || !data) return null;
  return { event, data };
}

// ————————————————————————————————— 事件解码 —————————————————————————————————

export type CadChatEvent =
  | { type: "step"; step: string; detail: string; cadModelId?: string; failure?: CadBuildFailureDetail }
  | { type: "text"; content: string }
  | { type: "asset"; cadModelId: string }
  | { type: "done"; awaitingConfirmation: boolean }
  | { type: "error"; error: string };

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function failureOf(value: unknown): CadBuildFailureDetail | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  const cadModelId = str(record.cadModelId);
  const errorMessage = str(record.errorMessage);
  const failureCode = record.failureCode;
  if (!cadModelId || !errorMessage) return undefined;
  if (failureCode !== null && failureCode !== "busy" && failureCode !== "kernel" && failureCode !== "internal") {
    return undefined;
  }
  const parameters =
    record.parameters && typeof record.parameters === "object" && !Array.isArray(record.parameters)
      ? (record.parameters as CadBuildFailureDetail["parameters"])
      : {};
  const featureId = str(record.featureId);
  return { cadModelId, failureCode, errorMessage, parameters, ...(featureId ? { featureId } : {}) };
}

/** 认不出来的一律返回 null 并被忽略 —— 一帧坏数据不该把整条流打死。 */
export function decodeCadEvent(frame: SseFrame): CadChatEvent | null {
  let payload: Record<string, unknown>;
  try {
    const parsed = JSON.parse(frame.data) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    payload = parsed as Record<string, unknown>;
  } catch {
    return null;
  }

  switch (frame.event) {
    case "step": {
      const step = str(payload.step);
      if (!step) return null;
      const cadModelId = str(payload.cadModelId);
      const failure = failureOf(payload.failure);
      return {
        type: "step",
        step,
        detail: str(payload.detail),
        ...(cadModelId ? { cadModelId } : {}),
        ...(failure ? { failure } : {}),
      };
    }
    case "text": {
      const content = str(payload.content);
      return content ? { type: "text", content } : null;
    }
    case "asset": {
      const cadModelId = str(payload.cadModelId);
      return cadModelId ? { type: "asset", cadModelId } : null;
    }
    case "done":
      // 缺字段按**安全的那一档**兜底:凭空武装一个确认门,用户下一句「确认」就要花钱。
      return { type: "done", awaitingConfirmation: payload.awaitingConfirmation === true };
    case "error":
      return { type: "error", error: str(payload.error) || GENERIC_ERROR };
    default:
      return null;
  }
}

// ————————————————————————————————— 状态归约 —————————————————————————————————

function newMessage(state: CadChatState, turn: Omit<CadChatMessage, "id" | "createdAt">): CadChatMessage {
  return { ...turn, id: `local-${state.seq}`, createdAt: new Date().toISOString() };
}

/** 倒着找当前正在流的那条正文气泡。倒找而不是取末位:step 会插在它后面。 */
function streamingIndex(messages: CadChatMessage[]): number {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (m.role === "assistant" && m.kind === "text" && m.status === "streaming") return i;
  }
  return -1;
}

/** 纯归约:绝不改传入的 state(改了 React 认不出变化,界面会停在上一帧)。 */
export function reduceCadChat(state: CadChatState, event: CadChatEvent): CadChatState {
  switch (event.type) {
    case "step": {
      const message = newMessage(state, {
        role: "assistant",
        kind: "step",
        step: event.step,
        content: event.detail,
        ...(event.cadModelId ? { cadModelId: event.cadModelId } : {}),
        ...(event.failure ? { failure: event.failure } : {}),
      });
      return { ...state, messages: [...state.messages, message], seq: state.seq + 1 };
    }
    case "text": {
      const at = streamingIndex(state.messages);
      if (at < 0) {
        const message = newMessage(state, { role: "assistant", kind: "text", content: event.content, status: "streaming" });
        return { ...state, messages: [...state.messages, message], seq: state.seq + 1 };
      }
      const messages = state.messages.slice();
      messages[at] = { ...messages[at], content: messages[at].content + event.content };
      return { ...state, messages };
    }
    case "asset": {
      if (state.builtModelIds.includes(event.cadModelId)) return state;
      return { ...state, builtModelIds: [...state.builtModelIds, event.cadModelId] };
    }
    // ⚠️`busy` **不归本归约器管**,done/error 都不碰它。它是「请求还在不在飞」的属性,
    // 属于控制器的生命周期,不属于事件流:让两处都能关它,就有了两条各自独立、
    // 各自可能被漏掉的解锁路径,而漏掉的那条的现象是「输入框永久锁死」。一处开、一处关。
    case "done": {
      return { ...state, messages: settleStreaming(state.messages), awaitingConfirmation: event.awaitingConfirmation };
    }
    case "error": {
      const at = streamingIndex(state.messages);
      // 已经来过正文:只给它盖个错误戳,一个字都不删(见头注 ②)。
      if (at >= 0) {
        const messages = state.messages.slice();
        messages[at] = { ...messages[at], status: "error" };
        return { ...state, messages, error: event.error };
      }
      // 一个字都没来:错误本身进气泡,否则用户面对的是一块空白面板。
      const message = newMessage(state, { role: "assistant", kind: "text", content: event.error, status: "error" });
      return { ...state, messages: [...state.messages, message], error: event.error, seq: state.seq + 1 };
    }
    default:
      return state;
  }
}

/** 收流:把 `streaming` 标志摘掉(这条气泡从此是一条普通的历史消息)。 */
function settleStreaming(messages: CadChatMessage[]): CadChatMessage[] {
  const at = streamingIndex(messages);
  if (at < 0) return messages;
  const next = messages.slice();
  const { status: _streaming, ...settled } = next[at];
  next[at] = settled;
  return next;
}

// ————————————————————————————————— 控制器 —————————————————————————————————

export interface CadChatController {
  getState(): CadChatState;
  send(text: string): Promise<void>;
  /** 卸载时中止在飞请求,别让回调打到一个已经不在的组件上。 */
  dispose(): void;
}

export interface CadChatControllerOptions {
  projectId: string;
  fetchImpl?: typeof fetch;
  onState?: (state: CadChatState) => void;
}

export const CAD_AGENT_ENDPOINT = "/api/cad/agent";

export function createCadChatController(options: CadChatControllerOptions): CadChatController {
  // Default to authFetch, NOT bare fetch. `/api/cad/agent` requires a Bearer token, and bare
  // fetch does not carry one -- every turn came back 401「未登录或 token 已过期」 while the user
  // was plainly logged in, because the model list next to it uses authFetch and this did not.
  // `fetchImpl` stays purely as the test seam. The default has to be the safe one: leaving the
  // authenticated call to whatever the caller remembers to inject is how this shipped broken.
  const doFetch = options.fetchImpl ?? authFetch;
  let state = emptyCadChatState();
  let abort: AbortController | null = null;
  let disposed = false;

  const commit = (next: CadChatState) => {
    state = next;
    options.onState?.(state);
  };
  const apply = (event: CadChatEvent) => commit(reduceCadChat(state, event));

  async function send(text: string): Promise<void> {
    const message = text.trim();
    if (!message) return; // 空白不发:白占一次限流名额,服务端也只会回 400
    if (state.busy || disposed) return; // 忙锁 —— 第二条在飞请求会让两轮的 text 交错拼进同一个气泡

    // 临时总闸:不发请求,回显用户消息 + 固定话术即收尾(busy 全程不置起,输入框不锁)。
    if (MODEL3D_DEV_GATE) {
      const user = newMessage(state, { role: "user", kind: "text", content: message });
      commit({ ...state, messages: [...state.messages, user], seq: state.seq + 1, error: null, awaitingConfirmation: false });
      apply({ type: "text", content: MODEL3D_DEV_NOTICE });
      apply({ type: "done", awaitingConfirmation: false });
      return;
    }

    const user = newMessage(state, { role: "user", kind: "text", content: message });
    // 新一轮开始就把上一轮的 error 与确认门清掉:陈旧标志挂在新一轮上是误导,
    // 尤其 awaitingConfirmation —— 它决定要不要给用户一个「花钱」的按钮。
    commit({
      ...state,
      messages: [...state.messages, user],
      seq: state.seq + 1,
      busy: true,
      error: null,
      awaitingConfirmation: false,
    });

    abort = new AbortController();
    let sawDone = false;
    let sawError = false;

    try {
      const response = await doFetch(CAD_AGENT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: options.projectId, message }),
        signal: abort.signal,
      });

      if (!response.ok) {
        // 开流之前的失败带状态码(402/429/503/403…),人话在 body.error 里
        const payload = (await response.json().catch(() => null)) as { error?: unknown } | null;
        sawError = true;
        apply({ type: "error", error: str(payload?.error) || GENERIC_ERROR });
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        sawError = true;
        apply({ type: "error", error: STREAM_CUT });
        return;
      }

      const decoder = new TextDecoder();
      let buffer = "";
      const feed = (frames: SseFrame[]) => {
        for (const frame of frames) {
          const event = decodeCadEvent(frame);
          if (!event) continue;
          if (event.type === "done") sawDone = true;
          if (event.type === "error") sawError = true;
          apply(event);
        }
      };

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const pushed = pushSseChunk(buffer, decoder.decode(value, { stream: true }));
        buffer = pushed.buffer;
        feed(pushed.frames);
      }
      const tail = pushSseChunk(buffer, decoder.decode());
      feed(tail.frames);
      feed(flushSseBuffer(tail.buffer));
    } catch (error) {
      sawError = true;
      // AbortError = 组件卸载/切项目,那不是故障,不该在界面上留一条红字
      const aborted = error instanceof Error && error.name === "AbortError";
      if (!aborted) apply({ type: "error", error: STREAM_CUT });
    } finally {
      abort = null;
      // 流干净地结束却一个 done 都没来 = 代理掐流。报一句。
      if (!sawDone && !sawError) apply({ type: "error", error: STREAM_CUT });
      // **唯一的解锁点**(见头注 ③)。它管住每一条出口:正常结束、HTTP 4xx/5xx、
      // fetch 抛、流中途断、abort。少了它,输入框在某条罕见路径上永久锁死。
      commit({ ...state, busy: false });
    }
  }

  return {
    getState: () => state,
    send,
    dispose() {
      disposed = true;
      abort?.abort();
      abort = null;
    },
  };
}

// ————————————————————————————————— React 胶水 —————————————————————————————————

export interface UseCadChatResult extends CadChatState {
  send(text: string): Promise<void>;
}

/**
 * 十几行胶水,没有自己的判断。**任何新的行为都该加进控制器,不该加在这里** ——
 * 加在这里的东西在本仓库是测不到的(见头注)。
 */
export function useCadChat({ projectId, fetchImpl }: { projectId: string; fetchImpl?: typeof fetch }): UseCadChatResult {
  const [state, setState] = useState<CadChatState>(emptyCadChatState);

  // 换项目 = 换一场对话:旧控制器连同它的在飞请求一起丢掉
  const controller = useMemo(
    () => createCadChatController({ projectId, fetchImpl, onState: setState }),
    [projectId, fetchImpl],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 换项目时把控制器的初始状态同步回 React
    setState(controller.getState());
    return () => controller.dispose();
  }, [controller]);

  const send = useCallback((text: string) => controller.send(text), [controller]);

  return { ...state, send };
}
