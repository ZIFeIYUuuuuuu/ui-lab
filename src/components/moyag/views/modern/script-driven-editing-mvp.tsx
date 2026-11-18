"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AlertTriangle from "lucide-react/dist/esm/icons/alert-triangle.js";
import Check from "lucide-react/dist/esm/icons/check.js";
import CircleDashed from "lucide-react/dist/esm/icons/circle-dashed.js";
import FileText from "lucide-react/dist/esm/icons/file-text.js";
import Film from "lucide-react/dist/esm/icons/film.js";
import LoaderCircle from "lucide-react/dist/esm/icons/loader-circle.js";
import Play from "lucide-react/dist/esm/icons/play.js";
import RefreshCcw from "lucide-react/dist/esm/icons/refresh-ccw.js";
import Trash2 from "lucide-react/dist/esm/icons/trash-2.js";
import Upload from "lucide-react/dist/esm/icons/upload.js";
import XCircle from "lucide-react/dist/esm/icons/x-circle.js";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  compileScript,
  confirmScript,
  approveAutoCutCandidates,
  approveAgentExecutionApproval,
  acceptTimelinePreview,
  createAssembly,
  createRenderJob,
  createAgentExecution,
  createAgentExecutionStream,
  createAssistantChat,
  converseAgentExecution,
  converseAgentExecutionStream,
  deleteScriptDraft,
  EditingApiError,
  enqueueEvidence,
  enqueueVisualInventory,
  ensureTimelineRevision,
  getAssembly,
  getAnalysisProxyJob,
  getAgentExecution,
  getLatestActiveAgentExecution,
  getAutoCutRun,
  getEvidenceJob,
  getMediaIndexJob,
  getProject,
  getLatestTimelineRevision,
  getRenderJob,
  getSourceMediaState,
  retrySourceMediaIndex,
  getTimelineRevision,
  getVisualInventoryJob,
  listTimelinePreviews,
  listVisualSpans,
  listAssemblyRevisions,
  listActiveAgentExecutionApprovals,
  listPendingAgentExecutionApprovals,
  listAutoCutRuns,
  listEvidenceSpans,
  listScripts,
  listRenderJobs,
  listVisualInventory,
  projectAssembly,
  readScriptFile,
  replayVisualInventory,
  replaceAssemblyCandidate,
  registerLocalSource,
  renderOutputUrl,
  retryAutoCutRender,
  stopAgentExecution,
  saveScriptDraft,
  uploadSourceMedia,
  type AssemblyRevision,
  type AgentExecutionApprovalRequest,
  type AgentExecutionApproval,
  type AgentExecutionPreview,
  type AgentExecutionProjection,
  type AutoCutRun,
  type AnalysisProxyJob,
  type EvidenceJob,
  type EvidenceSpan,
  type MediaIndexJob,
  type Project,
  type ScriptCompilation,
  type SourceMedia,
  type SourceMediaIngestResponse,
  type SourceMediaState,
  type VisualInventoryJob,
  type VisualInventorySpan,
  type VisualInventoryStatus,
  type AgentPublicStreamEvent,
} from "@/lib/script-driven-editing/client";
import { isSupportedMediaFile, runBoundedUploadQueue, type UploadQueueResult } from "@/lib/media-index/upload-queue";
import { SOURCE_MEDIA_UPLOAD_SURFACES } from "@/lib/media-index/source-media-surface";
import { runBoundedTasks } from "@/lib/concurrency/bounded";
import { reuseMutationAttempt, type MutationAttempt } from "@/lib/http/mutation-attempt";
import { selectWorkspaceAssembly, selectWorkspaceScript, workspaceScriptCards, workspaceScriptTitle } from "./script-selection";
import {
  subscribeToAutoCutProgress,
} from "@/lib/video-progress/client";
import type { VideoProgressConnectionStatus, VideoProgressMessage } from "@/lib/video-progress/contracts";
import { renderQueueStageState, renderStageState, selectLatestReplayJobs, stageStateFromStatuses, type StageState, type StageStatus } from "@/lib/script-driven-editing/state";
import { isAutoCutRunResumable } from "@/lib/auto-cut-run/resume-policy";
import { LIVE_POLL_FAST_INTERVAL_MS, LIVE_POLL_SLOW_INTERVAL_MS, livePollingSchedule } from "@/lib/script-driven-editing/live-polling";
import { useRenderOutputPlayback } from "@/components/moyag/use-render-output-playback";
import type { ReactNode } from "react";
import type { AgentOperationResult, ConversationMessage } from "@/lib/autocut-harness/contracts";
import { approvalPresentation } from "@/components/moyag/auto-video/approval-presentation";
import { publicEditingAssistantText } from "@/components/moyag/editing-ux-safety";
import { editingEffectScopeForMessage, routeAssistantMessage } from "@/lib/video-studio/assistant-chat-intent";
import { requiresAudioIndexForRequirements } from "@/lib/evidence-mode";
import { AUTO_EDITING_SKILL_ID } from "@/lib/video-studio/editing-skill-constants";
import { useAuth } from "@/store/auth";

const POLL_INTERVAL_MS = LIVE_POLL_FAST_INTERVAL_MS;
const POLL_TIMEOUT_MS = 30 * 60 * 1_000;
const REFRESH_READ_CONCURRENCY = 6;

type TrackedState = {
  sourceMediaIds: string[];
  scriptId: string | null;
  storySpecId: string | null;
  evidenceJobIds: string[];
  assemblyRevisionId: string | null;
  assemblyIdempotencyKey: string | null;
  timelineRevisionId: string | null;
  projectionIdempotencyKey: string | null;
  renderJobId: string | null;
  autoCutRunId: string | null;
  agentExecutionId: string | null;
  pipelineStarted: boolean;
};

type PhaseKey = "source" | "script" | "visual" | "evidence" | "assembly" | "timeline" | "render";
type PhaseError = Readonly<{ message: string; code: string | null; status: number | null }>;

export function withoutPhaseError(
  errors: Partial<Record<PhaseKey, PhaseError>>,
  phase: PhaseKey,
) {
  const next = { ...errors };
  delete next[phase];
  return next;
}

export function mergePhaseErrors(
  refreshErrors: Partial<Record<PhaseKey, PhaseError>>,
  actionErrors: Partial<Record<PhaseKey, PhaseError>>,
) {
  // An explicit action failure is stronger evidence than a background polling
  // failure for the same phase.
  return { ...refreshErrors, ...actionErrors };
}

export async function refreshAfterCommittedMutation(
  refresh: () => Promise<void>,
  onRefreshError: (error: unknown) => void,
  timeoutMs?: number,
) {
  try {
    const refreshPromise = refresh();
    if (timeoutMs === undefined) {
      await refreshPromise;
    } else {
      await Promise.race([
        refreshPromise,
        new Promise<never>((_, reject) => globalThis.setTimeout(
          () => reject(new Error("页面状态同步超时，后台任务仍会继续")),
          timeoutMs,
        )),
      ]);
    }
    return true;
  } catch (error) {
    // The mutation already committed. A failed read-back must stay a
    // recoverable synchronization warning; reporting the action itself as
    // failed encourages duplicate Run creation, approval, or render retries.
    onRefreshError(error);
    return false;
  }
}

export async function settleRefreshBatch<T>(requests: readonly Promise<T>[]) {
  const settled = await Promise.allSettled(requests);
  const values: T[] = [];
  let error: unknown = null;
  for (const item of settled) {
    if (item.status === "fulfilled") values.push(item.value);
    else if (error === null) error = item.reason;
  }
  return { values, error } as const;
}

export async function settleRefreshTasks<T, R>(
  items: readonly T[],
  maxConcurrency: number,
  task: (item: T, index: number) => Promise<R>,
) {
  const outcomes = await runBoundedTasks(items, maxConcurrency, task);
  const values: R[] = [];
  let error: unknown = null;
  for (const outcome of outcomes) {
    if (outcome.status === "fulfilled") values.push(outcome.value as R);
    else if (error === null) error = outcome.reason;
  }
  return { values, error } as const;
}

const EMPTY_TRACKED: TrackedState = {
  sourceMediaIds: [],
  scriptId: null,
  storySpecId: null,
  evidenceJobIds: [],
  assemblyRevisionId: null,
  assemblyIdempotencyKey: null,
  timelineRevisionId: null,
  projectionIdempotencyKey: null,
  renderJobId: null,
  autoCutRunId: null,
  agentExecutionId: null,
  pipelineStarted: false,
};

function randomKey(prefix: string) {
  return typeof crypto.randomUUID === "function" ? `${prefix}:${crypto.randomUUID()}` : `${prefix}:${Date.now()}:${Math.random().toString(36).slice(2)}`;
}

/** Stable identity lets the browser recover an admitted long-running turn. */
export function executionIdForAttempt(attemptKey: string) {
  return "execution-" + attemptKey.replace(/[^a-zA-Z0-9_-]/g, "-");
}

function agentExecutionStorageKey(projectId: string, userId = "anonymous") {
  return `moyag:agent-execution:${userId}:${projectId}`;
}

export function isAgentExecutionActive(execution: AgentExecutionProjection | null) {
  return Boolean(execution && ["running", "awaiting_user", "cancelling"].includes(execution.status));
}

/**
 * An awaiting-user Execution remains resumable, but no backend work is moving
 * until the user acts. Polling it like a running task multiplies idle database
 * reads across every open editing tab.
 */
export function agentExecutionNeedsPolling(execution: AgentExecutionProjection | null) {
  return Boolean(execution && (execution.assistantRequestInProgress || ["running", "cancelling"].includes(execution.status)));
}

/**
 * A browser may converse with an Execution only after the previous Harness
 * turn has durably yielded to the user. `running` is not a resumable prompt:
 * it means another request/Worker still owns the official Session.
 */
export function canConverseAgentExecution(execution: AgentExecutionProjection | null) {
  return execution?.status === "awaiting_user" && !execution.assistantRequestInProgress;
}

export function isRecoverableSubmittedExecution(
  execution: AgentExecutionProjection | null,
  expectedExecutionId: string | null,
): execution is AgentExecutionProjection {
  return Boolean(
    execution
    && isAgentExecutionActive(execution)
    // Never attach a new request to an arbitrary active task. A null expected
    // id means the admission response was lost before the server returned its
    // identity; the caller must show an indeterminate-state message instead.
    && Boolean(expectedExecutionId)
    && execution.id === expectedExecutionId,
  );
}

export function selectHarnessRenderJobId(execution: AgentExecutionProjection | null) {
  return execution?.latestSuccessfulRender?.renderJobId || null;
}

export function canStartHarnessPipeline(input: Readonly<{
  execution: AgentExecutionProjection | null;
  sourceReady: boolean;
  scriptReady: boolean;
  busyAction: string | null;
}>) {
  if (!input.sourceReady || !input.scriptReady || input.busyAction !== null) return false;
  // Once an Execution is admitted, the start button no longer owns it.
  // `running` is polled, `awaiting_user` is continued through explicit chat or
  // approval, and `cancelling` is left to the cancellation worker. This also
  // prevents a refreshed or second tab from opening a concurrent DSH turn.
  if (isAgentExecutionActive(input.execution)) return false;
  return true;
}

export function shouldRestartTerminalAgentExecution(error: unknown) {
  return error instanceof EditingApiError && error.status === 409 && error.code === "execution_terminal";
}

export { reuseMutationAttempt };

function errorInfo(error: unknown): PhaseError {
  if (error instanceof EditingApiError) return { message: error.message, code: error.code, status: error.status };
  return { message: error instanceof Error ? error.message : "未知后端错误", code: null, status: null };
}

export function isForeignOrMissingExecution(error: unknown) {
  const info = errorInfo(error);
  const value = error && typeof error === "object" ? error as { status?: unknown; code?: unknown } : {};
  const code = info.code || (typeof value.code === "string" ? value.code : null);
  const status = info.status ?? (typeof value.status === "number" ? value.status : null);
  return code === "execution_scope" || status === 404;
}

export function publicAutoCutStartError(error: unknown) {
  const info = errorInfo(error);
  if (info.status === 401) return "登录状态已失效，请重新登录后再试。";
  if (info.status === 403) return "你没有操作这个项目的权限。";
  if (info.status === 402 || info.code === "insufficient_credits") return "积分不足，请充值后再启动自动剪辑。";
  if (info.code === "execution_scope" || info.code === "assistant_request_in_progress") {
    return "当前项目已有剪辑任务在处理，状态会在对话中更新，无需重复启动。";
  }
  if (info.code === "execution_admission_unknown") {
    return "剪辑任务提交状态暂时无法确认，请刷新页面后再查看；系统没有接管其他任务。";
  }
  if (["model_runtime_failed", "policy_failed_closed", "policy_recovery_failed", "dispatch_scheduler_failed"].includes(info.code || "")) {
    return "智能剪辑服务暂时不可用，请稍后重试；你的素材、脚本和项目内容没有被修改。";
  }
  return info.message;
}

export function publicAgentDecisionMessage(result: AgentOperationResult) {
  const rawSummary = result.decision.summary;
  const summary = publicEditingAssistantText(rawSummary);
  const exposesRuntime = /deepseek|harness|qwen|model[_ -]?runtime|cordis|json-?rpc|prisma|stack trace|TimelineRevision|RenderJob|SHA-?256|executionId|\/api\/video\/editing/i.test(summary);
  const hasServerVerifiedRender = /已由服务端核验本 Session 的真实成片/u.test(rawSummary);
  // The orchestration adapter uses these summaries for auditability. They are
  // not conversational replies and must never leak into the user-facing chat.
  const isInternalPolicySummary = /^(?:policy accepted|operation accepted|existing operation returned)\b/i.test(summary);
  if (result.decision.outcome === "awaiting_user" && result.decision.code === "execution_request_approval") {
    return "当前操作需要审批。请核对对话中的具体操作和预算；没有明确审批内容时，请勿直接确认。";
  }
  if (summary && !exposesRuntime && !isInternalPolicySummary && (result.decision.outcome === "awaiting_user" || result.decision.outcome === "completed")) return summary;
  if (result.decision.outcome === "awaiting_user" && hasServerVerifiedRender) {
    return "新的可播放成片已经生成并完成系统校验。请在画布中播放、下载，或继续告诉我需要调整的地方。";
  }
  if (result.decision.outcome === "awaiting_user") return "本轮处理已暂停，但系统没有返回明确的待确认事项。你可以直接在对话中说明下一步要求。";
  if (result.decision.outcome === "completed") return "这一步已经完成，请在画布中查看结果。";
  if (result.decision.outcome === "ignored") return "当前请求没有产生新的剪辑操作。";
  return "已开始处理你的请求，后续进度会持续显示在任务面板中。";
}

export function recoveredAgentChatMessage(execution: AgentExecutionProjection, baselineRenderJobId: string | null = null) {
  if (execution.assistantRequestInProgress) {
    return "连接中途断开，但这条剪辑请求仍在后台处理中；页面已重新接管进度，请不要重复发送。";
  }
  if (execution.status === "awaiting_user"
    && execution.latestSuccessfulRender
    && execution.latestSuccessfulRender.renderJobId !== baselineRenderJobId) {
    return "连接中途断开，但成片已在后台完成并通过渲染；页面已重新接管结果，请在画布中播放或下载。";
  }
  if (execution.status === "awaiting_user") {
    return "连接中途断开，本次要求没有产生新的已验证成片；上一个成片仍然保留，你可以重试同一条要求。";
  }
  return "连接中途断开，但剪辑任务仍在后台继续；页面已重新接管，无需重复发送。";
}

function errorState(error: PhaseError): StageState {
  if (error.status === 503 || Boolean(error.code?.includes("retryable"))) return { status: "retryable_failed", detail: error.message, code: error.code };
  const blocked = error.status === 409 || Boolean(error.code?.includes("blocked")) || /blocked|阻塞|尚未|没有可用|未 ready|凭据|worker|未配置|禁用|不可/.test(error.message);
  return { status: blocked ? "blocked" : "failed", detail: error.message, code: error.code };
}

function sourceRecoveryError(state: SourceMediaState) {
  const warning = state.recoveryWarnings[0] || state.workerWarning;
  return warning ? new EditingApiError(warning.message, 503, warning.code) : null;
}

export function selectedVideoSources(sources: readonly SourceMedia[], ids: readonly string[]) {
  return sources.filter((source) => ids.includes(source.id) && source.kind === "video");
}

export function reconcileSelectedSourceIdsAfterInventoryRefresh(
  current: readonly string[],
  sources: readonly Readonly<{ id: string }>[],
) {
  const available = new Set(sources.map((source) => source.id));
  return current.filter((id) => available.has(id));
}

/**
 * Source Media is durable once upload returns an id. A list refresh may still
 * be eventually consistent while parsing/indexing is being enqueued, so a
 * transiently missing item must not be interpreted as deletion. Prefer the
 * newest server record and retain previously observed records that disappeared
 * from an otherwise successful refresh.
 */
export function mergeSourceMediaRefresh(
  previous: readonly SourceMedia[],
  next: readonly SourceMedia[],
) {
  if (!previous.length || !next.length) return next.length ? next : previous;
  const nextIds = new Set(next.map((source) => source.id));
  return [...next, ...previous.filter((source) => !nextIds.has(source.id))];
}

export function isInputSelectionLocked(runStatus: string | null | undefined) {
  return runStatus === "queued" || runStatus === "running" || runStatus === "awaiting_user_selection";
}

export function activePollingSourceIds(
  sources: readonly SourceMedia[],
  selectedSourceIds: readonly string[],
  runSourceMediaIds: readonly string[],
) {
  const availableVideoIds = sources.filter((source) => source.kind === "video").map((source) => source.id);
  const available = new Set(availableVideoIds);
  const requested = runSourceMediaIds.length ? runSourceMediaIds : selectedSourceIds;
  return requested.length ? requested.filter((id) => available.has(id)) : availableVideoIds;
}

const TERMINAL_WORK_STATUSES = new Set(["succeeded", "ready", "failed", "blocked", "retryable_failed", "disabled", "no_speech", "provider_failed"]);

