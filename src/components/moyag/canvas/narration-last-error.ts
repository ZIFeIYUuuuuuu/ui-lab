/**
 * 建音色失败的本地留痕(F4)。
 *
 * 起因:老板 07-25 报「我明明已经上传了录音,为什么还要我再传一次」。查下来他没记错——
 * 14:59 那次 422(样本是 ALAC)、16:04 那次 401(token 过期,顺手把人登出了),两次都真的失败了。
 * 问题不在他,在于**失败没留下任何痕迹**:材料窗一关一开,槽位回到"空",既不说上次为什么没成,
 * 也不区分"没建过"和"没查到"。于是用户看到的是"我传过了但系统当没发生过"。
 *
 * 这里只解决"关窗再开还记得上次为什么没成"。存 localStorage 而不是进库:
 * 失败信息天然是**近期、本机**的,跨设备看不到反而对;零后端成本、零 schema 改动。
 * 成功建好音色即清除——痕迹的意义是提示未竟事项,事办完了就不该再挂着。
 */

const KEY = "moyag:narration-last-enroll-error";
/** 留痕保鲜期:超过一周的失败对"我刚才传的那次"没有解释力,只会误导 */
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** 错误文案可能来自上游供应商响应体,截断防它把 localStorage 撑爆 */
const MSG_MAX = 120;

export interface LastEnrollError {
  message: string;
  /** epoch ms */
  at: number;
}

/** 纯函数:留痕是否还在保鲜期内(可单测,不碰 localStorage) */
export function isFresh(entry: LastEnrollError, now: number): boolean {
  return entry.at > 0 && now - entry.at < TTL_MS;
}

/** 纯函数:留痕 → 展示文案。多久以前按"刚刚/N 分钟前/N 小时前/N 天前"粗粒度说,不摆精确时间戳 */
export function formatLastEnrollError(entry: LastEnrollError, now: number): string {
  const diff = Math.max(0, now - entry.at);
  const min = Math.floor(diff / 60000);
  const when = min < 1 ? "刚刚" : min < 60 ? `${min} 分钟前` : min < 1440 ? `${Math.floor(min / 60)} 小时前` : `${Math.floor(min / 1440)} 天前`;
  return `${when}那次建音色没成：${entry.message}`;
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // 隐私模式/被策略禁用:留痕是锦上添花,拿不到就不留,不能因此崩掉材料窗
  }
}

export function readLastEnrollError(now: number): LastEnrollError | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastEnrollError>;
    if (typeof parsed?.message !== "string" || typeof parsed?.at !== "number") return null;
    const entry = { message: parsed.message, at: parsed.at };
    if (!isFresh(entry, now)) {
      store.removeItem(KEY);
      return null;
    }
    return entry;
  } catch {
    return null;
  }
}

export function writeLastEnrollError(message: string, now: number): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(KEY, JSON.stringify({ message: message.slice(0, MSG_MAX), at: now }));
  } catch {
    // 配额满/被禁:忽略
  }
}

export function clearLastEnrollError(): void {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(KEY);
  } catch {
    // 忽略
  }
}
