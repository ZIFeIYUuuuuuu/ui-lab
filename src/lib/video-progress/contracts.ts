import type { AutoCutRunSnapshot } from "@/lib/auto-cut-run/contracts";

export const VIDEO_PROGRESS_WS_PATH = "/api/video/progress/ws";
export const VIDEO_PROGRESS_TICKET_PATH = "/progress-ticket";

export const VIDEO_PROGRESS_TERMINAL_STATUSES = ["succeeded", "failed", "blocked", "retryable_failed"] as const;

export type VideoProgressConnectionStatus = "idle" | "connecting" | "connected" | "reconnecting" | "polling" | "unavailable" | "terminal" | "closed";

export type VideoProgressRunMessage = Readonly<{
  type: "snapshot" | "progress" | "terminal";
  projectId: string;
  runId: string;
  run: AutoCutRunSnapshot;
  emittedAt: string;
}>;

export type VideoProgressMessage = VideoProgressRunMessage | Readonly<{
  type: "heartbeat";
  projectId: string;
  runId: string;
  emittedAt: string;
}> | Readonly<{
  type: "error";
  projectId: string;
  runId: string;
  code: "progress_unavailable";
  message: string;
  emittedAt: string;
}>;

export function isTerminalVideoProgressStatus(status: string): boolean {
  return (VIDEO_PROGRESS_TERMINAL_STATUSES as readonly string[]).includes(status);
}

export function videoProgressFingerprint(run: AutoCutRunSnapshot): string {
  return JSON.stringify({
    id: run.id,
    projectId: run.projectId,
    workflowMode: run.workflowMode,
    workflowVersion: run.workflowVersion,
    status: run.status,
    currentStage: run.currentStage,
    attemptCount: run.attemptCount,
    analysisProxyJobIds: run.analysisProxyJobIds,
    visualInventoryJobIds: run.visualInventoryJobIds,
    secondPassJobIds: run.secondPassJobIds,
    evidenceJobIds: run.evidenceJobIds,
    assemblyRevisionId: run.assemblyRevisionId,
    timelineRevisionId: run.timelineRevisionId,
    renderJobId: run.renderJobId,
    failureCode: run.failureCode,
    failureMessage: run.failureMessage,
    updatedAt: run.updatedAt,
  });
}

export function isVideoProgressMessage(value: unknown): value is VideoProgressMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Partial<VideoProgressMessage>;
  if (typeof message.projectId !== "string" || typeof message.runId !== "string" || typeof message.emittedAt !== "string") return false;
  if (message.type === "heartbeat") return true;
  if (message.type === "error") return message.code === "progress_unavailable" && typeof message.message === "string";
  return (message.type === "snapshot" || message.type === "progress" || message.type === "terminal")
    && Boolean(message.run)
    && typeof message.run === "object";
}
