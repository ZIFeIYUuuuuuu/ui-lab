"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState } from "react";
import { Box, Loader2 } from "@/components/moyag/icons";

const LazyModel3dViewer = dynamic(
  () => import("@/components/moyag/model3d/Model3dViewer").then((module) => module.Model3dViewer),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full w-full place-items-center">
        <Loader2 className="size-4 animate-spin text-muted-foreground/60" />
      </div>
    ),
  },
);

/**
 * 项目库可能一次渲染几十张卡片。model-viewer 每个实例占一个 WebGL 上下文,
 * 全量挂载会把浏览器上下文额度耗尽,所以这里限制同时活跃的可见实例数。
 * 上限取 8:既能让首屏多张 3D 卡片(含同项目多模件)都显示,也远离浏览器约 16 个上下文的上限。
 */
const MAX_ACTIVE_MODEL_PREVIEWS = 8;
const activeModelPreviewIds = new Set<string>();
const modelPreviewSubscribers = new Map<string, (active: boolean) => void>();
const waitingModelPreviewIds = new Map<string, (active: boolean) => void>();

function activateWaitingModelPreview() {
  for (const [id, listener] of waitingModelPreviewIds) {
    waitingModelPreviewIds.delete(id);
    if (!modelPreviewSubscribers.has(id)) continue;
    activeModelPreviewIds.add(id);
    listener(true);
    return;
  }
}

function acquireModelPreviewSlot(id: string, listener: (active: boolean) => void): () => void {
  modelPreviewSubscribers.set(id, listener);

  if (activeModelPreviewIds.has(id)) {
    listener(true);
  } else if (activeModelPreviewIds.size < MAX_ACTIVE_MODEL_PREVIEWS) {
    waitingModelPreviewIds.delete(id);
    activeModelPreviewIds.add(id);
    listener(true);
  } else {
    // 先到先得:强行挤掉已显示的卡片会让列表顶部的最新项目反而变成占位。
    // 等前面的卡片滚出视口释放上下文后,再按进入顺序补位。
    waitingModelPreviewIds.set(id, listener);
  }

  return () => {
    modelPreviewSubscribers.delete(id);
    waitingModelPreviewIds.delete(id);
    if (activeModelPreviewIds.delete(id)) {
      listener(false);
      activateWaitingModelPreview();
    }
  };
}

export function ProjectModelPreview({ src, poster }: { src: string; poster?: string | null }) {
  const instanceId = useId();
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = hostRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      setInView(entries.some((entry) => entry.isIntersecting));
    }, { rootMargin: "240px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    return acquireModelPreviewSlot(`${src}:${instanceId}`, setActive);
  }, [inView, instanceId, src]);

  return (
    <div ref={hostRef} className="relative h-full w-full overflow-hidden bg-muted">
      <div className="absolute inset-0 grid place-items-center">
        {poster ? (
          <img
            src={poster}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover"
          />
        ) : (
          <Box className="size-8 text-muted-foreground/25" />
        )}
      </div>
      {active ? (
        <div className="pointer-events-none absolute inset-0">
          <LazyModel3dViewer src={src} poster={poster} className="h-full w-full" />
        </div>
      ) : null}
      <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/55 px-1.5 py-0.5 text-[9px] font-medium text-white">
        3D
      </span>
    </div>
  );
}
