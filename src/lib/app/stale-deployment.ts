/**
 * 陈旧部署自愈 —— 纯逻辑(无 DOM / React,便于单测)。
 *
 * 连续部署后,用户开着的旧标签页会遇到两类问题:
 *  ① 硬崩:请求已被新构建覆盖、404 的旧 chunk / 动态模块 → 抛 ChunkLoadError,页面白屏或功能假死;
 *  ② 静默陈旧:版本不一致但没崩,旧代码默默转圈。
 * 本模块提供判定,配合 StaleDeploymentGuard(治①)与 VersionWatcher(治②)做「自动 reload 自愈」。
 *
 * 死循环护栏(decideSelfHeal + attemptGuardedReload)是本模块的核心:
 *  - 冷却:两次自愈至少间隔 cooldownMs,防「reload→又崩→再 reload」的紧循环;
 *  - 熔断:windowMs 窗口内最多自愈 maxHeals 次,超了就停手(reload 治不好,交给弹条/手动),
 *    治「新构建自身有 bug / HTML 被缓存 / 蓝绿抖动 → 每次 reload 后错误仍复现」的永久循环;
 *  - 失败安全:sessionStorage 不可用(微信 webview / 隐私模式 / 禁 storage)时,护栏无法持久,
 *    宁可不 reload(见 attemptGuardedReload),也绝不在无护栏下自动刷。
 */

/** 「旧 chunk / 动态模块加载失败」类错误的报文特征(跨 webpack / 原生 ESM / 各浏览器)。 */
const CHUNK_ERROR_PATTERNS: RegExp[] = [
  /ChunkLoadError/i,
  /Loading chunk [\w./-]+ failed/i,
  /Loading CSS chunk/i,
  /Failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /Importing a module script failed/i,
  /Failed to load module script/i, // 含旧 chunk 404 回落 HTML 时的 MIME 报错
];

/** 从任意抛出物 / 事件里提取可判定文本(递归拆 ErrorEvent.error、PromiseRejectionEvent.reason)。 */
export function extractErrorText(err: unknown, depth = 0): string {
  if (err == null || depth > 3) return "";
  if (typeof err === "string") return err;
  const any = err as {
    error?: unknown;
    reason?: unknown;
    name?: unknown;
    message?: unknown;
  };
  // 事件外壳里包着真正的 error/reason,优先下钻
  if (any.error != null) {
    const inner = extractErrorText(any.error, depth + 1);
    if (inner) return inner;
  }
  if (any.reason != null) {
    const inner = extractErrorText(any.reason, depth + 1);
    if (inner) return inner;
  }
  const name = typeof any.name === "string" ? any.name : "";
  const message = typeof any.message === "string" ? any.message : "";
  if (name && message) return `${name}: ${message}`;
  return name || message; // 只有其一(或都空)时不拼多余的 ": "
}

/** 是否是陈旧部署的硬崩信号(旧 chunk / 动态模块加载失败)。 */
export function isChunkLoadError(err: unknown): boolean {
  const text = extractErrorText(err);
  if (!text) return false;
  return CHUNK_ERROR_PATTERNS.some((re) => re.test(text));
}

/**
 * 版本比对:是否应视为「服务端已上新版、本页已陈旧」。
 * 两版都非空且不同才算;任一为 "dev"/空(本地或某次部署漏注入版本)一律不判 —— 否则一次部署脚本
 * 手滑漏注入,会把全体在线旧标签页误判成陈旧、集体自刷。
 */
export function isStaleVersion(
  myVersion: string | null | undefined,
  serverVersion: string | null | undefined
): boolean {
  if (!myVersion || myVersion === "dev") return false;
  if (!serverVersion || serverVersion === "dev") return false;
  return serverVersion !== myVersion;
}

/** 两条自愈路径(chunk 硬崩 / 版本后台)共用的 sessionStorage 熔断记录键。 */
export const RELOAD_MARK_KEY = "vats:selfheal:record";

export interface SelfHealRecord {
  /** 当前窗口内已自愈次数 */
  count: number;
  /** 当前窗口首次自愈时间戳 */
  firstAt: number;
  /** 最近一次自愈时间戳 */
  lastAt: number;
}

export interface SelfHealPolicy {
  /** 两次自愈最小间隔(ms) */
  cooldownMs: number;
  /** 计数窗口(ms):跨过则重置计数 */
  windowMs: number;
  /** 窗口内最多自愈次数,超出即熔断停手 */
  maxHeals: number;
}

export const DEFAULT_SELF_HEAL_POLICY: SelfHealPolicy = {
  cooldownMs: 60_000,
  windowMs: 10 * 60_000,
  maxHeals: 3,
};

export interface SelfHealDecision {
  reload: boolean;
  reason: "ok" | "cooldown" | "circuit-open";
  /** 若 reload 放行,写回这条更新后的记录 */
  record: SelfHealRecord;
}

/**
 * 纯决策:据历史自愈记录决定这次是否 reload,并给出应写回的记录。
 * 冷却内→拒;窗口内已达上限→熔断拒;否则放行 count+1(窗口过期先重置)。
 */
export function decideSelfHeal(
  now: number,
  record: SelfHealRecord | null,
  policy: SelfHealPolicy = DEFAULT_SELF_HEAL_POLICY
): SelfHealDecision {
  const prev = record && Number.isFinite(record.lastAt) ? record : null;

  if (prev && now - prev.lastAt < policy.cooldownMs) {
    return { reload: false, reason: "cooldown", record: prev };
  }

  const windowActive = !!prev && now - prev.firstAt < policy.windowMs;
  const count = windowActive ? prev!.count : 0;
  const firstAt = windowActive ? prev!.firstAt : now;

  if (count >= policy.maxHeals) {
    return { reload: false, reason: "circuit-open", record: prev! };
  }

  return {
    reload: true,
    reason: "ok",
    record: { count: count + 1, firstAt, lastAt: now },
  };
}

/** 解析 sessionStorage 里的熔断记录;结构非法/缺字段一律当作无记录。 */
export function parseRecord(raw: string | null): SelfHealRecord | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    const count = o?.count;
    const firstAt = o?.firstAt;
    const lastAt = o?.lastAt;
    if (
      typeof count === "number" && Number.isFinite(count) &&
      typeof firstAt === "number" && Number.isFinite(firstAt) &&
      typeof lastAt === "number" && Number.isFinite(lastAt)
    ) {
      return { count, firstAt, lastAt };
    }
    return null;
  } catch {
    return null;
  }
}

export function serializeRecord(record: SelfHealRecord): string {
  return JSON.stringify(record);
}
