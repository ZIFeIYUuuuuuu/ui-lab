import { hasProjectContent, type ProjectContentCounts } from "./project-content";

const PROJECT_DRAFT_KEY_PREFIX = "moyag:project-draft:";

function draftKey(projectId: string) {
  return `${PROJECT_DRAFT_KEY_PREFIX}${projectId}`;
}

export function markProjectDraft(projectId: string) {
  try {
    window.sessionStorage.setItem(draftKey(projectId), "1");
  } catch {
    // Session storage is optional; the project still works, it just will not auto-clean.
  }
}

export function isProjectDraft(projectId: string | null | undefined) {
  if (!projectId) return false;
  try {
    return window.sessionStorage.getItem(draftKey(projectId)) === "1";
  } catch {
    return false;
  }
}

export function clearProjectDraft(projectId: string) {
  try {
    window.sessionStorage.removeItem(draftKey(projectId));
  } catch {
    // Best effort only.
  }
}

/** A real project mutation promotes an untouched draft into a durable project. */
export function markProjectContentMutated(projectId: string) {
  clearProjectDraft(projectId);
}

/**
 * 这枚草稿标记现在该不该生效(即:项目库要不要把它藏起来)。
 *
 * ⭐ 判据是"标记着 **且** 确实没内容":项目一旦有资产/素材/画布/对话/视频/3D 任何东西,
 * 它就早不是"未动过的空草稿"了 —— 那时标记只是没被清掉的残留,不能再拿它藏卡片,
 * 更不能拿它去删项目(删除侧的同款判据在 DELETE /api/projects/[id] 的 draftCleanup 闸)。
 */
export function isHiddenDraft(projectId: string | null | undefined, counts?: ProjectContentCounts | null): boolean {
  return isProjectDraft(projectId) && !hasProjectContent(counts);
}
