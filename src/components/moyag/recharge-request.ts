/** 聊天/画布里的「去充值」→ 个人中心自动打开充值弹窗的一次性交接。 */
export const RECHARGE_REQUEST_KEY = "moyag:open-recharge";

export function requestRechargeOnProfile(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RECHARGE_REQUEST_KEY, "1");
  } catch {
    // 存储不可用时用户仍可在个人中心手动点击充值
  }
}

export function consumeRechargeRequest(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const requested = window.localStorage.getItem(RECHARGE_REQUEST_KEY) === "1";
    if (requested) window.localStorage.removeItem(RECHARGE_REQUEST_KEY);
    return requested;
  } catch {
    return false;
  }
}
