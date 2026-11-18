"use client";

/**
 * 陈旧部署「硬崩」自愈:全局兜底。
 *
 * 连续部署后,旧标签页去请求已被新构建覆盖、404 的旧 chunk / 动态模块时会抛 ChunkLoadError,
 * 表现为白屏或功能点不开(如旧页进视频工作室)。本组件监听 window 的 error / unhandledrejection,
 * 命中「chunk 加载失败」类错误后 **先拉 /api/version 核对**:仅当服务端版本确实变了(=真陈旧)
 * 才在护栏内自动 reload;若版本一致(弱网 / 广告拦截 / CDN 抖动导致的动态 import 失败),不整页刷,
 * 交给自然重试 —— 避免把网络抖动误当陈旧(跨境带宽下动态 import 失败并不罕见)。
 *
 * 只处理硬崩;版本不一致的静默陈旧(不抛错、默默转圈)由 VersionWatcher 弹条 + 后台自愈。
 * 冷却/熔断护栏(attemptGuardedReload)与 VersionWatcher 共用,避免两路重复 reload。
 * 未注入版本(本地 dev)不自愈。
 */

import { useEffect } from "react";
import { isChunkLoadError, isStaleVersion } from "@/lib/app/stale-deployment";
import { attemptGuardedReload } from "@/lib/app/self-heal-client";

const MY_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "dev";

export function StaleDeploymentGuard() {
  useEffect(() => {
    if (MY_VERSION === "dev") return; // 本地/未注入版本:不自愈

    let disposed = false;
    const heal = async (err: unknown) => {
      if (!isChunkLoadError(err)) return;
      let serverVersion: string | undefined;
      try {
        const r = await fetch("/api/version", { cache: "no-store" });
        if (!r.ok) return;
        serverVersion = ((await r.json()) as { version?: string }).version;
      } catch {
        return; // 连版本都拉不到 → 多半整体网络问题,非陈旧,不自愈
      }
      if (disposed) return;
      if (!isStaleVersion(MY_VERSION, serverVersion)) return; // 版本一致 = 网络问题,不整页刷
      attemptGuardedReload();
    };

    const onError = (e: ErrorEvent) => void heal(e);
    const onRejection = (e: PromiseRejectionEvent) => void heal(e);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      disposed = true;
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
