/**
 * 一次性创意 seed —— hub 灵感库点「场景模板 / 平台规范」后,先把要应用的 prompt+引用卡片
 * 暂存,再导航进无限画布;CanvasChatPanel 挂载后 consume(取即清),走与画布内
 * `moyag:canvas-apply-script` 完全相同的应用链(预填 composer + 挂引用卡,不代发)。
 *
 * 为什么不在点击处直接 dispatch 事件:导航后聊天面板才挂载,点击当刻无监听者,事件必丢。
 * 故用模块级单例桥接跨导航的时序缺口。取即清 = 面板重挂载不会重复触发。
 * 调用方把写入放在「确定要导航」的成功回调里,失败路径(匿名未登录/建项目报错不导航)天然不留痕;
 * TTL 是二重兜底:万一 seed 写了却没能在合理时间内被消费(极端时序/导航被打断),陈旧 seed 到期
 * 自动失效,不会在下次进任意画布时凭空冒出引用卡(与 workspace-handoff.ts 的一次性交接同源)。
 */
import type { CreativeRefMeta } from "./creative-ref";

/** seed 载荷:与 canvas-apply-script 事件 detail 同形(ref 不含 displayText——补充话由发送时填)。 */
export interface CreativeSeed {
  prompt: string;
  ref: Omit<CreativeRefMeta, "displayText">;
}

/** seed 存活上限:导航+面板挂载通常 <1s,给足 30s;超时视为陈旧丢弃。 */
export const CREATIVE_SEED_TTL_MS = 30_000;

let pending: { seed: CreativeSeed; at: number } | null = null;

/** 存入待应用 seed(覆盖前一个未消费的),打时间戳用于 TTL 判定。 */
export function setPendingCreativeSeed(seed: CreativeSeed): void {
  pending = { seed, at: Date.now() };
}

/** 取出并清空 seed;无 seed 或已超 TTL 返回 null。一次性语义:连续两次调用第二次必得 null。 */
export function consumePendingCreativeSeed(): CreativeSeed | null {
  const p = pending;
  pending = null;
  if (!p) return null;
  if (Date.now() - p.at > CREATIVE_SEED_TTL_MS) return null;
  return p.seed;
}
