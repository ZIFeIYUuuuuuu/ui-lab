/**
 * 项目"有没有内容"的**单一判据**。
 *
 * 为什么单独成模块:这条判据同时被两侧用来决定"一个项目还算不算未动过的空草稿"——
 *   ① 服务端:DELETE /api/projects/[id]?draftCleanup=1(客户端的草稿自动清理)据此拒绝删除;
 *   ② 客户端:项目库据此决定那枚 sessionStorage 草稿标记要不要生效(隐藏卡片)。
 * 两边各写一份必然漂移,而漂移的后果很重:**有资产的项目被当草稿藏起来,甚至被自动删掉**。
 * 所以清单只此一份(与 src/app/api/projects/route.ts 的 _count 同源)。
 */

/** 与 Prisma `Project._count` 的选择集对齐(见 /api/projects 的 withPreviews 分支)。 */
export interface ProjectContentCounts {
  assets?: number | null;
  canvases?: number | null;
  canvasStates?: number | null;
  conversations?: number | null;
  messages?: number | null;
  videoTasks?: number | null;
  autoCutRuns?: number | null;
  timelineRevisions?: number | null;
  model3dTasks?: number | null;
  model3dImports?: number | null;
  cadModels?: number | null;
  sourceMedia?: number | null;
  generationHistory?: number | null;
  designRuns?: number | null;
}

/**
 * 任一项 > 0 = 有内容 = 不是"未动过的空草稿"。
 * 刻意**不按状态过滤**(例如 videoTasks 不筛 succeeded):只要用户在这个项目里产生过任何一行
 * ——失败的重试、上传的素材、聊过的一句 —— 它就不再是干净的空白项目,不该被静默清掉。
 */
export function hasProjectContent(counts?: ProjectContentCounts | null): boolean {
  if (!counts) return false;
  return Object.values(counts).some((n) => typeof n === "number" && n > 0);
}
