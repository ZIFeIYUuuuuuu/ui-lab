"use client";

import { PROJECT_RENAMED_EVENT } from "@/components/moyag/chat/project-auto-name";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { VideoStudioTour } from "@/components/moyag/tour/VideoStudioTour";
import { SpecularFx } from "../specular-fx";
import { useCallback, useEffect, useRef, useState } from "react";
import { AutoVideoCanvasWorkspace, type AutoVideoSidePanelMode } from "@/components/moyag/auto-video/auto-video-canvas-workspace";
import { ProjectContextSwitcher, ProjectContextWidget } from "@/components/moyag/canvas/project-context-widget";
import { Button } from "@/components/ui/button";
import { describeVideoProjects, resolveVideoStudioAccess, type VideoProjectsStatus } from "@/components/moyag/editing-ux-safety";
import { cn } from "@/lib/utils";
import { authFetch } from "@/store/auth";
import { useMoyag, type ProjectSummary } from "@/store/moyag";
import { readManualRevisionSelection, writeManualRevisionSelection } from "./manual-revision-selection";
import { createBlankProject } from "@/components/moyag/blank-project";
import { Loader2 } from "@/components/moyag/icons";
import { isVideoStudioProject } from "@/lib/projects/project-workspace";
import { clearProjectDraft, isProjectDraft, markProjectDraft } from "@/lib/projects/project-draft";
import {
  readVideoWorkspaceMode,
  VIDEO_WORKSPACE_MODES,
  type VideoWorkspaceMode,
  writeVideoWorkspaceMode,
} from "./video-workspace-mode";

const CommandTimelineEditor = dynamic(
  () => import("@/components/moyag/command-timeline-editor").then((module) => module.CommandTimelineEditor),
  { ssr: false },
);

const LAST_VIDEO_PROJECT_KEY = "moyag:video-studio-last-project";

function readLastVideoProjectId() {
  try {
    return window.localStorage.getItem(LAST_VIDEO_PROJECT_KEY)?.trim() || null;
  } catch {
    return null;
  }
}

function writeLastVideoProjectId(projectId: string) {
  try {
    window.localStorage.setItem(LAST_VIDEO_PROJECT_KEY, projectId);
  } catch {
    // 隐私模式/禁用站点数据时不影响剪辑页，只是不持久化最近项目。
  }
}

function useVideoProjects(refreshKey?: string | null) {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [status, setStatus] = useState<VideoProjectsStatus>("loading");
  useEffect(() => {
    const renamed = (event: Event) => {
      const detail = (event as CustomEvent<{ projectId: string; title: string }>).detail;
      if (!detail || typeof detail.title !== "string") return;
      setProjects((items) => items.map((item) => item.id === detail.projectId ? { ...item, title: detail.title } : item));
    };
    window.addEventListener(PROJECT_RENAMED_EVENT, renamed);
    return () => window.removeEventListener(PROJECT_RENAMED_EVENT, renamed);
  }, []);

  useEffect(() => {
    let disposed = false;
    const load = async () => {
      setStatus("loading");
      try {
        // Keep the server's project visibility contract (本人、同租户、demo
        // 公共池及平台管理员 scope=all), rather than introducing a second
        // editing-only ownership rule in the client.
        // The manual/automatic editing services enforce owner-scoped writes.
        // Ask the picker for that same scope so a visible same-tenant project
        // cannot lead the user into a guaranteed 403/404 editing dead end.
        const response = await authFetch("/api/projects?editing=1", { cache: "no-store" });
        if (response.status === 401) {
          if (!disposed) { setProjects([]); setStatus("unauthenticated"); }
          return;
        }
        if (!response.ok) throw new Error("projects unavailable");
        const payload = await response.json() as { projects?: ProjectSummary[] };
        if (!disposed) {
          const projects = Array.isArray(payload.projects)
            ? payload.projects.filter((project) => isVideoStudioProject({ type: project.type, counts: project._count }))
            : [];
          setProjects(projects);
          setStatus("ready");
        }
      } catch {
        if (!disposed) { setProjects([]); setStatus("unavailable"); }
      }
    };
    void load();
    return () => { disposed = true; };
  }, [refreshKey]);
  return { projects, status };
}

