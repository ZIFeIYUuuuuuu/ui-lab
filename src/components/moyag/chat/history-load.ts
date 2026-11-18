/**
 * 对话面板取数的重试壳。
 *
 * 为什么存在:单发请求 + 15s 硬超时会把**瞬态传输故障**(代理断流、部署重启的几秒真空、
 * 后台标签页拖死的僵尸连接)固化成失败墙 —— 服务端 48h 日志里这些请求 99% 在 0.5s 内返回,
 * 失败的那些根本没到服务器。把「一发定生死」改成「短超时 × 多发」:每次超时后 abort 换新请求,
 * 给浏览器一次丢弃僵死连接重建的机会;实测用户手点「重试」就能成功,这里只是把那次点击自动化。
 *
 * 重试边界:只重试**没有拿到服务端答案**的情况(超时、网络层失败、5xx 上游真空)。
 * 4xx 是明确的业务答案(绘画已删/无权),重试只会拖慢真相,原样抛出。
 */

export const HISTORY_ATTEMPTS = 3;
export const HISTORY_ATTEMPT_TIMEOUT_MS = 8_000;
export const HISTORY_RETRY_BACKOFF_MS: readonly number[] = [500, 1_000];

/** 重试打满仍全是超时:抛它,UI 据 timedOut 显示「超时请重试」而非笼统失败。 */
export class HistoryLoadTimeout extends Error {
  readonly timedOut = true;

  constructor() {
    super("加载超时"); // 中性措辞:列表/历史两处共用,具体文案由调用方措辞
    this.name = "HistoryLoadTimeout";
  }
}

/** 网络层/临时性失败(fetch TypeError、5xx):调用方用它标记「值得再试一发」。 */
export class RetryableLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RetryableLoadError";
  }
}

/**
 * 「瞬态失败」判定:只有超时与网络层/5xx 允许拿缓存兜底继续用。
 * 4xx 是服务端给出的明确业务答案(未登录/无权/已删)——拿缓存把它糊过去等于向用户撒谎,
 * 那种情况必须走失败墙说真话。中止(AbortError)是取消不是失败,同样不算。
 */
export function isTransientLoadError(err: unknown): boolean {
  return err instanceof HistoryLoadTimeout || err instanceof RetryableLoadError;
}

export interface RetryOptions {
  attempts?: number;
  attemptTimeoutMs?: number;
  backoffMs?: readonly number[];
  /** 外部取消(组件卸载/切会话):立即停止整个循环,抛 AbortError。 */
  external?: AbortSignal;
}

function abortError(): DOMException {
  return new DOMException("The operation was aborted.", "AbortError");
}

/** 可被外部取消打断的睡眠:取消时立刻 reject,不等满时长。 */
function sleep(ms: number, external?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (external?.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(() => {
      external?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    external?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function loadWithRetry<T>(
  attempt: (signal: AbortSignal) => Promise<T>,
  opts: RetryOptions = {}
): Promise<T> {
  const attempts = Math.max(1, opts.attempts ?? HISTORY_ATTEMPTS);
  const attemptTimeoutMs = opts.attemptTimeoutMs ?? HISTORY_ATTEMPT_TIMEOUT_MS;
  const backoffMs = opts.backoffMs ?? HISTORY_RETRY_BACKOFF_MS;
  const external = opts.external;

  let lastRetryable: unknown = null;

  for (let i = 0; i < attempts; i++) {
    if (external?.aborted) throw abortError();

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, attemptTimeoutMs);
    const onExternalAbort = () => controller.abort();
    external?.addEventListener("abort", onExternalAbort, { once: true });

    try {
      return await attempt(controller.signal);
    } catch (err) {
      // 外部取消优先于一切分类:哪怕这发同时也超时了,卸载就是卸载
      if (external?.aborted) throw abortError();
      if (timedOut) {
        lastRetryable = new HistoryLoadTimeout();
      } else if (err instanceof RetryableLoadError) {
        lastRetryable = err;
      } else {
        // 服务端明确答案(4xx 业务错)或未知异常:不重试,原样上抛
        throw err;
      }
    } finally {
      clearTimeout(timer);
      external?.removeEventListener("abort", onExternalAbort);
    }

    if (i < attempts - 1) {
      await sleep(backoffMs[Math.min(i, backoffMs.length - 1)] ?? 0, external);
    }
  }

  // 打满仍失败:抛最后一发的错(最后是超时就抛超时,一路 502 就抛 502),不伪装分类
  throw lastRetryable ?? new HistoryLoadTimeout();
}
