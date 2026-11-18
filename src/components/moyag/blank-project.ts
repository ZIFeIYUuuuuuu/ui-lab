"use client";
import { toast } from "sonner";
import { authFetch, requireLogin } from "@/store/auth";
import { DEFAULT_PROJECT_TITLE } from "@/lib/projects/default-title";
import { projectTypeForWorkspace, type ProjectWorkspace } from "@/lib/projects/project-workspace";

/**
 * 直建空项目(顶栏/项目库/首页花心「新建项目」共用) — 不再经过 brief 表单页。
 * 项目类型由目标工作台决定，建完由 `then(id)` 进入对应入口。
 * 登录门(2026-07-18):新建项目要求先登录——匿名弹登录,登录成功后重跑本函数(带同一 then)
 * 续做「创建+跳转」,新项目不再落进 demo 公共池。后端 POST /api/projects 也 requireAuth 兜底。
 * 成功且传了 then 就调 then(id),同时返回 id 供旧式调用方;失败/未登录返回 null。
 */
export async function createBlankProject(workspace: ProjectWorkspace = "canvas", then?: (id: string) => void): Promise<string | null> {
  if (!requireLogin("新建项目需要先登录", () => void createBlankProject(workspace, then))) return null;
  try {
    const res = await authFetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // 占位标题共用单一常量:首句自动命名(auto-name)只认这个字面,别在这里另写一份
      body: JSON.stringify({ title: DEFAULT_PROJECT_TITLE, type: projectTypeForWorkspace(workspace), inputBrief: DEFAULT_PROJECT_TITLE }),
    });
    const data = (await res.json().catch(() => ({}))) as { project?: { id?: string }; error?: string };
    if (!res.ok || !data.project?.id) throw new Error(data.error || "新建项目失败");
    then?.(data.project.id);
    return data.project.id;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : "新建项目失败，请重试");
    return null;
  }
}