export function VideoStudioView() {
  const currentProjectId = useMoyag((state) => state.currentProjectId);
  const go = useMoyag((state) => state.go);
  const [projectRefreshKey, setProjectRefreshKey] = useState(0);
  const [clipProjectCreateFailed, setClipProjectCreateFailed] = useState(false);
  const clipProjectCreateRef = useRef(false);
  const pendingClipProjectIdRef = useRef<string | null>(null);
  const projectState = useVideoProjects(`${currentProjectId || "none"}:${projectRefreshKey}`);
  const access = resolveVideoStudioAccess({ ...projectState, currentProjectId });
  const currentIsDraft = isProjectDraft(currentProjectId);
  const displayAccess = currentIsDraft && projectState.status !== "unauthenticated"
    ? "ready"
    : clipProjectCreateFailed
    ? access
    : access === "no_project" || access === "project_unavailable"
      ? "select_project"
      : access;

  useEffect(() => {
    if (!isProjectDraft(currentProjectId)) return;
    const draftProjectId = currentProjectId!;
    const deleteUntouchedDraft = () => {
      if (!isProjectDraft(draftProjectId)) return;
      clearProjectDraft(draftProjectId);
      // ?draftCleanup=1:服务端有内容就保留 —— 标记已清,但项目本身不能因此被删
      void authFetch(`/api/projects/${draftProjectId}?draftCleanup=1`, { method: "DELETE", keepalive: true }).catch(() => {});
    };
    window.addEventListener("pagehide", deleteUntouchedDraft);
    return () => {
      window.removeEventListener("pagehide", deleteUntouchedDraft);
      deleteUntouchedDraft();
    };
  }, [currentProjectId]);

  // 直接进入剪辑中心时自动恢复最近剪辑项目；一个都没有时直接创建剪辑项目，
  // 不要求用户先去项目库绕一圈。非剪辑项目不会被带入剪辑中心。
  useEffect(() => {
    if (projectState.status !== "ready") return;
    if (currentProjectId && currentIsDraft) {
      pendingClipProjectIdRef.current = null;
      clipProjectCreateRef.current = false;
      return;
    }
    const currentExists = currentProjectId
      ? projectState.projects.some((project) => project.id === currentProjectId)
      : false;
    if (currentProjectId && currentExists) {
      pendingClipProjectIdRef.current = null;
      clipProjectCreateRef.current = false;
      writeLastVideoProjectId(currentProjectId);
      return;
    }
    if (pendingClipProjectIdRef.current) {
      // The POST succeeded and navigation already points at this exact ID.
      // Wait for the refreshed project list instead of creating another one.
      return;
    }
    if (projectState.projects.length > 0) {
      const rememberedId = readLastVideoProjectId();
      const recentProject = projectState.projects.find((project) => project.id === rememberedId) || projectState.projects[0]!;
      go("video-studio", recentProject.id);
      return;
    }
    if (clipProjectCreateRef.current) return;
    clipProjectCreateRef.current = true;
    void createBlankProject("video-studio", (id) => {
      pendingClipProjectIdRef.current = id;
      markProjectDraft(id);
      go("video-studio", id);
    }).then((id) => {
      if (!id) {
        clipProjectCreateRef.current = false;
        setClipProjectCreateFailed(true);
      }
    }).finally(() => {
      if (!pendingClipProjectIdRef.current) clipProjectCreateRef.current = false;
    });
  }, [currentIsDraft, currentProjectId, go, projectState.projects, projectState.status]);

  if (displayAccess === "loading") return <VideoStudioLoading />;
  if (displayAccess === "select_project" || displayAccess === "no_project") return <VideoStudioAccessState access={displayAccess} onOpenProjects={() => go("projects", null)} onRetry={() => setProjectRefreshKey((value) => value + 1)} />;
  if (displayAccess !== "ready" || !currentProjectId) return <VideoStudioAccessState access={displayAccess} onOpenProjects={() => go("projects", null)} onRetry={() => setProjectRefreshKey((value) => value + 1)} />;
  return <div className="contents"><VideoCutWorkbench key={currentProjectId} currentProjectId={currentProjectId} projects={projectState.projects} onChangeProject={(projectId) => go("video-studio", projectId)} onOpenProjects={() => go("projects", null)} /></div>;
}

function VideoStudioLoading() {
  return <section data-testid="video-studio-loading" className="modern-video-cut-workbench flex min-h-0 flex-1 items-center justify-center bg-[#171717] text-muted-foreground">
    <Loader2 className="size-6 animate-spin" />
  </section>;
}

