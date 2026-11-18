/**
 * 无限画布「新手首次引导」的出场判定与标志位读写。
 *
 * 标志位落 localStorage 而不是 User 加列:它没有留证意义(AI 标识合规那两列有),
 * 判错的代价只是「换浏览器的人多看一次几张卡片」,不值得为它承担一次 schema 发车风险。
 * 存的是**已看过的版本号**而非 boolean:步骤内容有实质变化时把 TOUR_VERSION 推一位,
 * 老用户会重新看到一次,逻辑同 aiLabelConsentVersion。
 *
 * Storage and gate mechanics now live in lib/tour/tour-storage.ts and are shared with the
 * other surfaces' tours. This module keeps the canvas-specific names, the canvas key, and
 * the canvas gate inputs so nothing that already imports it has to change.
 */

import {
  browserStorage,
  clearSeen,
  decideSurfaceGate,
  readSeen,
  writeSeen,
  type StorageLike,
  type TourGate,
} from "@/lib/tour/tour-storage";

export type { StorageLike, TourGate };
export { browserStorage };

export const TOUR_STORAGE_KEY = "moyag:canvas-tour";
/**
 * 2 = 画布默认模式改「移动(小手)」后重写了 gestures 那一步的手势文案(老用户重看一次)
 * 3 = 新增第 5 张「从画布去别处」,并给 Dock 那步配了收起态兜底锚点
 * 4 = 第 1 张卡改写:原文把 Agent 档的「先给方案、确认后出图」当成了通用行为,
 *     而输入框那个下拉有三档,另外两档是发送即出 —— 属于把用户教错,老用户要重看一次
 */
export const TOUR_VERSION = "4";

/**
 * 说明书里「重看新手引导」派发的事件,与既有 moyag:canvas-* 事件家族同构。
 * 放在这个纯模块里(而不是 CanvasTour.tsx)是为了让 CanvasDock 只为一个字符串
 * 去 import 整个浮层组件。
 */
export const TOUR_RESTART_EVENT = "moyag:canvas-tour-restart";

export function readSeenVersion(storage: StorageLike | null = browserStorage()): string | null {
  return readSeen(TOUR_STORAGE_KEY, storage);
}

export function writeSeenVersion(
  storage: StorageLike | null = browserStorage(),
  version: string = TOUR_VERSION
): void {
  writeSeen(TOUR_STORAGE_KEY, version, storage);
}

export function clearSeenVersion(storage: StorageLike | null = browserStorage()): void {
  clearSeen(TOUR_STORAGE_KEY, storage);
}

export interface TourGateInput {
  /** 已看过的版本号,没看过传 null */
  seenVersion: string | null;
  /** 当前引导内容的版本号 */
  currentVersion: string;
  /** AI 标识合规弹窗是否在场(它是阻断式的,两层阻断同时在场会让整屏点不动) */
  consentBlocking: boolean;
  /** 登录弹窗是否在场(Radix modal 会给 body 置 pointer-events:none) */
  loginPromptOpen: boolean;
}

export function decideTourGate(input: TourGateInput): TourGate {
  return decideSurfaceGate({
    seenVersion: input.seenVersion,
    currentVersion: input.currentVersion,
    blocked: input.consentBlocking || input.loginPromptOpen,
  });
}
