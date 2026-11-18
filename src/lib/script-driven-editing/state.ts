export type StageStatus = "empty" | "loading" | "queued" | "running" | "succeeded" | "failed" | "blocked" | "retryable_failed";

export type StageState = Readonly<{ status: StageStatus; detail?: string; code?: string | null }>;

export function selectLatestReplayJobs<T extends Readonly<{ id: string; replayOfJobId: string | null }>>(jobs: readonly T[]) {
  const replayedIds = new Set(jobs.map((job) => job.replayOfJobId).filter((id): id is string => Boolean(id)));
  const leaves = jobs.filter((job) => !replayedIds.has(job.id));
  return leaves.length ? leaves : jobs;
}

const TERMINAL_SUCCESS = new Set(["succeeded", "ready", "matched", "planned", "projected"]);
const TERMINAL_FAILURE = new Set(["failed", "invalid", "error"]);
const BLOCKED = new Set(["blocked", "disabled", "needs_clarification"]);
const RETRYABLE_FAILURE = new Set(["retryable_failed", "retryable"]);

export function stageStateFromStatuses(statuses: readonly string[], emptyDetail = "暂无后端数据"): StageState {
  if (!statuses.length) return { status: "empty", detail: emptyDetail };
  if (statuses.some((status) => RETRYABLE_FAILURE.has(status))) return { status: "retryable_failed", detail: "后端允许重试" };
  if (statuses.some((status) => BLOCKED.has(status))) return { status: "blocked", detail: "后端阻塞了该阶段" };
  if (statuses.some((status) => TERMINAL_FAILURE.has(status))) return { status: "failed", detail: "后端任务失败" };
  if (statuses.every((status) => TERMINAL_SUCCESS.has(status))) return { status: "succeeded", detail: "后端已完成" };
  if (statuses.some((status) => status === "queued" || status === "leased")) return { status: "queued", detail: "已进入持久化队列" };
  return { status: "running", detail: "后端正在处理" };
}

export function renderStageState(status: string | undefined, detail?: string, code?: string | null): StageState {
  if (!status) return { status: "empty", detail: "尚未创建 RenderJob" };
  if (status === "queued" || status === "materializing") return { status: "queued", detail: detail || "等待 RenderJob worker" };
  if (["rendering", "validating", "storing"].includes(status)) return { status: "running", detail: detail || status };
  if (status === "succeeded") return { status: "succeeded", detail: detail || "MP4 已完成", code };
  if (status === "retryable_failed") return { status: "retryable_failed", detail: detail || "后端允许重试", code };
  if (status === "blocked") return { status: "blocked", detail: detail || "后端阻塞", code };
  return { status: "failed", detail: detail || "渲染失败", code };
}

export function renderQueueStageState(status: string | undefined, detail?: string, code?: string | null): StageState {
  if (!status) return { status: "empty", detail: "尚未创建 RenderJob" };
  if (["queued", "materializing"].includes(status)) return renderStageState(status, detail, code);
  if (["succeeded", "rendering", "validating", "storing"].includes(status)) return { status: "succeeded", detail: detail || "已离开队列", code };
  return renderStageState(status, detail, code);
}