function VideoStudioAccessState({ access, onOpenProjects, onRetry }: { access: ReturnType<typeof resolveVideoStudioAccess>; onOpenProjects: () => void; onRetry: () => void }) {
  const content = access === "select_project"
    ? { title: "正在打开最近访问的项目", detail: "正在为你恢复最近使用的剪辑项目。" }
    : access === "login_required"
      ? { title: "请先登录", detail: "登录后才能读取这个项目，当前页面没有执行任何剪辑操作。" }
      : access === "no_project"
        ? { title: "还没有可用的剪辑项目", detail: "请先在项目库创建或打开一个项目，然后再进入剪辑中心。" }
      : access === "project_unavailable"
        ? { title: "无法打开这个项目", detail: "项目可能已删除，或当前账号没有访问权限。请选择你自己的项目。" }
        : { title: "暂时无法读取项目", detail: "网络或项目服务暂时不可用。你的素材和时间线没有被修改。" };
  return <section data-testid="video-studio-access-state" className="modern-video-cut-workbench flex min-h-0 flex-1 items-center justify-center bg-[#171717] px-6 py-10 text-foreground">
    <div className="w-full max-w-xl border border-border/70 bg-card p-6 shadow-sm" role="status" aria-live="polite">
      <h1 className="text-xl font-semibold">{content.title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{content.detail}</p>
      {access !== "select_project" ? <div className="mt-5 flex flex-wrap gap-2">{access === "login_required" ? <Button variant="flat" onClick={onOpenProjects}>打开项目库并登录</Button> : null}{access === "unavailable" ? <Button onClick={onRetry} variant="flat">重试</Button> : null}{access !== "login_required" ? <Button variant="flat" onClick={onOpenProjects}>打开项目库</Button> : null}</div> : null}
    </div>
  </section>;
}

function VideoProjectSwitcher({ currentProjectId, projects, onChangeProject, compact }: {
  currentProjectId: string;
  projects: readonly ProjectSummary[];
  onChangeProject: (projectId: string) => void;
  compact: boolean;
}) {
  const currentProject = projects.find((project) => project.id === currentProjectId);
  const describedProjects = describeVideoProjects(projects.map((project) => ({ id: project.id, title: project.title || "未命名项目", type: project.type, updatedAt: project.updatedAt, assetCount: project._count?.assets || 0 })));
  const currentLabel = describedProjects.find((project) => project.id === currentProjectId)?.selectLabel || currentProject?.title || "当前项目";
  return (
    <div data-video-project-switcher role="group" aria-label="切换剪辑项目">
      {/* 与无限画布共用同一份自绘菜单：按钮拥有唯一焦点入口，避免透明
          native select 造成双焦点/双重点击，并保证遮罩、选中态和键盘语义一致。 */}
      <ProjectContextSwitcher
        options={describedProjects.map((project) => ({ id: project.id, label: project.selectLabel, name: projects.find((item) => item.id === project.id)?.title || "未命名项目" }))}
        currentId={currentProjectId}
        currentLabel={compact ? "切换项目" : currentLabel}
        onSwitch={onChangeProject}
        onRename={async (id, title) => {
          const response = await authFetch(`/api/projects/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title }) });
          const data = await response.json().catch(() => null);
          if (!response.ok) throw new Error(data?.error || "项目重命名失败，请重试");
          window.dispatchEvent(new CustomEvent(PROJECT_RENAMED_EVENT, { detail: { projectId: id, title: data?.project?.title || title } }));
        }}
        ariaLabel="切换剪辑项目"
      />
    </div>
  );
}

/**
 * The automatic and manual workbenches intentionally share one mode switch.
 * Keeping the markup in one component prevents the two headers from drifting
 * back to different materials or interaction states.
 */
function EditingModeTabs({ workspaceMode, onChangeMode }: {
  workspaceMode: VideoWorkspaceMode;
  onChangeMode: (mode: VideoWorkspaceMode) => void;
}) {
  const reducedMotion = useReducedMotion();
  return (
    <div className="video-mode-switch" data-video-mode-tabs role="tablist" aria-label="剪辑模式">
      {!reducedMotion && <SpecularFx />}
      <svg width="0" height="0" aria-hidden="true" className="pointer-events-none absolute">
        <defs>
          <filter id="video-mode-refraction" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            {/* Neutral R/G in the middle keeps the picture steady. The bevel shifts samples along the edge normals. */}
            <feImage href="/brand/video-mode-refraction.png" x="0%" y="0%" width="100%" height="100%" preserveAspectRatio="none" result="bevel" />
            <feDisplacementMap in="SourceGraphic" in2="bevel" scale="14" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <motion.span
        aria-hidden="true"
        data-video-mode-lens
        initial={false}
        animate={{ x: workspaceMode === "automatic" ? "0%" : "100%" }}
        transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 37 }}
      />
      {VIDEO_WORKSPACE_MODES.map((item) => (
        <Button
          key={item.value}
          type="button"
          variant="ghost"
          size="sm"
          role="tab"
          aria-selected={workspaceMode === item.value}
          aria-controls={workspaceMode === item.value ? `${item.value}-editing-surface` : undefined}
          aria-label={`${item.label}：${item.caption}`}
          data-video-mode-button={item.value}
          onClick={() => onChangeMode(item.value)}
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
}

function EditingWorkbenchHeader({ currentProjectId, projects, onChangeProject, onOpenProjects, workspaceMode, onChangeMode }: {
  currentProjectId: string;
  projects: readonly ProjectSummary[];
  onChangeProject: (projectId: string) => void;
  onOpenProjects: () => void;
  workspaceMode: VideoWorkspaceMode;
  onChangeMode: (mode: VideoWorkspaceMode) => void;
}) {
  const projectTitle = projects.find((project) => project.id === currentProjectId)?.title || "未命名项目";
  return (
    <header data-editing-workbench-header className="editing-workbench-header relative flex min-h-[76px] shrink-0 items-center justify-center px-3 py-2 md:px-5">
      <div data-editing-project-context className="editing-project-context">
        {/* 与无限画布同一项目上下文控件；它是独立的左侧控制，不属于模式切换壳。 */}
        <ProjectContextWidget
          title={projectTitle}
          subtitle={workspaceMode === "manual" ? "手动剪辑" : undefined}
          onBack={onOpenProjects}
        >
          <VideoProjectSwitcher currentProjectId={currentProjectId} projects={projects} onChangeProject={onChangeProject} compact={workspaceMode === "automatic"} />
        </ProjectContextWidget>
      </div>
      <EditingModeTabs workspaceMode={workspaceMode} onChangeMode={onChangeMode} />
    </header>
  );
}

function VideoCutWorkbench({ currentProjectId, projects, onChangeProject, onOpenProjects }: { currentProjectId: string; projects: readonly ProjectSummary[]; onChangeProject: (projectId: string) => void; onOpenProjects: () => void }) {
  // Keep the server and hydration frames deterministic, then read the
  // shareable URL on the client. Do not persist the server fallback before
  // that read or a refreshed ?mode=manual link is rewritten to automatic.
  const [workspaceMode, setWorkspaceMode] = useState<VideoWorkspaceMode>("automatic");
  const [sidePanelMode, setSidePanelMode] = useState<AutoVideoSidePanelMode>("agent");
  const [manualLoadRetryKey, setManualLoadRetryKey] = useState(0);
  const [workspaceModeHydrated, setWorkspaceModeHydrated] = useState(false);
  const [scriptTimelineRevisionId, setScriptTimelineRevisionId] = useState<string | null>(() => readManualRevisionSelection(currentProjectId));
  const [manualBranchSourceRevisionId, setManualBranchSourceRevisionId] = useState<string | null>(null);
  const selectManualTimelineRevision = useCallback((timelineRevisionId: string) => {
    setManualBranchSourceRevisionId(null);
    setScriptTimelineRevisionId(timelineRevisionId);
    writeManualRevisionSelection(currentProjectId, timelineRevisionId);
  }, [currentProjectId]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setWorkspaceMode(readVideoWorkspaceMode());
      setWorkspaceModeHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!workspaceModeHydrated) return;
    writeVideoWorkspaceMode(workspaceMode);
  }, [workspaceMode, workspaceModeHydrated]);
  const openScriptTimeline = (timelineRevisionId: string) => {
    setManualBranchSourceRevisionId(timelineRevisionId);
    setWorkspaceMode("manual");
  };

  return (
    <div data-workspace-mode={workspaceMode} className={cn("modern-video-cut-workbench editing-workbench-shell flex min-h-0 flex-1 flex-col overflow-hidden bg-[#171717] text-foreground", workspaceMode === "manual" && "modern-video-cut-workbench-manual")}>
      {workspaceModeHydrated && <VideoStudioTour mode={workspaceMode} onPrepareAutomatic={() => setSidePanelMode("agent")} />}
      <EditingWorkbenchHeader currentProjectId={currentProjectId} projects={projects} onChangeProject={onChangeProject} onOpenProjects={onOpenProjects} workspaceMode={workspaceMode} onChangeMode={setWorkspaceMode} />
      {workspaceMode === "automatic"
        ? <div id="automatic-editing-surface" role="tabpanel" tabIndex={0} className="editing-automatic-surface flex min-h-0 min-w-0 flex-1 flex-col lg:overflow-hidden"><AutoVideoCanvasWorkspace key={currentProjectId} projectId={currentProjectId} sidePanelMode={sidePanelMode} onSidePanelModeChange={setSidePanelMode} onOpenManual={openScriptTimeline} onTimelineRevisionChange={setScriptTimelineRevisionId} /></div>
        : <div id="manual-editing-surface" role="tabpanel" tabIndex={0} className="editing-manual-surface manual-editor-scroll moyag-scroll min-h-0 flex-1 overflow-y-auto"><CommandTimelineEditor key={`${currentProjectId}:${manualLoadRetryKey}`} projectId={currentProjectId} timelineRevisionId={scriptTimelineRevisionId} branchFromTimelineRevisionId={manualBranchSourceRevisionId} onRevisionChange={selectManualTimelineRevision} onOpenProjects={onOpenProjects} onRetry={() => setManualLoadRetryKey((value) => value + 1)} /></div>}
    </div>
  );
}
