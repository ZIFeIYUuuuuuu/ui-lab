/**
 * AI 标识须知弹窗的判据 + 匿名兜底存储。
 *
 * 为什么要匿名兜底:画布对未登录身份是可进的(/api/me 会回落 demo 身份),而须知是**进画布**
 * 就该告知的事,不能因为没登录就跳过。但 demo 身份是共享的,拿它落库等于把所有匿名访客的
 * 承诺记到同一个人头上——毫无留证意义。所以匿名走 localStorage(仅本机、仅止住重复弹窗),
 * 登录用户走库(那份才是可回溯的承诺留痕)。本机记录当然可以手改伪造,但匿名本来就没有
 * 服务端记录可言,伪造毁掉的是一份本不存在的证据,可接受。
 *
 * 登录用户一律以服务端为准,不看本机记录:他在另一台机器点过,不代表这台机器上告知过。
 *
 * ⚠️读状态失败要分两支,不能都当「算了不弹」:
 *   · 401(会话过期)= 交给 app-shell 的 /api/me 那条路收口,token 一变本组件自动重查;
 *   · 5xx/网络 = 可恢复故障,该重试。
 * 早前两支都落 unavailable,并在注释里拿「闸门在服务端」当正名——**服务端并没有闸门**
 * (生成端点都不查同意状态),于是一次网络抖动就等于这一整个会话零告知零留痕,用户毫无感知。
 * 现在 unavailable 只表示「这一刻还没查到」,不是终态。
 */
import { AI_LABEL_DOC_VERSION } from "@/lib/compliance/ai-label-doc";

const KEY = "moyag:ai-label-consent";

export interface LocalAiLabelConsent {
  /** 同意的须知文案版本 */
  version: string;
  optOut: boolean;
  /** epoch ms */
  at: number;
}

/** 服务端 /api/compliance/ai-label 的 GET 结果里前端真正要用的两个字段 */
export interface RemoteAiLabelState {
  needsConsent: boolean;
  optOut: boolean;
}

/** 读状态的结局:401 与可恢复故障必须分开——前者等登录态变化,后者才该重试 */
export type RemoteReadOutcome = "pending" | "unauthorized" | "recoverable-error";

export type ConsentPhase =
  /** 登录用户查询中:先不弹,免得闪一下又消失 */
  | "checking"
  /** 该弹须知(阻断画布) */
  | "needed"
  /** 已按当前版本同意过 */
  | "settled"
  /** 这一刻查不到:不弹也不锁死画布(可恢复故障会重试,401 等 token 变化) */
  | "unavailable";

/** 纯函数:本机记录是否覆盖当前须知版本 */
export function isLocalConsentCurrent(entry: LocalAiLabelConsent): boolean {
  return entry.version === AI_LABEL_DOC_VERSION;
}

/**
 * 纯函数:综合登录态、服务端状态、本机记录,决定弹不弹。
 * 只回 phase——开关初值一律默认关(带水印),不从任何旧记录继承:要用户当场重新选一次。
 */
export function decideConsentGate(input: {
  hasToken: boolean;
  remote: RemoteAiLabelState | null;
  read: RemoteReadOutcome;
  local: LocalAiLabelConsent | null;
}): ConsentPhase {
  if (input.hasToken) {
    if (input.remote) return input.remote.needsConsent ? "needed" : "settled";
    return input.read === "pending" ? "checking" : "unavailable";
  }
  if (input.local && isLocalConsentCurrent(input.local)) return "settled";
  return "needed";
}

/** 纯函数:这次读失败值不值得再试(401 不值得——重试一百次还是 401,得等登录态变化) */
export function shouldRetryRead(read: RemoteReadOutcome): boolean {
  return read === "recoverable-error";
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // 隐私模式/被策略禁用:拿不到就当没记录(会重复弹,但绝不能因此崩掉画布)
  }
}

export function readLocalConsent(): LocalAiLabelConsent | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalAiLabelConsent>;
    if (typeof parsed?.version !== "string" || typeof parsed?.optOut !== "boolean") return null;
    return { version: parsed.version, optOut: parsed.optOut, at: typeof parsed.at === "number" ? parsed.at : 0 };
  } catch {
    return null;
  }
}

export function writeLocalConsent(optOut: boolean, now: number): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(KEY, JSON.stringify({ version: AI_LABEL_DOC_VERSION, optOut, at: now }));
  } catch {
    // 配额满/被禁:忽略(下次进画布会再问一遍,不影响正确性)
  }
}
