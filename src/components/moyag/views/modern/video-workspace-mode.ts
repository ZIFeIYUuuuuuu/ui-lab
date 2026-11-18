/**
 * 剪辑中心的页签档位:纯逻辑,不碰 React,好让迁移规则能被真正跑一遍而不是靠源码字符串比对。
 * (拆出来的直接原因:2026-08-06 退役六镜头工作台时发现 acceptance 契约只会 grep 源码,
 *  把「档位怎么迁」这种真有分支的逻辑锁成了字符串,改对改错都一样绿。)
 */

export type VideoWorkspaceMode = "automatic" | "manual";

export const VIDEO_WORKSPACE_MODE_KEY = "moyag:video-studio-mode";

// 两档:自动剪辑=画布自动成片(真实后端链路),手动剪辑=自由时间线。
// 单一来源,桌面与移动两条页签栏都从它渲染,改文案不会漏改一处。
export const VIDEO_WORKSPACE_MODES = [
  { value: "automatic", label: "自动剪辑", caption: "自动成片" },
  { value: "manual", label: "手动剪辑", caption: "自由剪辑" },
] as const;

/**
 * 老键位迁移。存量浏览器里可能留着五档时代的任意一个值:
 *   "timeline"   自由时间线   → manual(别把停在时间线上的人弹回自动剪辑)
 *   "manual"     六镜头工作台 → manual(工作台已于 2026-08-06 退役删除,落到时间线)
 *   "script-mvp" 脚本 MVP     → automatic(它现在内嵌在自动剪辑画布里)
 *   "canvas-auto"/"automatic" → automatic
 * 其余(null / 没见过的值)一律 automatic。
 */
export function resolveVideoWorkspaceMode(stored: string | null): VideoWorkspaceMode {
  return stored === "manual" || stored === "timeline" ? "manual" : "automatic";
}

/**
 * 页面地址是当前档位的唯一入口状态。没有 mode 参数代表一次新的剪辑中心访问，
 * 必须先进入 AI 自动剪辑，不能被上一次浏览器残留的 localStorage 带去手动时间线。
 */
export function resolveVideoWorkspaceModeFromSearch(search: string): VideoWorkspaceMode {
  return new URLSearchParams(search).get("mode") === "manual" ? "manual" : "automatic";
}

export function searchWithVideoWorkspaceMode(search: string, mode: VideoWorkspaceMode): string {
  const params = new URLSearchParams(search);
  params.set("mode", mode);
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

export function readVideoWorkspaceMode(): VideoWorkspaceMode {
  if (typeof window === "undefined") return "automatic";
  return resolveVideoWorkspaceModeFromSearch(window.location.search);
}

export function writeVideoWorkspaceMode(mode: VideoWorkspaceMode): void {
  if (typeof window === "undefined") return;
  // 保留旧键只为兼容旧页面；剪辑中心本身不再用它决定首次进入档位。
  window.localStorage.setItem(VIDEO_WORKSPACE_MODE_KEY, mode);
  const nextSearch = searchWithVideoWorkspaceMode(window.location.search, mode);
  if (nextSearch !== window.location.search) {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${nextSearch}${window.location.hash}`);
  }
}
