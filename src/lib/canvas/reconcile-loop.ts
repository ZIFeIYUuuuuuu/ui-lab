/**
 * 收编轮询续期判定 — 纯逻辑,供 CanvasFlow 图片/视频收编 sweep 在每轮结束(finally)时调用。
 *
 * 续期与单轮成败解耦:收编轮询存在的意义就是扛住断流/抖动,一次 500 或 fetch 抛错
 * 不能反过来杀死轮询本身。但失败重试有预算:连败达上限即熔断停机——拿不到回包的
 * 轮询对着故障中的服务端只会给 500 风暴再添流量,且 401 后 authFetch 已顺手 logout,
 * 再试必然还是 401/403(调用方遇 401/403 应把 failStreak 直接置为上限,立即熔断)。
 * 预算内是否续期只看画布状态:仍有在飞任务(失败轮沿用最近一次成功回包的口径;
 * 从未成功过口径未知,视作可能在飞,靠预算兜底)、或仍在断流宽限期内;两者都不
 * 满足才停(正常停机,下次打开/回焦/断流事件再唤醒),不对安静画布空转。
 */

/** 连败熔断上限:20s 一轮,10 连败 ≈ 3.3 分钟持续故障即停;回焦探测、断流事件重置预算。 */
export const RECONCILE_FAIL_LIMIT = 10;

export function shouldContinueReconcile(input: {
  /** 最近一次成功回包的在飞口径;从未成功回包传 null(视作可能在飞)。 */
  knownInflight: boolean | null;
  /** 连续失败轮数(本轮失败已计入;成功轮清零)。 */
  failStreak: number;
  /** 断流宽限期截止时间戳;无宽限语义的调用方省略。 */
  graceUntil?: number;
  now?: number;
}): boolean {
  if (input.failStreak >= RECONCILE_FAIL_LIMIT) return false;
  return (input.knownInflight ?? true) || (input.now ?? Date.now()) < (input.graceUntil ?? 0);
}
