"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronRight } from "@/components/moyag/icons";
import { nextRevealed } from "@/components/moyag/reveal-state";

// 左栏的「边缘唤出」——与顶栏同一套手感:平时只在左缘留一个把手,鼠标贴到屏幕最左沿才滑出。
//
// 为什么两处共用一份:资料库的 tab 坞(views/resources.tsx)与项目库·个人中心的 Dock
// (canvas/CanvasDock.tsx)是同一条左栏的两种内容。阈值/把手宽/跑道/把手长相各写一遍必然漂移,
// 而「两条栏是同一套交互」正是用户要的结果。画布内那份不用它:画布要常驻工具栏,不隐现。

/** 收起态留在左缘的把手宽。内容的左跑道按它算,两处同取此值。 */
export const DOCK_HANDLE_PX = 24;
/** 栏与内容之间的呼吸空隙。 */
export const DOCK_GUTTER_PX = 16;
/** 胶囊本体最宽的那份(资料库带 10px 标签:16 左缘 + 62 本体)。恒显设备要按它让位。 */
export const DOCK_PILL_PX = 78;

/**
 * 隐现生效时,内容该给左栏让出多宽:只让开**把手**,不让开整条胶囊 ——
 * 胶囊是浮层,现身时压在内容上(与顶栏同一取舍:宁可现身那一刻盖住一点,
 * 也不要为一个 95% 时间不在场的东西永久空出一条)。也不能给 0:把手一直在左缘。
 */
export function dockRunwayPx(): number {
  return DOCK_HANDLE_PX + DOCK_GUTTER_PX;
}

/**
 * 隐现**不**生效时(触屏/无鼠标)内容该让出多宽。
 *
 * 那些设备没有 mousemove,栏是恒显的 —— 此时还按把手宽让位,栏就永久压在内容上
 * (品牌库每一行的色块整个被埋)。恒显就得按恒显让位,这两件事必须同源。
 */
export function dockStaticRunwayPx(): number {
  return DOCK_PILL_PX + DOCK_GUTTER_PX;
}

/**
 * 贴到屏幕最左沿才唤出。**刻意等于把手宽**:把手就是这个手势的可见靶子,
 * 阈值比它窄的话,鼠标明明压在把手上栏却不出来,人会以为把手坏了。两者必须同源。
 */
export const DOCK_SHOW_AT = DOCK_HANDLE_PX;
/**
 * 离开左沿 >112px 收起。112 不是拍脑袋:最宽那份胶囊右缘 = DOCK_PILL_PX = 78,
 * 阈值若压到 78 以内,鼠标还停在栏上它就缩回去了 —— 再留一段余量。
 * 24~112 之间维持当前态(滞回,防抖动),与顶栏同构。
 */
export const DOCK_HIDE_AT = 112;

// 指针横坐标是**全局事实**,不是某个组件的状态:切视图会把 Dock 整个重挂,
// 每份实例各记各的就会在重挂那一刻退回「不知道指针在哪」,于是 1.6s 初亮结束时
// 把明明停在把手上的栏收起来。所以位置记在模块级,一个监听供所有实例读。
let lastPointerX: number | null = null;
let pointerListenerInstalled = false;
function trackPointer() {
  if (pointerListenerInstalled || typeof window === "undefined") return;
  pointerListenerInstalled = true;
  window.addEventListener("mousemove", (e) => { lastPointerX = e.clientX; }, { passive: true });
}

/**
 * 左栏是否现身。
 *
 * @param enabled  false = 不隐现,恒显(画布内的常驻工具栏走这条)
 * @param pinned   飞出菜单/弹窗开着、或焦点落在栏内时钉住:否则鼠标右移出 hideAt 栏就收起,
 *                 菜单成孤儿、键盘用户的焦点被连根拔掉
 * @param peekKey  变化即重新「亮 1.6 秒供发现」(传视图/分区键)。左栏是唯一的分区入口,
 *                 一进页面就藏起来会让人找不到,所以照抄顶栏的初亮。
 *
 * 返回 active:调用方据此决定让多宽的跑道 —— 恒显(触屏)与隐现是两个数,别只用一个。
 */
