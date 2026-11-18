"use client";

import dynamic from "next/dynamic";

const ModernVideoStudioView = dynamic(
  () => import("@/components/moyag/views/modern/video-studio-modern").then((module) => module.VideoStudioView),
  { ssr: false, loading: () => <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">加载新版工作区...</div> }
);

export function VideoStudioView() {
  return (
    <div className="workspace-host workspace-host-video">
      <ModernVideoStudioView />
    </div>
  );
}