export function statusNeedsPolling(status: string | null | undefined) {
  return Boolean(status && !TERMINAL_WORK_STATUSES.has(status));
}

export function canCompileScript(scriptText: string, busyAction: string | null) {
  return Boolean(scriptText.trim()) && (busyAction === null || busyAction === "loading");
}

export function isScriptCompilationInputCurrent(input: Readonly<{
  compilation: ScriptCompilation | null;
  scriptText: string;
  projectBrief: string;
}>) {
  if (!input.compilation) return false;
  const visibleScript = input.scriptText.trim();
  const compiledScript = input.compilation.script.rawText.trim();
  const visibleBrief = input.projectBrief.trim() || null;
  const compiledBrief = input.compilation.script.projectBrief?.trim() || null;
  return visibleScript === compiledScript && visibleBrief === compiledBrief;
}

export function canStartAutoCutPipeline(input: Readonly<{
  sourceReady: boolean;
  scriptReady: boolean;
  busyAction: string | null;
  runStatus: string | null;
  autoCutActive: boolean;
  resumableAutoCut: boolean;
  runInputMatches: boolean;
}>) {
  if (!input.sourceReady || !input.scriptReady || input.busyAction !== null) return false;
  if (input.runStatus === "awaiting_user_selection") return false;
  if (input.autoCutActive) return input.resumableAutoCut;
  if (input.runInputMatches && (input.runStatus === "blocked" || input.runStatus === "failed" || input.runStatus === "retryable_failed")) {
    return input.resumableAutoCut;
  }
  return true;
}

export function autoCutInputMatchesRun(run: AutoCutRun | null, input: Readonly<{
  storySpecId: string | null | undefined;
  sourceMediaIds: readonly string[];
  assetProfileIds: readonly string[];
}>) {
  if (!run || !input.storySpecId || run.storySpecId !== input.storySpecId) return false;
  const sameIds = (left: readonly string[], right: readonly string[]) => {
    const a = [...new Set(left)].sort();
    const b = [...new Set(right)].sort();
    return a.length === b.length && a.every((id, index) => id === b[index]);
  };
  return sameIds(run.sourceMediaIds, input.sourceMediaIds)
    && sameIds(run.assetProfileIds || [], input.assetProfileIds);
}

export function isRenderBoundToAutoCutRun(run: AutoCutRun | null, renderJobId: string | null | undefined) {
  return Boolean(run?.renderJobId && renderJobId && run.renderJobId === renderJobId);
}

export function selectRunScopedResourceId(input: Readonly<{
  autoCutRunId: string | null;
  runResourceId: string | null | undefined;
  trackedResourceId: string | null | undefined;
}>) {
  return input.autoCutRunId ? input.runResourceId || null : input.trackedResourceId || null;
}

export function selectRefreshRunResourceId(input: Readonly<{
  autoCutRunId: string | null;
  runReadSucceeded: boolean;
  fetchedResourceId: string | null | undefined;
  trackedResourceId: string | null | undefined;
}>) {
  if (!input.autoCutRunId) return input.trackedResourceId || null;
  return input.runReadSucceeded ? input.fetchedResourceId || null : input.trackedResourceId || null;
}

export function selectRenderableOutputJobId(input: Readonly<{
  trackedRenderJobId: string | null | undefined;
  loadedRenderJobId: string | null | undefined;
}>) {
  return input.trackedRenderJobId && input.loadedRenderJobId === input.trackedRenderJobId
    ? input.trackedRenderJobId
    : null;
}

export function refreshScopeKey(input: Readonly<Pick<TrackedState,
  "autoCutRunId" | "sourceMediaIds" | "storySpecId" | "evidenceJobIds" | "assemblyRevisionId" | "timelineRevisionId" | "renderJobId"
>>) {
  return JSON.stringify({
    autoCutRunId: input.autoCutRunId,
    sourceMediaIds: [...input.sourceMediaIds].sort(),
    storySpecId: input.storySpecId,
    evidenceJobIds: [...input.evidenceJobIds].sort(),
    assemblyRevisionId: input.assemblyRevisionId,
    timelineRevisionId: input.timelineRevisionId,
    renderJobId: input.renderJobId,
  });
}

export function createScopedRefreshQueue() {
  let active: Readonly<{ scopeKey: string; promise: Promise<void> }> | null = null;
  const run = (scopeKey: string, operation: () => Promise<void>): Promise<void> => {
    if (active) {
      if (active.scopeKey === scopeKey) return active.promise;
      // A transient failure belongs to the old scope. It must not cancel a
      // refresh already queued for a newly-created or newly-selected Run.
      return active.promise.catch(() => undefined).then(() => run(scopeKey, operation));
    }
    let promise: Promise<void>;
    promise = Promise.resolve().then(operation).finally(() => {
      if (active?.promise === promise) active = null;
    });
    active = { scopeKey, promise };
    return promise;
  };
  return { run };
}

export function shouldPollEditingLiveState(input: Readonly<{
  hasActiveWork: boolean;
  autoCutActive: boolean;
  headless: boolean;
}>) {
  // `headless` only changes how the editor is composed. Source indexing and
  // analysis still run in the background and must keep the visible inventory
  // fresh even before an AutoCut execution exists.
  return input.hasActiveWork || input.autoCutActive;
}

function formatBytes(bytes: string) {
  const value = Number(bytes);
  if (!Number.isFinite(value)) return bytes;
  if (value < 1024 * 1024) return `${Math.round(value / 1024)} KiB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MiB`;
}

function statusText(status: StageStatus) {
  return {
    empty: "空数据",
    loading: "加载中",
    queued: "queued",
    running: "处理中",
    succeeded: "成功",
    failed: "失败",
    blocked: "blocked",
    retryable_failed: "retryable_failed",
  }[status];
}

function statusClass(status: StageStatus) {
  return {
    empty: "border-border/70 bg-muted/25 text-muted-foreground",
    loading: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    queued: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    running: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    succeeded: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    failed: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
    blocked: "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-300",
    retryable_failed: "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300",
  }[status];
}

function statusIcon(status: StageStatus) {
  if (status === "succeeded") return <Check className="size-3.5" />;
  if (status === "failed") return <XCircle className="size-3.5" />;
  if (status === "blocked") return <AlertTriangle className="size-3.5" />;
  if (status === "loading" || status === "running") return <LoaderCircle className="size-3.5 animate-spin" />;
  return <CircleDashed className="size-3.5" />;
}

function StageBadge({ state }: { state: StageState }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium", statusClass(state.status))}>{statusIcon(state.status)}{statusText(state.status)}</span>;
}

function StageRow({ label, state, detail }: { label: string; state: StageState; detail?: string }) {
  const resolvedDetail = detail || (state.code ? `${state.detail || ""} · code=${state.code}` : state.detail);
  return <div className="flex items-start justify-between gap-3 border-b border-border/50 py-3 last:border-0"><div className="min-w-0"><p className="text-sm font-medium">{label}</p><p className="mt-1 truncate text-xs text-muted-foreground">{resolvedDetail || ""}</p></div><StageBadge state={state} /></div>;
}

function panelClass() {
  return "rounded-2xl border border-border/70 bg-background/70 p-4 shadow-sm backdrop-blur-xl";
}

export type UploadBatchItem = Readonly<{
  fileName: string;
  status: "queued" | "uploading" | "succeeded" | "deduplicated" | "failed";
  sourceMediaId?: string;
  error?: string;
}>;

/**
 * Keep the Preview surface scoped to the current Harness Execution. The
 * project endpoint is already authenticated and project-scoped, but a
 * project can contain previews from multiple executions and manual work.
 */
export function selectHarnessTimelinePreviews(
  previews: readonly AgentExecutionPreview[],
  projectId: string,
  executionId: string,
): readonly AgentExecutionPreview[] {
  return previews.filter((preview) =>
    preview.projectId === projectId
    && preview.executionId === executionId
    && (preview.status === "ready" || preview.status === "accepted"),
  );
}

/**
 * A pending request id is not an approval id. Only an immutable approval fact
 * returned by the approval boundary can unlock the explicit Preview CAS.
 */
export function findPreviewReplaceApproval(
  preview: AgentExecutionPreview,
  approvals: readonly AgentExecutionApproval[],
  now = Date.now(),
): AgentExecutionApproval | null {
  return approvals.find((approval) => {
    const expiresAt = Date.parse(approval.expiresAt);
    const approvedAt = Date.parse(approval.approvedAt);
    return approval.kind === "preview_replace"
      && approval.projectId === preview.projectId
      && approval.executionId === preview.executionId
      && approval.previewId === preview.id
      && approval.targetRevisionId === preview.timelineRevisionId
      && approval.targetSelectionVersion === preview.expectedSelectionVersion
      && approval.expectedCurrentRevisionId === preview.expectedCurrentRevisionId
      && Number.isFinite(expiresAt)
      && expiresAt > now
      && Number.isFinite(approvedAt)
      && approvedAt <= now;
  }) || null;
}

export type AutoCutWorkflowRenderProps = Readonly<{
  tracked: TrackedState;
  project: Project | null;
  sources: readonly SourceMedia[];
  selectedSources: readonly SourceMedia[];
  selectedSourceIds: string[];
  setSelectedSourceIds: (ids: string[]) => void;
  inputSelectionLocked: boolean;
  selectedAssetProfileIds: string[];
  setSelectedAssetProfileIds: (ids: string[]) => void;
  mediaJobs: readonly MediaIndexJob[];
  analysisProxyJobs: readonly AnalysisProxyJob[];
  scripts: readonly ScriptCompilation[];
  scriptCompilation: ScriptCompilation | null;
  selectScript: (script: ScriptCompilation) => void;
  visualSpans: readonly VisualInventorySpan[];
  assembly: AssemblyRevision | null;
  scriptText: string;
  setScriptText: (value: string) => void;
  projectBrief: string;
  setProjectBrief: (value: string) => void;
  autoCutRun: AutoCutRun | null;
  agentExecution: AgentExecutionProjection | null;
  pendingAgentApprovals: readonly AgentExecutionApprovalRequest[];
  availableAgentApprovals: readonly AgentExecutionApproval[];
  timelinePreviews: readonly AgentExecutionPreview[];
  progressConnection: VideoProgressConnectionStatus;
  lastProgressAt: string | null;
  phaseErrors: Partial<Record<PhaseKey, PhaseError>>;
  busyAction: string | null;
  canCompileScript: boolean;
  uploadProgress: number | null;
  uploadBatch: readonly UploadBatchItem[];
  localPath: string;
  setLocalPath: (value: string) => void;
  initialLoading: boolean;
  pollTimedOut: boolean;
  renderJob: Awaited<ReturnType<typeof getRenderJob>> | null;
  outputUrl: string | null;
  outputPlaybackUrl: string | null;
  outputReadyJobId: string | null;
  outputErrorJobId: string | null;
  setOutputReadyJobId: (value: string | null) => void;
  setOutputErrorJobId: (value: string | null) => void;
  sourceStage: StageState;
  scriptStage: StageState;
  renderStage: StageState;
  mainStages: readonly [string, StageState, PhaseKey][];
  canStartAutoCut: boolean;
  autoCutStartBlockReason: string | null;
  refreshButton: () => Promise<void>;
  uploadFile: (file: File) => Promise<void>;
  uploadFiles: (files: readonly File[]) => Promise<void>;
  retryFailedUploads: () => Promise<void>;
  registerPath: () => Promise<void>;
  compile: () => Promise<void>;
  confirm: () => Promise<void>;
  deleteScript: (script?: ScriptCompilation) => Promise<void>;
  handleScriptFile: (file: File) => Promise<void>;
  handleScriptFiles: (files: readonly File[]) => Promise<void>;
  sendAgentMessage: (message: string, conversation: readonly ConversationMessage[], selectedEditingSkillId?: string, onEvent?: (event: AgentPublicStreamEvent) => void) => Promise<Readonly<{
    executionId: string | null;
    message: string;
  }>>;
  startPipeline: () => Promise<void>;
  stopPipeline: () => Promise<void>;
  acceptTimelinePreview: (preview: AgentExecutionPreview, options?: AgentApprovalContinuationOptions) => Promise<void>;
  approveCandidateDraft: () => Promise<void>;
  approveAgentApproval: (request: AgentExecutionApprovalRequest, options?: AgentApprovalContinuationOptions) => Promise<void>;
  replaceCandidate: (input: { beatId: string; candidateId: string }) => Promise<void>;
  rerender: () => Promise<void>;
}>;

export type AgentApprovalContinuationOptions = Readonly<{
  authorizeFinalRender?: boolean;
  autoApproved?: boolean;
}>;

