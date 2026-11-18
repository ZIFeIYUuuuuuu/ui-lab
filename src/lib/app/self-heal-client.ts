/**
 * 自愈 reload 的客户端胶水(碰 window / sessionStorage,故与纯逻辑 stale-deployment.ts 分开)。
 *
 * 失败安全是这里的第一原则:sessionStorage 读或写任一失败(微信 webview / 隐私模式 / 禁 storage /
 * sandbox iframe)时一律放弃 reload —— 因为护栏(冷却+熔断记录)必须能持久,否则 reload 后无从
 * 判断「已经自愈过」,会退化成无节流死循环。宁可不自愈(退回弹条/手动),也绝不无护栏自动刷。
 */

import {
  decideSelfHeal,
  parseRecord,
  serializeRecord,
  RELOAD_MARK_KEY,
  type SelfHealRecord,
} from "./stale-deployment";

/** 内存兜底:本次页面生命周期内只允许触发一次 reload(reload 会导航离开,天然一次性)。 */
let triggeredThisPage = false;

/**
 * 在冷却 + 熔断护栏内尝试自愈 reload。
 * 返回是否真的触发了 reload(false = 被护栏挡下 / storage 不可用 / 已触发过)。
 */
export function attemptGuardedReload(now: number = Date.now()): boolean {
  if (triggeredThisPage) return false;

  let record: SelfHealRecord | null;
  try {
    record = parseRecord(sessionStorage.getItem(RELOAD_MARK_KEY));
  } catch {
    return false; // 读不了 storage → 护栏不可持久 → 不 reload(失败安全)
  }

  const decision = decideSelfHeal(now, record);
  if (!decision.reload) return false;

  try {
    sessionStorage.setItem(RELOAD_MARK_KEY, serializeRecord(decision.record));
  } catch {
    return false; // 写不进 storage → 记录不可持久 → 不 reload(失败安全)
  }

  triggeredThisPage = true;
  window.location.reload();
  return true;
}
