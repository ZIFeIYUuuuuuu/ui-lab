"use client";
import { useEffect, useState } from "react";

/**
 * 「有东西正指着悬浮栏,此期间它不许自己收起」的全站信号。
 *
 * 为什么不让左栏直接去认识「新手引导」:栏需要知道的不是*谁*在指它,而是*有没有人*在指它。
 * 把判据写成 `if (tourRunning)`,下一个要指它的东西(产品导览、客服指引、截图工具)就得再改一次栏。
 *
 * 为什么必须有:引导的聚光靠 `getBoundingClientRect` 打洞,而 `lib/tour/anchor.ts` 的
 * `firstVisibleRect` **明确拒绝整体在视口外的矩形**(注释里就写着顶栏 `-translate-y-full` 那一例)。
 * 左栏藏起来时被平移到 left=-78/width=62 → left+width=-16,不 >0 → 锚点判定落空,
 * 引导那一步只剩一张居中的卡片和一句「这条竖栏跟着你走」,而屏幕上没有竖栏。
 * 它不报错、不红任何门 —— 只能靠这条信号防。
 */
export const CHROME_PIN_EVENT = "moyag:chrome-pin";

export interface ChromePinDetail {
  pinned: boolean;
  /** 谁在钉。两个来源同时钉时,撤销其一不能把另一个的钉一起撤掉。 */
  source: string;
}

/** 纯函数,便于在本仓的 node 环境 vitest 里测(没有 window)。 */
export function nextPins(pins: ReadonlySet<string>, detail: ChromePinDetail): Set<string> {
  const next = new Set(pins);
  if (detail.pinned) next.add(detail.source);
  else next.delete(detail.source);
  return next;
}

export function isPinned(pins: ReadonlySet<string>): boolean {
  return pins.size > 0;
}

// 状态记在模块级而不是各自的 useState:事件是**边沿**,而后挂载的组件需要的是**电平**。
// 引导先开始、栏后挂载(切视图)时,只听事件的组件永远收不到那一次 pinned=true。
// 本仓已有的 moyag:library-panel-state 那套就是纯边沿,换页就丢状态——别照抄那个形状。
let pins: ReadonlySet<string> = new Set();
const subscribers = new Set<(pinned: boolean) => void>();
let installed = false;

function install() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener(CHROME_PIN_EVENT, (e) => {
    const detail = (e as CustomEvent<ChromePinDetail>).detail;
    if (!detail || typeof detail.source !== "string") return;
    const before = isPinned(pins);
    pins = nextPins(pins, detail);
    const after = isPinned(pins);
    if (before !== after) subscribers.forEach((fn) => fn(after));
  });
}

/** 发出方用:引导之类的浮层在自己活跃期间调它。 */
export function setChromePin(source: string, pinned: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ChromePinDetail>(CHROME_PIN_EVENT, { detail: { pinned, source } }));
}

/** 监听方用:悬浮栏把它并进自己的 pinned 判据。 */
export function useChromePinned(): boolean {
  const [pinned, setPinned] = useState(() => isPinned(pins));
  useEffect(() => {
    install();
    // 挂载时先对齐当前电平(可能在本组件挂载前就钉上了)
    setPinned(isPinned(pins));
    subscribers.add(setPinned);
    return () => { subscribers.delete(setPinned); };
  }, []);
  return pinned;
}
