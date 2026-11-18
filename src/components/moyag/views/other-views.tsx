"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { useMoyag, type ViewKey } from "@/store/moyag";
import { BrandMark } from "@/components/moyag/BrandMark";

const ViewLoading = () => (
  <div data-testid="view-loading" className="flex min-h-[280px] flex-1 items-center justify-center px-6 py-12 text-sm text-muted-foreground">
    <div className="flex flex-col items-center gap-3">
      <BrandMark size="clamp(28px, 4vw, 40px)" />
      <span>正在加载工作区...</span>
    </div>
  </div>
);

const HomeView = dynamic(() => import("@/components/moyag/views/home").then((module) => module.HomeView), { ssr: false, loading: ViewLoading });
const AgentWorkingView = dynamic(() => import("@/components/moyag/views/agent-working").then((module) => module.AgentWorkingView), { ssr: false, loading: ViewLoading });
const CanvasView = dynamic(() => import("@/components/moyag/views/canvas").then((module) => module.CanvasView), { ssr: false, loading: ViewLoading });
const BrandsView = dynamic(() => import("@/components/moyag/views/brands").then((module) => module.BrandsView), { ssr: false, loading: ViewLoading });
const InspirationView = dynamic(() => import("@/components/moyag/views/inspiration").then((module) => module.InspirationView), { ssr: false, loading: ViewLoading });
const ResourcesView = dynamic(() => import("@/components/moyag/views/resources").then((module) => module.ResourcesView), { ssr: false, loading: ViewLoading });
const ProjectsView = dynamic(() => import("@/components/moyag/views/projects").then((module) => module.ProjectsView), { ssr: false, loading: ViewLoading });
const ProfileView = dynamic(() => import("@/components/moyag/views/profile").then((module) => module.ProfileView), { ssr: false, loading: ViewLoading });
const DashboardView = dynamic(() => import("@/components/moyag/views/dashboard").then((module) => module.DashboardView), { ssr: false, loading: ViewLoading });
const HistoryView = dynamic(() => import("@/components/moyag/views/history").then((module) => module.HistoryView), { ssr: false, loading: ViewLoading });
const CopywritingView = dynamic(() => import("@/components/moyag/views/copywriting").then((module) => module.CopywritingView), { ssr: false, loading: ViewLoading });
const AdminView = dynamic(() => import("@/components/moyag/views/admin").then((module) => module.AdminView), { ssr: false, loading: ViewLoading });

const VIEWS: Partial<Record<ViewKey, ComponentType>> = {
  home: HomeView,
  "agent-working": AgentWorkingView,
  canvas: CanvasView,
  brands: BrandsView,
  inspiration: InspirationView,
  resources: ResourcesView,
  projects: ProjectsView,
  profile: ProfileView,
  dashboard: DashboardView,
  history: HistoryView,
  copywriting: CopywritingView,
  admin: AdminView,
};

export function OtherViews() {
  const view = useMoyag((state) => state.view);
  const Current = VIEWS[view] ?? HomeView;
  return <Current />;
}
