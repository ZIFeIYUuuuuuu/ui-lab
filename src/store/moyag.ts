"use client";
import { create } from "zustand";
import { useAuth } from "@/store/auth";
import type { ProjectWorkspace } from "@/lib/projects/project-workspace";

export type ViewKey =
  | "home"
  | "agent-working"
  | "canvas"
  | "brands"
  | "video-studio"
  | "model3d"
  | "inspiration"
  | "resources"
  | "projects"
  | "profile"
  | "dashboard"
  | "history"
  | "copywriting"
  | "pricing"
  | "admin";

export interface ProjectPreviewTile {
  url: string;
  kind: "image" | "video" | "model3d";
  posterUrl?: string;
}

export interface ProjectSummary {
  id: string;
  title: string;
  type: string;
  workspace?: ProjectWorkspace;
  status: string;
  coverImage: string | null;
  updatedAt: string;
  _count?: {
    assets: number;
    videoTasks?: number;
    autoCutRuns?: number;
    timelineRevisions?: number;
    model3dTasks?: number;
    model3dImports?: number;
    canvases?: number;
    sourceMedia?: number;
    imageAssets?: number;
    imageSourceMedia?: number;
    canvasAssets?: number;
  };
  previews?: ProjectPreviewTile[];
}

interface MoyagState {
  view: ViewKey;
  currentProjectId: string | null;
  // 选中资产（画布）
  selectedAssetId: string | null;
  // 侧边栏折叠
  sidebarCollapsed: boolean;

  setView: (v: ViewKey) => void;
  go: (v: ViewKey, projectId?: string | null) => void;
  setSelectedAssetId: (id: string | null) => void;
  toggleSidebar: () => void;
}

// 未登录只允许首页。进入其他视图时不切 view(顶栏保持上个选中)、只弹登录弹窗,
// 登录后续跑回到同一次目标 —— 与 app-shell 渲染层 LoginGate(深链/直链兜底)互为补充。
// 判断用 token 而非 user.id:未登录时 /api/me 会回落 demo 用户,user 恒非空。
const PUBLIC_VIEWS = new Set<ViewKey>(["home"]);

export const useMoyag = create<MoyagState>((set) => ({
  view: "home",
  currentProjectId: null,
  selectedAssetId: null,
  sidebarCollapsed: false,

  setView: (v) => set({ view: v }),
  go: (v, projectId) => {
    if (!PUBLIC_VIEWS.has(v) && !useAuth.getState().token) {
      // 匿名进工作台:不切 view、只弹登录;登录成功(续跑)再回到本次目标
      useAuth.getState().openLoginPrompt("进入该工作台需要登录", () => {
        useMoyag.getState().go(v, projectId);
      });
      return;
    }
    set((s) => ({
      view: v,
      currentProjectId: projectId !== undefined ? projectId : s.currentProjectId,
    }));
  },
  setSelectedAssetId: (id) => set({ selectedAssetId: id }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}));
