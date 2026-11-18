"use client";

/**
 * 「3D入口」视图:3D 建模从画布技能席位独立出来的顶级工作台(2026-08-03)。
 * 结构参照剪辑中心(video-studio):薄壳 dynamic 挂工作台 + 无项目时的项目选择空态;
 * 工作台按项目 key 重挂,切项目即整体重置(与 VideoCutWorkbench 同款)。
 */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Box } from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/store/auth";
import { createBlankProject } from "@/components/moyag/blank-project";
import { useMoyag, type ProjectSummary } from "@/store/moyag";
import { resolveProjectWorkspace } from "@/lib/projects/project-workspace";
import { clearProjectDraft, isProjectDraft, markProjectDraft } from "@/lib/projects/project-draft";

const Model3dWorkspace = dynamic(
  () => import("@/components/moyag/model3d/Model3dWorkspace").then((module) => module.Model3dWorkspace),
  { ssr: false, loading: () => <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">加载 3D 工作台...</div> }
);

export function Model3dStudioView() {
  const currentProjectId = useMoyag((state) => state.currentProjectId);
  const go = useMoyag((state) => state.go);
  // 空态「新建」=直建空项目留在 3D入口(对齐剪辑中心/项目库 NewProjectMenu);ref 防连点
  const creatingRef = useRef(false);
  const draftTouchedRef = useRef(false);
  useEffect(() => {
    draftTouchedRef.current = false;
    if (!isProjectDraft(currentProjectId)) return;
    const draftProjectId = currentProjectId!;
    const deleteUntouchedDraft = () => {
      if (draftTouchedRef.current) return;
      // ?draftCleanup=1:服务端有内容就保留(同 canvas 侧),kept 时清本地标记
      void authFetch(`/api/projects/${draftProjectId}?draftCleanup=1`, { method: "DELETE", keepalive: true })
        .then((res) => res.json().catch(() => null))
        .then((data) => { if (data?.kept) clearProjectDraft(draftProjectId); })
        .catch(() => {});
    };
    window.addEventListener("pagehide", deleteUntouchedDraft);
    return () => {
      window.removeEventListener("pagehide", deleteUntouchedDraft);
      clearProjectDraft(draftProjectId);
      deleteUntouchedDraft();
    };
  }, [currentProjectId]);
  const markDraftTouched = () => {
    if (!currentProjectId || !isProjectDraft(currentProjectId)) return;
    draftTouchedRef.current = true;
    clearProjectDraft(currentProjectId);
  };
  const onCreateBlank = () => {
    if (creatingRef.current) return;
    creatingRef.current = true;
    void createBlankProject("model3d", (id) => {
      markProjectDraft(id);
      go("model3d", id);
    }).finally(() => {
      creatingRef.current = false;
    });
  };

  if (!currentProjectId) {
    return (
      <Model3dProjectPicker
        onSelect={(projectId) => go("model3d", projectId)}
        onOpenProjects={() => go("projects", null)}
        onCreate={onCreateBlank}
      />
    );
  }

  return (
    <div className="workspace-host workspace-host-model3d" onPointerDownCapture={markDraftTouched} onKeyDownCapture={markDraftTouched}>
      <Model3dWorkspace key={currentProjectId} projectId={currentProjectId} />
    </div>
  );
}

/** 项目选择空态(逐字对齐剪辑中心的选择器形态,文案换 3D 语境)。 */
function Model3dProjectPicker({
  onSelect,
  onOpenProjects,
  onCreate,
}: {
  onSelect: (projectId: string) => void;
  onOpenProjects: () => void;
  onCreate: () => void;
}) {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    (async () => {
      try {
        // authFetch 带身份:与项目库同一套可见范围(本人+本租户+公共池)
        const response = await authFetch("/api/projects", { cache: "no-store" });
        if (!response.ok) throw new Error("projects unavailable");
        const payload = (await response.json()) as { projects?: ProjectSummary[] };
        if (!disposed) {
          setProjects(Array.isArray(payload.projects)
            ? payload.projects.filter((project) => (project.workspace || resolveProjectWorkspace({ type: project.type, counts: project._count })) === "model3d")
            : []);
        }
      } catch {
        if (!disposed) setFailed(true);
      } finally {
        if (!disposed) setLoading(false);
      }
    })();
    return () => {
      disposed = true;
    };
  }, []);

  return (
    <section data-testid="model3d-project-context-picker" className="flex min-h-0 flex-1 items-center justify-center bg-background px-6 py-10 text-foreground">
      <div className="w-full max-w-3xl border-y border-border/60 py-10 sm:px-8">
        <div className="flex items-start gap-4">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-foreground/[0.04]">
            <Box className="size-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground">3D WORKBENCH</p>
            <h1 className="mt-2 text-2xl font-semibold">请先选择一个项目</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              3D 模型归属到已保存的项目。选择后即可用产品图生成 3D 模型、上传已有模型,并导出手板级打印文件。
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-2 sm:grid-cols-2">
          {loading ? <p className="col-span-full py-5 text-sm text-muted-foreground">正在读取项目...</p> : null}
          {!loading &&
            projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelect(project.id)}
                className="group flex min-h-24 flex-col justify-between border border-border/70 bg-foreground/[0.025] p-4 text-left transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:bg-foreground/[0.06] motion-reduce:transform-none"
              >
                <span className="truncate text-sm font-semibold">{project.title}</span>
                <span className="mt-3 text-xs text-muted-foreground">
                  {project.type} · {project._count?.assets || 0} 个素材
                </span>
              </button>
            ))}
        </div>

        {!loading && !projects.length ? (
          <p className="mt-6 text-sm leading-6 text-muted-foreground">
            {failed ? "项目列表暂时不可用。请从项目库重新打开一个项目。" : "还没有可用的已保存项目。"}
          </p>
        ) : null}
        <div className="mt-7 flex flex-wrap gap-2">
          <Button onClick={onOpenProjects} variant="flat">
            打开项目库
          </Button>
          <Button onClick={onCreate} variant="flat">新建项目</Button>
        </div>
      </div>
    </section>
  );
}