export function useEdgeReveal({ enabled, pinned, peekKey }: {
  enabled: boolean;
  pinned: boolean;
  peekKey?: unknown;
}): { revealed: boolean; reveal: () => void; active: boolean } {
  // 指针类型在一次会话内视为不变,只读一次。触屏/无鼠标没有 mousemove,
  // 隐现会在初亮结束后永远收起且再也唤不出来 —— 那些设备一律恒显。
  const [pointerFine] = useState(
    () => typeof window !== "undefined" && (window.matchMedia?.("(pointer: fine)")?.matches ?? true)
  );
  const active = enabled && pointerFine;
  const [revealed, setRevealed] = useState(true);
  // 钉住走 ref:mousemove 只挂一次;顺带在钉上时立刻现身(与 app-shell 的 onNavPinnedChange 同款)。
  // 不把 pinned 塞进下面 peek 的依赖 —— 那样每开关一次菜单都会重放 1.6 秒初亮。
  const pinnedRef = useRef(pinned);
  useEffect(() => {
    pinnedRef.current = pinned;
    if (pinned) setRevealed(true);
  }, [pinned]);

  useEffect(() => {
    if (!active) return;
    trackPointer();
    const onMove = (e: MouseEvent) => {
      setRevealed((prev) =>
        nextRevealed({ prev, distance: e.clientX, showAt: DOCK_SHOW_AT, hideAt: DOCK_HIDE_AT, pinned: pinnedRef.current })
      );
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 命令式「亮→自动收起」,事件源是进页面/换分区
    setRevealed(true);
    const peek = window.setTimeout(() => {
      // 指针位置未知就不收 —— 页面刚打开、用户还没动过鼠标时把唯一的分区入口藏起来,
      // 等于让人对着一条 24px 的灰把手猜。等他真动一下鼠标,上面那个监听自会收。
      if (lastPointerX !== null && lastPointerX > DOCK_HIDE_AT && !pinnedRef.current) setRevealed(false);
    }, 1600);
    return () => window.clearTimeout(peek);
  }, [active, peekKey]);

  const reveal = useCallback(() => setRevealed(true), []);
  return { revealed: active ? revealed : true, reveal, active };
}

/**
 * 收起态留在左缘的把手。两条左栏共用这一份 —— 宽度必须等于 DOCK_HANDLE_PX,
 * 因为内容的左跑道正是按它算的;各画各的把手,跑道立刻对不上。
 *
 * ⚠️`data-canvas-dock-toggle` 是生产引导第 4 张卡的**兜底锚点**(主锚点 data-canvas-dock 在
 * 栏收起时不可见)。它只存在于生产,git 里没有 —— 别因为「本仓搜不到引用」就摘掉。
 */
export function DockHandle({ onReveal, revealOnHover = false, label = "展开工具栏" }: {
  onReveal: () => void;
  /** 悬停即唤出。只有接了边缘唤出的页面才给 —— 画布那份是**手动**收起的,
   *  扫过左缘就弹回来等于那颗「隐藏」按钮按了个寂寞。 */
  revealOnHover?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      data-canvas-dock-toggle
      data-edge-dock-handle
      onClick={onReveal}
      onMouseEnter={revealOnHover ? onReveal : undefined}
      title={label}
      aria-label={label}
      style={{ width: DOCK_HANDLE_PX }}
      className="absolute left-0 top-1/2 z-40 grid h-14 -translate-y-1/2 place-items-center rounded-r-lg border border-l-0 border-border bg-card text-muted-foreground shadow-lg transition-colors hover:bg-accent hover:text-foreground"
    >
      <ChevronRight className="size-4" />
    </button>
  );
}
