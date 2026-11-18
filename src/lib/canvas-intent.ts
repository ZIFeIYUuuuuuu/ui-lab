/**
 * 画布落地意图 —— 与 resources-nav 同构的极小一次性意图模块(无 React、无重依赖)。
 * 非画布页(项目库/资料库/剪辑中心/个人中心)的左侧 Dock 按画布专属按钮时:
 * 先 setCanvasInitialIntent(意图) 再 go("canvas");CanvasView 挂载后消费意图、
 * 派发对应窗口事件,复用画布内既有监听 —— 行为与"进画布后手点一次"完全一致,零重复实现。
 * 消费即清空:StrictMode 双跑第二次拿到 null,天然幂等。
 */

export type CanvasIntent = "new-canvas" | "new-conversation" | "open-scripts" | "open-brands" | "open-products" | "open-library" | "open-assets" | "share";

let pendingIntent: CanvasIntent | null = null;

export function setCanvasInitialIntent(intent: CanvasIntent) {
  pendingIntent = intent;
}

/** 消费后清空(挂载 effect 中调用) */
export function consumeCanvasInitialIntent(): CanvasIntent | null {
  const v = pendingIntent;
  pendingIntent = null;
  return v;
}