export function ScriptDrivenEditingMvp({ projectId, activeTimelineRevisionId, activeRenderJobId, onOpenManual, onTimelineRevisionChange, headless = false, children }: {
  projectId: string;
  activeTimelineRevisionId?: string | null;
  activeRenderJobId?: string | null;
  onOpenManual?: (timelineRevisionId: string) => void;
  onTimelineRevisionChange?: (timelineRevisionId: string) => void;
  headless?: boolean;
  children?: (workflow: AutoCutWorkflowRenderProps) => ReactNode;
}) {
  const authUserId = useAuth((state) => state.user?.id || "anonymous");
  const executionStorageKey = agentExecutionStorageKey(projectId, authUserId);
  const [tracked, setTracked] = useState<TrackedState>(EMPTY_TRACKED);
  const trackedRef = useRef(tracked);
  const [project, setProject] = useState<Project | null>(null);
  const [sources, setSources] = useState<readonly SourceMedia[]>([]);
  const sourcesRef = useRef<readonly SourceMedia[]>([]);
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>([]);
  const [selectedAssetProfileIds, setSelectedAssetProfileIds] = useState<string[]>([]);
  const [mediaJobs, setMediaJobs] = useState<readonly MediaIndexJob[]>([]);
  const [analysisProxyJobs, setAnalysisProxyJobs] = useState<readonly AnalysisProxyJob[]>([]);
  const [scripts, setScripts] = useState<readonly ScriptCompilation[]>([]);
  const [scriptCompilation, setScriptCompilation] = useState<ScriptCompilation | null>(null);
  const [scriptText, setScriptText] = useState("");
  const [projectBrief, setProjectBrief] = useState("");
  const [visualStatuses, setVisualStatuses] = useState<readonly VisualInventoryStatus[]>([]);
  const [visualJobs, setVisualJobs] = useState<readonly VisualInventoryJob[]>([]);
  const [visualSpans, setVisualSpans] = useState<readonly VisualInventorySpan[]>([]);
  const [evidenceJobs, setEvidenceJobs] = useState<readonly EvidenceJob[]>([]);
  const [evidenceSpans, setEvidenceSpans] = useState<readonly EvidenceSpan[]>([]);
  const [assembly, setAssembly] = useState<AssemblyRevision | null>(null);
  const assemblyRef = useRef<AssemblyRevision | null>(null);
  const [timelineRevision, setTimelineRevision] = useState<Awaited<ReturnType<typeof getTimelineRevision>> | null>(null);
  const [renderJob, setRenderJob] = useState<Awaited<ReturnType<typeof getRenderJob>> | null>(null);
  const [autoCutRun, setAutoCutRun] = useState<AutoCutRun | null>(null);
  const [agentExecution, setAgentExecution] = useState<AgentExecutionProjection | null>(null);
  const [pendingAgentApprovals, setPendingAgentApprovals] = useState<readonly AgentExecutionApprovalRequest[]>([]);
  const [availableAgentApprovals, setAvailableAgentApprovals] = useState<readonly AgentExecutionApproval[]>([]);
  const [timelinePreviews, setTimelinePreviews] = useState<readonly AgentExecutionPreview[]>([]);
  const [progressConnection, setProgressConnection] = useState<VideoProgressConnectionStatus>("idle");
  const [lastProgressAt, setLastProgressAt] = useState<string | null>(null);
  const [phaseErrors, setPhaseErrors] = useState<Partial<Record<PhaseKey, PhaseError>>>({});
  const [refreshPhaseErrors, setRefreshPhaseErrors] = useState<Partial<Record<PhaseKey, PhaseError>>>({});
  const [busyAction, setBusyAction] = useState<string | null>("loading");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadBatch, setUploadBatch] = useState<readonly UploadBatchItem[]>([]);
  const uploadBatchRef = useRef<readonly UploadBatchItem[]>([]);
  const uploadBatchFilesRef = useRef<readonly File[]>([]);
  const uploadInFlightRef = useRef(false);
  const scriptFileInFlightRef = useRef(false);
  const [localPath, setLocalPath] = useState("");
  const [initialLoading, setInitialLoading] = useState(true);
  const [slowPollScopeKey, setSlowPollScopeKey] = useState<string | null>(null);
  const [outputReadyJobId, setOutputReadyJobId] = useState<string | null>(null);
  const [outputErrorJobId, setOutputErrorJobId] = useState<string | null>(null);
  const sourceFileRef = useRef<HTMLInputElement>(null);
  const scriptFileRef = useRef<HTMLInputElement>(null);
  const pollStartedAtRef = useRef(Date.now());
  const loadedVisualSpanJobIdsRef = useRef(new Set<string>());
  const refreshQueueRef = useRef(createScopedRefreshQueue());
  const latestRefreshScopeRef = useRef(refreshScopeKey(EMPTY_TRACKED));
  const autoCutMutationAttemptRef = useRef<MutationAttempt | null>(null);
  const agentChatMutationAttemptRef = useRef<MutationAttempt | null>(null);
  const candidateMutationAttemptRef = useRef<MutationAttempt | null>(null);
  const renderMutationAttemptRef = useRef<MutationAttempt | null>(null);
  const scriptCompileMutationAttemptRef = useRef<MutationAttempt | null>(null);

  const setWorkspaceAssembly = (next: AssemblyRevision | null) => {
    assemblyRef.current = next;
    setAssembly(next);
  };

  const patchTracked = (patch: Partial<TrackedState>) => {
    setTracked((current) => {
      const next = { ...current, ...patch };
      trackedRef.current = next;
      return next;
    });
  };

  useEffect(() => {
    trackedRef.current = tracked;
  }, [tracked]);

  useEffect(() => {
    const scriptId = scriptCompilation?.script.id;
    if (!scriptId || scriptCompilation?.script.status !== "draft" || busyAction !== null) return;
    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const pollPersistedStatus = async () => {
      attempts += 1;
      try {
        const persisted = await listScripts(projectId);
        if (cancelled) return;
        setScripts(persisted);
        const current = persisted.find((item) => item.script.id === scriptId);
        if (current && current.script.status !== "draft") {
          setScriptCompilation(current);
          setScriptText(current.script.rawText);
          setProjectBrief(current.script.projectBrief || "");
          return;
        }
      } catch {
        // The next poll retries; failed polling must not replace the visible draft.
      }
      if (!cancelled && attempts < 30) timer = setTimeout(() => void pollPersistedStatus(), 2_000);
    };
    timer = setTimeout(() => void pollPersistedStatus(), 2_000);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [busyAction, projectId, scriptCompilation?.script.id, scriptCompilation?.script.status]);

  useEffect(() => {
    sourcesRef.current = sources;
  }, [sources]);

  useEffect(() => {
    if (activeTimelineRevisionId && activeTimelineRevisionId !== trackedRef.current.timelineRevisionId) patchTracked({ timelineRevisionId: activeTimelineRevisionId });
    if (activeRenderJobId !== undefined && activeRenderJobId !== trackedRef.current.renderJobId) patchTracked({ renderJobId: activeRenderJobId });
  }, [activeRenderJobId, activeTimelineRevisionId]);

  useEffect(() => {
    if (tracked.timelineRevisionId) onTimelineRevisionChange?.(tracked.timelineRevisionId);
  }, [onTimelineRevisionChange, tracked.timelineRevisionId]);

  const setPhaseError = (phase: PhaseKey, error: unknown) => {
    setPhaseErrors((current) => ({ ...current, [phase]: errorInfo(error) }));
  };

  const setRefreshPhaseError = (phase: PhaseKey, error: unknown) => {
    setRefreshPhaseErrors((current) => ({ ...current, [phase]: errorInfo(error) }));
  };

  const clearRefreshPhaseError = (phase: PhaseKey) => {
    setRefreshPhaseErrors((current) => withoutPhaseError(current, phase));
  };

  const clearPhaseError = (phase: PhaseKey) => {
    setPhaseErrors((current) => withoutPhaseError(current, phase));
    clearRefreshPhaseError(phase);
  };

  const displayedPhaseErrors = mergePhaseErrors(refreshPhaseErrors, phaseErrors);

  const refreshHarnessExecution = async (executionId: string) => {
    const [executionResult, approvalResult, approvalFactsResult, previewResult] = await Promise.allSettled([
      getAgentExecution(projectId, executionId),
      listPendingAgentExecutionApprovals(projectId, executionId),
      listActiveAgentExecutionApprovals(projectId, executionId),
      listTimelinePreviews(projectId),
    ]);
    if (executionResult.status === "rejected") throw executionResult.reason;
    setAgentExecution(executionResult.value);
    const harnessRenderJobId = selectHarnessRenderJobId(executionResult.value);
    if (harnessRenderJobId) {
      try {
        const exactRender = await getRenderJob(projectId, harnessRenderJobId);
        setRenderJob(exactRender);
        patchTracked({
          renderJobId: exactRender.id,
          timelineRevisionId: executionResult.value.latestSuccessfulRender?.timelineRevisionId || exactRender.timelineRevisionId,
        });
        clearRefreshPhaseError("render");
      } catch (error) {
        setRefreshPhaseError("render", error);
      }
    }
    if (approvalResult.status === "fulfilled") setPendingAgentApprovals(approvalResult.value);
    else setRefreshPhaseError("assembly", approvalResult.reason);
    if (approvalFactsResult.status === "fulfilled") setAvailableAgentApprovals(approvalFactsResult.value);
    else setRefreshPhaseError("assembly", approvalFactsResult.reason);
    if (previewResult.status === "fulfilled") {
      setTimelinePreviews(selectHarnessTimelinePreviews(previewResult.value, projectId, executionId));
    } else {
      setRefreshPhaseError("assembly", previewResult.reason);
    }
    patchTracked({ agentExecutionId: executionResult.value.id });
    return executionResult.value;
  };

  const refreshLive = (ids = trackedRef.current) => {
    const scopeKey = refreshScopeKey(ids);
    latestRefreshScopeRef.current = scopeKey;
    return refreshQueueRef.current.run(scopeKey, async () => {
      const scopeIsCurrent = () => latestRefreshScopeRef.current === scopeKey;
      let refreshedRun: AutoCutRun | null = null;
      let runReadSucceeded = !ids.autoCutRunId;
      let sourceIds = [...ids.sourceMediaIds];

      const [sourceListResult, visualStatusResult] = await Promise.allSettled([
        getSourceMediaState(projectId, { surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio }),
        listVisualInventory(projectId),
      ]);
      if (!scopeIsCurrent()) return;

      if (sourceListResult.status === "fulfilled") {
        const sourceState = sourceListResult.value;
        const nextSources = mergeSourceMediaRefresh(sourcesRef.current, sourceState.sourceMedia);
        sourcesRef.current = nextSources;
        sourceIds = activePollingSourceIds(nextSources, ids.sourceMediaIds, ids.autoCutRunId ? ids.sourceMediaIds : []);
        const sourceIdSet = new Set(sourceIds);
        const scopedSources = nextSources.filter((source) => sourceIdSet.has(source.id));
        setSources(nextSources);
        // An empty selection can be an explicit user choice. Background status
        // refresh must not silently turn it back into "all videos" and change
        // the scope (and cost) of a later Run.
        setSelectedSourceIds((current) => reconcileSelectedSourceIdsAfterInventoryRefresh(current, nextSources));

        // The project source listing already carries the authoritative
        // technical statuses and AnalysisProxy summaries. Polling every job
        // again turns one refresh into O(materials) HTTP requests and can
        // starve the Agent route on ordinary 20+ material projects. Exact job
        // details remain available on the explicit failure/retry path below.
        const recoveryWarningBySource = new Map(sourceState.recoveryWarnings.map((warning) => [warning.sourceMediaId, warning]));
        setMediaJobs(scopedSources.flatMap((source): MediaIndexJob[] => {
          if (!source.activeIndexJobId) return [];
          const warning = recoveryWarningBySource.get(source.id);
          return [{
            id: source.activeIndexJobId,
            sourceMediaId: source.id,
            status: source.frameIndexStatus,
            stage: source.frameIndexStatus === "ready" ? "completed" : "processing",
            attemptCount: 0,
            lastErrorCode: warning?.code ?? null,
            lastError: warning?.message ?? null,
          }];
        }));
        setAnalysisProxyJobs(scopedSources.flatMap((source) => (source.analysisProxyJobs || []).map((job) => ({ ...job, sourceMediaId: source.id }))));
        const sourceReadError = sourceRecoveryError(sourceState);
        if (sourceReadError) setRefreshPhaseError("source", sourceReadError);
        else clearRefreshPhaseError("source");
      } else {
        setRefreshPhaseError("source", sourceListResult.reason);
      }

      if (visualStatusResult.status === "fulfilled") {
        const nextVisualStatuses = visualStatusResult.value;
        setVisualStatuses(nextVisualStatuses);
        const sourceIdSet = new Set(sourceIds);
        const scopedStatuses = sourceIds.length
          ? nextVisualStatuses.filter((status) => sourceIdSet.has(status.sourceMediaId))
          : nextVisualStatuses;
        const visualJobSummaries: VisualInventoryJob[] = scopedStatuses.flatMap((status) => status.jobs.map((job) => ({
          ...job,
          sourceMediaId: status.sourceMediaId,
          profile: "overview_balanced",
          lastError: null,
          technicalStatus: status.technicalStatus,
          semanticStatus: status.semanticStatus,
        })));
        const nextVisualJobs = selectLatestReplayJobs(visualJobSummaries);
        const visualJobIds = new Set(nextVisualJobs.map((job) => job.id));
        const sourcesNeedingSpans = scopedStatuses.filter((status) => status.jobs.some((job) => (
          job.status === "succeeded" && !loadedVisualSpanJobIdsRef.current.has(job.id)
        ))).map((status) => status.sourceMediaId);
        const visualSpanBatch = await settleRefreshTasks(sourcesNeedingSpans, REFRESH_READ_CONCURRENCY, async (sourceMediaId) => ({
          sourceMediaId,
          spans: await listVisualSpans(projectId, sourceMediaId),
        }));
        if (!scopeIsCurrent()) return;
        setVisualJobs(nextVisualJobs);
        for (const status of scopedStatuses) {
          if (sourcesNeedingSpans.includes(status.sourceMediaId)) {
            for (const job of status.jobs) if (job.status === "succeeded") loadedVisualSpanJobIdsRef.current.add(job.id);
          }
        }
        setVisualSpans((current) => {
          const refreshedSourceIds = new Set(visualSpanBatch.values.map((item) => item.sourceMediaId));
          const retained = current.filter((span) => visualJobIds.has(span.jobId) && !refreshedSourceIds.has(span.sourceMediaId));
          return [...retained, ...visualSpanBatch.values.flatMap((item) => item.spans).filter((span) => visualJobIds.has(span.jobId))];
        });
        const visualReadError = visualSpanBatch.error;
        if (visualReadError) setRefreshPhaseError("visual", visualReadError);
        else clearRefreshPhaseError("visual");
      } else {
        setRefreshPhaseError("visual", visualStatusResult.reason);
      }

      try {
        if (ids.autoCutRunId) {
          // This is an exact Run-owned snapshot. A failed Run read retains the
          // last scoped UI snapshot while the other independent phases still
          // refresh; it never falls back to a different project's revision.
          const runStatus = await getAutoCutRun(projectId, ids.autoCutRunId);
          if (!scopeIsCurrent()) return;
          refreshedRun = runStatus.run;
          runReadSucceeded = true;
          setAutoCutRun(refreshedRun);
          patchTracked({
            autoCutRunId: refreshedRun.id,
            sourceMediaIds: [...refreshedRun.sourceMediaIds],
            storySpecId: refreshedRun.storySpecId,
            evidenceJobIds: [...refreshedRun.evidenceJobIds],
            assemblyRevisionId: refreshedRun.assemblyRevisionId,
            timelineRevisionId: refreshedRun.timelineRevisionId,
            renderJobId: refreshedRun.renderJobId,
          });
          // Run scope is immutable and lives in tracked/sourceMediaIds. Do not
          // overwrite a user's next-run checkbox edits after a terminal Run;
          // active and approval-pending Runs lock those controls instead.
          if (runStatus.workerWarning) {
            setRefreshPhaseError("source", new EditingApiError(runStatus.workerWarning.message, 503, runStatus.workerWarning.code));
          }

          if (refreshedRun.assemblyRevisionId) {
            setWorkspaceAssembly(await getAssembly(projectId, refreshedRun.assemblyRevisionId));
          } else {
            setWorkspaceAssembly(null);
          }
        } else if (ids.assemblyRevisionId) {
          setWorkspaceAssembly(await getAssembly(projectId, ids.assemblyRevisionId));
        } else if (headless) {
          setWorkspaceAssembly(null);
        }
        if (!scopeIsCurrent()) return;
        clearRefreshPhaseError("assembly");
      } catch (error) {
        if (!scopeIsCurrent()) return;
        setRefreshPhaseError("assembly", error);
      }

      const effectiveEvidenceJobIds = ids.autoCutRunId && runReadSucceeded
        ? refreshedRun?.evidenceJobIds || []
        : ids.evidenceJobIds;
      const effectiveStorySpecId = ids.autoCutRunId && runReadSucceeded
        ? refreshedRun?.storySpecId || null
        : ids.storySpecId;
      if (!headless) {
        const [evidenceJobBatch, evidenceSpansResult] = await Promise.all([
          settleRefreshTasks(effectiveEvidenceJobIds, REFRESH_READ_CONCURRENCY, (id) => getEvidenceJob(projectId, id)),
          effectiveStorySpecId
            ? listEvidenceSpans(projectId, effectiveStorySpecId).then(
              (value) => ({ status: "fulfilled" as const, value }),
              (reason) => ({ status: "rejected" as const, reason }),
            )
            : Promise.resolve({ status: "fulfilled" as const, value: [] as readonly EvidenceSpan[] }),
        ]);
        if (!scopeIsCurrent()) return;
        setEvidenceJobs(evidenceJobBatch.values.filter((item): item is EvidenceJob => Boolean(item)));
        if (evidenceSpansResult.status === "fulfilled") setEvidenceSpans(evidenceSpansResult.value);
        const evidenceReadError = evidenceJobBatch.error || (evidenceSpansResult.status === "rejected" ? evidenceSpansResult.reason : null);
        if (evidenceReadError) setRefreshPhaseError("evidence", evidenceReadError);
        else clearRefreshPhaseError("evidence");
      }

      try {
      // The Run response above may contain a newly projected TimelineRevision
      // or RenderJob even when the caller entered refreshLive with stale
      // tracked IDs. Prefer that server snapshot in this same refresh pass so
      // the final player appears without requiring a second manual refresh.
      const requestedTimelineId = selectRefreshRunResourceId({ autoCutRunId: ids.autoCutRunId, runReadSucceeded, fetchedResourceId: refreshedRun?.timelineRevisionId, trackedResourceId: ids.timelineRevisionId });
      const requestedTimeline = requestedTimelineId ? await getTimelineRevision(requestedTimelineId) : null;
      if (!scopeIsCurrent()) return;
      const nextTimeline = requestedTimeline || (!ids.autoCutRunId ? await getLatestTimelineRevision(projectId) : null);
      if (!scopeIsCurrent()) return;
      if (nextTimeline) {
        setTimelineRevision(nextTimeline);
        if (nextTimeline.id !== trackedRef.current.timelineRevisionId) patchTracked({ timelineRevisionId: nextTimeline.id });
      } else {
      setTimelineRevision(null);
      }
      clearRefreshPhaseError("timeline");
    } catch (error) {
      if (!scopeIsCurrent()) return;
      setRefreshPhaseError("timeline", error);
      }
      const requestedRenderJobId = selectRefreshRunResourceId({ autoCutRunId: ids.autoCutRunId, runReadSucceeded, fetchedResourceId: refreshedRun?.renderJobId, trackedResourceId: ids.renderJobId });
      try {
        const persistedRender = requestedRenderJobId ? await getRenderJob(projectId, requestedRenderJobId) : null;
        if (!scopeIsCurrent()) return;
        const manualRenderJobs = !persistedRender && !ids.autoCutRunId ? await listRenderJobs(projectId, "workspace") : [];
        if (!scopeIsCurrent()) return;
        const nextRender = persistedRender || manualRenderJobs[0] || null;
        setRenderJob(nextRender);
        if (nextRender && nextRender.id !== trackedRef.current.renderJobId) patchTracked({ renderJobId: nextRender.id });
        if (nextRender?.workerWarning) setRefreshPhaseError("render", new Error(nextRender.workerWarning.message));
        else clearRefreshPhaseError("render");
      } catch (error) {
        if (!scopeIsCurrent()) return;
        setRefreshPhaseError("render", error);
      }
    });
  };

  useEffect(() => {
    let disposed = false;
    // A project switch starts a new inventory scope. Never merge records from
    // the previous project into the first response for this one.
    sourcesRef.current = [];
    queueMicrotask(() => {
      if (disposed) return;
      setTracked(EMPTY_TRACKED);
      trackedRef.current = EMPTY_TRACKED;
      setProject(null);
      setSources([]);
      setSelectedSourceIds([]);
      setSelectedAssetProfileIds([]);
      setMediaJobs([]);
      setAnalysisProxyJobs([]);
      setScripts([]);
      setScriptCompilation(null);
      setScriptText("");
      setProjectBrief("");
      setVisualStatuses([]);
      setVisualJobs([]);
      setVisualSpans([]);
      setEvidenceJobs([]);
      setEvidenceSpans([]);
      setWorkspaceAssembly(null);
      setTimelineRevision(null);
      setRenderJob(null);
      setAutoCutRun(null);
      setAgentExecution(null);
      setPendingAgentApprovals([]);
      setAvailableAgentApprovals([]);
      setTimelinePreviews([]);
      setPhaseErrors({});
      setRefreshPhaseErrors({});
    });
    const load = async () => {
      try {
          const savedAgentExecutionId = typeof window === "undefined" ? null : window.localStorage.getItem(executionStorageKey);
        const [projectResult, sourceResult, scriptResult, runResult, assemblyResult, activeExecutionResult] = await Promise.allSettled([
          getProject(projectId),
          getSourceMediaState(projectId, { surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio }),
          listScripts(projectId),
          // A persisted Harness execution id may already be terminal. Always
          // load Runs as well so a stale browser id cannot hide a completed
          // AutoCutRun after refresh.
          listAutoCutRuns(projectId),
          listAssemblyRevisions(projectId),
          getLatestActiveAgentExecution(projectId),
        ]);
        if (disposed) return;

        if (projectResult.status === "fulfilled") setProject(projectResult.value);
        if (sourceResult.status === "fulfilled") {
          const initialSources = mergeSourceMediaRefresh(sourcesRef.current, sourceResult.value.sourceMedia);
          sourcesRef.current = initialSources;
          setSources(initialSources);
        }
        if (scriptResult.status === "fulfilled") setScripts(scriptResult.value);
        const sourceLoadError = projectResult.status === "rejected"
          ? projectResult.reason
          : sourceResult.status === "rejected"
            ? sourceResult.reason
            : sourceRecoveryError(sourceResult.value);
        if (sourceLoadError) setRefreshPhaseError("source", sourceLoadError);
        else clearRefreshPhaseError("source");
        if (scriptResult.status === "rejected") setRefreshPhaseError("script", scriptResult.reason);
        else clearRefreshPhaseError("script");

        const nextSources = sourceResult.status === "fulfilled"
          ? mergeSourceMediaRefresh(sourcesRef.current, sourceResult.value.sourceMedia)
          : sourcesRef.current;
        const nextScripts = scriptResult.status === "fulfilled" ? scriptResult.value : [];
        const nextRuns = runResult.status === "fulfilled" ? runResult.value : [];
        const nextAssemblies = assemblyResult.status === "fulfilled" ? assemblyResult.value : [];
        const saved = trackedRef.current;
        const activeExecutionId = activeExecutionResult.status === "fulfilled" ? activeExecutionResult.value?.id || null : null;
        const restoredExecutionId = activeExecutionId || savedAgentExecutionId;
        let executionOwnsWorkspace = false;
        if (restoredExecutionId) {
          patchTracked({ agentExecutionId: restoredExecutionId, autoCutRunId: null });
          if (typeof window !== "undefined" && activeExecutionId) window.localStorage.setItem(executionStorageKey, activeExecutionId);
          try {
            const restoredExecution = await refreshHarnessExecution(restoredExecutionId);
            executionOwnsWorkspace = isAgentExecutionActive(restoredExecution);
            if (!executionOwnsWorkspace) {
              // refreshHarnessExecution necessarily publishes the fetched
              // projection first. Clear that terminal snapshot as well as
              // its persisted identity; otherwise the task panel renders a
              // succeeded historical Execution through its active-state
              // fallback labels even though workspace ownership was released.
              setAgentExecution(null);
              patchTracked({ agentExecutionId: null });
              if (typeof window !== "undefined") window.localStorage.removeItem(executionStorageKey);
            }
          } catch (error) {
            if (isForeignOrMissingExecution(error)) {
              // A project-scoped browser key should never point at another
              // project, but a stale/manually copied id can. Clearing it is
              // safer than sending the new project's next prompt with the old
              // execution identity, which the server correctly rejects.
              setAgentExecution(null);
              patchTracked({ agentExecutionId: null });
              if (typeof window !== "undefined") window.localStorage.removeItem(executionStorageKey);
              executionOwnsWorkspace = false;
              clearRefreshPhaseError("assembly");
            } else {
              // If the persisted execution cannot be read for a transient
              // reason, preserve ownership. Showing a legacy Run over an
              // unknown live Harness session would be more dangerous.
              executionOwnsWorkspace = true;
              if (!disposed) setRefreshPhaseError("assembly", error);
            }
          }
        }
        const currentRun = executionOwnsWorkspace
          ? null
          : (saved.autoCutRunId ? nextRuns.find((run) => run.id === saved.autoCutRunId) : null) || nextRuns[0] || null;
        if (currentRun) {
          setAutoCutRun(currentRun);
          patchTracked({ autoCutRunId: currentRun.id, sourceMediaIds: [...currentRun.sourceMediaIds], storySpecId: currentRun.storySpecId, evidenceJobIds: [...currentRun.evidenceJobIds], assemblyRevisionId: currentRun.assemblyRevisionId, timelineRevisionId: currentRun.timelineRevisionId, renderJobId: currentRun.renderJobId });
        }
        const currentScript = selectWorkspaceScript(nextScripts, currentRun);
        if (currentScript) {
          setScriptCompilation(currentScript);
          setScriptText(currentScript.script.rawText);
          setProjectBrief(currentScript.script.projectBrief || "");
          if (currentScript.storySpec?.id !== saved.storySpecId) patchTracked({ scriptId: currentScript.script.id, storySpecId: currentScript.storySpec?.id || null });
        } else {
          setScriptCompilation(null);
          setScriptText("");
          setProjectBrief("");
        }
        if (sourceResult.status === "fulfilled") {
          const sourceIds = currentRun
            ? activePollingSourceIds(nextSources, [], currentRun.sourceMediaIds)
            : saved.sourceMediaIds.length
              ? selectedVideoSources(nextSources, saved.sourceMediaIds).map((source) => source.id)
              : nextSources.filter((source) => source.kind === "video").map((source) => source.id);
          setSelectedSourceIds(sourceIds);
        }
        let assemblyLoadError = runResult.status === "rejected"
          ? runResult.reason
          : assemblyResult.status === "rejected"
            ? assemblyResult.reason
            : null;
        try {
          const restoredAssembly = currentRun?.assemblyRevisionId
            ? await getAssembly(projectId, currentRun.assemblyRevisionId)
            : selectWorkspaceAssembly(nextAssemblies, currentRun, currentScript?.storySpec?.id);
          if (!disposed) setWorkspaceAssembly(restoredAssembly || null);
        } catch (error) {
          assemblyLoadError ||= error;
        }
        if (disposed) return;
        if (assemblyLoadError) setRefreshPhaseError("assembly", assemblyLoadError);
        else clearRefreshPhaseError("assembly");
        // The core project/script state is ready at this point. Status refresh
        // reads many independent job endpoints, so it must not keep unrelated
        // actions (especially script parsing) behind the initial loading lock.
        if (!disposed) {
          setInitialLoading(false);
          if (!uploadInFlightRef.current) setBusyAction(null);
        }
        void refreshLive(trackedRef.current).catch((error) => {
          if (!disposed) setRefreshPhaseError("source", error);
        });
      } catch (error) {
        if (!disposed) setRefreshPhaseError("source", error);
      } finally {
        if (!disposed) {
          if (!uploadInFlightRef.current) setBusyAction(null);
          setInitialLoading(false);
        }
      }
    };
    void load();
    return () => { disposed = true; };
  // This page is remounted when projectId changes; the callback intentionally reads trackedRef.
  }, [executionStorageKey, projectId]);

  const renderStatus = renderJob?.status;
  const harnessExecutionActive = isAgentExecutionActive(agentExecution);
  const harnessOwnedSession = Boolean(agentExecution);
  const harnessHasReviewableRender = Boolean(agentExecution?.status === "awaiting_user" && agentExecution.latestSuccessfulRender);
  const pollingSourceIds = activePollingSourceIds(sources, selectedSourceIds, autoCutRun?.sourceMediaIds || []);
  const pollingSourceIdSet = new Set(pollingSourceIds);
  const pollingSources = sources.filter((source) => pollingSourceIdSet.has(source.id));
  const hasActiveWork = pollingSources.some((source) => (!source.deferAnalysis || source.activeIndexJobId || source.technicalIndexStatus) && (statusNeedsPolling(source.frameIndexStatus) || statusNeedsPolling(source.readabilityStatus)))
    || pollingSources.some((source) => (source.analysisProxyJobs || []).some((job) => statusNeedsPolling(job.status)))
    || visualStatuses.some((status) => pollingSourceIdSet.has(status.sourceMediaId) && (statusNeedsPolling(status.semanticStatus) || status.jobs.some((job) => statusNeedsPolling(job.status))))
    || visualJobs.some((job) => pollingSourceIdSet.has(job.sourceMediaId) && statusNeedsPolling(job.status))
    || evidenceJobs.some((job) => pollingSourceIdSet.has(job.sourceMediaId) && statusNeedsPolling(job.status))
    || statusNeedsPolling(renderStatus);
  const autoCutActive = harnessOwnedSession
    ? agentExecutionNeedsPolling(agentExecution)
    : Boolean(autoCutRun && !["awaiting_user_selection", "succeeded", "failed", "blocked", "retryable_failed"].includes(autoCutRun.status));
  const shouldPollLive = shouldPollEditingLiveState({ hasActiveWork, autoCutActive, headless });
  const livePollScopeKey = [
    projectId,
    selectedSourceIds.join(","),
    tracked.autoCutRunId || "",
    tracked.evidenceJobIds.join(","),
    tracked.timelineRevisionId || "",
    tracked.renderJobId || "",
  ].join("|");
  const pollTimedOut = shouldPollLive && slowPollScopeKey === livePollScopeKey;
  const inputSelectionLocked = harnessExecutionActive || isInputSelectionLocked(autoCutRun?.status);

  useEffect(() => {
    const runId = tracked.autoCutRunId;
    if (!runId) return;
    let disposed = false;
    let refreshTimer: number | null = null;
    let pendingRefreshIds: TrackedState | null = null;
    const scheduleRefresh = (ids: TrackedState, immediate: boolean) => {
      pendingRefreshIds = ids;
      if (refreshTimer !== null) {
        if (!immediate) return;
        window.clearTimeout(refreshTimer);
        refreshTimer = null;
      }
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        const nextIds = pendingRefreshIds || ids;
        pendingRefreshIds = null;
        void refreshLive(nextIds).catch((error) => {
          if (!disposed) setRefreshPhaseError("source", error);
        });
      }, immediate ? 0 : 250);
    };
    const applyProgress = (message: VideoProgressMessage) => {
      if (disposed || (message.type !== "snapshot" && message.type !== "progress" && message.type !== "terminal")) return;
      const run = message.run;
      if (run.projectId !== projectId || run.id !== runId) return;
      setAutoCutRun(run);
      setLastProgressAt(message.emittedAt);
      const nextTracked = {
        ...trackedRef.current,
        autoCutRunId: run.id,
        sourceMediaIds: [...run.sourceMediaIds],
        storySpecId: run.storySpecId,
        evidenceJobIds: [...run.evidenceJobIds],
        assemblyRevisionId: run.assemblyRevisionId,
        timelineRevisionId: run.timelineRevisionId,
        renderJobId: run.renderJobId,
      };
      patchTracked(nextTracked);
      // Progress events already contain the visible Run snapshot. Coalesce the
      // heavier inventory/job refresh; terminal events bypass the debounce.
      scheduleRefresh(nextTracked, message.type === "terminal");
    };
    const unsubscribe = subscribeToAutoCutProgress({
      projectId,
      runId,
      onMessage: applyProgress,
      onStatus: (status) => { if (!disposed) setProgressConnection(status); },
    });
    return () => {
      disposed = true;
      unsubscribe();
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = null;
      pendingRefreshIds = null;
    };
  // The subscription is one project/run scope; API polling remains independently bounded.
  }, [projectId, tracked.autoCutRunId]);

  useEffect(() => {
    const executionId = tracked.agentExecutionId;
    if (!executionId) return;
    let disposed = false;
    let timer: number | null = null;
    const poll = async () => {
      if (disposed) return;
      try {
        const next = await refreshHarnessExecution(executionId);
        if (!disposed && agentExecutionNeedsPolling(next)) timer = window.setTimeout(() => { void poll(); }, POLL_INTERVAL_MS);
      } catch (error) {
        if (!disposed) {
          setRefreshPhaseError("assembly", error);
          timer = window.setTimeout(() => { void poll(); }, LIVE_POLL_SLOW_INTERVAL_MS);
        }
      }
    };
    void poll();
    return () => {
      disposed = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [projectId, tracked.agentExecutionId]);

  useEffect(() => {
    if (!shouldPollLive || initialLoading) return;
    pollStartedAtRef.current = Date.now();
    let disposed = false;
    let timer: number | null = null;
    const poll = async () => {
      if (disposed) return;
      const schedule = livePollingSchedule(Date.now() - pollStartedAtRef.current);
      if (schedule.slowed) setSlowPollScopeKey(livePollScopeKey);
      try { await refreshLive(); } catch (error) { if (!disposed) setRefreshPhaseError("source", error); }
      if (!disposed) timer = window.setTimeout(() => void poll(), schedule.intervalMs);
    };
    void poll();
    return () => {
      disposed = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  // Active work keeps a low-frequency API recovery path after the initial fast-poll window.
  }, [initialLoading, livePollScopeKey, shouldPollLive]);

  const selectedSources = useMemo(() => selectedVideoSources(sources, selectedSourceIds), [selectedSourceIds, sources]);
  const selectedSourceIdSet = new Set(selectedSources.map((source) => source.id));
  const sourceFailure = mediaJobs.find((job) => selectedSourceIdSet.has(job.sourceMediaId) && ["failed", "blocked", "retryable_failed"].includes(job.status)) || analysisProxyJobs.find((job) => selectedSourceIdSet.has(job.sourceMediaId) && ["failed", "blocked", "retryable_failed"].includes(job.status));
  const sourceFailureState = sourceFailure ? errorState({ message: sourceFailure.lastError || `SourceMedia 处理失败（${sourceFailure.status}）`, code: sourceFailure.lastErrorCode, status: sourceFailure.status === "retryable_failed" ? 503 : 500 }) : null;
  const sourceStatuses = selectedSources.flatMap((source) => source.deferAnalysis && !source.activeIndexJobId && !source.technicalIndexStatus && !source.analysisProxyJobs.length
    ? [] : [source.readabilityStatus, source.frameIndexStatus, ...source.analysisProxyJobs.map((job) => job.status)]);
  const sourceStage = displayedPhaseErrors.source ? errorState(displayedPhaseErrors.source) : sourceFailureState || stageStateFromStatuses(sourceStatuses, selectedSources.length ? "已上传 · 等待剪辑需求" : "尚未登记素材");
  const scriptCompilationInputCurrent = isScriptCompilationInputCurrent({ compilation: scriptCompilation, scriptText, projectBrief });
  const scriptStage = displayedPhaseErrors.script
    ? errorState(displayedPhaseErrors.script)
    : busyAction === "compile" || busyAction === "script-file"
      ? { status: "loading" as const, detail: busyAction === "script-file" ? "正在解析脚本文件" : "正在调用 ScriptCompiler" }
      : scriptCompilation && !scriptCompilationInputCurrent
        ? { status: "empty" as const, detail: "脚本文本或项目说明已更改，请重新解析" }
        : scriptCompilation
          ? scriptCompilation.status === "draft"
            ? { status: "empty" as const, detail: "脚本草稿已保存，等待解析" }
            : scriptCompilation.status === "ready"
              ? { status: "succeeded" as const, detail: `${scriptCompilation.storySpec?.beats.length || 0} 个 Story Beat` }
              : scriptCompilation.status === "needs_clarification"
                ? { status: "blocked" as const, detail: "ScriptCompiler 要求补充约束" }
                : { status: "failed" as const, detail: "ScriptCompiler 拒绝了模型输出" }
          : { status: "empty" as const, detail: "尚未提交脚本" };
  const scriptCards = workspaceScriptCards(scripts);
  const visualFailure = visualJobs.find((job) => ["failed", "blocked", "disabled", "retryable_failed"].includes(job.status));
  const visualStage = displayedPhaseErrors.visual ? errorState(displayedPhaseErrors.visual) : visualFailure ? { status: visualFailure.status === "retryable_failed" ? "retryable_failed" as const : visualFailure.status === "blocked" || visualFailure.status === "disabled" ? "blocked" as const : "failed" as const, detail: visualFailure.lastError || `VisualInventory ${visualFailure.status}`, code: visualFailure.lastErrorCode } : stageStateFromStatuses(visualJobs.map((job) => job.status), "等待 AnalysisProxy/VisualInventory worker");
  const evidenceFailure = evidenceJobs.find((job) => ["failed", "blocked", "disabled", "retryable_failed"].includes(job.status));
  const evidenceStage = displayedPhaseErrors.evidence ? errorState(displayedPhaseErrors.evidence) : evidenceFailure ? { status: evidenceFailure.status === "retryable_failed" ? "retryable_failed" as const : evidenceFailure.status === "blocked" || evidenceFailure.status === "disabled" ? "blocked" as const : "failed" as const, detail: evidenceFailure.lastError || `EvidenceJob ${evidenceFailure.status}`, code: evidenceFailure.lastErrorCode } : stageStateFromStatuses(evidenceJobs.map((job) => job.status), "尚未创建 EvidenceJob");
  const assemblyStage = displayedPhaseErrors.assembly ? errorState(displayedPhaseErrors.assembly) : assembly?.status === "planned" || assembly?.status === "projected" ? { status: "succeeded" as const, detail: `AssemblyRevision ${assembly.id}` } : assembly?.status === "no_candidate" ? { status: "blocked" as const, detail: "没有满足正式证据链和硬约束的候选" } : busyAction === "pipeline" ? { status: "loading" as const, detail: "正在执行 AssemblyPlanner" } : { status: "empty" as const, detail: "尚未生成 AssemblyRevision" };
  const timelineStage = displayedPhaseErrors.timeline ? errorState(displayedPhaseErrors.timeline) : tracked.timelineRevisionId && timelineRevision?.id === tracked.timelineRevisionId ? { status: "succeeded" as const, detail: `TimelineRevision ${tracked.timelineRevisionId}` } : busyAction === "pipeline" ? { status: "loading" as const, detail: "正在投影到命令时间线" } : { status: "empty" as const, detail: "尚未投影" };
  const renderStage = displayedPhaseErrors.render ? errorState(displayedPhaseErrors.render) : renderStageState(renderJob?.status, renderJob?.failureMessage, renderJob?.failureCode);
  // A RenderJob status and its output URL must come from the same refresh
  // identity. Otherwise a newly tracked route can be paired with the previous
  // job's `succeeded` status during polling and be shown as a completed video.
  const outputRenderJobId = selectRenderableOutputJobId({ trackedRenderJobId: tracked.renderJobId, loadedRenderJobId: renderJob?.id });
  const outputUrl = outputRenderJobId ? renderOutputUrl(projectId, outputRenderJobId) : null;
  const outputPlayback = useRenderOutputPlayback(projectId, outputRenderJobId, renderJob?.status === "succeeded");
  const outputPlaybackUrl = outputPlayback.url;
  const effectiveOutputErrorJobId = outputPlayback.error && outputRenderJobId ? outputRenderJobId : outputErrorJobId;
  const outputReady = Boolean(outputRenderJobId && outputReadyJobId === outputRenderJobId);
  const outputError = outputRenderJobId && effectiveOutputErrorJobId === outputRenderJobId ? outputPlayback.error || "后端 output route 返回不可播放或访问失败" : null;
  const scriptReady = scriptCompilationInputCurrent && scriptCompilation?.status === "ready" && Boolean(scriptCompilation.storySpec?.id) && Boolean(scriptCompilation.script.confirmedAt);
  const sourceReady = selectedSources.length > 0 && selectedSources.every((source) => source.storageStatus !== "missing" && source.storageStatus !== "unavailable");
  const currentAutoCutInputMatches = autoCutInputMatchesRun(autoCutRun, {
    storySpecId: scriptCompilation?.storySpec?.id,
    sourceMediaIds: selectedSources.map((source) => source.id),
    assetProfileIds: selectedAssetProfileIds,
  });
  // Starting from the page is also a recovery action, but only operational
  // dependency failures may replay the exact immutable input. Deterministic
  // evidence/coverage failures require a changed source, script, or asset scope.
  const resumableAutoCut = Boolean(autoCutRun && isAutoCutRunResumable(autoCutRun));
  const autoCutStartBlockReason = currentAutoCutInputMatches
    && autoCutRun
    && ["blocked", "failed"].includes(autoCutRun.status)
    && !resumableAutoCut
      ? "当前素材、脚本和资产范围与已失败任务完全相同；请先调整输入，避免再次执行同一批模型工作。"
      : null;
  const canStartAutoCut = harnessOwnedSession
    ? canStartHarnessPipeline({ execution: agentExecution, sourceReady, scriptReady, busyAction })
    : canStartAutoCutPipeline({ sourceReady, scriptReady, busyAction, runStatus: autoCutRun?.status || null, autoCutActive, resumableAutoCut, runInputMatches: currentAutoCutInputMatches });
  const scriptCanCompile = canCompileScript(scriptText, busyAction);

  const refreshButton = async () => {
    setBusyAction("refresh");
    try {
      const executionId = trackedRef.current.agentExecutionId;
      await Promise.all([refreshLive(), ...(executionId ? [refreshHarnessExecution(executionId)] : [])]);
      toast.success("已刷新后端状态");
    } catch (error) { setRefreshPhaseError("source", error); toast.error(errorInfo(error).message); } finally { setBusyAction(null); }
  };

  const updateUploadBatch = (updater: (current: readonly UploadBatchItem[]) => readonly UploadBatchItem[]) => {
    setUploadBatch((current) => {
      const next = updater(current);
      uploadBatchRef.current = next;
      return next;
    });
  };

  const uploadFiles = async (files: readonly File[]) => {
    const acceptedFiles = files.filter(isSupportedMediaFile);
    if (!acceptedFiles.length) {
      toast.error("请选择视频或音频文件");
      return;
    }
    if (uploadInFlightRef.current || (busyAction !== null && busyAction !== "loading")) {
      toast.error("已有上传任务进行中，请等待当前批次完成");
      return;
    }

    uploadInFlightRef.current = true;
    uploadBatchFilesRef.current = acceptedFiles;
    const initialBatch: readonly UploadBatchItem[] = acceptedFiles.map((file) => ({ fileName: file.name, status: "queued" }));
    uploadBatchRef.current = initialBatch;
    setUploadBatch(initialBatch);
    setUploadProgress(0);
    setBusyAction("upload");
    clearPhaseError("source");

    const totalBytes = Math.max(1, acceptedFiles.reduce((total, file) => total + file.size, 0));
    const progressByIndex = new Map<number, number>();
    let results: readonly UploadQueueResult<File, SourceMediaIngestResponse>[] = [];
    try {
      results = await runBoundedUploadQueue(
        acceptedFiles,
        async (file, index) => uploadSourceMedia(projectId, file, {
          surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio,
          onProgress: (percent) => {
            progressByIndex.set(index, percent);
            const uploadedBytes = acceptedFiles.reduce((total, current, currentIndex) => total + current.size * ((progressByIndex.get(currentIndex) || 0) / 100), 0);
            setUploadProgress(Math.min(100, Math.round((uploadedBytes / totalBytes) * 100)));
          },
        }),
        {
          concurrency: 2,
          onStatus: ({ index, status, result }) => {
            if (status === "uploading") {
              updateUploadBatch((current) => current.map((item, currentIndex) => currentIndex === index ? { ...item, status: "uploading", error: undefined } : item));
              return;
            }
            if (status === "succeeded" && result?.status === "succeeded") {
              const sourceMedia = result.value.sourceMedia;
              updateUploadBatch((current) => current.map((item, currentIndex) => currentIndex === index ? {
                ...item,
                status: sourceMedia.deduplicated ? "deduplicated" : "succeeded",
                sourceMediaId: sourceMedia.id,
              } : item));
              return;
            }
            if (status === "failed" && result?.status === "failed") {
              updateUploadBatch((current) => current.map((item, currentIndex) => currentIndex === index ? { ...item, status: "failed", error: result.error } : item));
            }
          },
        },
      );

      const successful = results.filter((result): result is Extract<typeof result, { status: "succeeded" }> => result.status === "succeeded");
      const sourceIds = successful.map((result) => result.value.sourceMedia.id);
      if (sourceIds.length) {
        // The upload response is the first authoritative observation of these
        // rows. Publish it immediately before the follow-up GET: that GET can
        // briefly lag while the parser/worker transaction is being committed.
        // Without this hand-off, an empty refresh can erase the just-uploaded
        // videos from the canvas during the narrow parse-start window.
        const uploadedSources: SourceMedia[] = successful.map((result) => ({
          id: result.value.sourceMedia.id,
          projectId: result.value.sourceMedia.projectId,
          kind: result.item.type.startsWith("audio/") ? "audio" : "video",
          origin: "upload",
          originalName: result.item.name,
          mimeType: result.item.type || "application/octet-stream",
          byteSize: String(result.item.size),
          // The complete-upload response intentionally returns only the
          // admission identity. The authoritative digest arrives on the next
          // Source Media read and replaces this pending placeholder.
          contentSha256: "",
          readabilityStatus: "pending",
          frameIndexStatus: result.value.sourceMedia.frameIndexStatus || "pending",
          activeIndexJobId: null,
          deferAnalysis: true,
          previewUrl: "",
          analysisProxyJobs: [],
        }));
        const admittedSources = mergeSourceMediaRefresh(sourcesRef.current, [...sourcesRef.current, ...uploadedSources]);
        sourcesRef.current = admittedSources;
        setSources(admittedSources);
        setSelectedSourceIds((current) => [...new Set([...current, ...sourceIds])]);
        patchTracked({ sourceMediaIds: [...new Set([...trackedRef.current.sourceMediaIds, ...sourceIds])] });
      }
      const refreshSucceeded = await refreshAfterCommittedMutation(
        () => refreshLive(),
        (error) => setRefreshPhaseError("source", error),
        3_000,
      );

      const failed = results.filter((result): result is Extract<typeof result, { status: "failed" }> => result.status === "failed");
      if (failed.length) {
        const names = failed.map((result) => result.item.name).join("、");
        setPhaseError("source", new Error(`${failed.length} 个素材上传失败：${names}`));
        toast.error(`${failed.length} 个素材上传失败`, { description: names });
      } else {
        const deduplicated = successful.filter((result) => result.value.sourceMedia.deduplicated).length;
        const pipelineWarning = successful.map((result) => result.value.pipelineWarning).find(Boolean);
        const workerWarning = successful.map((result) => result.value.workerWarning).find(Boolean);
        if (!refreshSucceeded) {
          toast.warning(`素材已安全入队：${successful.length} 个`, { description: "仅页面状态同步暂时失败，后台结果不会重复提交，页面会继续自动重试。" });
        } else if (pipelineWarning) {
          toast.warning(`素材已上传：${successful.length} 个`, { description: `后台任务登记暂时失败：${pipelineWarning.message}。页面会继续自动修复，不需要重传素材。` });
        } else if (workerWarning) {
          toast.warning(`素材已安全入队：${successful.length} 个`, { description: `后台 Worker 暂未唤醒：${workerWarning.message}。页面会继续自动重试。` });
        } else {
          toast.success(`素材批次已完成：${successful.length} 个成功${deduplicated ? `，${deduplicated} 个内容重复` : ""}`);
        }
      }
    } catch (error) {
      setPhaseError("source", error);
      toast.error(errorInfo(error).message);
    } finally {
      uploadInFlightRef.current = false;
      setUploadProgress(null);
      setBusyAction(null);
    }
  };

  const uploadFile = async (file: File) => uploadFiles([file]);

  const retryFailedUploads = async () => {
    const failedIndexes = new Set(uploadBatchRef.current.map((item, index) => item.status === "failed" ? index : -1).filter((index) => index >= 0));
    const failedFiles = uploadBatchFilesRef.current.filter((_, index) => failedIndexes.has(index));
    if (!failedFiles.length) {
      toast.message("当前没有可重试的失败素材");
      return;
    }
    await uploadFiles(failedFiles);
  };

  const registerPath = async () => {
    if (!localPath.trim()) return;
    setBusyAction("register");
    clearPhaseError("source");
    try {
      const result = await registerLocalSource(projectId, localPath.trim(), undefined, { surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio });
      const sourceId = result.sourceMedia.id;
      setSelectedSourceIds((current) => current.includes(sourceId) ? current : [...current, sourceId]);
      patchTracked({ sourceMediaIds: [...new Set([...trackedRef.current.sourceMediaIds, sourceId])] });
      const refreshSucceeded = await refreshAfterCommittedMutation(
        () => refreshLive(),
        (error) => setRefreshPhaseError("source", error),
      );
      if (!refreshSucceeded) toast.warning("本地路径已登记并安全入队", { description: "仅页面状态同步暂时失败，不需要重复登记；页面会继续自动重试。" });
      else if (result.pipelineWarning) toast.warning("本地路径已登记", { description: `后台任务登记暂时失败：${result.pipelineWarning.message}。页面会继续自动修复，不需要重复登记。` });
      else if (result.workerWarning) toast.warning("本地路径已登记并安全入队", { description: `后台 Worker 暂未唤醒：${result.workerWarning.message}。页面会继续自动重试。` });
      else toast.success("本地路径已登记；未上传原片到第三方");
    } catch (error) { setPhaseError("source", error); toast.error(errorInfo(error).message); }
    finally { setBusyAction(null); }
  };

  const compileScriptDraft = async (
    scriptText: string,
    projectBrief: string,
    options: Readonly<{ name?: string; sourceScriptId?: string }> = {},
  ) => {
      const requestSignature = JSON.stringify({ projectId, script: scriptText.trim(), projectBrief: projectBrief.trim(), name: options.name || null, sourceScriptId: options.sourceScriptId || null });
      const attempt = reuseMutationAttempt(scriptCompileMutationAttemptRef.current, requestSignature, () => randomKey("script-compile"));
      scriptCompileMutationAttemptRef.current = attempt;
      const result = await compileScript(projectId, scriptText, projectBrief, attempt.key, options);
      scriptCompileMutationAttemptRef.current = null;
      setScriptCompilation(result);
      setScripts((current) => [result, ...current.filter((item) => item.script.id !== result.script.id)]);
      patchTracked({ scriptId: result.script.id, storySpecId: result.storySpec?.id || null });
      return result;
  };

  const compile = async () => {
    if (!scriptText.trim()) return;
    setBusyAction("compile");
    clearPhaseError("script");
    try {
      const result = await compileScriptDraft(scriptText, projectBrief, {
        ...(scriptCompilation?.script.name ? { name: scriptCompilation.script.name } : {}),
        ...(scriptCompilation?.script.status === "draft" ? { sourceScriptId: scriptCompilation.script.id } : {}),
      });
      if (result.status === "ready") toast.success("脚本已通过严格原文约束编译");
      else toast.message(result.status === "needs_clarification" ? "脚本需要补充约束" : "脚本编译失败", { description: result.questions[0]?.question });
    } catch (error) { setPhaseError("script", error); toast.error(errorInfo(error).message); }
    finally { setBusyAction(null); }
  };

  const handleScriptFiles = async (files: readonly File[]) => {
    if (scriptFileInFlightRef.current || (busyAction !== null && busyAction !== "loading")) {
      toast.error("已有前台任务进行中，请等待当前操作完成");
      return;
    }
    if (!files.length) return;
    scriptFileInFlightRef.current = true;
    setBusyAction("script-file");
    clearPhaseError("script");
    let completed = 0;
    try {
      for (const file of files) {
        try {
          const rawText = (await readScriptFile(projectId, file)).trim();
          if (!rawText) throw new EditingApiError("脚本文件为空", 400, "script_empty");
          const draft = await saveScriptDraft(projectId, rawText, projectBrief, { name: file.name, createNew: true });
          setScriptText(rawText);
          setScriptCompilation(draft);
          setScripts((current) => [draft, ...current.filter((item) => item.script.id !== draft.script.id)]);
          patchTracked({ scriptId: draft.script.id, storySpecId: null });
          const compiled = await compileScriptDraft(rawText, projectBrief, { name: file.name, sourceScriptId: draft.script.id });
          completed += 1;
          if (compiled.status !== "ready") toast.message(`${file.name} ${compiled.status === "needs_clarification" ? "需要补充约束" : "解析未完成"}`, { description: compiled.questions[0]?.question });
        } catch (error) {
          setPhaseError("script", error);
          toast.error(`${file.name} 处理失败`, { description: errorInfo(error).message });
        }
      }
      if (completed === files.length) toast.success(files.length > 1 ? `${completed} 个脚本已上传并解析` : "脚本已上传并解析");
    }
    finally {
      scriptFileInFlightRef.current = false;
      setBusyAction((current) => current === "script-file" ? null : current);
    }
  };
  const handleScriptFile = (file: File) => handleScriptFiles([file]);
  const selectScript = (script: ScriptCompilation) => {
    setScriptCompilation(script);
    setScriptText(script.script.rawText);
    setProjectBrief(script.script.projectBrief || "");
    patchTracked({ scriptId: script.script.id, storySpecId: script.storySpec?.id || null });
  };

  const confirm = async () => {
    if (!scriptCompilation?.script.id || !scriptCompilationInputCurrent) return;
    setBusyAction("confirm");
    clearPhaseError("script");
    try {
      const result = await confirmScript(projectId, scriptCompilation.script.id);
      setScriptCompilation(result);
      setScripts((current) => current.map((item) => item.script.id === result.script.id ? result : item));
      toast.success("脚本已确认，可进入正式规划");
    } catch (error) { setPhaseError("script", error); toast.error(errorInfo(error).message); }
    finally { setBusyAction(null); }
  };

  const deleteScript = async (scriptOverride?: ScriptCompilation) => {
    const scriptId = scriptOverride?.script.id || scriptCompilation?.script.id;
    if (!scriptId) return;
    setBusyAction("script-delete");
    clearPhaseError("script");
    try {
      await deleteScriptDraft(projectId, scriptId);
      const remaining = scripts.filter((item) => item.script.id !== scriptId);
      setScripts(remaining);
      const next = remaining[0] || null;
      setScriptCompilation(next);
      setScriptText(next?.script.rawText || "");
      setProjectBrief(next?.script.projectBrief || "");
      patchTracked({ scriptId: next?.script.id || null, storySpecId: next?.storySpec?.id || null });
      toast.success("脚本草稿已删除");
    } catch (error) {
      setPhaseError("script", error);
      toast.error(errorInfo(error).message);
    } finally {
      setBusyAction((current) => current === "script-delete" ? null : current);
    }
  };

  const prepareSelectedSources = async (sourceIds: readonly string[], prepareAudioIndex = false) => {
    const pending = sourcesRef.current.filter((source) => sourceIds.includes(source.id)
      && (source.readabilityStatus !== "ready" || source.frameIndexStatus !== "ready"
        || !source.analysisProxyJobs.some((job) => job.status === "succeeded")
        || (prepareAudioIndex && !source.audioIndexJobs?.length)));
    if (!pending.length) return;
    await Promise.all(pending.map((source) => retrySourceMediaIndex(projectId, source.id, { prepareAudioIndex })));
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    while (Date.now() < deadline) {
      const sourceState = await getSourceMediaState(projectId, { surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio });
      const current = sourceState.sourceMedia;
      sourcesRef.current = mergeSourceMediaRefresh(sourcesRef.current, current);
      setSources(sourcesRef.current);
      const recoveryError = sourceRecoveryError(sourceState);
      if (recoveryError) throw recoveryError;
      const selected = selectedVideoSources(current, sourceIds);
      const failedTechnical = selected.find((source) => source.readabilityStatus === "failed" || source.frameIndexStatus === "failed");
      if (failedTechnical) {
        const indexJob = failedTechnical.activeIndexJobId ? await getMediaIndexJob(projectId, failedTechnical.activeIndexJobId).catch(() => null) : null;
        throw new EditingApiError(indexJob?.lastError || "SourceMedia 技术解析失败，请查看素材任务详情", 500, indexJob?.lastErrorCode || "media_index_failed");
      }
      const failedProxy = selected.flatMap((source) => source.analysisProxyJobs || []).find((job) => ["failed", "blocked", "retryable_failed"].includes(job.status));
      if (failedProxy) {
        const detail = await getAnalysisProxyJob(projectId, failedProxy.id).catch(() => failedProxy);
        throw new EditingApiError(detail.lastError || `AnalysisProxy ${detail.status}`, detail.status === "retryable_failed" ? 503 : 500, detail.lastErrorCode || "analysis_proxy_failed");
      }
      if (selected.length && selected.every((source) => source.readabilityStatus === "ready" && source.frameIndexStatus === "ready" && (source.analysisProxyJobs || []).some((job) => job.status === "succeeded"))) return selected;
      await new Promise((resolve) => window.setTimeout(resolve, POLL_INTERVAL_MS));
    }
    throw new EditingApiError("SourceMedia 处理轮询超时", 408);
  };

  const waitForVisualInventory = async (sourceIds: readonly string[]) => {
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    let enqueueAttempted = false;
    while (Date.now() < deadline) {
      if (!enqueueAttempted) { await enqueueVisualInventory(projectId, sourceIds); enqueueAttempted = true; }
      const statuses = await listVisualInventory(projectId);
      setVisualStatuses(statuses);
      const jobs = selectLatestReplayJobs(statuses.flatMap((item) => item.jobs.map((job) => ({ ...job, sourceMediaId: item.sourceMediaId })))).filter((job) => sourceIds.includes(job.sourceMediaId));
      if (jobs.some((job) => ["failed", "retryable_failed"].includes(job.status))) {
        const failed = jobs.find((job) => ["failed", "retryable_failed"].includes(job.status));
        if (failed) {
          const detail = await getVisualInventoryJob(projectId, failed.id);
          throw new EditingApiError(detail.lastError || `VisualInventory ${detail.status}`, detail.status === "retryable_failed" ? 503 : 500, detail.lastErrorCode);
        }
      }
      if (jobs.some((job) => ["disabled", "blocked"].includes(job.status))) throw new EditingApiError("VisualInventory blocked：分析代理或云端视觉能力不可用", 409, "visual_inventory_blocked");
      if (jobs.length && jobs.every((job) => job.status === "succeeded")) return;
      await new Promise((resolve) => window.setTimeout(resolve, POLL_INTERVAL_MS));
    }
    throw new EditingApiError("VisualInventory 处理轮询超时", 408);
  };

  const waitForEvidence = async (jobs: readonly EvidenceJob[]) => {
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    while (Date.now() < deadline) {
      const current = await Promise.all(jobs.map((job) => getEvidenceJob(projectId, job.id)));
      setEvidenceJobs(current);
      const failed = current.find((job) => ["failed", "retryable_failed"].includes(job.status));
      if (failed) throw new EditingApiError(failed.lastError || "EvidenceJob 失败", failed.status === "retryable_failed" ? 503 : 500, failed.lastErrorCode);
      const blocked = current.find((job) => ["disabled", "blocked"].includes(job.status));
      if (blocked) throw new EditingApiError(blocked.lastError || "EvidenceJob blocked", 409, blocked.lastErrorCode);
      if (current.length && current.every((job) => job.status === "succeeded")) return;
      await new Promise((resolve) => window.setTimeout(resolve, POLL_INTERVAL_MS));
    }
    throw new EditingApiError("EvidenceJob 处理轮询超时", 408);
  };

  const retryVisualInventory = async () => {
    if (agentExecution) return;
    const failed = visualFailure;
    if (!failed) return;
    setBusyAction("visual-retry");
    clearPhaseError("visual");
    try {
      await replayVisualInventory(projectId, failed.id, "用户从脚本驱动 MVP 请求重试正式 VisualInventory");
      const refreshSucceeded = await refreshAfterCommittedMutation(
        () => refreshLive(),
        (error) => setRefreshPhaseError("visual", error),
      );
      toast.message("VisualInventory 已重新入队", { description: refreshSucceeded ? "仍需由真实 worker 和签名代理完成；页面不会预先显示成功。" : "仅状态同步暂时失败；重试请求已经提交，请勿重复点击。" });
    } catch (error) { setPhaseError("visual", error); toast.error(errorInfo(error).message); }
    finally { setBusyAction(null); }
  };

  const retryEvidence = async () => {
    if (agentExecution) return;
    if (!tracked.storySpecId) return;
    setBusyAction("evidence-retry");
    clearPhaseError("evidence");
    try {
      const evidence = await enqueueEvidence(projectId, tracked.storySpecId);
      setEvidenceJobs([...evidence.jobs]);
      patchTracked({ evidenceJobIds: evidence.jobs.map((job) => job.id) });
      const refreshSucceeded = await refreshAfterCommittedMutation(
        () => refreshLive(),
        (error) => setRefreshPhaseError("evidence", error),
      );
      toast.message("EvidenceJob 已重新入队", { description: refreshSucceeded ? "后端会继续按真实凭据和正式证据链处理。" : "仅状态同步暂时失败；重试请求已经提交，请勿重复点击。" });
    } catch (error) { setPhaseError("evidence", error); toast.error(errorInfo(error).message); }
    finally { setBusyAction(null); }
  };

  const startPipeline = async () => {
    if (!canStartAutoCut || !scriptCompilation?.storySpec?.id) return;
    clearPhaseError("source"); clearPhaseError("script"); clearPhaseError("visual"); clearPhaseError("evidence"); clearPhaseError("assembly"); clearPhaseError("timeline"); clearPhaseError("render");
    patchTracked({ pipelineStarted: true });
    setBusyAction("pipeline");
    // Keep the exact admission id once the API has accepted the request. If
    // the long response is lost after admission, recovery must not attach the
    // page to an older active Execution from the same project.
    let submittedExecutionId: string | null = null;
    try {
      const sourceMediaIds = selectedSources.map((source) => source.id).sort();
      await prepareSelectedSources(sourceMediaIds, requiresAudioIndexForRequirements(scriptCompilation.storySpec.beats.flatMap((beat) => beat.requirements)));
      const assetProfileIds = [...selectedAssetProfileIds].sort();
      const requestSignature = JSON.stringify({ projectId, sourceMediaIds, assetProfileIds, storySpecId: scriptCompilation.storySpec.id });
      const attempt = reuseMutationAttempt(autoCutMutationAttemptRef.current, requestSignature, () => randomKey("auto-cut"));
      autoCutMutationAttemptRef.current = attempt;
      submittedExecutionId = executionIdForAttempt(attempt.key);
      const message = [
        "启动短剧自动剪辑 Harness Execution。",
        `storySpecId=${scriptCompilation.storySpec.id}`,
        `sourceMediaIds=${sourceMediaIds.join(",")}`,
        `assetProfileIds=${assetProfileIds.join(",") || "none"}`,
        `script=${scriptText.trim()}`,
      ].join("\n");
      const result = await createAgentExecution(projectId, { message, executionId: submittedExecutionId, idempotencyKey: attempt.key, editingScope: { sourceMediaIds, storySpecId: scriptCompilation.storySpec.id } });
      autoCutMutationAttemptRef.current = null;
      if (result.decision.outcome === "rejected") throw new EditingApiError(result.decision.summary, 409, result.decision.code);
      const executionId = result.executionId;
      submittedExecutionId = executionId;
      patchTracked({ agentExecutionId: executionId, autoCutRunId: null, sourceMediaIds, storySpecId: scriptCompilation.storySpec.id });
      setAutoCutRun(null);
      if (typeof window !== "undefined") window.localStorage.setItem(executionStorageKey, executionId);
      const refreshed = await refreshHarnessExecution(executionId);
      setAgentExecution(refreshed);
      // Harness state is read back by refreshHarnessExecution; legacy Run state
      // must not be projected into this Harness-owned session.
      toast.success("智能剪辑任务已提交", {
        description: "系统会根据项目状态继续处理，并在需要你确认时提醒。",
      });
    } catch (error) {
      // A missing admission id is deliberately not recoverable from the
      // project's "latest active" row: that row may belong to an older task.
      // Only a response received from this request can authorize takeover.
      const recovered = submittedExecutionId
        ? await getAgentExecution(projectId, submittedExecutionId).catch(() => null)
        : null;
      if (isRecoverableSubmittedExecution(recovered, submittedExecutionId)) {
        autoCutMutationAttemptRef.current = null;
        setAgentExecution(recovered);
        patchTracked({
          agentExecutionId: recovered.id,
          renderJobId: selectHarnessRenderJobId(recovered),
        });
        if (typeof window !== "undefined") window.localStorage.setItem(executionStorageKey, recovered.id);
        toast.message("连接中断，但剪辑任务仍在后台继续", {
          description: "页面已重新接管本次任务；无需重复点击，处理状态会在对话中继续更新。",
        });
        return;
      }
      // Preserve deterministic HTTP rejections (freeze, permission, quota,
      // validation). Only a transport-level Error with no response leaves the
      // admission identity unknown and must avoid suggesting a blind retry.
      const safeError = !submittedExecutionId && !(error instanceof EditingApiError)
        ? new EditingApiError("剪辑任务提交状态暂时无法确认", 503, "execution_admission_unknown")
        : error;
      const publicMessage = publicAutoCutStartError(safeError);
      setPhaseError("source", new EditingApiError(publicMessage, errorInfo(safeError).status || 500, errorInfo(safeError).code));
      toast.error(publicMessage);
    } finally {
      setBusyAction(null);
    }
  };

  const sendAgentMessage = async (message: string, conversation: readonly ConversationMessage[], selectedEditingSkillId?: string, onEvent?: (event: AgentPublicStreamEvent) => void) => {
    const normalizedMessage = message.trim();
    if (!normalizedMessage) throw new EditingApiError("请输入消息", 400, "message_required");
    setBusyAction("agent-chat");
    try {
      const projectScopedAgentExecution = agentExecution?.projectId === projectId ? agentExecution : null;
      const automaticSkill = !selectedEditingSkillId || selectedEditingSkillId === AUTO_EDITING_SKILL_ID;
      const messageRoute = routeAssistantMessage({
        message: normalizedMessage,
        hasActiveEditingExecution: isAgentExecutionActive(projectScopedAgentExecution),
      });
      if (automaticSkill && messageRoute === "ephemeral_chat") {
        const signature = JSON.stringify({ projectId, message: normalizedMessage, conversation, messageRoute });
        const attempt = reuseMutationAttempt(agentChatMutationAttemptRef.current, signature, () => randomKey("assistant-chat"));
        agentChatMutationAttemptRef.current = attempt;
        const reply = await createAssistantChat(projectId, { message: normalizedMessage, conversation, idempotencyKey: attempt.key });
        agentChatMutationAttemptRef.current = null;
        return { executionId: null, message: reply.message };
      }
      if (agentExecution && !projectScopedAgentExecution) {
        setAgentExecution(null);
        patchTracked({ agentExecutionId: null });
        if (typeof window !== "undefined") window.localStorage.removeItem(executionStorageKey);
      }
      const activeEditingExecutionId = projectScopedAgentExecution && isAgentExecutionActive(projectScopedAgentExecution)
        ? projectScopedAgentExecution.id
        : null;
      if (activeEditingExecutionId && !canConverseAgentExecution(projectScopedAgentExecution)) {
        return {
          executionId: activeEditingExecutionId,
          message: "当前剪辑任务仍在后台处理中。我已经保留你的项目状态，请等待对话返回具体结果或问题后再发送要求；无需重复启动。",
        };
      }
      const existingExecutionId = canConverseAgentExecution(projectScopedAgentExecution) ? projectScopedAgentExecution?.id || null : null;
      let requestedExecutionId = existingExecutionId;
      const baselineRenderJobId = projectScopedAgentExecution?.latestSuccessfulRender?.renderJobId ?? null;
      const sourceMediaIds = selectedSources.map((source) => source.id);
      if (editingEffectScopeForMessage({ message: normalizedMessage, route: messageRoute }) === "edit") {
        const mentionedIds = selectedSources.filter((source) => normalizedMessage.includes(`@${source.originalName}`)).map((source) => source.id);
        const requirements = scriptReady ? scriptCompilation?.storySpec?.beats.flatMap((beat) => beat.requirements) ?? [] : [];
        await prepareSelectedSources(mentionedIds.length ? mentionedIds : sourceMediaIds, requiresAudioIndexForRequirements(requirements));
      }
      const readyStorySpecId = scriptReady ? scriptCompilation?.storySpec?.id : undefined;
      const editingScope = sourceMediaIds.length ? {
        sourceMediaIds,
        ...(readyStorySpecId ? { storySpecId: readyStorySpecId } : {}),
      } : undefined;
      const requestSignature = JSON.stringify({ projectId, existingExecutionId, message: normalizedMessage, conversation, editingScope, selectedEditingSkillId: selectedEditingSkillId || "auto" });
      const attempt = reuseMutationAttempt(agentChatMutationAttemptRef.current, requestSignature, () => randomKey("dsh-message"));
      agentChatMutationAttemptRef.current = attempt;
      requestedExecutionId ??= executionIdForAttempt(attempt.key);
      const conversationInput = {
        message: normalizedMessage,
        conversation,
        // Preserve an explicit Auto selection so a conversation can switch
        // back from a specialist Skill; omission means recover current binding.
        ...(selectedEditingSkillId !== undefined ? { selectedEditingSkillId } : {}),
        ...(editingScope ? { editingScope } : {}),
      };
      let result;
      try {
        result = existingExecutionId
          ? onEvent
            ? await converseAgentExecutionStream(projectId, existingExecutionId, { ...conversationInput, idempotencyKey: attempt.key }, onEvent)
            : await converseAgentExecution(projectId, existingExecutionId, { ...conversationInput, idempotencyKey: attempt.key })
          : onEvent
            ? await createAgentExecutionStream(projectId, { ...conversationInput, executionId: requestedExecutionId, idempotencyKey: attempt.key }, onEvent)
            : await createAgentExecution(projectId, { ...conversationInput, executionId: requestedExecutionId, idempotencyKey: attempt.key });
      } catch (error) {
        if (existingExecutionId && (shouldRestartTerminalAgentExecution(error) || isForeignOrMissingExecution(error))) {
          requestedExecutionId = executionIdForAttempt(attempt.key + ":fresh");
          if (typeof window !== "undefined") window.localStorage.removeItem(executionStorageKey);
          setAgentExecution(null);
          patchTracked({ agentExecutionId: null });
          result = onEvent
            ? await createAgentExecutionStream(projectId, { ...conversationInput, executionId: requestedExecutionId, idempotencyKey: `${attempt.key}:fresh` }, onEvent)
            : await createAgentExecution(projectId, { ...conversationInput, executionId: requestedExecutionId, idempotencyKey: `${attempt.key}:fresh` });
        } else {
          // A full DSH turn can legitimately outlive a browser/proxy request.
          // The backend persists the Execution before model/tool work begins, so
          // treating a transport timeout as "nothing changed" invites the user
          // to resend and purchase the same edit again. Re-read server truth and
          // take over the exact active Execution when it exists.
          const recovered = requestedExecutionId
            ? await getAgentExecution(projectId, requestedExecutionId).catch(() => null)
            : null;
          if (!isRecoverableSubmittedExecution(recovered, requestedExecutionId)) throw error;
          agentChatMutationAttemptRef.current = null;
          setAgentExecution(recovered);
          patchTracked({
            agentExecutionId: recovered.id,
            renderJobId: selectHarnessRenderJobId(recovered),
          });
          if (typeof window !== "undefined") window.localStorage.setItem(executionStorageKey, recovered.id);
          return { executionId: recovered.id, message: recoveredAgentChatMessage(recovered, baselineRenderJobId) };
        }
      }
      agentChatMutationAttemptRef.current = null;
      if (result.decision.outcome === "rejected") {
        const requestId = typeof result.requestId === "string" && result.requestId.trim() ? result.requestId.trim() : null;
        throw new EditingApiError(result.decision.summary, requestId ? 503 : 409, result.decision.code, requestId);
      }
      const executionId = result.executionId;
      patchTracked({ agentExecutionId: executionId });
      if (typeof window !== "undefined") window.localStorage.setItem(executionStorageKey, executionId);
      await refreshAfterCommittedMutation(
        async () => { setAgentExecution(await refreshHarnessExecution(executionId)); },
        (error) => setRefreshPhaseError("source", error),
      );
      return { executionId, message: publicAgentDecisionMessage(result) };
    } finally {
      setBusyAction(null);
    }
  };

  const stopPipeline = async () => {
    const executionId = agentExecution?.id || trackedRef.current.agentExecutionId;
    if (!executionId || !isAgentExecutionActive(agentExecution)) return;
    setBusyAction("stop");
    try {
      const requestIdempotencyKey = randomKey("stop-execution");
      await stopAgentExecution(projectId, executionId, { requestIdempotencyKey, reasonCode: "user_requested" });
      await refreshHarnessExecution(executionId);
      toast.message("已请求停止智能剪辑任务", { description: "未完成步骤会停止或进入安全检查点；已产生的费用和安全记录会保留。" });
    } catch (error) {
      setPhaseError("source", error);
      toast.error(errorInfo(error).message);
    } finally { setBusyAction(null); }
  };

  const issueAgentApproval = (executionId: string, request: AgentExecutionApprovalRequest) => (
    approveAgentExecutionApproval(projectId, executionId, {
      approvalRequestId: request.id,
      requestIdempotencyKey: randomKey("approve-agent"),
      kind: request.kind,
      inputDigest: request.inputDigest,
      targetRevisionId: request.targetRevisionId,
      targetSelectionVersion: request.targetSelectionVersion,
      callLimit: request.requestedCallLimit,
      amountMicrosLimit: request.requestedAmountMinor * 10_000,
      currency: "USD",
      expiresAt: request.expiresAt,
    })
  );

  const approvePendingFinalRender = async (executionId: string) => {
    const pending = await listPendingAgentExecutionApprovals(projectId, executionId);
    const finalRenderRequest = pending.find((candidate) => candidate.kind === "final_render");
    if (!finalRenderRequest) return null;
    const result = await issueAgentApproval(executionId, finalRenderRequest);
    setAvailableAgentApprovals((current) => [
      ...current.filter((approval) => approval.id !== result.approval.id),
      result.approval,
    ]);
    return result;
  };

  const approvePendingAgentApproval = async (request: AgentExecutionApprovalRequest, options: AgentApprovalContinuationOptions = {}) => {
    const executionId = agentExecution?.id;
    if (!executionId) return;
    setBusyAction("approve-agent");
    try {
      const result = await issueAgentApproval(executionId, request);
      setAvailableAgentApprovals((current) => [
        ...current.filter((approval) => approval.id !== result.approval.id),
        result.approval,
      ]);
      let acceptedPreview: AgentExecutionPreview | null = null;
      if (request.kind === "preview_replace" && request.previewId) {
        acceptedPreview = await acceptTimelinePreview(projectId, request.previewId, result.approval.id);
        setTimelinePreviews((current) => current.map((candidate) => candidate.id === acceptedPreview?.id ? acceptedPreview : candidate));
      }
      const finalRenderApproval = options.authorizeFinalRender && acceptedPreview
        ? await approvePendingFinalRender(executionId)
        : null;
      await refreshHarnessExecution(executionId);
      if (finalRenderApproval) {
        toast.success("已确认并开始生成成片", { description: "剪辑预览和最终渲染已合并为一次确认，后台会继续执行。" });
      } else if (acceptedPreview) {
        toast.success("已确认使用此预览", { description: "项目时间线已更新，Harness 会继续执行。" });
      } else if (options.autoApproved && request.kind === "scope_budget") {
        const presentation = approvalPresentation(request);
        toast.message(`已自动确认：${presentation.title}`, { description: presentation.description });
      } else {
        toast.success("审批已签发", { description: "审批事实已追加保存；Harness 会重新读取并决定下一步。" });
      }
    } catch (error) {
      setPhaseError("assembly", error);
      toast.error(errorInfo(error).message);
    } finally { setBusyAction(null); }
  };

  const acceptHarnessTimelinePreview = async (preview: AgentExecutionPreview, options: AgentApprovalContinuationOptions = {}) => {
    const executionId = agentExecution?.id || trackedRef.current.agentExecutionId;
    const approval = findPreviewReplaceApproval(preview, availableAgentApprovals);
    if (!executionId || !approval) {
      const error = new EditingApiError("接受 Preview 需要当前 Execution 范围内有效的 preview_replace 审批", 409, "approval_required");
      setPhaseError("assembly", error);
      toast.error(error.message);
      return;
    }
    setBusyAction(`accept-preview:${preview.id}`);
    clearPhaseError("assembly");
    try {
      const accepted = await acceptTimelinePreview(projectId, preview.id, approval.id);
      setTimelinePreviews((current) => current.map((candidate) => candidate.id === accepted.id ? accepted : candidate));
      const finalRenderApproval = options.authorizeFinalRender
        ? await approvePendingFinalRender(executionId)
        : null;
      const refreshed = await refreshHarnessExecution(executionId);
      const currentRevisionId = refreshed.projectEditingState?.currentTimelineRevisionId;
      if (currentRevisionId) {
        patchTracked({ timelineRevisionId: currentRevisionId });
        await refreshAfterCommittedMutation(
          () => refreshLive({ ...trackedRef.current, timelineRevisionId: currentRevisionId }),
          (error) => setRefreshPhaseError("timeline", error),
        );
      }
      toast.success(finalRenderApproval ? "已确认并开始生成成片" : "Preview 已接受", {
        description: finalRenderApproval
          ? "剪辑预览和最终渲染已合并为一次确认，后台会继续执行。"
          : "项目当前时间线已按 CAS 更新；未自动创建 RenderJob。",
      });
    } catch (error) {
      setPhaseError("assembly", error);
      toast.error(errorInfo(error).message);
    } finally { setBusyAction(null); }
  };

  const approveCandidateDraft = async () => {
    if (agentExecution || !autoCutRun || autoCutRun.status !== "awaiting_user_selection") return;
    setBusyAction("approve-candidates");
    clearPhaseError("assembly");
    try {
      const submission = await approveAutoCutCandidates(projectId, autoCutRun.id, { assemblyRevisionId: autoCutRun.assemblyRevisionId || undefined, allowPartial: false });
      const next = submission.run;
      setAutoCutRun(next);
      patchTracked({ autoCutRunId: next.id, assemblyRevisionId: next.assemblyRevisionId, timelineRevisionId: next.timelineRevisionId, renderJobId: next.renderJobId });
      const refreshSucceeded = await refreshAfterCommittedMutation(
        () => refreshLive({ ...trackedRef.current, autoCutRunId: next.id, assemblyRevisionId: next.assemblyRevisionId, timelineRevisionId: next.timelineRevisionId, renderJobId: next.renderJobId }),
        (error) => setRefreshPhaseError("assembly", error),
      );
      if (submission.workerWarning) {
        toast.warning("候选确认已保存，后台暂未继续", { description: `${submission.workerWarning.message}。确认已经生效，请勿重复点击；页面会继续尝试恢复 Worker。` });
      } else {
        toast.success("候选已确认，开始生成成片", { description: refreshSucceeded ? undefined : "仅页面状态同步暂时失败，确认已经生效，请勿重复点击。" });
      }
    } catch (error) { setPhaseError("assembly", error); toast.error(errorInfo(error).message); }
    finally { setBusyAction(null); }
  };

  const replaceCandidate = async (input: { beatId: string; candidateId: string }) => {
    if (agentExecution || !autoCutRun?.assemblyRevisionId) return;
    setBusyAction("replace-candidate");
    clearPhaseError("assembly");
    try {
      const requestSignature = JSON.stringify({ projectId, runId: autoCutRun.id, revisionId: autoCutRun.assemblyRevisionId, beatId: input.beatId, candidateId: input.candidateId });
      const attempt = reuseMutationAttempt(candidateMutationAttemptRef.current, requestSignature, () => randomKey("assembly-replace"));
      candidateMutationAttemptRef.current = attempt;
      const nextAssembly = await replaceAssemblyCandidate(projectId, autoCutRun.assemblyRevisionId, input.beatId, input.candidateId, attempt.key, autoCutRun.id);
      candidateMutationAttemptRef.current = null;
      setWorkspaceAssembly(nextAssembly);
      patchTracked({ assemblyRevisionId: nextAssembly.id });
      setAutoCutRun((current) => current ? { ...current, assemblyRevisionId: nextAssembly.id } : current);
      toast.success("候选已替换", { description: "原候选版本仍保留，可继续比较其他镜头。" });
    } catch (error) { setPhaseError("assembly", error); toast.error(errorInfo(error).message); }
    finally { setBusyAction(null); }
  };

  const rerender = async () => {
    const currentRenderJobId = renderJob?.id || tracked.renderJobId;
    const boundToAutoCutRun = !agentExecution && isRenderBoundToAutoCutRun(autoCutRun, currentRenderJobId);
    const manualTimelineRevisionId = tracked.timelineRevisionId;
    if (!boundToAutoCutRun && !manualTimelineRevisionId) return;
    setBusyAction("rerender");
    clearPhaseError("render");
    try {
      if (boundToAutoCutRun && autoCutRun) {
        const submission = await retryAutoCutRender(projectId, autoCutRun.id);
        const nextRun = submission.run;
        setAutoCutRun(nextRun);
        patchTracked({
          autoCutRunId: nextRun.id,
          timelineRevisionId: nextRun.timelineRevisionId,
          renderJobId: nextRun.renderJobId,
        });
        if (nextRun.renderJobId) {
          await refreshAfterCommittedMutation(
            async () => setRenderJob(await getRenderJob(projectId, nextRun.renderJobId!)),
            (error) => setRefreshPhaseError("render", error),
          );
        }
        setOutputReadyJobId(null);
        setOutputErrorJobId(null);
        if (submission.workerWarning) {
          toast.warning("原自动剪辑 Run 已重新入队，后台暂未唤醒", { description: `${submission.workerWarning.message}。时间线、音轨、字幕快照和 RenderJob 关联均已保留。` });
        } else {
          toast.message("已在原自动剪辑 Run 内重新入队", { description: "继续使用原有时间线、音轨、字幕快照和 RenderJob 关联。" });
        }
        return;
      }
      if (!manualTimelineRevisionId) return;
      const requestSignature = JSON.stringify({ projectId, timelineRevisionId: manualTimelineRevisionId, profile: "1080x1920-audio1" });
      const attempt = reuseMutationAttempt(renderMutationAttemptRef.current, requestSignature, () => randomKey("rerender"));
      renderMutationAttemptRef.current = attempt;
      const createdJob = await createRenderJob(projectId, manualTimelineRevisionId, attempt.key);
      renderMutationAttemptRef.current = null;
      patchTracked({ renderJobId: createdJob.id });
      setRenderJob(createdJob);
      setOutputReadyJobId(null);
      setOutputErrorJobId(null);
      if (createdJob.workerWarning) {
        toast.warning("手动 RenderJob 已入队，后台暂未唤醒", { description: createdJob.workerWarning.message });
      } else {
        toast.message("已重新创建手动 RenderJob", { description: "本次时间线不属于当前自动剪辑 Run。" });
      }
    } catch (error) { setPhaseError("render", error); toast.error(errorInfo(error).message); }
    finally { setBusyAction(null); }
  };

  const mainStages: readonly [string, StageState, PhaseKey][] = [
    ["source media processing", sourceStage, "source"],
    ["script compiling", scriptStage, "script"],
    ["visual inventory", visualStage, "visual"],
    ["evidence extraction", evidenceStage, "evidence"],
    ["assembly planning", assemblyStage, "assembly"],
    ["timeline projection", timelineStage, "timeline"],
  ];
  const renderQueueState = renderQueueStageState(renderJob?.status, renderJob?.failureMessage, renderJob?.failureCode);
  const renderingState: StageState = renderJob && ["rendering", "validating", "storing"].includes(renderJob.status) ? renderStage : { status: renderJob?.status === "succeeded" ? "succeeded" : "empty", detail: renderJob?.status === "succeeded" ? "已完成" : "尚未进入 rendering" };
  const succeededState: StageState = renderJob?.status === "succeeded" ? renderStage : { status: "empty", detail: "尚未成功" };
  const failedState: StageState = renderJob && ["failed"].includes(renderJob.status) ? renderStage : { status: "empty", detail: "暂无 failed RenderJob" };
  const blockedState: StageState = [sourceStage, scriptStage, visualStage, evidenceStage, assemblyStage, timelineStage, renderStage].find((state) => state.status === "blocked") || { status: "empty", detail: "暂无 blocked 阶段" };
  const retryableState: StageState = renderJob?.status === "retryable_failed" ? renderStage : { status: "empty", detail: "暂无 retryable_failed RenderJob" };

  const workflow: AutoCutWorkflowRenderProps = {
    tracked,
    project,
    sources,
    selectedSources,
    selectedSourceIds,
    setSelectedSourceIds,
    inputSelectionLocked,
    selectedAssetProfileIds,
    setSelectedAssetProfileIds,
    mediaJobs,
    analysisProxyJobs,
    scripts,
    scriptCompilation,
    selectScript,
    visualSpans,
    assembly,
    scriptText,
    setScriptText,
    projectBrief,
    setProjectBrief,
    autoCutRun,
    agentExecution,
    pendingAgentApprovals,
    availableAgentApprovals,
    timelinePreviews,
    progressConnection,
    lastProgressAt,
    phaseErrors: displayedPhaseErrors,
    busyAction,
    canCompileScript: scriptCanCompile,
    uploadProgress,
    uploadBatch,
    localPath,
    setLocalPath,
    initialLoading,
    pollTimedOut,
    renderJob,
    outputUrl,
    outputPlaybackUrl,
    outputReadyJobId,
    outputErrorJobId: effectiveOutputErrorJobId,
    setOutputReadyJobId,
    setOutputErrorJobId,
    sourceStage,
    scriptStage,
    renderStage,
    mainStages,
    canStartAutoCut,
    autoCutStartBlockReason,
    refreshButton,
    uploadFile,
    uploadFiles,
    retryFailedUploads,
    registerPath,
    compile,
    confirm,
    deleteScript,
    handleScriptFile,
    handleScriptFiles,
    sendAgentMessage,
    startPipeline,
    stopPipeline,
    acceptTimelinePreview: acceptHarnessTimelinePreview,
    approveAgentApproval: approvePendingAgentApproval,
    approveCandidateDraft,
    replaceCandidate,
    rerender,
  };

  // The headless render prop is the bridge used by the automatic canvas.
  // eslint-disable-next-line react-hooks/refs
  if (headless && children) return <>{children(workflow)}</>;

  return <div className="moyag-scroll min-h-0 flex-1 overflow-y-auto bg-background px-4 py-5 text-foreground md:px-7 md:py-7">
    <div className="mx-auto max-w-7xl space-y-5">
      <section className={cn(panelClass(), "border-violet-500/25 bg-violet-500/[0.04]")}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground">SCRIPT-DRIVEN EDITING MVP</p><h2 className="mt-2 text-2xl font-semibold">真实后端自动剪辑测试台</h2><p className="mt-2 text-sm text-muted-foreground">{project?.title || projectId} · {project?.status || "正在读取项目"}</p></div>
          <div className="flex flex-wrap items-center gap-2"><Button variant="outline" size="sm" onClick={() => void refreshButton()} disabled={busyAction !== null}><RefreshCcw className="size-4" />刷新后端状态</Button>{(renderJob?.status === "succeeded" ? renderJob.timelineRevisionId : tracked.timelineRevisionId) && onOpenManual ? <Button variant="outline" size="sm" onClick={() => onOpenManual((renderJob?.status === "succeeded" ? renderJob.timelineRevisionId : tracked.timelineRevisionId)!)} disabled={busyAction !== null}>进入手动调整</Button> : null}{harnessExecutionActive ? <Button variant="destructive" size="sm" onClick={() => void stopPipeline()} disabled={busyAction !== null}><XCircle className="size-4" />停止自动剪辑</Button> : null}<Button size="sm" onClick={() => void startPipeline()} disabled={!canStartAutoCut}><Play className="size-4" />{harnessHasReviewableRender ? "请在对话中修改" : harnessExecutionActive ? "继续自动剪辑" : "启动自动剪辑"}</Button></div>
        </div>
        <div className="mt-4 grid gap-2 text-xs text-muted-foreground md:grid-cols-3"><div className="rounded-lg border border-border/50 bg-background/50 p-3">本地统一启动：`pnpm editing:dev`；已有 `pnpm dev` 时可用 `pnpm editing:dev -- --workers-only`。</div><div data-testid="agent-execution-status" className="rounded-lg border border-border/50 bg-background/50 p-3">{agentExecution ? <><span className="font-medium">executionId：</span><span className="break-all">{agentExecution.id}</span><br />status={agentExecution.status} · version={agentExecution.version}<br />{agentExecution.currentOperation ? <>operation={agentExecution.currentOperation.kind} · state={agentExecution.currentOperation.state} · version={agentExecution.currentOperation.version}</> : "当前没有活动 Operation"}</> : autoCutRun ? <><span className="font-medium">runId：</span><span className="break-all">{autoCutRun.id}</span><br />stage={autoCutRun.currentStage} · status={autoCutRun.status}<br />subtitleFx={autoCutRun.subtitleFx?.status || "pending"} · cues={autoCutRun.subtitleFx?.cueCount || 0} · transitions={autoCutRun.subtitleFx?.transitionCount || 0}</> : "尚未创建 Harness Execution。"}</div><div data-testid="auto-cut-progress-connection" className="rounded-lg border border-border/50 bg-background/50 p-3">实时连接：{progressConnection}{lastProgressAt ? <><br />最近事件：{new Date(lastProgressAt).toLocaleTimeString("zh-CN")}</> : null}<br />API 轮询保留为恢复兜底。</div></div>
        {pollTimedOut ? <p className="mt-3 rounded-lg border border-orange-500/30 bg-orange-500/10 p-3 text-xs text-orange-800 dark:text-orange-200">任务已运行超过 30 分钟，页面已降频至每 {LIVE_POLL_SLOW_INTERVAL_MS / 1000} 秒持续读取；后端任务没有停止。</p> : null}
      </section>

      {agentExecution && pendingAgentApprovals.length ? <section data-testid="agent-execution-approvals" className={panelClass()}><div className="flex items-center justify-between gap-2"><div><p className="text-sm font-semibold">需要你的确认</p><p className="mt-1 text-xs text-muted-foreground">确认前不会产生超出显示上限的费用，也不会替换当前时间线。</p></div><span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-700 dark:text-amber-300">{pendingAgentApprovals.length} 项</span></div><div className="mt-3 space-y-2">{pendingAgentApprovals.map((request) => { const presentation = approvalPresentation(request); return <div key={request.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-3 text-xs"><div className="min-w-0 flex-1"><p className="font-medium">{presentation.title}</p><p className="mt-1 text-muted-foreground">{presentation.description}</p><details className="mt-2 text-[10px] text-muted-foreground"><summary className="cursor-pointer select-none">查看技术详情</summary><p className="mt-1 break-all">request={request.id} · operation={request.operationType || "none"} · calls={request.requestedCallLimit} · input={request.inputDigest.slice(0, 12)}… · expires={new Date(request.expiresAt).toLocaleString("zh-CN")}</p>{request.targetRevisionId ? <p className="mt-1">targetRevision={request.targetRevisionId} · selectionVersion={request.targetSelectionVersion ?? "—"}</p> : null}</details></div><Button size="sm" onClick={() => void approvePendingAgentApproval(request)} disabled={busyAction !== null}>{presentation.actionLabel}</Button></div>; })}</div></section> : null}

      {agentExecution && (timelinePreviews.length || displayedPhaseErrors.assembly) ? <section data-testid="agent-execution-timeline-previews" className={panelClass()}><div className="flex items-center justify-between gap-2"><div><p className="text-sm font-semibold">Timeline Preview</p><p className="mt-1 text-xs text-muted-foreground">仅展示当前项目、当前 Harness Execution 的 ready/accepted Preview；接受只执行带审批的 Revision 指针 CAS，不会自动创建 RenderJob。</p></div><span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-1 text-[11px] text-violet-700 dark:text-violet-300">{timelinePreviews.length}</span></div>{displayedPhaseErrors.assembly ? <p className="mt-3 rounded-lg border border-orange-500/30 bg-orange-500/10 p-3 text-xs text-orange-800 dark:text-orange-200">{displayedPhaseErrors.assembly.message}{displayedPhaseErrors.assembly.code ? ` · code=${displayedPhaseErrors.assembly.code}` : ""} · 若来自并发手动编辑，请刷新后重新确认。</p> : null}<div className="mt-3 space-y-2">{timelinePreviews.map((preview) => { const approval = findPreviewReplaceApproval(preview, availableAgentApprovals); const accepted = preview.status === "accepted"; return <div key={preview.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-500/20 bg-violet-500/[0.04] p-3 text-xs"><div className="min-w-0"><p className="font-medium">{preview.status} · revision={preview.timelineRevisionId}</p><p className="mt-1 break-all text-muted-foreground">preview={preview.id} · operation={preview.operationId || "—"} · digest={preview.summaryDigest.slice(0, 12)}…</p><p className="mt-1 text-muted-foreground">expectedCurrentRevision={preview.expectedCurrentRevisionId || "—"} · selectionVersion={preview.expectedSelectionVersion ?? "—"}{preview.acceptedAt ? ` · accepted=${new Date(preview.acceptedAt).toLocaleString("zh-CN")}` : ""}</p></div>{accepted ? <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[11px] text-emerald-700 dark:text-emerald-300">已接受</span> : <Button size="sm" onClick={() => void acceptHarnessTimelinePreview(preview)} disabled={busyAction !== null || !approval} title={approval ? "使用匹配的 preview_replace 审批执行 CAS" : "缺少匹配的 preview_replace 审批"}>接受 Preview</Button>}</div>; })}</div>{timelinePreviews.length && timelinePreviews.every((preview) => preview.status === "ready" && !findPreviewReplaceApproval(preview, availableAgentApprovals)) ? <p className="mt-3 text-xs text-muted-foreground">没有可用的匹配 preview_replace 审批；先批准对应审批请求后才能接受 Preview。</p> : null}</section> : null}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,.95fr)]">
        <div className="space-y-5">
          <section className={panelClass()}>
            <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">1. SourceMedia 输入</p><p className="mt-1 text-xs text-muted-foreground">文件上传走现有分片会话；本地路径登记走现有 StorageAdapter 白名单。</p></div><Film className="size-5 text-muted-foreground" /></div>
            <div className="mt-4 grid gap-3 md:grid-cols-2"><label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground hover:border-foreground/30"><Upload className="mb-2 size-5" /><span>{uploadProgress === null ? "选择视频文件上传" : `上传中 ${uploadProgress}%`}</span><input ref={sourceFileRef} className="sr-only" type="file" accept="video/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadFile(file); event.target.value = ""; }} /></label><div className="rounded-xl border border-border/60 p-3"><p className="text-xs font-medium">登记本地路径</p><div className="mt-2 flex gap-2"><Input value={localPath} onChange={(event) => setLocalPath(event.target.value)} placeholder="/allowed/project/source.mp4" /><Button variant="outline" size="sm" onClick={() => void registerPath()} disabled={busyAction !== null || !localPath.trim()}>登记</Button></div><p className="mt-2 text-[11px] leading-5 text-muted-foreground">路径必须已被 `MEDIA_INDEX_PROJECT_LOCAL_ROOTS` 配置允许；浏览器不会把原片发送到第三方。</p></div></div>
            <div className="mt-4 space-y-2">{sources.length ? sources.filter((source) => source.kind === "video").map((source) => { const proxy = source.analysisProxyJobs?.[0]; const sourceJob = mediaJobs.find((job) => job.sourceMediaId === source.id); return <label key={source.id} className="flex items-start gap-3 rounded-xl border border-border/60 p-3 text-sm"><input type="checkbox" checked={selectedSourceIds.includes(source.id)} disabled={inputSelectionLocked || busyAction !== null} onChange={(event) => setSelectedSourceIds((current) => event.target.checked ? [...new Set([...current, source.id])] : current.filter((id) => id !== source.id))} className="mt-1" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="truncate font-medium">{source.originalName}</span><span className="text-[11px] text-muted-foreground">{formatBytes(source.byteSize)}</span></div><p className="mt-1 break-all text-[11px] text-muted-foreground">{source.id} · technical={source.readabilityStatus}/{source.frameIndexStatus} · AnalysisProxy={proxy?.status || "queued"}</p><div className="mt-2 flex flex-wrap gap-2"><StageBadge state={stageStateFromStatuses([source.frameIndexStatus, source.readabilityStatus, proxy?.status || "queued"], "未开始技术解析")} />{source.activeIndexJobId ? <span className="text-[11px] text-muted-foreground">MediaIndex {source.activeIndexJobId}</span> : null}{proxy ? <span className="text-[11px] text-muted-foreground">AnalysisProxy {proxy.id}</span> : null}</div>{sourceJob?.lastError || proxy?.lastError ? <p className="mt-2 text-xs text-red-600">{sourceJob?.lastError || proxy?.lastError}{sourceJob?.lastErrorCode || proxy?.lastErrorCode ? ` · code=${sourceJob?.lastErrorCode || proxy?.lastErrorCode}` : ""}</p> : null}</div></label>; }) : <div className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">暂无真实 SourceMedia；请选择视频或登记本地路径。</div>}</div>
            {mediaJobs.length ? <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">{mediaJobs.map((job) => <p key={job.id}>MediaIndex {job.id} · stage={job.stage} · status={job.status} · attempts={job.attemptCount}{job.lastErrorCode ? ` · code=${job.lastErrorCode}` : ""}</p>)}</div> : null}
            {analysisProxyJobs.length ? <div className="mt-1 space-y-1 text-[11px] text-muted-foreground">{analysisProxyJobs.map((job) => <p key={job.id}>AnalysisProxy {job.id} · status={job.status} · attempts={job.attemptCount}{job.lastErrorCode ? ` · code=${job.lastErrorCode}` : ""}</p>)}</div> : null}
          </section>

          <section className={panelClass()}>
            <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">2. Visual Execution Script</p><p className="mt-1 text-xs text-muted-foreground">可直接输入，也可以读取本地 TXT、Markdown 或 DOCX 文件后交给真实 ScriptCompiler。</p></div><div className="flex items-center gap-2">{scriptCompilation && !scriptCompilation.script.confirmedAt ? <Button variant="outline" size="sm" onClick={() => void deleteScript()} disabled={busyAction !== null}><Trash2 className="size-3.5" />删除脚本</Button> : null}<FileText className="size-5 text-muted-foreground" /></div></div>
            {scriptCards.length ? <div className="mt-4"><p className="text-xs font-medium text-foreground">已上传脚本</p><div className="mt-2 grid gap-2 md:grid-cols-2">{scriptCards.map((item) => { const selected = scriptCompilation?.script.id === item.script.id; return <div key={item.script.id} className={cn("relative rounded-xl border p-3 transition-colors", selected ? "border-primary/55 bg-primary/[0.05]" : "border-border bg-background/60 hover:bg-accent/40")}><button type="button" className="w-full pr-7 text-left" onClick={() => selectScript(item)} disabled={busyAction !== null || inputSelectionLocked}><p className="truncate text-xs font-semibold">{workspaceScriptTitle(item)}</p><p className="mt-1 line-clamp-2 text-[10px] leading-4 text-muted-foreground">{item.script.rawText.replace(/\s+/g, " ").trim().slice(0, 120) || "暂无脚本内容"}</p><p className="mt-2 text-[10px] text-muted-foreground">revision {item.script.revision} · {item.script.status}{item.script.confirmedAt ? " · 已确认" : ""}</p></button>{!item.script.confirmedAt ? <button type="button" aria-label={`删除脚本 ${workspaceScriptTitle(item)}`} title="删除脚本" className="absolute right-2 top-2 grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-red-500/10 hover:text-red-600 disabled:opacity-50" onClick={() => void deleteScript(item)} disabled={busyAction !== null || inputSelectionLocked}><Trash2 className="size-3.5" /></button> : null}</div>; })}</div></div> : null}
            <Textarea value={scriptText} onChange={(event) => setScriptText(event.target.value)} placeholder="输入自由文本视觉执行稿……" className="mt-4 min-h-36 bg-background/60" />
            <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]"><Input value={projectBrief} onChange={(event) => setProjectBrief(event.target.value)} placeholder="可选 project brief（必须是事实来源）" /><label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-border px-3 text-xs hover:bg-accent"><Upload className="size-3.5" />读取脚本文件<input ref={scriptFileRef} className="sr-only" type="file" multiple accept=".txt,.md,.markdown,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => { const files = [...(event.target.files || [])]; event.target.value = ""; if (files.length) void handleScriptFiles(files); }} /></label><Button variant="outline" onClick={() => void compile()} disabled={!scriptCanCompile}>编译脚本</Button></div>
            {scriptCompilation ? <div className="mt-4 rounded-xl border border-border/60 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><StageBadge state={scriptStage} /><span className="text-xs text-muted-foreground">script {scriptCompilation.script.id} · revision {scriptCompilation.script.revision}</span></div>{scriptCompilationInputCurrent && scriptCompilation.status === "ready" && !scriptCompilation.script.confirmedAt ? <Button size="sm" variant="outline" onClick={() => void confirm()} disabled={busyAction !== null}>确认 StorySpec</Button> : null}</div>{scriptCompilation.questions.length ? <div className="mt-3 space-y-1 text-xs text-orange-700 dark:text-orange-300">{scriptCompilation.questions.map((question) => <p key={`${question.field}:${question.question}`}>blocked · {question.question}</p>)}</div> : null}{scriptCompilation.storySpec ? <div className="mt-3 space-y-2">{scriptCompilation.storySpec.beats.map((beat) => <div key={beat.id} className="rounded-lg bg-muted/30 p-2 text-xs"><span className="font-medium">Beat {beat.ordinal}</span><span className="ml-2 text-muted-foreground">{beat.scriptQuote}</span><div className="mt-1 flex flex-wrap gap-1">{beat.requirements.map((requirement, index) => <span key={`${requirement.kind}:${index}`} className="rounded bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">{requirement.kind}: {requirement.scriptQuote}</span>)}</div></div>)}</div> : null}</div> : <p className="mt-4 text-xs text-muted-foreground">尚未提交编译；没有脚本成功结果时不会启动 AssemblyPlanner。</p>}
          </section>

          <section className={panelClass()}>
            <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold">正式证据链与候选</p><p className="mt-1 text-xs text-muted-foreground">以下数据只展示 VisualInventorySpan、EvidenceSpan 和 AssemblyRevision；不包含实验性推理预览。</p></div><div className="flex items-center gap-2"><span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[11px] text-emerald-700 dark:text-emerald-300">production evidence</span>{visualFailure && !harnessOwnedSession ? <Button variant="outline" size="sm" onClick={() => void retryVisualInventory()} disabled={busyAction !== null}><RefreshCcw className="size-3.5" />重试 VisualInventory</Button> : null}{evidenceFailure && !harnessOwnedSession ? <Button variant="outline" size="sm" onClick={() => void retryEvidence()} disabled={busyAction !== null || !tracked.storySpecId}><RefreshCcw className="size-3.5" />重试 EvidenceJob</Button> : null}</div></div>
            <div className="mt-4 space-y-3">{visualSpans.length ? visualSpans.map((span) => <div key={span.id} className="rounded-xl border border-border/60 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-medium">VisualInventorySpan · {span.status}</span><span className="text-[11px] text-muted-foreground">confidence {(span.confidence * 100).toFixed(0)}%</span></div><p className="mt-2 text-sm">{span.description}</p><p className="mt-1 text-xs text-muted-foreground">scene: {span.scene} · actions: {span.actions.join("、") || "—"}</p><p className="mt-1 break-all text-[10px] text-muted-foreground">source={span.sourceMediaId} · pts={span.sourceInPts}–{span.sourceOutPts} · model={span.modelVersion} · proxy={span.proxySha256.slice(0, 12)}…</p>{span.failureCode ? <p className="mt-1 text-xs text-red-600">failureCode={span.failureCode}</p> : null}</div>) : <div className="rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">VisualInventorySpan 暂无成功数据；空数据不会被伪装成候选。</div>}{evidenceSpans.length ? evidenceSpans.map((span) => <div key={span.id} className="rounded-xl border border-sky-500/20 bg-sky-500/[0.04] p-3"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-medium">EvidenceSpan · {span.status}</span><span className={cn("text-[11px]", span.eligible ? "text-emerald-600" : "text-orange-600")}>{span.eligible ? "eligible" : "not eligible"}</span></div><p className="mt-2 text-xs">{span.rationale || span.scriptQuote}</p><p className="mt-1 break-all text-[10px] text-muted-foreground">requirement={span.requirementId} · pts={span.sourceInPts ?? "—"}–{span.sourceOutPts ?? "—"} · source={span.sourceMediaId}</p>{span.failureCode ? <p className="mt-1 text-xs text-orange-600">failureCode={span.failureCode}</p> : null}</div>) : <div className="rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">EvidenceSpan 暂无数据；Evidence worker/模型失败会在这里保持 blocked/failed。</div>}{assembly ? <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.04] p-3"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-medium">AssemblyRevision · {assembly.status} · {assembly.semanticProfile}</span><span className="text-[11px] text-muted-foreground">{assembly.candidates.length} candidates</span></div>{assembly.semanticStatus === "fallback" ? <p className="mt-2 text-xs text-orange-700 dark:text-orange-300">semantic reranker fallback：{assembly.semanticFallbackReason || "provider failure"}；仍是正式 deterministic assembly 结果，不是 experimental preview。</p> : null}<div className="mt-3 space-y-2">{assembly.candidates.map((candidate) => <div key={`${candidate.beatId}:${candidate.candidateId}`} className="rounded-lg bg-background/70 p-2 text-xs"><div className="flex flex-wrap justify-between gap-2"><span className="font-medium">Beat {candidate.beatId} · rank {candidate.rank}</span><span>score {candidate.score.toFixed(3)}</span></div><p className="mt-1 text-muted-foreground">{candidate.semanticReason || candidate.deterministicReason}</p><p className="mt-1 break-all text-[10px] text-muted-foreground">source={candidate.sourceMediaId} · pts={candidate.sourceInPts}–{candidate.sourceOutPts} · evidence={candidate.evidenceSpanId || "none"}</p></div>)}</div></div> : null}</div>
          </section>
        </div>

        <div className="space-y-5">
          <section className={panelClass()}><div className="flex items-center justify-between"><div><p className="text-sm font-semibold">真实阶段状态</p><p className="mt-1 text-xs text-muted-foreground">状态来自 API/数据库；queued 不会被显示为 succeeded。</p></div><span className="text-[11px] text-muted-foreground">poll {POLL_INTERVAL_MS / 1000}s · 30m 后 {LIVE_POLL_SLOW_INTERVAL_MS / 1000}s</span></div><div className="mt-3">{mainStages.map(([label, state, phase]) => <StageRow key={label} label={label} state={busyAction === phase || busyAction === `${phase}-retry` ? { status: "loading", detail: "正在请求后端" } : state} detail={displayedPhaseErrors[phase]?.code ? `${displayedPhaseErrors[phase]?.message} · code=${displayedPhaseErrors[phase]?.code}` : undefined} />)}<StageRow label="render job queued" state={renderQueueState} /><StageRow label="rendering" state={renderingState} /><StageRow label="succeeded" state={succeededState} /><StageRow label="failed" state={failedState} /><StageRow label="blocked" state={blockedState} /><StageRow label="retryable_failed" state={retryableState} /></div></section>

          <section className={panelClass()}><div className="flex items-center justify-between gap-2"><div><p className="text-sm font-semibold">RenderJob</p><p className="mt-1 text-xs text-muted-foreground">projectId + jobId 作用域；output 只在后端 succeeded 后检查。</p></div>{renderJob ? <StageBadge state={renderStage} /> : null}</div>{renderJob ? <div className="mt-4 space-y-2 text-xs"><p className="break-all">jobId: {renderJob.id}</p><p className="break-all">timelineRevisionId: {renderJob.timelineRevisionId}</p><p>status: <span className="font-medium">{renderJob.status}</span>{renderJob.failureCode ? ` · code=${renderJob.failureCode}` : ""}</p>{renderJob.failureMessage ? <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-700 dark:text-red-300">{renderJob.failureMessage}</p> : null}{renderJob.status === "queued" ? <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-amber-800 dark:text-amber-200">任务已真实 queued。请手动启动 `pnpm editing:phase6:worker`；worker 未启动时不会自动成功。</p> : null}{["failed", "blocked", "retryable_failed"].includes(renderJob.status) && (!harnessOwnedSession || !isRenderBoundToAutoCutRun(autoCutRun, renderJob.id)) ? <Button className="mt-2" variant="outline" size="sm" onClick={() => void rerender()} disabled={busyAction !== null || !tracked.timelineRevisionId}><RefreshCcw className="size-3.5" />重新入队 / rerender</Button> : null}</div> : <div className="mt-4 rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">尚未创建 RenderJob。</div>}</section>

          <section className={panelClass()}><div className="flex items-center justify-between gap-2"><div><p className="text-sm font-semibold">最终 MP4</p><p className="mt-1 text-xs text-muted-foreground">播放器先用登录态换取项目与任务绑定的短期凭证，再按 Range 读取后端真实成片。</p></div><Film className="size-5 text-muted-foreground" /></div>{renderJob?.status === "succeeded" && outputUrl ? <div className="mt-4 space-y-3"><p className="break-all rounded-lg bg-muted/40 p-2 text-[10px] text-muted-foreground">{outputUrl}</p>{!outputReady && !outputError ? <p className="text-xs text-muted-foreground">正在验证 output 是否可访问……</p> : null}{outputError ? <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">output 不可访问：{outputError}</p> : null}{outputPlaybackUrl ? <video key={outputPlaybackUrl} className={cn("w-full rounded-xl bg-black", !outputReady && "hidden")} controls preload="metadata" src={outputPlaybackUrl} onLoadedMetadata={() => { setOutputErrorJobId(null); setOutputReadyJobId(outputRenderJobId); }} onCanPlay={() => { setOutputErrorJobId(null); setOutputReadyJobId(outputRenderJobId); }} onError={() => { setOutputErrorJobId(outputRenderJobId); setOutputReadyJobId(null); }} /> : null}</div> : <div className="mt-4 rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">只有 RenderJob 后端 status=succeeded 且 output 可访问时才显示播放器。</div>}</section>
        </div>
      </section>
      {initialLoading ? <div className="fixed inset-0 z-20 grid place-items-center bg-background/35 backdrop-blur-sm"><div className="rounded-xl border border-border bg-background p-4 text-sm shadow-xl"><LoaderCircle className="mr-2 inline-block size-4 animate-spin" />正在读取项目真实状态…</div></div> : null}
    </div>
  </div>;
}
