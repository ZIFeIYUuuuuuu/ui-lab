"use client";

/**
 * 版本检测 + 静默陈旧自愈:客户端记住自己加载时的版本(构建期注入的 NEXT_PUBLIC_APP_VERSION),
 * 每 60s + 窗口重新聚焦时拉一次 /api/version;服务端版本变了(=已上新版)时:
 *  - 页面可见:底部弹条提示「立即刷新」(不打断当前操作,交给用户决定);
 *  - 页面切到后台且持续 ≥10s:在冷却/熔断护栏内自动 reload 自愈 —— 治「旧页默默假死/转圈」这类
 *    不抛错的陈旧。用 10s 门槛区分「瞄一眼别处」与「真离开一会」,尽量不丢用户未发送的草稿。
 * 硬崩(旧 chunk 404 抛 ChunkLoadError)由 StaleDeploymentGuard 兜,护栏两路共用。
 * 未注入版本(本地 dev)不检测、不自愈。
 */

import { useEffect, useState } from "react";
import { RefreshCw } from "@/components/moyag/icons";
import { isStaleVersion } from "@/lib/app/stale-deployment";
import { attemptGuardedReload } from "@/lib/app/self-heal-client";

const MY_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "dev";

/** 后台持续多久才自动自愈:区分「瞄一眼」与「真离开」。 */
const HIDDEN_HEAL_DELAY_MS = 10_000;

export function VersionWatcher() {
  const [stale, setStale] = useState(false);

  useEffect(() => {
    if (MY_VERSION === "dev") return; // 本地/未注入版本:不检测
    let stop = false;
    const check = async () => {
      try {
        const r = await fetch("/api/version", { cache: "no-store" });
        if (!r.ok) return;
        const d = (await r.json()) as { version?: string };
        if (!stop && isStaleVersion(MY_VERSION, d.version)) setStale(true);
      } catch {
        /* 网络抖动忽略,下次再查 */
      }
    };
    check();
    const id = window.setInterval(check, 60_000);
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    return () => {
      stop = true;
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  // 已陈旧:页面切到后台并持续 ≥10s 时自动 reload 自愈,不打断可见操作、也不误伤「瞄一眼」。
  useEffect(() => {
    if (!stale) return;
    let timer: number | undefined;
    const clearTimer = () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        clearTimer();
        timer = window.setTimeout(() => attemptGuardedReload(), HIDDEN_HEAL_DELAY_MS);
      } else {
        clearTimer(); // 回到前台:取消,不在用户眼皮下刷
      }
    };
    onVisibility(); // 检测到时可能已在后台
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimer();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [stale]);

  if (!stale) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-[200] flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-foreground px-4 py-2 text-sm text-background shadow-2xl">
      <span>已发布新版本,刷新后可用最新功能</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1 rounded-full bg-background px-3 py-1 text-xs font-medium text-foreground transition hover:opacity-90"
      >
        <RefreshCw className="size-3.5" /> 立即刷新
      </button>
    </div>
  );
}
