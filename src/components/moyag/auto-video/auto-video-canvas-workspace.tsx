"use client";
import { CutReviewProvider, CutReviewNotice, CutReviewCanvas } from "./canvas-cut-review";
import { measureReviewViewport } from "./review-viewport";
import { AutoVideoWorkspace, readAutoVideoDraft, type StudioVideoOutput, type StudioProductPreview } from "./auto-video-workspace";
import { requestAutoVideoRevision, type AutoVideoBatch } from "@/lib/auto-video/client";
import { BatchCutSkillPanel } from "./batch-cut-preview-dialog";
import { isBatchCutRequest, type BatchCutChatReply, type BatchCutContinuation } from "@/lib/video-studio/batch-cut-chat";
import { sendBatchCutChat } from "@/lib/script-driven-editing/client";

import Check from "lucide-react/dist/esm/icons/check.js";
import AlertTriangle from "lucide-react/dist/esm/icons/alert-triangle.js";
import CheckCircle2 from "lucide-react/dist/esm/icons/check-circle-2.js";
import ChevronDown from "lucide-react/dist/esm/icons/chevron-down.js";
import ChevronUp from "lucide-react/dist/esm/icons/chevron-up.js";
import Clock3 from "lucide-react/dist/esm/icons/clock-3.js";
import FilePlus2 from "lucide-react/dist/esm/icons/file-plus-2.js";
import FileText from "lucide-react/dist/esm/icons/file-text.js";
import FlaskConical from "lucide-react/dist/esm/icons/flask-conical.js";
import GripVertical from "lucide-react/dist/esm/icons/grip-vertical.js";
import LayoutGrid from "lucide-react/dist/esm/icons/layout-grid.js";
import Link2 from "lucide-react/dist/esm/icons/link-2.js";
import LoaderCircle from "lucide-react/dist/esm/icons/loader-circle.js";
import Maximize2 from "lucide-react/dist/esm/icons/maximize-2.js";
import Minus from "lucide-react/dist/esm/icons/minus.js";
import MoreHorizontal from "lucide-react/dist/esm/icons/more-horizontal.js";
import Play from "lucide-react/dist/esm/icons/play.js";
import RefreshCcw from "lucide-react/dist/esm/icons/refresh-ccw.js";
import Video from "lucide-react/dist/esm/icons/video.js";
import X from "lucide-react/dist/esm/icons/x.js";
import XCircle from "lucide-react/dist/esm/icons/x-circle.js";
import Hand from "lucide-react/dist/esm/icons/hand.js";
import MousePointer2 from "lucide-react/dist/esm/icons/mouse-pointer-2.js";
import { Fragment, createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type PointerEvent } from "react";
import { representativeFrameTime, CanvasShotRelationsProvider, CanvasRelationLinks, SourceCandidates, CanvasSelectionStrip, OutputSourceStrip, useCanvasShotRelations, sourceIdentity } from "./canvas-shot-relations";
import { MotionControlGroup } from "@/components/moyag/MotionControlGroup";
import { EditingCanvasMiniMap } from "./editing-canvas-minimap";
import Undo2 from "lucide-react/dist/esm/icons/undo-2.js";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu";
import { CanvasTooltip } from "@/components/moyag/canvas/CanvasTooltip";
import { CanvasDock } from "@/components/moyag/canvas/CanvasDock";
import MessageRenderer from "@/components/moyag/chat/MessageRenderer";
import { Activity, FileUp, ImagePlus, MessageCircle, MessagesSquare, Pencil, Plus, Sparkles, Trash2, Upload } from "@/components/moyag/icons";
import { SkillDistillDialog } from "@/components/moyag/SkillDistillDialog";
import { deriveEditingQuickReplies, persistableAutoVideoChatMessages, resolveEditingOutputPresentation, safePersistedAutoVideoChatMessage, shouldExposeLocalPathImport, type EditingQuickReply } from "@/components/moyag/editing-ux-safety";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useMoyag } from "@/store/moyag";

const AutoCutAssetScopeContext = createContext<Readonly<{
  selectedIds: readonly string[];
  setSelectedIds: (ids: string[]) => void;
}> | null>(null);
import { authFetch, useAuth } from "@/store/auth";
import { cn } from "@/lib/utils";
import { isPlainEnterSubmit, isEnterKey, isImeCompositionKey } from "@/lib/ime-composition";
import { groupMessagesIntoRounds } from "@/components/moyag/chat/chat-rounds";
import { adoptAccountGeneratedVideo, deleteAccountGeneratedVideo, listAccountGeneratedVideos, listAutoVideoSourceLibrary, type AccountGeneratedVideo, type AutoVideoLibraryItem, type AutoVideoSourceLibrary } from "@/lib/auto-video/client";
import type { MediaParseStatus, SourceMedia } from "@/lib/auto-video/workspace-contract";
import { createAssetProfile, getRallyCatalog, getSourceMediaFilmstrip, linkAssetProfileSources, listAssetOccurrences, listAssetProfiles, listSourceMedia, recognizeAssetReferences, retrySourceMediaIndex, submitRallySelection, suggestAssetFromFilename, updateAssetProfile, uploadAssetReference, type AgentPublicStreamEvent, type AssetOccurrenceSummary, type AssetProfileSummary, type AssemblyRevision, type RallyCatalogProjection, type ScriptCompilation, type SourceMedia as EditingSourceMedia, type SourceMediaFilmstrip, type StoryBeat, type VisualInventorySpan } from "@/lib/script-driven-editing/client";
import type { AssetVisualMemory } from "@/lib/asset-grounding/contracts";
import type { AssetRecognitionSuggestion } from "@/lib/asset-grounding/recognition";
import type { AssetFilenameSuggestion } from "@/lib/asset-grounding/filename-suggestion";
import type { AudioIndexRunSnapshot } from "@/lib/auto-cut-run/audio-evidence-dependency";
import type { AutoCutAudioIndexJob } from "@/lib/auto-cut-run/contracts";
import type { TableTennisExecutionProjection, TableTennisOutputLineageProjection } from "@/lib/autocut-harness/table-tennis-projection";
import { mediaFileKind, supportedMediaFiles as filterSupportedMediaFiles } from "@/lib/media-index/upload-queue";
import { runBoundedTasks } from "@/lib/concurrency/bounded";
import { canConverseAgentExecution, findPreviewReplaceApproval, ScriptDrivenEditingMvp, type AutoCutWorkflowRenderProps } from "@/components/moyag/views/modern/script-driven-editing-mvp";
import { selectWorkspaceAssembly, workspaceScriptCards, workspaceScriptTitle } from "@/components/moyag/views/modern/script-selection";
import { previewCandidateId } from "@/lib/assembly-planner/preview-candidate";
import { sourceRangesOverlap } from "@/lib/assembly-planner/source-range-safety";
import { isProtectedApiMediaUrl, sameOriginApiMediaUrl, sourceMediaPreviewTicketUrl, useSourceMediaPlayback } from "@/components/moyag/use-source-media-playback";
import { SOURCE_MEDIA_UPLOAD_SURFACES } from "@/lib/media-index/source-media-surface";
import { useRenderOutputPlayback } from "@/components/moyag/use-render-output-playback";
import { approvalPresentation } from "./approval-presentation";
import { AUTO_EDITING_SKILL_ID, BATCH_CUT_SKILL_ID, presentEditingSkillDescription, presentEditingSkillName, readStudioVideoRequest, STUDIO_VIDEO_SKILLS, studioVideoSkillMode } from "@/lib/video-studio/editing-skill-constants";
import { autoVideoChatPanelWidthBounds, CHAT_PANEL_WIDTH_CLASS, clampAutoVideoChatPanelWidth } from "@/components/moyag/chat/chat-panel-layout";
import { applyMentionToInput, detectMention, type MentionHit } from "@/components/moyag/chat/mention";
import { conversationAuthorizesFinalRender, isRequirementClarificationResponse } from "@/lib/video-studio/assistant-chat-intent";

export { sourceMediaPreviewTicketUrl };

type CanvasNodeKind = "source" | "script" | "asset" | "shot-group" | "story-beat" | "candidate";

type CanvasSourceParseDetails = Readonly<{
  storageStatus?: string;
  mimeType?: string;
  byteSize?: string;
  dimensions?: Readonly<{ width: number; height: number; displayAspectRatio?: string }>;
  durationSeconds?: number;
  readabilityStatus: string;
  frameIndexStatus: string;
  technicalIndexStatus?: string;
  analysisProxyStatus?: string;
  analysisProxyErrorCode?: string | null;
  analysisProxyError?: string | null;
  audioIndexStatus?: string;
  audioIndexErrorCode?: string | null;
  audioIndexError?: string | null;
  updatedAt?: string;
}>;

type CanvasNode = {
  id: string;
  uploadPlaceholderId?: string;
  kind: CanvasNodeKind;
  title: string;
  detail: string;
  x: number;
  y: number;
  previewUrl?: string;
  previewKind?: SourceMedia["kind"];
  playbackUrl?: string;
  playbackStartSeconds?: number;
  playbackEndSeconds?: number;
  mediaKind?: SourceMedia["kind"];
  parseStatus?: MediaParseStatus;
  parseDetails?: CanvasSourceParseDetails;
  sequence?: number;
  tone?: string;
  duration?: string;
  candidateCount?: number;
  status?: string;
  intent?: string;
  narration?: string;
  candidateFor?: string;
  candidateLabel?: string;
  beatId?: string;
  candidateId?: string;
  isActiveCandidate?: boolean;
  isSelectableCandidate?: boolean;
  assetProfileId?: string;
  assetKind?: string;
  assetAliases?: readonly string[];
  assetReferenceCount?: number;
  assetBoundSourceCount?: number;
  scriptId?: string;
  groupId?: string;
  groupTitle?: string;
  groupBeatIds?: readonly string[];
  groupOrdinal?: number;
};

type CanvasNodeMenuAction = "parse-script" | "bind-asset" | "retry-media" | "remove-canvas";

const SHOT_GROUP_X = 416;
const SHOT_GROUP_GAP = 280;
/**
 * These nodes are an implementation projection of ScriptCompiler -> StorySpec.
 * The clip-center product contract is script-guided cutting of uploaded
 * videos, not an AI storyboard/generation surface, so they stay available to
 * backend layout code but are not rendered to users.
 */
const SHOW_SCRIPT_PLANNING_NODES = false;
const DETAILED_BEAT_OFFSET_Y = 218;
const DETAILED_ROW_HEIGHT = 204;
const DETAILED_CANDIDATE_OFFSET_X = 192;
const DETAILED_CANDIDATE_GAP = 148;
const SOURCE_COLUMNS = 2;
const SOURCE_X_GAP = 520;
const SOURCE_Y_GAP = 420;
const MAX_EAGER_SOURCE_PREVIEWS = 12;

export function shouldLoadCanvasNodePreview(node: Pick<CanvasNode, "kind">, sourceOrdinal: number, selected: boolean) {
  return node.kind !== "source" || selected || sourceOrdinal < MAX_EAGER_SOURCE_PREVIEWS;
}

export function sourceReadinessLabel(source: Readonly<{
  readabilityStatus: string;
  frameIndexStatus: string;
  deferAnalysis?: boolean;
  activeIndexJobId?: string | null;
  analysisProxyJobs?: readonly Readonly<{ status: string }>[];
  audioIndexJobs?: readonly Readonly<{ status: string }>[];
}>) {
  if (source.readabilityStatus === "failed" || source.frameIndexStatus === "failed") return "技术解析失败";
  if (sourceParseConclusion(source) === "unparsed") return "已上传 · 等待剪辑需求";
  if (source.readabilityStatus !== "ready" || source.frameIndexStatus !== "ready") return "正在进行技术解析";
  const visualStatuses = (source.analysisProxyJobs || []).map((job) => job.status);
  if (source.deferAnalysis && !visualStatuses.length) return "技术检查完成";
  if (visualStatuses.some((status) => ["failed", "blocked", "retryable_failed"].includes(status))) return "技术解析完成 · 画面预处理失败";
  if (!visualStatuses.includes("succeeded")) return "技术解析完成 · 等待画面预处理";
  const audioStatuses = (source.audioIndexJobs || []).map((job) => job.status);
  if (audioStatuses.includes("succeeded")) return "画面与音频理解已就绪";
  if (audioStatuses.includes("no_speech")) return "画面可剪辑 · 音频理解完成（未检测到语音）";
  if (audioStatuses.includes("no_audio")) return "画面可剪辑 · 素材无音轨";
  if (audioStatuses.includes("disabled")) return "画面可剪辑 · 音频理解未启用";
  if (audioStatuses.some((status) => ["failed", "blocked", "retryable_failed", "provider_failed"].includes(status))) return "画面可剪辑 · 音频理解失败";
  if (audioStatuses.some((status) => ["queued", "leased", "running"].includes(status))) return "画面可剪辑 · 音频理解排队中";
  return "画面可剪辑 · 音频理解未启用";
}

function libraryVideoReadinessLabel(item: Pick<AutoVideoLibraryItem, "storageStatus" | "readabilityStatus" | "frameIndexStatus" | "selectable">) {
  if (item.storageStatus === "missing") return "文件缺失 · 请重新上传";
  if (item.storageStatus === "unavailable") return "暂时无法读取 · 请稍后重试";
  if (item.readabilityStatus === "failed" || item.frameIndexStatus === "failed") return "技术解析失败 · 请重试";
  if (item.readabilityStatus && item.readabilityStatus !== "ready") return "正在进行技术解析";
  if (item.frameIndexStatus && item.frameIndexStatus !== "ready") return "正在生成视频索引";
  if (item.selectable === false) return "暂不可用于剪辑";
  return "已就绪";
}

function libraryVideoParseStatus(item: Pick<AutoVideoLibraryItem, "storageStatus" | "readabilityStatus" | "frameIndexStatus">): MediaParseStatus {
  if (item.storageStatus === "missing" || item.storageStatus === "unavailable" || item.readabilityStatus === "failed" || item.frameIndexStatus === "failed") return "failed";
  if ((item.readabilityStatus && item.readabilityStatus !== "ready") || (item.frameIndexStatus && item.frameIndexStatus !== "ready")) return "parsing";
  return "ready";
}

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
  transient?: boolean;
  /** Public, allow-listed assistant progress step. Never provider private reasoning. */
  kind?: "step";
  step?: string;
  createdAt?: string;
  status?: "sending" | "streaming" | "error";
  batchCutAction?: "reply" | "upload" | "wait" | "preview";
  pendingSourceIds?: readonly string[];
  batchCutContinuation?: BatchCutContinuation;
};

const batchCutSkill = { id: BATCH_CUT_SKILL_ID, name: "批量混剪", sourceKind: "builtin" } as const;

function restoreBatchCutSkill(messages: readonly ChatMessage[]) {
  return messages.findLast((message) => message.role === "assistant" && !message.kind && !message.transient)?.batchCutAction
    ? batchCutSkill : null;
}

type AutoVideoConversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
  rallyCatalog?: {
    executionId: string;
    operationId: string;
    roundId: string;
  };
};

function autoVideoConversationsStorageKey(projectId: string, userId = "anonymous") {
  return "moyag:auto-video-conversations:" + userId + ":" + projectId;
}

type CanvasPositionMap = Record<string, Readonly<{ x: number; y: number }>>;

export type AccountVideoDateGroup = Readonly<{
  key: string;
  label: string;
  videos: readonly AccountGeneratedVideo[];
}>;

export function groupAccountVideosByDate(videos: readonly AccountGeneratedVideo[]): AccountVideoDateGroup[] {
  const groups = new Map<string, AccountGeneratedVideo[]>();
  for (const video of videos) {
    const date = new Date(video.createdAt);
    const valid = Number.isFinite(date.getTime());
    const key = valid
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
      : "unknown";
    const group = groups.get(key) || [];
    group.push(video);
    groups.set(key, group);
  }
  return [...groups.entries()]
    .sort(([left], [right]) => right.localeCompare(left))
    .map(([key, group]) => {
      const date = new Date(group[0]!.createdAt);
      return {
        key,
        label: Number.isFinite(date.getTime())
          ? new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "short" }).format(date)
          : "日期未知",
        videos: group.sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
      };
    });
}

function autoVideoNodePositionsStorageKey(projectId: string, userId = "anonymous") {
  return `moyag:auto-video-node-positions:${userId}:${projectId}`;
}

function parseStoredNodePositions(value: string | null): CanvasPositionMap {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).flatMap(([id, position]) => {
      if (!id || !position || typeof position !== "object" || Array.isArray(position)) return [];
      const record = position as Record<string, unknown>;
      if (!Number.isFinite(record.x) || !Number.isFinite(record.y)) return [];
      return [[id, { x: Number(record.x), y: Number(record.y) }]];
    }));
  } catch {
    return {};
  }
}

function parseStoredAutoVideoConversations(value: string | null): AutoVideoConversation[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const record = item as Partial<AutoVideoConversation>;
      if (typeof record.id !== "string" || typeof record.title !== "string" || !Array.isArray(record.messages)) return [];
      const catalog = record.rallyCatalog && typeof record.rallyCatalog === "object"
        && typeof record.rallyCatalog.executionId === "string"
        && typeof record.rallyCatalog.operationId === "string"
        && typeof record.rallyCatalog.roundId === "string"
        ? {
          executionId: record.rallyCatalog.executionId,
          operationId: record.rallyCatalog.operationId,
          roundId: record.rallyCatalog.roundId,
        }
        : undefined;
      return [{
        id: record.id,
        title: record.title.trim() || "新对话",
        messages: parseStoredAutoVideoChat(JSON.stringify(record.messages)),
        ...(catalog ? { rallyCatalog: catalog } : {}),
      }];
    }).slice(0, 20);
  } catch {
    return [];
  }
}

type EditingSkillOption = Readonly<{
  id: string;
  name: string;
  description?: string;
  prompt?: string;
  source?: { license?: string };
  sourceKind?: "builtin" | "user";
}>;

export type EditingMaterialMentionItem = Readonly<{
  id: string;
  label: string;
  kind: "video" | "script";
  previewUrl?: string;
  scriptId?: string;
}>;

export function slashEditingSkillQuery(value: string): string | null {
  const match = /(?:^|\s)\/([^\s]*)$/u.exec(value);
  return match ? match[1] || "" : null;
}

export function removeSlashEditingSkillToken(value: string): string {
  return value.replace(/(?:^|\s)\/[^\s]*$/u, "").trimEnd();
}

export function canSendEditingChatInput(value: string, pickerOpen: boolean, sending: boolean): boolean {
  return !pickerOpen && !sending && Boolean(value.trim()) && slashEditingSkillQuery(value) === null;
}

const EDITING_REQUEST_EXAMPLE = "剪成 30 秒，保留完整动作和结尾，去掉等待。";
const EDITING_GREETING = /^(?:hi|hello|hey|你好|您好|嗨|哈喽)[\s!！.。?？~～]*$/iu;
const MAX_STORED_CHAT_MESSAGES = 100;

export function autoVideoChatStorageKey(projectId: string, userId = "anonymous") {
  return `moyag:auto-video-chat:${userId}:${projectId}`;
}

export function autoVideoChatDraftStorageKey(projectId: string, userId = "anonymous") {
  return `moyag:auto-video-chat-draft:${userId}:${projectId}`;
}

export function autoVideoHiddenFinalCutStorageKey(projectId: string, userId = "anonymous") {
  return `moyag:auto-video-hidden-final-cut:${userId}:${projectId}`;
}

function parseStoredHiddenFinalCutKeys(value: string | null): Set<string> {
  if (!value) return new Set();
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? new Set(parsed.filter((item): item is string => typeof item === "string" && item.length > 0))
      : new Set();
  } catch {
    return new Set();
  }
}

export function parseStoredAutoVideoChat(value: string | null): ChatMessage[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is ChatMessage => Boolean(
        item
        && typeof item === "object"
        && typeof (item as ChatMessage).id === "string"
        && ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "assistant")
        && typeof (item as ChatMessage).content === "string"
        && ((item as ChatMessage).kind === undefined || (item as ChatMessage).kind === "step")
        && ((item as ChatMessage).step === undefined || typeof (item as ChatMessage).step === "string")
        && ((item as ChatMessage).content.trim() || (item as ChatMessage).kind === "step")
        && ((item as ChatMessage).pendingSourceIds === undefined || (Array.isArray((item as ChatMessage).pendingSourceIds) && (item as ChatMessage).pendingSourceIds!.every((id) => typeof id === "string"))),
      ))
      .map((message) => safePersistedAutoVideoChatMessage(message) as ChatMessage)
      .slice(-MAX_STORED_CHAT_MESSAGES);
  } catch {
    return [];
  }
}

export type AutoVideoSidePanelMode = "workflow" | "agent";

export function nextAutoVideoSidePanelMode(mode: AutoVideoSidePanelMode): AutoVideoSidePanelMode {
  return mode === "workflow" ? "agent" : "workflow";
}

/**
 * A conversation may switch Skills between turns. The active turn still
 * cannot be changed while an execution is running, because that would mix
 * two runtimes inside one operation. Once the execution is awaiting user
 * input, the next turn explicitly carries the newly selected Skill.
 */
export function editingSkillTransitionDecision(input: Readonly<{
  executionStatus?: string | null;
  boundSkillId?: string | null;
  requestedSkillId?: string | null;
  assistantRequestInProgress?: boolean;
}>): "new" | "reuse" | "blocked-active" {
  if (!input.executionStatus) return "new";
  if (input.assistantRequestInProgress) return "blocked-active";
  if (["running", "cancelling"].includes(input.executionStatus)) return "blocked-active";
  if (input.executionStatus === "awaiting_user") return "reuse";
  return "new";
}

export function editingSkillTransitionMessage(decision: ReturnType<typeof editingSkillTransitionDecision>) {
  if (decision === "blocked-active") return "当前剪辑任务仍在处理中，请等待本轮结束后再切换 Skill；原任务不会被取消。";
  return null;
}

const CHAT_SCROLL_SNAP_THRESHOLD = 48;

export function shouldAutoScrollChat({ distanceFromBottom, force = false }: { distanceFromBottom: number; force?: boolean }) {
  return force || (Number.isFinite(distanceFromBottom) && distanceFromBottom <= CHAT_SCROLL_SNAP_THRESHOLD);
}

type CanvasGesture = {
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  viewport: typeof FIT_VIEWPORT;
} & (
  | { kind: "pan" }
  | { kind: "box"; start: CanvasPosition }
  | { kind: "node"; node: CanvasNode; mode: "pan" | "select"; previewOnTap: boolean }
);

const CANVAS_DOUBLE_CLICK_MS = 300;

type CanvasLink = {
  id: string;
  fromId: string;
  toId: string;
  kind: "manual";
};

export function canvasNodeInteractionAction(input: { connectMode: boolean; linkSourceId: string | null; nodeId: string }) {
  if (!input.connectMode) return "open-details" as const;
  if (!input.linkSourceId) return "start-link" as const;
  if (input.linkSourceId === input.nodeId) return "cancel-link" as const;
  return "complete-link" as const;
}

/** Measure intent in screen pixels, independent of canvas zoom. */
export function shouldSuppressCanvasClickForNodeDrag(deltaX: number, deltaY: number) {
  return Math.hypot(deltaX, deltaY) >= 4;
}

export function formatAgentChatError(error: unknown) {
  const value = error && typeof error === "object" ? error as { status?: unknown; code?: unknown; requestId?: unknown } : {};
  const status = typeof value.status === "number" ? value.status : null;
  const code = typeof value.code === "string" ? value.code : "";
  const requestId = typeof value.requestId === "string" && value.requestId.trim() ? value.requestId.trim() : null;
  const unavailable = () => `智能助手暂时不可用，请稍后重试；你的项目内容没有被修改。${requestId ? `（请求编号：${requestId}）` : ""}`;
  if (status === 401) return "登录状态已失效，请重新登录后再试。";
  if (status === 403) return "你没有操作这个项目的权限。";
  if (code === "skill_binding_conflict") {
    return "当前 Skill 切换未能完成，请在本轮结束后直接重试；本轮尚未修改项目内容。";
  }
  if (["execution_scope", "project_scope", "dispatch_execution_scope", "render_admission_execution_scope"].includes(code)) {
    return "当前对话绑定的剪辑任务与所选项目不一致。系统没有跨项目操作；请重新选择项目，或在当前项目开始一个新剪辑任务。";
  }
  if (status === 400) return code
    ? `这条消息的格式不正确，请修改后重新发送（错误码：${code}）。`
    : "这条消息的格式不正确，请修改后重新发送。";
  if (code === "assistant_provider_quota_exhausted") return "智能助手暂时不可用，请联系管理员。";
  if (status === 402 || code === "insufficient_credits") return "积分不足，请充值后再继续生成成片。";
  if (status === 507 || code === "runtime_storage_capacity_low") return "服务器存储空间不足，暂时无法上传或生成成片。你的项目内容没有丢失，请稍后重试。";
  if (code === "editing_skill_unavailable") return "当前视频类型还没有匹配的剪辑能力。你可以选择已支持的剪辑方式，或先告诉我目标，我会先说明能否完成，不会假装已经生成成片。";
  if (code === "assistant_runtime_not_configured") {
    return `本地 DSH Provider 尚未配置完成；剪辑服务已启动，但暂时无法进行 AI 对话。请补齐本地 Provider 配置并重启服务；你的项目内容没有被修改。${requestId ? `（请求编号：${requestId}）` : ""}`;
  }
  if (status === 404) return "当前项目或剪辑任务不存在，可能已被删除或你没有访问权限。";
  if (code === "assistant_request_in_progress") return "这条消息仍在处理中，请不要重复发送。";
  if (["model_runtime_failed", "policy_failed_closed", "policy_recovery_failed", "dispatch_scheduler_failed", "cancellation_service_failed"].includes(code)) {
    return unavailable();
  }
  if (["budget_exhausted", "dispatch_budget_exceeded"].includes(code)) {
    return "本次任务的已批准预算已用尽，请调整范围或重新确认预算。";
  }
  if (code === "approval_required" || code === "approval_request_inactive") {
    return "这一步需要你的确认，请在对话下方完成确认。";
  }
  if (code === "execution_terminal") {
    return "上一条剪辑任务已经结束；如需继续剪辑，请发送新的明确剪辑指令。";
  }
  if (status === 409) return code
    ? `项目状态冲突，请刷新后重新发送（错误码：${code}）。`
    : "项目状态刚刚发生变化，请刷新后重新发送。";
  if (status === 429) return "请求正在处理中，请稍等片刻再试。";
  if (status !== null && status >= 500) return unavailable();
  return "消息发送失败，请稍后重试；你的项目内容没有被修改。";
}

export function agentChatProgressCopy(elapsedMs: number): Readonly<{ label: string; detail: string }> {
  if (elapsedMs < 8_000) return { label: "正在回复…", detail: "" };
  if (elapsedMs < 30_000) return {
    label: "正在组织回答",
    detail: "复杂请求可能需要结合当前项目状态，请稍等。",
  };
  if (elapsedMs < 90_000) return {
    label: "正在完成较复杂的分析",
    detail: "页面没有卡死；系统仍在等待本次请求的明确结果。",
  };
  return {
    label: "处理时间较长，但请求仍在继续",
    detail: "请不要重复发送；完成或失败后这里会给出明确结果。",
  };
}

const FIT_VIEWPORT = { x: 20, y: 0, scale: 0.62 };
/** 适应窗口时允许内容在确实放得下时回到 100%，避免固定 90% 留白。 */
export const FIT_MAX_SCALE = 1;
const FINAL_CUT_WIDTH = 656;
const FINAL_CUT_FRAME_HEIGHT = FINAL_CUT_WIDTH * 9 / 16;
const FINAL_CUT_BOUNDS_HEIGHT = FINAL_CUT_FRAME_HEIGHT + 220;
const FINAL_CUT_COLUMN = FINAL_CUT_WIDTH + 36;

const STATUS_LABEL: Record<MediaParseStatus, string> = {
  unparsed: "已上传",
  parsing: "解析中",
  ready: "已解析",
  failed: "解析失败",
};

function sourceParsePresentation(node: CanvasNode) {
  const status = node.parseStatus || "unparsed";
  if (node.detail === "素材上传失败，请在右侧重试") return { label: "上传失败", working: false };
  if (status !== "parsing") return { label: STATUS_LABEL[status], working: false };
  const details = node.parseDetails;
  if (node.detail === "正在登记 SourceMedia") return { label: "上传中", working: true };
  if (details?.readabilityStatus === "ready" && details.frameIndexStatus === "ready") {
    const working = details.analysisProxyStatus === "running" || details.analysisProxyStatus === "leased";
    return { label: working ? "正在预处理画面" : "等待画面预处理", working };
  }
  const working = details?.technicalIndexStatus === "running" || details?.technicalIndexStatus === "leased";
  return { label: working ? "正在解析素材" : "等待技术解析", working };
}

function mediaParseStatusClass(status: MediaParseStatus, compact = false) {
  const shape = compact ? "rounded-md px-1.5 py-0.5 text-[9px]" : "rounded-full px-2 py-1 text-[10px]";
  if (status === "ready") return `${shape} border border-emerald-500/35 bg-emerald-500/[0.12] text-emerald-700 dark:text-emerald-300`;
  if (status === "failed") return `${shape} border border-red-500/35 bg-red-500/[0.12] text-red-700 dark:text-red-300`;
  if (status === "parsing") return `${shape} border border-amber-500/35 bg-amber-500/[0.12] text-amber-700 dark:text-amber-200`;
  return `${shape} border border-border bg-background/85 text-muted-foreground`;
}

function sourceJobStatusLabel(status: string | undefined, emptyLabel = "等待后端返回") {
  if (!status) return emptyLabel;
  return ({
    ready: "已完成",
    succeeded: "已完成",
    queued: "排队中",
    leased: "处理中",
    pending: "等待中",
    running: "处理中",
    extract: "提取中",
    transcribe: "转写中",
    failed: "失败",
    blocked: "已阻断",
    retryable_failed: "可重试",
    disabled: "未启用",
    unparsed: "待解析",
    no_audio: "无音轨",
    no_speech: "无语音",
  } as Record<string, string>)[status] || status;
}

function sourceByteSizeLabel(value: string | undefined) {
  if (!value) return "暂未返回";
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "暂未返回";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}

const ASSET_KIND_LABELS: Record<string, string> = {
  character: "人物",
  product: "产品",
  brand: "品牌",
  prop: "道具",
  scene: "场景",
};

function assetKindLabel(kind: string) {
  return ASSET_KIND_LABELS[kind] || kind || "资产";
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function truncate(value: string, max = 34) {
  return value.length > max ? `${value.slice(0, max)}...` : value;
}

export function selectedProjectVideoIds(
  sources: readonly Pick<EditingSourceMedia, "id" | "kind">[],
  selectedIds: readonly string[],
) {
  const selected = new Set(selectedIds);
  return sources
    .filter((source) => source.kind === "video" && selected.has(source.id))
    .map((source) => source.id);
}

export function agentMentionableVideoSources<T extends Readonly<{
  id: string;
  kind: string;
  readabilityStatus: string;
  frameIndexStatus: string;
  analysisProxyJobs?: readonly Readonly<{ status: string }>[];
}>>(sources: readonly T[]): T[] {
  return sources.filter((source) => source.kind === "video" && sourceParseConclusion(source) === "ready");
}

export function agentMentionableItems<T extends Readonly<{
  id: string;
  kind: string;
  originalName: string;
  readabilityStatus: string;
  frameIndexStatus: string;
  analysisProxyJobs?: readonly Readonly<{ status: string }>[];
  deferAnalysis?: boolean;
  storageStatus?: EditingSourceMedia["storageStatus"];
  thumbnailUrl?: string;
  previewUrl?: string;
}>>(
  sources: readonly T[],
  scripts: readonly ScriptCompilation[],
): EditingMaterialMentionItem[] {
  const scriptItems = workspaceScriptCards(scripts).map((script): EditingMaterialMentionItem => ({
    id: `script:${script.script.id}`,
    label: `脚本-${workspaceScriptTitle(script).replace(/\s+/gu, "_")}`,
    kind: "script",
    scriptId: script.script.id,
  }));
  const videoItems = sources.filter((source) => source.kind === "video"
    && source.storageStatus !== "missing" && source.storageStatus !== "unavailable"
    && (source.deferAnalysis || sourceParseConclusion(source) === "ready")).map((source): EditingMaterialMentionItem => ({
    id: source.id,
    label: source.originalName,
    kind: "video",
    ...(source.thumbnailUrl ? { previewUrl: source.thumbnailUrl } : {}),
  }));
  return [...scriptItems, ...videoItems];
}

const AUTO_CUT_STAGE_LABELS: Record<string, string> = {
  queued: "排队",
  source_media: "素材准备",
  analysis_proxy: "分析代理",
  audio_index: "音频索引",
  visual_inventory: "首次视频理解",
  candidate_selection: "候选镜头选择",
  second_pass_analysis: "二次视频理解",
  script_matching: "脚本匹配",
  evidence: "证据提取",
  assembly: "剪辑规划",
  awaiting_user_selection: "等待用户确认候选",
  timeline: "时间线投影",
  render: "渲染输出",
  completed: "完成",
};

const EXECUTION_STAGE_LABELS: Record<string, string> = {
  source_media: "准备素材",
  analysis_proxy: "理解画面",
  audio_index: "理解声音",
  visual_inventory: "提取画面证据",
  candidate_selection: "选择候选镜头",
  second_pass_analysis: "复核镜头",
  script_matching: "匹配剪辑要求",
  evidence: "整理证据",
  assembly: "规划剪辑",
  timeline: "生成时间线",
  render: "渲染成片",
};

function executionStageLabel(kind: string | null | undefined) {
  if (!kind) return null;
  return EXECUTION_STAGE_LABELS[kind] || AUTO_CUT_STAGE_LABELS[kind] || kind;
}

// The API returns operations in persistence/update order, which is not a
// presentation order. Keep the progress surface aligned with the workflow
// itself so polling, retries, and concurrent updates cannot make the stages
// jump around from one refresh to the next.
const EXECUTION_STAGE_ORDER = [
  "source_media",
  "analysis_proxy",
  "audio_index",
  "visual_inventory",
  "candidate_selection",
  "second_pass_analysis",
  "script_matching",
  "evidence",
  "assembly",
  "timeline",
  "render",
] as const;
const EXECUTION_STAGE_ORDER_INDEX = new Map<string, number>(EXECUTION_STAGE_ORDER.map((stage, index) => [stage, index]));

type ProgressStageRow = readonly [string, { status: string; detail?: string | null }, string];

function executionOperationStatus(state: string) {
  if (state === "succeeded") return "succeeded";
  if (state === "failed") return "failed";
  if (state === "cancelled") return "cancelled";
  if (state === "queued") return "queued";
  if (["claimed", "dispatched", "awaiting_event"].includes(state)) return "running";
  // Fail closed for corrupt/future states instead of presenting a stuck task
  // as healthy "processing" with no recovery path.
  return "unknown";
}

function executionOperationDetail(state: string) {
  if (state === "succeeded") return "已完成";
  if (state === "failed") return "处理失败";
  if (state === "cancelled") return "已停止";
  if (state === "queued") return "排队中";
  if (["claimed", "dispatched", "awaiting_event"].includes(state)) return "处理中";
  return "状态异常，请刷新";
}

function designStepStatus(status: string) {
  if (status === "done") return "succeeded";
  if (status === "failed") return "failed";
  if (status === "skipped") return "cancelled";
  if (status === "running") return "running";
  if (status === "ready") return "blocked";
  return "queued";
}

function designStepDetail(status: string, errorMessage?: string | null) {
  if (status === "done") return "已完成";
  if (status === "failed") return errorMessage || "处理失败";
  if (status === "running") return "处理中";
  if (status === "ready") return "等待确认";
  if (status === "skipped") return "已停止";
  return "等待";
}

export function executionProgressRows(
  execution: Pick<NonNullable<AutoCutWorkflowRenderProps["agentExecution"]>, "operations">
    & Partial<Pick<NonNullable<AutoCutWorkflowRenderProps["agentExecution"]>, "designRun">>,
): ProgressStageRow[] {
  const designSteps = execution.designRun?.steps;
  if (designSteps?.length) {
    return designSteps.map((step) => [
      step.key,
      {
        status: designStepStatus(step.status),
        detail: designStepDetail(step.status, step.errorMessage),
      },
      step.id,
    ]);
  }
  const latestByKind = new Map<string, (typeof execution.operations)[number]>();
  const failedKinds = new Set<string>();
  for (const operation of execution.operations) {
    if (operation.state === "failed") failedKinds.add(operation.kind);
    const previous = latestByKind.get(operation.kind);
    if (!previous || Date.parse(operation.updatedAt) >= Date.parse(previous.updatedAt)) latestByKind.set(operation.kind, operation);
  }
  return [...latestByKind.values()]
    .sort((left, right) => {
      const leftIndex = EXECUTION_STAGE_ORDER_INDEX.get(left.kind) ?? Number.MAX_SAFE_INTEGER;
      const rightIndex = EXECUTION_STAGE_ORDER_INDEX.get(right.kind) ?? Number.MAX_SAFE_INTEGER;
      if (leftIndex !== rightIndex) return leftIndex - rightIndex;
      // Unknown/future operation kinds are kept deterministic after the
      // canonical stages instead of inheriting database/array order.
      return left.kind < right.kind ? -1 : left.kind > right.kind ? 1 : 0;
    })
    .map((operation) => [
      operation.kind,
      {
        status: executionOperationStatus(operation.state),
        detail: operation.state === "succeeded" && failedKinds.has(operation.kind)
          ? "已恢复并完成"
          : executionOperationDetail(operation.state),
      },
      operation.id,
    ]);
}

export function shouldShowAutoCutNextAction(input: Readonly<{
  hasFailure: boolean;
  executionStatus: string | null;
  hasPendingApproval: boolean;
  runStatus: string | null;
  hasNoRunnableInputs: boolean;
}>) {
  return Boolean(
    input.hasFailure
    || input.executionStatus === "awaiting_user"
    || input.executionStatus === "failed"
    || input.hasPendingApproval
    || ["awaiting_user_selection", "blocked", "failed", "retryable_failed"].includes(input.runStatus || "")
    || input.hasNoRunnableInputs,
  );
}

export function agentExecutionProgressCopy(input: Readonly<{
  status: string;
  hasSuccessfulRender: boolean;
  currentOperationKind: string | null;
}>) {
  if (input.hasSuccessfulRender) {
    return {
      label: "智能剪辑已完成，等待你的反馈",
      detail: "成片已经完成，可继续对话微调",
    } as const;
  }
  if (input.status === "awaiting_user") {
    return {
      label: "等待你补充信息",
      detail: "请在 AI 对话中补充素材、脚本或确认要求。",
    } as const;
  }
  const terminal = {
    completed: { label: "智能剪辑已完成", detail: "任务已经完成" },
    succeeded: { label: "智能剪辑已完成", detail: "任务已经完成" },
    failed: { label: "智能剪辑未完成", detail: "请查看错误信息后重试" },
    cancelled: { label: "智能剪辑已停止", detail: "任务已安全停止" },
    blocked: { label: "智能剪辑暂时受阻", detail: "请查看任务详情并补充所需条件" },
    migration_pending: { label: "任务正在升级", detail: "升级完成前只保留读取，不会继续写入" },
    legacy_read_only: { label: "旧任务只读观察", detail: "这个历史任务不能继续写入" },
  }[input.status];
  if (terminal) return terminal;
  if (!["running", "cancelling"].includes(input.status)) {
    return {
      label: "任务状态需要刷新",
      detail: "当前状态无法识别，请刷新；系统不会把它当作正在剪辑。",
    } as const;
  }
  return {
    label: "正在智能剪辑",
    detail: input.currentOperationKind
      ? `当前步骤：${executionStageLabel(input.currentOperationKind) || "处理中"}`
      : "正在等待下一步",
  } as const;
}

function formatStageTimestamp(value: string | null | undefined) {
  if (!value) return "--";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "--" : date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function formatStageDuration(durationMs: number | null | undefined) {
  if (!Number.isFinite(durationMs)) return "--";
  const normalizedMs = Math.max(0, Math.round(Number(durationMs)));
  if (normalizedMs < 1000) return `${normalizedMs}ms`;
  const totalSeconds = Math.max(0, Math.round(normalizedMs / 1000));
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes}分${String(totalSeconds % 60).padStart(2, "0")}秒`;
}

function sourceNodesFromLibrary(images: AutoVideoLibraryItem[], videos: AutoVideoLibraryItem[]): CanvasNode[] {
  const sources = [
    ...videos.map((item) => ({ ...item, mediaKind: "video" as const })),
    ...images.map((item) => ({ ...item, mediaKind: "image" as const })),
  ];
  return sources.map((item, index) => ({
    id: item.id.startsWith("source-media-") ? `project-source-${sourceIdentity(item.id)}` : `project-source-${item.mediaKind}-${item.id}`,
    kind: "source" as const,
    title: item.title,
    detail: item.mediaKind === "video"
      ? `${item.duration ? `${item.duration.toFixed(1)} 秒` : "已上传视频"} · ${libraryVideoReadinessLabel(item)}`
      : "项目图片 · 已就绪",
    x: 86 + (index % SOURCE_COLUMNS) * SOURCE_X_GAP,
    y: 64 + Math.floor(index / SOURCE_COLUMNS) * SOURCE_Y_GAP,
    previewUrl: item.thumbnailUrl || item.url,
    previewKind: item.mediaKind === "video" ? (item.thumbnailUrl ? "image" : "video") : "image",
    playbackUrl: item.mediaKind === "video" ? item.url : undefined,
    mediaKind: item.mediaKind,
    parseStatus: item.mediaKind === "video" ? libraryVideoParseStatus(item) : "ready" as const,
    ...(item.mediaKind === "video" ? {
      parseDetails: {
        ...(item.storageStatus ? { storageStatus: item.storageStatus } : {}),
        ...(item.duration ? { durationSeconds: item.duration } : {}),
        readabilityStatus: item.readabilityStatus || "unknown",
        frameIndexStatus: item.frameIndexStatus || "unknown",
      },
    } : {}),
  }));
}

export function initialCanvasNodesFromLibrary(library: AutoVideoSourceLibrary): CanvasNode[] {
  // The automatic editing canvas only projects videos uploaded from the clip
  // center itself. Images remain available to the asset/reference flows.
  return sourceNodesFromLibrary([], library.videos);
}

export function mergeAutoVideoSourceLibraries(
  previous: AutoVideoSourceLibrary | null,
  next: AutoVideoSourceLibrary,
  preserveSourceIds: ReadonlySet<string> = new Set(),
): AutoVideoSourceLibrary {
  const preserveIds = new Set([
    ...preserveSourceIds,
    ...[...preserveSourceIds].map((id) => `source-media-${id}`),
  ]);
  const mergeItems = (
    oldItems: readonly AutoVideoLibraryItem[],
    nextItems: readonly AutoVideoLibraryItem[],
  ) => {
    const nextIds = new Set(nextItems.map((item) => item.id));
    return [...nextItems, ...oldItems.filter((item) => !nextIds.has(item.id) && preserveIds.has(item.id))];
  };
  return {
    images: mergeItems(previous?.images || [], next.images),
    videos: mergeItems(previous?.videos || [], next.videos),
  };
}

export function mergeCommittedUploadNodes(
  existing: readonly CanvasNode[],
  uploads: AutoCutWorkflowRenderProps["uploadBatch"],
): CanvasNode[] {
  const committed = uploads.filter((item) => (
    Boolean(item.sourceMediaId) && (item.status === "succeeded" || item.status === "deduplicated")
  ));
  if (!committed.length) return [...existing];
  const sourceTitle = (fileName: string) => fileName.replace(/\.[^/.]+$/, "") || fileName || "未命名素材";
  const incoming = committed.map((item): CanvasNode => ({
    id: `project-source-${item.sourceMediaId}`,
    kind: "source",
    title: sourceTitle(item.fileName),
    detail: "已上传 · 等待剪辑需求",
    ...sourceGridPosition(0),
    mediaKind: "video",
    parseStatus: "unparsed",
  }));
  // The local file input adds a temporary node before admission.
  // mergeProjectVideoNodes replaces it by title/ID in place, preserving its
  // position instead of deleting the card and laying it out somewhere else.
  return mergeProjectVideoNodes(existing, incoming);
}

/**
 * Add videos chosen from the project library without replacing work that is
 * already on the editing canvas (story beats, candidates, or manually moved
 * source nodes). Existing source nodes keep their user-controlled position;
 * newly chosen videos use the library's deterministic layout coordinates.
 */
export function mergeProjectVideoNodes(existing: readonly CanvasNode[], incoming: readonly CanvasNode[], saved: CanvasPositionMap = {}): CanvasNode[] {
  const merged = [...existing];
  const savedPositionFor = (node: CanvasNode) => saved[node.id]
    || (node.kind === "source" && saved[`project-source-video-source-media-${sourceIdentity(node.id)}`]);
  // Reserve restored locations before assigning grid slots to new sources.
  const ordered = [...incoming].sort((a, b) => Number(Boolean(savedPositionFor(b))) - Number(Boolean(savedPositionFor(a))));
  for (const node of ordered) {
    const exact = merged.findIndex((current) => current.id === node.id);
    const placeholder = node.kind === "source" && node.id.startsWith("project-source-")
      ? merged.findIndex((current) => current.kind === "source" && current.id.startsWith("source-")
        && !current.id.startsWith("source-media-") && !current.previewUrl
        && current.title === node.title.replace(/\.[^/.]+$/, "")
        && current.detail === "正在登记 SourceMedia")
      : -1;
    if (exact >= 0) {
      const current = merged[exact];
      // The upload batch may arrive after a richer source-library snapshot.
      merged[exact] = { ...current, ...node, previewUrl: node.previewUrl ?? current.previewUrl,
        playbackUrl: node.playbackUrl ?? current.playbackUrl, x: current.x, y: current.y };
      if (placeholder >= 0) merged.splice(placeholder, 1);
    } else if (placeholder >= 0) {
      const { x, y } = merged[placeholder];
      merged[placeholder] = { ...node, x, y, uploadPlaceholderId: merged[placeholder].id };
    } else {
      const stored = savedPositionFor(node);
      const point = stored || (node.kind === "source" && node.mediaKind === "video" ? nextSourceGridPosition(merged) : null);
      merged.push({ ...node, ...(point || {}) });
    }
  }
  return merged;
}

function sourceGridPosition(index: number, origin: CanvasPosition = { x: 86, y: 64 }): CanvasPosition {
  return { x: origin.x + (index % SOURCE_COLUMNS) * SOURCE_X_GAP, y: origin.y + Math.floor(index / SOURCE_COLUMNS) * SOURCE_Y_GAP };
}

function nextSourceGridPosition(nodes: readonly CanvasNode[], origin?: CanvasPosition) {
  let index = 0;
  while (true) {
    const point = sourceGridPosition(index++, origin);
    if (!nodes.some((node) => {
      const size = canvasNodeSize(node);
      return point.x < node.x + size.width + 12 && point.x + 492 > node.x
        && point.y < node.y + size.height + 12 && point.y + 376 > node.y;
    })) return point;
  }
}

type ProjectCanvasAsset = {
  id: string;
  title?: string | null;
  type?: string | null;
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
};

async function loadProjectSources(projectId: string) {
  const [libraryResult, projectResult, sourceMediaResult] = await Promise.allSettled([
    listAutoVideoSourceLibrary(projectId, { surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio }),
    authFetch(`/api/projects/${encodeURIComponent(projectId)}?view=canvas`),
    listSourceMedia(projectId, {}),
  ]);
  const libraryFailed = libraryResult.status === "rejected";
  const projectFailed = projectResult.status === "rejected"
    || (projectResult.status === "fulfilled" && !projectResult.value.ok);
  const sourceMediaFailed = sourceMediaResult.status === "rejected";
  // An empty canvas is a valid state only when both reads completed. If both
  // sources failed, surface a recoverable error instead of making a permission
  // or backend outage look like a project with no media.
  if (libraryFailed && projectFailed && sourceMediaFailed) throw new Error("项目素材暂时无法读取");
  const library = libraryResult.status === "fulfilled" ? libraryResult.value : { images: [], videos: [] };
  const directSourceVideos = sourceMediaResult.status === "fulfilled"
    ? sourceMediaResult.value.filter((source) => source.kind === "video").map((source): AutoVideoLibraryItem => ({
      id: `source-media-${source.id}`,
      title: source.originalName || "项目视频素材",
      url: source.previewUrl,
      thumbnailUrl: source.thumbnailUrl,
      type: source.mimeType,
      duration: source.durationSeconds ?? null,
      ...(source.storageStatus ? { storageStatus: source.storageStatus } : {}),
      readabilityStatus: source.readabilityStatus,
      frameIndexStatus: source.frameIndexStatus,
      selectable: source.storageStatus === "available",
    }))
    : [];
  const projectPayload = projectResult.status === "fulfilled" && projectResult.value.ok
    ? await projectResult.value.json().catch(() => ({})) as { project?: { assets?: ProjectCanvasAsset[] } }
    : {};
  const extraAssets = Array.isArray(projectPayload.project?.assets) ? projectPayload.project.assets : [];
  const videos = [...library.videos, ...directSourceVideos].filter((video, index, all) => (
    all.findIndex((candidate) => candidate.id === video.id || candidate.url === video.url) === index
  ));
  const known = new Set([...library.images, ...videos].map((item) => item.id));
  const extras = extraAssets
    .filter((asset) => Boolean(asset.id && asset.imageUrl) && !known.has(asset.id))
    .map((asset): AutoVideoLibraryItem & { mediaKind: "image" | "video" } => ({
      id: asset.id,
      title: asset.title || "项目素材",
      url: asset.imageUrl!,
      thumbnailUrl: asset.thumbnailUrl || undefined,
      type: asset.type || undefined,
      // Project Asset does not expose a MIME type. Its storyboard entries may still
      // be image storyboards, so render them as images until MediaIndex says otherwise.
      mediaKind: "image",
    }));
  return {
    images: [...library.images, ...extras.filter((asset) => asset.mediaKind === "image")],
    videos: [...videos, ...extras.filter((asset) => asset.mediaKind === "video")],
  };
}

function storyboardStartY(nodes: CanvasNode[]) {
  const sourceCount = nodes.filter((node) => node.kind === "source").length;
  return Math.max(420, 76 + Math.ceil(Math.max(sourceCount, 1) / SOURCE_COLUMNS) * SOURCE_Y_GAP + 92);
}

function canvasNodeSize(node: CanvasNode) {
  if (node.kind === "candidate") return { width: 128, height: 128 };
  if (node.kind === "story-beat") return { width: 154, height: 174 };
  if (node.kind === "shot-group") return { width: 184, height: 156 };
  if (node.kind === "source") return node.mediaKind === "video" ? { width: 480, height: 364 } : { width: 164, height: 156 };
  if (node.kind === "asset") return { width: 184, height: 184 };
  return { width: 184, height: 200 };
}

type CanvasSelection = ReadonlySet<string> | string | null;

type CanvasPosition = Readonly<{ x: number; y: number }>;

/**
 * The candidate review checkpoint is an automatic-editing concern.  Keep its
 * visibility/approval guard pure so the canvas cannot accidentally route this
 * action through the manual editor (or through a Harness execution that has
 * its own approval protocol).
 */
export function canvasUserSelectionState(input: Readonly<{
  runStatus?: string | null;
  candidateSelectionApproved?: boolean;
  assemblyRevisionId?: string | null;
  renderJobId?: string | null;
  agentExecutionId?: string | null;
}>) {
  const waitingForApproval = input.runStatus === "awaiting_user_selection" && input.candidateSelectionApproved !== true;
  const approved = input.candidateSelectionApproved === true;
  // Older AutoCutRun payloads did not expose candidateSelectionApproved.  A
  // succeeded run with its own Assembly/Render lineage is still safe to show
  // as a user-selection output; the explicit flag remains authoritative when
  // present.
  const recoveredApprovedRun = input.runStatus === "succeeded"
    && input.candidateSelectionApproved === undefined
    && Boolean(input.assemblyRevisionId && input.renderJobId);
  const show = waitingForApproval || approved || recoveredApprovedRun;
  return {
    show,
    waitingForApproval,
    approved: approved || recoveredApprovedRun,
    canApprove: waitingForApproval
      && !input.agentExecutionId
      && Boolean(input.assemblyRevisionId),
  } as const;
}

function selectionSet(value: CanvasSelection) {
  if (value instanceof Set) return value;
  return value ? new Set([value]) : new Set<string>();
}

export function toggleCanvasSelection(current: ReadonlySet<string>, id: string) {
  const next = new Set(current);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export function isCanvasNodeVisible(node: CanvasNode, expandedShotGroupIds: CanvasSelection, expandedBeatIds: CanvasSelection) {
  const groupIds = selectionSet(expandedShotGroupIds);
  const beatIds = selectionSet(expandedBeatIds);
  if (node.kind === "story-beat") return node.groupId ? groupIds.has(node.groupId) : groupIds.size === 0;
  if (node.kind === "candidate") return Boolean(node.candidateFor && beatIds.has(node.candidateFor));
  return true;
}

function fitCanvasToContent(element: HTMLDivElement, nodes: CanvasNode[], finalCutPosition: CanvasPosition | null, expandedShotGroupIds: CanvasSelection, expandedBeatIds: CanvasSelection, additionalFinalCutPositions: readonly CanvasPosition[] = []) {
  const visibleNodes = nodes.filter((node) => isCanvasNodeVisible(node, expandedShotGroupIds, expandedBeatIds));
  if (!visibleNodes.length && !finalCutPosition && !additionalFinalCutPositions.length) return FIT_VIEWPORT;
  const padding = 32;
  const topInset = element.getBoundingClientRect().width < 640 ? 128 : 68;
  const leftInset = element.getBoundingClientRect().width < 640 ? 16 : 88;
  let left = Number.POSITIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  for (const node of visibleNodes) {
    const size = canvasNodeSize(node);
    left = Math.min(left, node.x);
    top = Math.min(top, node.y);
    right = Math.max(right, node.x + size.width);
    bottom = Math.max(bottom, node.y + size.height);
  }
  for (const outputPosition of [finalCutPosition, ...additionalFinalCutPositions]) {
    if (!outputPosition) continue;
    left = Math.min(left, outputPosition.x);
    top = Math.min(top, outputPosition.y);
    right = Math.max(right, outputPosition.x + FINAL_CUT_WIDTH);
    bottom = Math.max(bottom, outputPosition.y + FINAL_CUT_BOUNDS_HEIGHT);
  }
  const contentWidth = Math.max(right - left, 1);
  const contentHeight = Math.max(bottom - top, 1);
  const viewport = element.getBoundingClientRect();
  const scale = Math.max(0.1, Math.min(FIT_MAX_SCALE, (viewport.width - leftInset - padding) / contentWidth, (viewport.height - topInset - padding) / contentHeight));
  return {
    scale,
    x: leftInset + Math.max(0, (viewport.width - leftInset - padding - contentWidth * scale) / 2) - left * scale,
    y: topInset - top * scale,
  };
}

function fitStoryboardForReading(element: HTMLDivElement, nodes: CanvasNode[]) {
  const script = nodes.find((node) => node.kind === "script");
  const groups = nodes
    .filter((node) => node.kind === "shot-group")
    .sort((left, right) => (left.groupOrdinal || 0) - (right.groupOrdinal || 0));
  if (!script || !groups.length) return fitCanvasToContent(element, nodes, null, new Set(), new Set());

  // The overview contains every source and group, which makes real projects unreadable.
  // Start with the script and the first narrative groups; the overview control remains available.
  const readingNodes = [script, ...groups.slice(0, 3)];
  const left = Math.min(...readingNodes.map((node) => node.x));
  const top = Math.min(...readingNodes.map((node) => node.y));
  const right = Math.max(...readingNodes.map((node) => node.x + canvasNodeSize(node).width));
  const bottom = Math.max(...readingNodes.map((node) => node.y + canvasNodeSize(node).height));
  const bounds = element.getBoundingClientRect();
  const padding = 48;
  const availableWidth = Math.max(bounds.width - padding * 2, 1);
  const availableHeight = Math.max(bounds.height - 168, 1);
  const contentWidth = Math.max(right - left, 1);
  const contentHeight = Math.max(bottom - top, 1);
  const scale = Math.max(0.55, Math.min(0.76, availableWidth / contentWidth, availableHeight / contentHeight));
  return {
    scale,
    x: padding - left * scale,
    y: 92 - top * scale,
  };
}

export function layoutShotGroupNodes(nodes: readonly CanvasNode[], expandedGroupId: string | null, expandedBeatId: string | null) {
  const groups = nodes.filter((node) => node.kind === "shot-group").sort((left, right) => (left.groupOrdinal || 0) - (right.groupOrdinal || 0));
  if (!groups.length) return [...nodes];
  const groupY = Math.min(...groups.map((group) => group.y));
  const positionedGroups = new Map(groups.map((group, index) => [group.groupId!, { x: SHOT_GROUP_X + index * SHOT_GROUP_GAP, y: groupY, index }]));
  const beatsByGroup = new Map<string, CanvasNode[]>();
  for (const beat of nodes.filter((node) => node.kind === "story-beat")) {
    if (!beat.groupId) continue;
    const groupBeats = beatsByGroup.get(beat.groupId) || [];
    groupBeats.push(beat);
    beatsByGroup.set(beat.groupId, groupBeats);
  }
  for (const beats of beatsByGroup.values()) beats.sort((left, right) => (left.sequence || 0) - (right.sequence || 0));
  const positionedBeats = new Map<string, { x: number; y: number; index: number }>();
  for (const [groupId, beats] of beatsByGroup) {
    const group = positionedGroups.get(groupId);
    if (!group) continue;
    beats.forEach((beat, index) => positionedBeats.set(beat.id, { x: group.x, y: group.y + DETAILED_BEAT_OFFSET_Y + index * DETAILED_ROW_HEIGHT, index }));
  }
  const candidateOrdinals = new Map<string, number>();
  return nodes.map((node) => {
    if (node.kind === "shot-group") {
      const position = node.groupId ? positionedGroups.get(node.groupId) : undefined;
      return position ? { ...node, x: position.x, y: position.y } : node;
    }
    if (node.kind === "story-beat") {
      const position = positionedBeats.get(node.id);
      return position ? { ...node, x: position.x, y: position.y } : node;
    }
    if (node.kind !== "candidate" || !node.candidateFor) return node;
    const beat = positionedBeats.get(node.candidateFor);
    if (!beat) return node;
    const ordinal = candidateOrdinals.get(node.candidateFor) || 0;
    candidateOrdinals.set(node.candidateFor, ordinal + 1);
    return {
      ...node,
      x: beat.x + DETAILED_CANDIDATE_OFFSET_X + ordinal * DETAILED_CANDIDATE_GAP,
      y: beat.y + 24,
    };
  });
}

type BackendCanvasSource = Pick<EditingSourceMedia, "id" | "originalName" | "kind" | "readabilityStatus" | "frameIndexStatus"> & Partial<Pick<EditingSourceMedia, "origin" | "previewUrl" | "thumbnailUrl" | "analysisProxyJobs" | "audioIndexJobs" | "dimensions" | "durationSeconds" | "storageStatus" | "mimeType" | "byteSize" | "updatedAt" | "technicalIndexStatus" | "deferAnalysis" | "activeIndexJobId">>;

const SOURCE_JOB_FAILURE_STATUSES = new Set(["failed", "blocked", "retryable_failed"]);

export function sourceParseConclusion(source: Readonly<{
  readabilityStatus: string;
  frameIndexStatus: string;
  analysisProxyJobs?: readonly Readonly<{ status: string }>[];
  deferAnalysis?: boolean;
  activeIndexJobId?: string | null;
}>): MediaParseStatus {
  if (source.readabilityStatus === "failed" || source.frameIndexStatus === "failed") return "failed";
  if (source.deferAnalysis && !source.analysisProxyJobs?.length) {
    if (source.readabilityStatus === "ready" && source.frameIndexStatus === "ready") return "ready";
    if (!source.activeIndexJobId) return "unparsed";
  }
  if (source.readabilityStatus !== "ready" || source.frameIndexStatus !== "ready") return "parsing";
  if (source.analysisProxyJobs === undefined) return "ready";
  const analysisProxy = source.analysisProxyJobs[0];
  if (analysisProxy && SOURCE_JOB_FAILURE_STATUSES.has(analysisProxy.status)) return "failed";
  if (!analysisProxy || analysisProxy.status !== "succeeded") return "parsing";
  return "ready";
}

function sourceParseDetails(source: BackendCanvasSource): CanvasSourceParseDetails {
  const analysisProxy = source.analysisProxyJobs?.[0];
  const audioIndex = source.audioIndexJobs?.[0];
  return {
    ...(source.storageStatus ? { storageStatus: source.storageStatus } : {}),
    ...(source.mimeType ? { mimeType: source.mimeType } : {}),
    ...(source.byteSize ? { byteSize: source.byteSize } : {}),
    ...(source.dimensions ? { dimensions: source.dimensions } : {}),
    ...(source.durationSeconds !== undefined ? { durationSeconds: source.durationSeconds } : {}),
    readabilityStatus: source.readabilityStatus,
    frameIndexStatus: source.frameIndexStatus,
    technicalIndexStatus: source.technicalIndexStatus,
    ...(analysisProxy ? {
      analysisProxyStatus: analysisProxy.status,
      analysisProxyErrorCode: analysisProxy.lastErrorCode,
      analysisProxyError: analysisProxy.lastError,
    } : {}),
    ...(audioIndex && audioIndex.status !== "disabled" ? {
      audioIndexStatus: audioIndex.status,
      audioIndexErrorCode: audioIndex.lastErrorCode,
      audioIndexError: audioIndex.lastError,
    } : audioIndex ? { audioIndexStatus: audioIndex.status } : {}),
    ...(source.updatedAt ? { updatedAt: source.updatedAt } : {}),
  };
}
type BackendCanvasInput = Readonly<{
  sources: readonly BackendCanvasSource[];
  selectedSourceIds?: readonly string[];
  scripts?: readonly ScriptCompilation[];
  selectedScriptId?: string | null;
  scriptText?: string;
  scriptStatus?: "draft" | "parsing" | "ready" | "needs_clarification" | "invalid";
  assetProfiles?: readonly AssetProfileSummary[];
  runStage?: string | null;
  runStatus?: string | null;
  candidateSelectionApproved?: boolean;
  assemblyRevisionId?: string | null;
  renderJobId?: string | null;
  agentExecutionId?: string | null;
  /** Server-verified table-tennis catalog/output facts. Never synthesize these in the browser. */
  tableTennis?: TableTennisExecutionProjection | null;
  storySpec: Readonly<{ id: string; beats: readonly StoryBeat[] }> | null;
  assembly: AssemblyRevision | null;
  candidateEdges?: readonly Readonly<{
    requirementId: string;
    visualInventorySpanId: string;
    sourceMediaId: string;
    analysisWindowId: string;
    sourceHash: string;
    proxySha256: string;
  }>[];
  unmatchedRequirements?: readonly Readonly<{ requirementId: string; scriptQuote: string; reason: string }>[];
  visualSpans?: AutoCutWorkflowRenderProps["visualSpans"];
  sourceLibrary?: AutoVideoSourceLibrary | null;
  filmstripsBySourceId?: Readonly<Record<string, SourceMediaFilmstrip>>;
}>;

function backendPtsLabel(value: number) {
  return Number.isFinite(value) ? String(value) : "未知";
}

export function candidatePlaybackRange(candidate: AssemblyRevision["candidates"][number]) {
  const provenance = candidate.provenance;
  const timeBase = provenance && typeof provenance.sourceTimeBase === "object" && provenance.sourceTimeBase !== null
    ? provenance.sourceTimeBase as Record<string, unknown>
    : null;
  const numerator = Number(timeBase?.numerator);
  const denominator = Number(timeBase?.denominator);
  if (!Number.isFinite(numerator) || numerator <= 0 || !Number.isFinite(denominator) || denominator <= 0) return null;
  const startSeconds = candidate.sourceInPts * numerator / denominator;
  const endSeconds = candidate.sourceOutPts * numerator / denominator;
  return Number.isFinite(startSeconds) && Number.isFinite(endSeconds) && endSeconds > startSeconds ? { startSeconds, endSeconds } : null;
}

export function candidateFilmstripSourceIds(
  assembly: AssemblyRevision | null | undefined,
  expandedBeatIds?: ReadonlySet<string>,
) {
  return [...new Set((assembly?.candidates || [])
    .filter((candidate) => expandedBeatIds === undefined || expandedBeatIds.has(`beat-node-${candidate.beatId}`))
    .filter((candidate) => Boolean(candidatePlaybackRange(candidate)))
    .map((candidate) => candidate.sourceMediaId))].sort();
}

function candidateFilmstripFrameUrl(filmstrip: SourceMediaFilmstrip | undefined, range: { startSeconds: number; endSeconds: number } | null) {
  if (!range || filmstrip?.status !== "ready" || !filmstrip.frames.length) return undefined;
  const target = (range.startSeconds + range.endSeconds) / 2;
  return filmstrip.frames.reduce((best, frame) => Math.abs(frame.timeSeconds - target) <= Math.abs(best.timeSeconds - target) ? frame : best).url;
}

function candidateInventorySpan(candidate: AssemblyRevision["candidates"][number], visualSpans: readonly VisualInventorySpan[], spanById: ReadonlyMap<string, VisualInventorySpan>) {
  const visualInventorySpanId = typeof candidate.provenance?.visualInventorySpanId === "string" ? candidate.provenance.visualInventorySpanId : null;
  if (visualInventorySpanId) return spanById.get(visualInventorySpanId);
  const matching = visualSpans.filter((span) => span.sourceMediaId === candidate.sourceMediaId && span.analysisWindowId === candidate.analysisWindowId);
  if (!matching.length) return undefined;
  return matching.sort((left, right) => overlap(candidate, right) - overlap(candidate, left))[0];
}

function overlap(candidate: AssemblyRevision["candidates"][number], span: VisualInventorySpan) {
  const start = Number(span.sourceInPts);
  const end = Number(span.sourceOutPts);
  return Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, Math.min(candidate.sourceOutPts, end) - Math.max(candidate.sourceInPts, start)) : 0;
}

function storyBeatDisplayTitle(beat: Pick<StoryBeat, "ordinal" | "scriptQuote" | "requirements">) {
  const scriptQuote = beat.scriptQuote.trim();
  if (scriptQuote) return scriptQuote;
  const requirementQuote = beat.requirements.map((requirement) => requirement.scriptQuote.trim()).find(Boolean);
  return requirementQuote || `Beat ${beat.ordinal}`;
}

function sourcePreviewMaps(sourceLibrary: AutoVideoSourceLibrary | null | undefined) {
  const byId = new Map<string, { url: string; playbackUrl?: string; mediaKind: "image" | "video" }>();
  const byName = new Map<string, { url: string; playbackUrl?: string; mediaKind: "image" | "video" }>();
  for (const [items, mediaKind] of [[sourceLibrary?.images || [], "image"], [sourceLibrary?.videos || [], "video"]] as const) {
    for (const item of items) {
      const previewUrl = item.thumbnailUrl || item.url;
      if (!previewUrl) continue;
      const preview = { url: previewUrl, playbackUrl: mediaKind === "video" ? item.url : undefined, mediaKind: item.thumbnailUrl ? "image" as const : mediaKind };
      byId.set(item.id, preview);
      byName.set(item.title, preview);
    }
  }
  return { byId, byName };
}

export function storyboardNodesFromBackend({ sources, selectedSourceIds, scripts = [], selectedScriptId = null, scriptText = "", scriptStatus = "draft", assetProfiles = [], runStage, runStatus, storySpec, assembly, candidateEdges = [], unmatchedRequirements = [], visualSpans = [], sourceLibrary, filmstripsBySourceId = {}, expandedGroupId = null, expandedBeatId = null }: BackendCanvasInput & { expandedGroupId?: string | null; expandedBeatId?: string | null }) {
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const selectedSourceSet = new Set(selectedSourceIds === undefined
    ? sources.filter((source) => source.kind === "video").map((source) => source.id)
    : selectedSourceIds);
  const pendingSelectedSources = sources.filter((source) => selectedSourceSet.has(source.id) && source.kind === "video" && (source.readabilityStatus !== "ready" || source.frameIndexStatus !== "ready" || (source.analysisProxyJobs !== undefined && !source.analysisProxyJobs.some((job) => job.status === "succeeded"))));
  const runIsAnalyzing = ["source_media", "analysis_proxy", "visual_inventory", "candidate_selection", "second_pass_analysis", "script_matching"].includes(runStage || "")
    && !["succeeded", "failed", "blocked", "retryable_failed"].includes(runStatus || "");
  const pendingAnalysisDetail = runStage === "second_pass_analysis" ? "二次视频理解进行中" : runStage === "script_matching" ? "脚本匹配进行中" : "首次视频理解进行中";
  const sourcePreviews = sourcePreviewMaps(sourceLibrary);
  const previewForSource = (source: BackendCanvasSource | undefined) => {
    if (!source) return undefined;
    if (source.thumbnailUrl) return { url: source.thumbnailUrl, playbackUrl: source.kind === "video" ? source.previewUrl : undefined, mediaKind: "image" as const };
    if (source.previewUrl) return { url: source.previewUrl, playbackUrl: source.kind === "video" ? source.previewUrl : undefined, mediaKind: source.kind === "image" ? "image" as const : "video" as const };
    return sourcePreviews.byId.get(source.id) || sourcePreviews.byName.get(source.originalName);
  };
  const selectedByBeatId = new Map((assembly?.selections || []).filter((selection) => selection.status === "selected" && Boolean(selection.candidateId)).map((selection) => [selection.beatId, selection.candidateId!]));
  const candidatesByBeatId = new Map<string, AssemblyRevision["candidates"][number][]>();
  for (const candidate of assembly?.candidates || []) {
    const candidates = candidatesByBeatId.get(candidate.beatId) || [];
    candidates.push(candidate);
    candidatesByBeatId.set(candidate.beatId, candidates);
  }
  const selectedCandidateByBeatId = new Map<string, AssemblyRevision["candidates"][number]>();
  for (const [beatId, candidateId] of selectedByBeatId) {
    const selected = candidatesByBeatId.get(beatId)?.find((candidate) => candidate.candidateId === candidateId);
    if (selected) selectedCandidateByBeatId.set(beatId, selected);
  }
  const conflictsWithAnotherSelectedBeat = (candidate: AssemblyRevision["candidates"][number]) => [...selectedCandidateByBeatId.entries()].some(([selectedBeatId, selected]) => (
    selectedBeatId !== candidate.beatId && sourceRangesOverlap(candidate, selected)
  ));
  const spanById = new Map(visualSpans.map((span) => [span.id, span]));
  const unmatchedByRequirementId = new Map(unmatchedRequirements.map((requirement) => [requirement.requirementId, requirement]));
  const unmatchedForBeat = (beat: StoryBeat) => beat.requirements
    .map((requirement) => unmatchedByRequirementId.get(requirement.id || "") || unmatchedRequirements.find((item) => item.scriptQuote === requirement.scriptQuote))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const sourceNodes: CanvasNode[] = sources.map((source, index) => {
    const preview = previewForSource(source);
    const parseStatus = sourceParseConclusion(source);
    return {
      id: `project-source-${source.id}`,
      kind: "source",
      title: source.originalName,
      detail: parseStatus === "unparsed" ? "已上传 · 等待剪辑需求" : `${source.kind} · technical=${source.readabilityStatus}/${source.frameIndexStatus}`,
      x: 86 + (index % SOURCE_COLUMNS) * SOURCE_X_GAP,
      y: 64 + Math.floor(index / SOURCE_COLUMNS) * SOURCE_Y_GAP,
      previewUrl: preview?.url,
      previewKind: preview?.mediaKind || (source.kind === "image" ? "image" : "video"),
      playbackUrl: preview?.playbackUrl,
      mediaKind: source.kind === "image" ? "image" : "video",
      parseStatus,
      parseDetails: sourceParseDetails(source),
    };
  });
  const assetNodes: CanvasNode[] = assetProfiles.map((profile, index) => {
    const referenceUrl = profile.referenceUrls[0];
    const confirmedSourceCount = profile.links.filter((link) => link.status === "confirmed").length;
    return {
      id: `project-asset-${profile.id}`,
      kind: "asset",
      title: profile.name,
      detail: `${assetKindLabel(profile.kind)} · 已绑定 ${confirmedSourceCount} 个素材 · 参考图 ${profile.referenceUrls.length} 张`,
      x: 86 + SOURCE_X_GAP * SOURCE_COLUMNS + (index % SOURCE_COLUMNS) * SOURCE_X_GAP,
      y: 64 + Math.floor(index / SOURCE_COLUMNS) * SOURCE_Y_GAP,
      previewUrl: referenceUrl,
      mediaKind: "image",
      status: profile.status,
      assetProfileId: profile.id,
      assetKind: profile.kind,
      assetAliases: profile.aliases,
      assetReferenceCount: profile.referenceUrls.length,
      assetBoundSourceCount: confirmedSourceCount,
    };
  });
  const trimmedScriptText = scriptText.trim();
  const fallbackScriptStatus = scriptStatus || "draft";
  const fallbackScriptDetail = fallbackScriptStatus === "parsing"
    ? "正在解析"
    : fallbackScriptStatus === "ready"
      ? "解析完成，等待确认"
      : fallbackScriptStatus === "needs_clarification"
        ? "解析需要补充信息"
        : fallbackScriptStatus === "invalid"
          ? "解析失败，请修改脚本"
          : "已上传，等待解析";
  const orderedScripts = [...workspaceScriptCards(scripts || [])].sort((left, right) => {
    if (left.script.id === selectedScriptId) return -1;
    if (right.script.id === selectedScriptId) return 1;
    return right.script.revision - left.script.revision;
  });
  const inventoryY = storyboardStartY(sourceNodes);
  const scriptNodes: CanvasNode[] = orderedScripts.length
    ? orderedScripts.map((item, index) => {
      const itemStorySpec = item.storySpec;
      const detail = item.script.status === "ready"
        ? itemStorySpec ? `${itemStorySpec.beats.length} 个 Story Beat${item.script.confirmedAt ? " · 已确认" : " · 等待确认"}` : "解析完成，等待确认"
        : item.script.status === "needs_clarification"
          ? item.questions[0]?.question || "解析需要补充信息"
          : item.script.status === "invalid"
            ? item.questions[0]?.question || "解析失败，请修改脚本"
            : "已上传，等待解析";
      return {
        id: `script-node-${item.script.id}`,
        kind: "script",
        title: workspaceScriptTitle(item),
        detail,
        x: 100,
        y: inventoryY + index * 96,
        status: item.script.status,
        scriptId: item.script.id,
      };
    })
    : scriptText.trim() || storySpec ? [{
      id: storySpec ? `script-node-${storySpec.id}` : "script-node-draft",
      kind: "script",
      title: storySpec ? `StorySpec · ${storySpec.id.slice(0, 8)}` : "脚本草稿",
      detail: storySpec ? (assembly ? `AssemblyRevision · ${assembly.id}` : "等待正式 AssemblyRevision") : fallbackScriptDetail,
      x: 100,
      y: inventoryY,
      status: storySpec ? "ready" : fallbackScriptStatus,
    }] : [];
  if (!storySpec) return { nodes: layoutCanvasInventoryNodes([...scriptNodes, ...assetNodes, ...sourceNodes]) };
  const y = inventoryY + Math.max(1, scriptNodes.length) * 96;
  const allBeats = [...storySpec.beats].sort((left, right) => left.ordinal - right.ordinal);
  const visualBeats = allBeats.filter((beat) => Boolean(beat.queryPack?.sequence) || beat.requirements.some((requirement) => requirement.kind === "visual" || requirement.kind === "must_show"));
  const beats = visualBeats.length ? visualBeats : allBeats;
  const selectorPreviewsByBeatId = new Map<string, SelectorCandidatePreview[]>();
  for (const edge of candidateEdges) {
    const beat = beats.find((candidateBeat) => candidateBeat.requirements.some((requirement) => requirement.id === edge.requirementId));
    if (!beat) continue;
    const previews = selectorPreviewsByBeatId.get(beat.id) || [];
    previews.push({ edge, span: spanById.get(edge.visualInventorySpanId), rank: previews.length + 1 });
    selectorPreviewsByBeatId.set(beat.id, previews);
  }
  const groups: Array<{ id: string; title: string; ordinal: number; beatIds: string[] }> = [];
  const groupById = new Map<string, (typeof groups)[number]>();
  const groupForBeat = new Map<string, (typeof groups)[number]>();
  for (const beat of beats) {
    const id = beat.queryPack?.sequence?.groupId || "story-spec";
    let group = groupById.get(id);
    if (!group) {
      const ordinal = groups.length + 1;
      group = {
        id,
        title: beat.queryPack?.groupContext?.scriptQuote?.trim() || (id === "story-spec" ? "脚本镜头组" : `镜头组 ${ordinal} · ${truncate(beat.scriptQuote, 24)}`),
        ordinal,
        beatIds: [],
      };
      groups.push(group);
      groupById.set(id, group);
    }
    group.beatIds.push(beat.id);
    groupForBeat.set(beat.id, group);
  }
  const groupNodes: CanvasNode[] = groups.map((group, index) => ({
    id: `shot-group-node-${group.id}`,
    kind: "shot-group",
    title: group.title,
    detail: `${group.beatIds.length} 个小镜头`,
    x: SHOT_GROUP_X + index * SHOT_GROUP_GAP,
    y,
    groupId: group.id,
    groupTitle: group.title,
    groupBeatIds: group.beatIds,
    groupOrdinal: group.ordinal,
    candidateCount: group.beatIds.reduce((count, beatId) => count + (candidatesByBeatId.get(beatId)?.length || 0) + (selectorPreviewsByBeatId.get(beatId)?.length || 0), 0),
  }));
  const beatNodes = beats.map((beat, index): CanvasNode => {
    const candidates = [...(candidatesByBeatId.get(beat.id) || [])].sort((left, right) => left.rank - right.rank);
    const selectorPreviews = selectorPreviewsByBeatId.get(beat.id) || [];
    const selectedCandidateId = selectedByBeatId.get(beat.id);
    const selectedCandidate = candidates.find((candidate) => candidate.candidateId === selectedCandidateId);
    const selectedCandidateIsVerified = Boolean(selectedCandidate?.finalDecision === "accept" && selectedCandidate.evidenceSpanId);
    const selectedCandidateHasRangeConflict = Boolean(selectedCandidate && conflictsWithAnotherSelectedBeat(selectedCandidate));
    const selectedSource = selectedCandidate ? sourceById.get(selectedCandidate.sourceMediaId) : undefined;
    const unmatched = unmatchedForBeat(beat);
    const parsing = !candidates.length && !selectorPreviews.length && !unmatched.length && (pendingSelectedSources.length > 0 || runIsAnalyzing);
    const group = groupForBeat.get(beat.id)!;
    return {
      id: `beat-node-${beat.id}`,
      kind: "story-beat",
      title: storyBeatDisplayTitle(beat),
      x: SHOT_GROUP_X,
      y: y + DETAILED_BEAT_OFFSET_Y,
      sequence: beat.ordinal,
      mediaKind: "video",
      tone: ["from-violet-500 to-fuchsia-500", "from-cyan-500 to-sky-500", "from-emerald-500 to-teal-500", "from-amber-400 to-orange-500"][index % 4],
      duration: selectedCandidate ? `PTS ${backendPtsLabel(selectedCandidate.sourceInPts)}–${backendPtsLabel(selectedCandidate.sourceOutPts)}` : selectorPreviews.length ? "候选选择预览" : "待正式候选",
      status: selectedCandidate ? (selectedCandidateHasRangeConflict ? "区间冲突" : selectedCandidateIsVerified ? "已选中" : "待验证") : unmatched.length ? (candidates.length || selectorPreviews.length ? "部分命中" : "无候选") : parsing ? "解析中" : selectorPreviews.length && !candidates.length ? "候选预览" : candidates.length ? "可选候选" : "等待证据",
      candidateCount: candidates.length + selectorPreviews.length,
      intent: beat.requirements.map((requirement) => requirement.scriptQuote).join("；") || beat.scriptQuote,
      narration: beat.scriptQuote,
      previewUrl: undefined,
      detail: `${beat.scriptQuote}${selectedSource ? ` · ${selectedSource.originalName}` : selectorPreviews.length ? ` · 已记录 ${selectorPreviews.length} 条候选边` : ""}${selectedCandidateHasRangeConflict ? " · 已选镜头与其他分镜使用了重叠的素材区间，不能成片" : unmatched.length ? ` · ${unmatched[0]!.reason}` : parsing ? ` · ${pendingSelectedSources.length ? `${pendingSelectedSources.length} 个选中素材解析中` : pendingAnalysisDetail}` : ""}`,
      groupId: group.id,
      groupTitle: group.title,
    };
  });
  const candidateNodes = beatNodes.flatMap((beat) => {
    const beatId = storySpec.beats.find((item) => item.ordinal === beat.sequence)?.id;
    if (!beatId) return [];
    const selectedCandidateId = selectedByBeatId.get(beatId);
    const candidates = [...(candidatesByBeatId.get(beatId) || [])].sort((left, right) => left.rank - right.rank);
    const selectorPreviews = selectorPreviewsByBeatId.get(beatId) || [];
    const unmatched = unmatchedForBeat(storySpec.beats.find((item) => item.id === beatId)!);
    const candidateNodes = candidates.map((candidate, candidateIndex): CanvasNode => {
      const source = sourceById.get(candidate.sourceMediaId);
      const preview = previewForSource(source);
      const inventory = candidateInventorySpan(candidate, visualSpans, spanById);
      const playbackRange = candidatePlaybackRange(candidate);
      const candidateFrameUrl = candidateFilmstripFrameUrl(filmstripsBySourceId[candidate.sourceMediaId], playbackRange);
      const verified = candidate.finalDecision === "accept" && Boolean(candidate.evidenceSpanId);
      const rangeConflict = conflictsWithAnotherSelectedBeat(candidate);
      const active = candidate.candidateId === selectedCandidateId;
      return {
        id: `candidate-node-${beatId}-${candidate.candidateId}`,
        kind: "candidate",
        title: source?.originalName || candidate.sourceMediaId,
        detail: `rank ${candidate.rank} · score ${candidate.score.toFixed(3)} · ${verified ? "已验证" : "仅预览，未通过深度验证"} · PTS ${backendPtsLabel(candidate.sourceInPts)}–${backendPtsLabel(candidate.sourceOutPts)}${inventory?.scene ? ` · ${inventory.scene}` : ""}${rangeConflict ? " · 与其他已选镜头的素材区间重叠，不能选用" : ""}`,
        x: beat.x + 12,
        y: beat.y + 220 + candidateIndex * 132,
        previewUrl: candidateFrameUrl || preview?.url,
        playbackUrl: preview?.playbackUrl,
        playbackStartSeconds: playbackRange?.startSeconds,
        playbackEndSeconds: playbackRange?.endSeconds,
        mediaKind: candidateFrameUrl ? "image" : preview?.mediaKind || "video",
        candidateFor: beat.id,
        beatId,
        candidateId: candidate.candidateId,
        candidateLabel: active ? (rangeConflict ? "已选中（区间冲突，不能成片）" : verified ? "已选中" : "待验证，不能成片") : verified ? (rangeConflict ? `候选 ${candidate.rank}（区间冲突）` : `候选 ${candidate.rank}`) : `候选预览 ${candidate.rank}`,
        isActiveCandidate: active,
        isSelectableCandidate: verified && !rangeConflict,
      };
    });
    const selectorPreviewNodes = selectorPreviews.map((preview, previewIndex): CanvasNode => {
      const source = sourceById.get(preview.edge.sourceMediaId);
      const inventory = preview.span;
      const sourceInPts = inventory ? Number(inventory.sourceInPts) : null;
      const sourceOutPts = inventory ? Number(inventory.sourceOutPts) : null;
      const hasPts = Number.isFinite(sourceInPts) && Number.isFinite(sourceOutPts) && sourceOutPts! > sourceInPts!;
      const sourcePreview = previewForSource(source);
      return {
        id: `candidate-node-${beatId}-selector-${preview.edge.visualInventorySpanId}`,
        kind: "candidate",
        title: source?.originalName || preview.edge.sourceMediaId,
        detail: `候选 ${preview.rank}（预览）${inventory && Number.isFinite(inventory.confidence) ? ` · 视觉置信度 ${(inventory.confidence * 100).toFixed(0)}%` : ""} · ${hasPts ? `PTS ${backendPtsLabel(sourceInPts!)}–${backendPtsLabel(sourceOutPts!)}` : "已绑定分析窗口"}${inventory?.scene ? ` · ${inventory.scene}` : ""}`,
        x: beat.x + 12,
        y: beat.y + 220 + (candidateNodes.length + previewIndex) * 132,
        previewUrl: sourcePreview?.url,
        playbackUrl: sourcePreview?.playbackUrl,
        mediaKind: sourcePreview?.mediaKind || "video",
        candidateFor: beat.id,
        beatId,
        candidateId: previewCandidateId(preview.edge.requirementId, preview.edge.visualInventorySpanId),
        candidateLabel: `候选预览 ${preview.rank}`,
        isActiveCandidate: false,
        isSelectableCandidate: false,
      };
    });
    const allCandidateNodes = [...candidateNodes, ...selectorPreviewNodes];
    if (!unmatched.length && (selectorPreviews.length > 0 || (pendingSelectedSources.length === 0 && !runIsAnalyzing))) return allCandidateNodes;
    if (!unmatched.length) return [...allCandidateNodes, {
      id: `candidate-node-${beatId}-parsing`,
      kind: "candidate" as const,
      title: "素材解析中",
      detail: `${pendingSelectedSources.length ? pendingSelectedSources.map((source) => source.originalName).join("、") : pendingAnalysisDetail} · 解析完成后才会进入候选镜头`,
      x: beat.x + 12 + candidateNodes.length * DETAILED_CANDIDATE_GAP,
      y: beat.y + 220,
      mediaKind: "video" as const,
      candidateFor: beat.id,
      candidateLabel: "解析中",
      isActiveCandidate: false,
    }];
    return [...allCandidateNodes, {
      id: `candidate-node-${beatId}-no-candidate`,
      kind: "candidate" as const,
      title: "未找到匹配画面",
      detail: `${unmatched[0]!.scriptQuote} · ${unmatched[0]!.reason} · 该要求不会创建二次视频分析任务`,
      x: beat.x + 12 + candidateNodes.length * DETAILED_CANDIDATE_GAP,
      y: beat.y + 220,
      mediaKind: "video" as const,
      candidateFor: beat.id,
      candidateLabel: "无候选",
      isActiveCandidate: false,
    }];
  });
  return { nodes: layoutShotGroupNodes([...scriptNodes, ...assetNodes, ...sourceNodes, ...groupNodes, ...beatNodes, ...candidateNodes], expandedGroupId, expandedBeatId) };
}

function layoutCanvasInventoryNodes(nodes: readonly (CanvasNode | null)[]) {
  return nodes.filter((node): node is CanvasNode => Boolean(node));
}

type BackendCanvasData = Readonly<BackendCanvasInput & {
  runId: string | null;
  hasRenderableOutput: boolean;
}>;

function tableTennisProjectionIdentity(projection: TableTennisExecutionProjection | null | undefined) {
  if (!projection) return "none";
  const catalog = projection.catalog
    ? `${projection.catalog.operationId}:${projection.catalog.catalogDigest}:${projection.catalog.directoryDigest}:${projection.catalog.sourceSnapshotDigest}:${projection.catalog.rallyIds.join(",")}`
    : "none";
  const selection = projection.selection
    ? `${projection.selection.operationId}:${projection.selection.catalogOperationId}:${projection.selection.selectionDigest}:${projection.selection.rallyIds.join(",")}`
    : "none";
  const output = ([projection.lineages.recommended, projection.lineages.userSelected] as const)
    .map((lineage) => lineage
      ? `${lineage.lineage}:${lineage.timelineOperationId || ""}:${lineage.renderOperationId || ""}:${lineage.timelineRevisionId || ""}:${lineage.renderJobId || ""}:${lineage.catalogOperationId}:${lineage.catalogDigest}:${lineage.directoryDigest}:${lineage.sourceSnapshotDigest}:${lineage.selectionDigest || ""}:${lineage.rallyIds.join(",")}`
      : "none")
    .join("|");
  return `${catalog}|${selection}|${output}`;
}

/** Keep the order chosen by the user without ever sorting or inventing ids. */
export function moveRallySelection(
  current: readonly string[],
  rallyId: string,
  direction: -1 | 1,
) {
  const index = current.indexOf(rallyId);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return [...current];
  const next = [...current];
  [next[index], next[nextIndex]] = [next[nextIndex]!, next[index]!];
  return next;
}

/**
 * Keep a continuation on the Execution's admitted Skill identity.  The
 * browser sends the neutral Auto id; the server/runtime then recovers the
 * exact persisted binding (including route provenance) from the Execution
 * snapshot. Sending a freshly resolved concrete id can differ in
 * `routeSource` and make an otherwise valid continuation fail admission.
 */
export function rallySelectionContinuationSkillId(
  binding?: Readonly<{ id?: string | null; routeSource?: "user_selected" | "model_inferred" | null }> | null,
) {
  // A model-inferred binding is server-owned.  Sending the concrete id from
  // the browser would turn a continuation into a fresh user-selected route
  // and can fail Execution admission when the persisted route provenance is
  // still `model_inferred`.  Keep that path on Auto so the server recovers
  // the exact binding.  Explicit/user-selected and legacy concrete bindings
  // may safely carry the Skill id for the continuation.
  if (binding?.id === "table-tennis-rally" && binding.routeSource === "model_inferred") return AUTO_EDITING_SKILL_ID;
  if (binding?.id) return binding.id;
  return AUTO_EDITING_SKILL_ID;
}

/**
 * Keep the picker request explicit enough for the active-editing effect-scope
 * gate while leaving the actual operation/input validation to the Harness.
 */
export function buildRallySelectionMessage(rallyIds: readonly string[]) {
  return `请确认并记录这次用户选择：使用当前已加载的官方 table-tennis-rally Skill 调用 editing_select_rallies，只提交以下按用户顺序排列的 rallyIds：${JSON.stringify([...rallyIds])}。不要调用其他选择接口，不要直接写入数据库，也不要重新排序。`;
}

type CandidateFilmstripLoad = Readonly<{
  value: SourceMediaFilmstrip | null;
  loading: boolean;
}>;

type SelectorCandidatePreview = Readonly<{
  edge: NonNullable<BackendCanvasInput["candidateEdges"]>[number];
  span?: VisualInventorySpan;
  rank: number;
}>;

type PendingAssetUpload = Readonly<{
  id: string;
  fileName: string;
  referenceUrl: string;
  suggestion: AssetFilenameSuggestion;
  recognition: AssetRecognitionSuggestion | null;
}>;

type AssetUploadFailure = Readonly<{
  fileName: string;
  reason: string;
}>;

type PendingAssetUploadBatch = Readonly<{
  uploads: readonly PendingAssetUpload[];
  failures: readonly AssetUploadFailure[];
}>;

type AssetUploadDraft = Readonly<{
  upload: PendingAssetUpload;
  included: boolean;
  name: string;
  kind: string;
  aliases: string;
  targetMode: "existing" | "new";
  assetSourceIds: readonly string[];
  persistedProfile: AssetProfileSummary | null;
  status: "ready" | "saving" | "saved" | "failed";
  error: string | null;
}>;

const SUPPORTED_ASSET_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const SUPPORTED_ASSET_IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp"]);

function confirmedAssetVisualMemory(input: Readonly<{ suggestion: AssetRecognitionSuggestion; name: string; kind: string; aliases: readonly string[] }>) {
  return {
    version: "asset-visual-memory-v1" as const,
    source: "multimodal_model" as const,
    status: "user_confirmed" as const,
    kind: input.kind.trim() || input.suggestion.suggestedKind,
    canonicalName: input.name.trim() || input.suggestion.suggestedName,
    aliases: [...input.aliases],
    description: input.suggestion.description,
    distinguishingFeatures: [...input.suggestion.distinguishingFeatures],
    visualCues: [...input.suggestion.visualCues],
    confidence: input.suggestion.confidence,
    model: input.suggestion.model,
    promptVersion: input.suggestion.promptVersion,
    referenceContentSha256: input.suggestion.referenceContentSha256,
    inputHash: input.suggestion.inputHash,
    responseSha256: input.suggestion.responseSha256,
  };
}

export function supportedAssetImageFiles<T extends { name: string; type: string }>(files: Iterable<T>) {
  return [...files].filter((file) => {
    const type = file.type.toLocaleLowerCase();
    if (SUPPORTED_ASSET_IMAGE_TYPES.has(type)) return true;
    if (type && type !== "application/octet-stream") return false;
    const extension = file.name.split(".").at(-1)?.toLocaleLowerCase() || "";
    return SUPPORTED_ASSET_IMAGE_EXTENSIONS.has(extension);
  });
}

export async function settleAssetUploads<T extends { name: string }, R>(
  files: readonly T[],
  task: (file: T, index: number) => Promise<R>,
) {
  const outcomes = await runBoundedTasks(files, 4, task);
  return outcomes.map((outcome, index) => outcome.status === "fulfilled"
    ? { upload: outcome.value as R, failure: null }
    : {
      upload: null,
      failure: {
        fileName: files[index]!.name,
        reason: outcome.reason instanceof Error ? outcome.reason.message : "请稍后重试",
      },
    });
}

export function supportedMediaFiles<T extends { name: string; type: string }>(files: Iterable<T>) {
  return filterSupportedMediaFiles(files);
}

export function supportedScriptFiles<T extends { name: string; type: string }>(files: Iterable<T>) {
  return [...files].filter((file) => {
    const extension = file.name.split(".").at(-1)?.toLocaleLowerCase() || "";
    if (extension === "txt" || extension === "md" || extension === "markdown" || extension === "docx") return true;
    const hasExtension = file.name.includes(".") && !file.name.endsWith(".");
    return !hasExtension && (file.type === "text/plain" || file.type === "text/markdown");
  });
}

export function backendCanvasDataFromWorkflow(workflow: AutoCutWorkflowRenderProps, sourceLibrary: AutoVideoSourceLibrary | null, assetProfiles: readonly AssetProfileSummary[] = []): BackendCanvasData | null {
  const storySpec = workflow.scriptCompilation?.status === "ready" ? workflow.scriptCompilation.storySpec : null;
  const run = workflow.autoCutRun;
  const tableTennis = workflow.agentExecution?.tableTennis || null;
  const runMatchesStory = Boolean(run && storySpec && run.storySpecId === storySpec.id);
  // Keep clip-center uploads visible even before they are selected so pending
  // indexing stays observable; the right-side selection still determines what
  // a run may consume.
  const sources = workflow.sources;
  // A current Run may only expose its own immutable revision. Historical
  // revisions must never be rendered as if they belonged to this Run.
  const matchingAssembly = storySpec && workflow.assembly?.storySpecId === storySpec.id ? workflow.assembly : null;
  const assembly = matchingAssembly
    ? selectWorkspaceAssembly([matchingAssembly], runMatchesStory ? run : null, storySpec?.id) || null
    : null;
  const scriptText = typeof workflow.scriptText === "string" ? workflow.scriptText : "";
  const hasOfficialTableTennisOutput = Boolean(
    tableTennis?.lineages.recommended?.renderJobId
    || tableTennis?.lineages.userSelected?.renderJobId,
  );
  if (!sources.length && !scriptText.trim() && !assetProfiles.length && !tableTennis) return null;
  return {
    runId: runMatchesStory ? run?.id || null : null,
    hasRenderableOutput: workflow.renderJob?.status === "succeeded" || hasOfficialTableTennisOutput,
    sources,
    selectedSourceIds: workflow.selectedSourceIds,
    scripts: workflow.scripts,
    selectedScriptId: workflow.scriptCompilation?.script?.id || null,
    scriptText,
    scriptStatus: workflow.scriptCompilation ? workflow.scriptCompilation.status : scriptText.trim() ? "draft" : undefined,
    assetProfiles,
    runStage: runMatchesStory ? run?.currentStage || null : null,
    runStatus: runMatchesStory ? run?.status || null : null,
    candidateSelectionApproved: runMatchesStory ? run?.candidateSelectionApproved : undefined,
    assemblyRevisionId: runMatchesStory ? run?.assemblyRevisionId || null : null,
    renderJobId: runMatchesStory ? run?.renderJobId || null : null,
    agentExecutionId: workflow.agentExecution?.id || null,
    tableTennis,
    storySpec,
    assembly,
    candidateEdges: runMatchesStory ? run?.secondPassSelection?.candidateEdges || [] : [],
    unmatchedRequirements: runMatchesStory ? run?.secondPassUnmatchedRequirements || [] : [],
    visualSpans: workflow.visualSpans,
    sourceLibrary,
  };
}

function CanvasWorkflowBridge({ workflow, sourceLibrary, assetProfiles, onChange, onUploadCommitted }: { workflow: AutoCutWorkflowRenderProps; sourceLibrary: AutoVideoSourceLibrary | null; assetProfiles: readonly AssetProfileSummary[]; onChange: (data: BackendCanvasData | null) => void; onUploadCommitted: (uploads: AutoCutWorkflowRenderProps["uploadBatch"]) => void }) {
  const sourceKey = workflow.sources.map((source) => `${source.id}:${source.originalName}:${source.readabilityStatus}:${source.frameIndexStatus}:${source.technicalIndexStatus || ""}:${(source.analysisProxyJobs || []).map((job) => `${job.id}:${job.status}`).join(",")}`).join("|");
  const selectedSourceKey = workflow.selectedSourceIds.join(",");
  const storyKey = workflow.scriptCompilation?.storySpec ? `${workflow.scriptCompilation.storySpec.id}:${workflow.scriptCompilation.storySpec.beats.map((beat) => `${beat.id}:${beat.ordinal}:${beat.scriptQuote}:${beat.requirements.map((requirement) => requirement.scriptQuote).join(";")}:${beat.queryPack?.sequence?.groupId || ""}:${beat.queryPack?.sequence?.index ?? ""}:${beat.queryPack?.sequence?.count ?? ""}:${beat.queryPack?.groupContext?.scriptQuote || ""}`).join("|")}` : "";
  // A compiler result may legitimately stop at needs_clarification or invalid
  // without producing a StorySpec. Include that state in the bridge identity;
  // otherwise the canvas keeps rendering the preceding draft forever and tells
  // the user that parsing has not started even though the compiler replied.
  const scriptStateKey = workflow.scriptCompilation
    ? `${workflow.scriptCompilation.script.id}:${workflow.scriptCompilation.status}:${workflow.scriptCompilation.script.confirmedAt || ""}:${workflow.scriptCompilation.questions.map((question) => question.question).join("|")}`
    : "no-script-compilation";
  const runKey = workflow.autoCutRun ? `${workflow.autoCutRun.id}:${workflow.autoCutRun.status}:${workflow.autoCutRun.currentStage}:${workflow.autoCutRun.storySpecId}:${workflow.autoCutRun.assemblyRevisionId || ""}:${workflow.autoCutRun.candidateSelectionApproved ? "approved" : "pending"}:${workflow.autoCutRun.renderJobId || ""}:${workflow.autoCutRun.sourceMediaIds.join(",")}:${workflow.autoCutRun.secondPassSelection?.selectedSourceMediaIds.join(",") || ""}:${workflow.autoCutRun.secondPassSelection?.candidateEdges.map((edge) => `${edge.requirementId}:${edge.visualInventorySpanId}:${edge.sourceMediaId}`).join("|") || ""}:${workflow.autoCutRun.secondPassUnmatchedRequirements.map((item) => `${item.requirementId}:${item.reason}`).join("|")}` : "";
  const assemblyKey = workflow.assembly ? `${workflow.assembly.id}:${workflow.assembly.status}:${workflow.assembly.candidates.map((candidate) => `${candidate.candidateId}:${candidate.beatId}:${candidate.rank}:${candidate.score}:${candidate.finalDecision || ""}:${candidate.evidenceSpanId || ""}`).join("|")}:${workflow.assembly.selections.map((selection) => `${selection.beatId}:${selection.candidateId || ""}`).join("|")}` : "";
  const visualKey = workflow.visualSpans.map((span) => `${span.id}:${span.description}:${span.scene}`).join("|");
  const sourceLibraryKey = sourceLibrary ? [...sourceLibrary.images, ...sourceLibrary.videos].map((item) => `${item.id}:${item.title}:${item.url}:${item.thumbnailUrl || ""}`).join("|") : "";
  const assetProfilesKey = assetProfiles.map((profile) => `${profile.id}:${profile.name}:${profile.status}:${profile.referenceUrls.join(",")}:${profile.links.map((link) => `${link.sourceMediaId}:${link.status}`).join(",")}`).join("|");
  const renderKey = workflow.renderJob ? `${workflow.renderJob.id}:${workflow.renderJob.status}` : "no-render";
  const executionKey = workflow.agentExecution
    ? `${workflow.agentExecution.id}:${workflow.agentExecution.status}:${workflow.agentExecution.latestSuccessfulRender?.renderJobId || ""}:${(workflow.agentExecution.successfulRenders || []).map((render) => `${render.renderJobId}:${render.timelineRevisionId}`).join(",")}:${tableTennisProjectionIdentity(workflow.agentExecution.tableTennis)}`
    : "no-execution";
  const committedUploadKey = workflow.uploadBatch
    .filter((item) => Boolean(item.sourceMediaId) && (item.status === "succeeded" || item.status === "deduplicated"))
    .map((item) => `${item.sourceMediaId}:${item.fileName}`)
    .join("|");
  const data = useMemo(() => backendCanvasDataFromWorkflow(workflow, sourceLibrary, assetProfiles), [assetProfilesKey, assemblyKey, executionKey, renderKey, runKey, scriptStateKey, selectedSourceKey, sourceKey, sourceLibraryKey, storyKey, visualKey, workflow.scriptText]);
  useEffect(() => onChange(data), [data, onChange]);
  useEffect(() => {
    onUploadCommitted(workflow.uploadBatch);
  }, [committedUploadKey, onUploadCommitted, workflow.uploadBatch]);
  return null;
}

export function AutoVideoCanvasWorkspace({ projectId, onOpenManual, onTimelineRevisionChange, sidePanelMode, onSidePanelModeChange }: { projectId: string; onOpenManual?: (timelineRevisionId: string) => void; onTimelineRevisionChange?: (timelineRevisionId: string) => void; sidePanelMode: AutoVideoSidePanelMode; onSidePanelModeChange: (mode: AutoVideoSidePanelMode) => void }) {
  const go = useMoyag((state) => state.go);
  const userId = useAuth((state) => state.user?.id || "anonymous");
  const authLoading = useAuth((state) => state.loading);
  const [nodes, setNodes] = useState<CanvasNode[]>([]);
  const nodesRef = useRef<CanvasNode[]>([]);
  const nodePositionsRef = useRef<CanvasPositionMap>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toolMode, setToolMode] = useState<"pan" | "select">("pan");
  const [selectedNodeIds, setSelectedNodeIds] = useState<Set<string>>(() => new Set());
  const [selectionBox, setSelectionBox] = useState<{ startX: number; startY: number; currentX: number; currentY: number } | null>(null);
  const [previewNode, setPreviewNode] = useState<CanvasNode | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<CanvasNode[]>([]);
  const [arrangeUndo, setArrangeUndo] = useState<CanvasPositionMap | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<AutoVideoConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState("main");
  // Hydration is asynchronous. Keep an explicit committed key so the
  // persistence effects cannot write the previous account/project's messages
  // into the newly selected scope during the render in between.
  const [chatHydratedKey, setChatHydratedKey] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const conversationDraftsRef = useRef<Record<string, string>>({});
  const [chatSending, setChatSending] = useState(false);
  const [chatElapsedMs, setChatElapsedMs] = useState(0);
  const [selectedEditingSkill, setSelectedEditingSkill] = useState<EditingSkillOption | null>(null);
  const [studioVideoBrief, setStudioVideoBrief] = useState<{ messageId: string; text: string } | null>(null);
  const [studioProduct, setStudioProduct] = useState<StudioProductPreview | null>(null);
  const [studioOutputs, setStudioOutputs] = useState<StudioVideoOutput[]>([]);
  const [focusedStudioOutput, setFocusedStudioOutput] = useState<StudioVideoOutput | null>(null);
  const [studioRevisionBatch, setStudioRevisionBatch] = useState<AutoVideoBatch | null>(null);
  const activeStudioVideoMode = studioVideoSkillMode(selectedEditingSkill?.id);
  const [batchCutOpen, setBatchCutOpen] = useState(false);
  const [batchCutPreview, setBatchCutPreview] = useState<{ id: string; proposal: NonNullable<BatchCutChatReply["proposal"]> } | null>(null);
  const batchCutOpenerRef = useRef<HTMLElement | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [raisedCanvasNodeId, setRaisedCanvasNodeId] = useState<string | null>(null);
  const [externalDropActive, setExternalDropActive] = useState(false);
  const [hiddenCanvasNodeIds, setHiddenCanvasNodeIds] = useState<Set<string>>(() => new Set());
  const [expandedShotGroupIds, setExpandedShotGroupIds] = useState<Set<string>>(() => new Set());
  const [expandedBeatIds, setExpandedBeatIds] = useState<Set<string>>(() => new Set());
  const [isConnectMode, setIsConnectMode] = useState(false);
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null);
  const [manualLinks, setManualLinks] = useState<CanvasLink[]>([]);
  const [sourceLibrary, setSourceLibrary] = useState<AutoVideoSourceLibrary | null>(null);
  const [sourceLibraryError, setSourceLibraryError] = useState<string | null>(null);
  const [sourceLibraryRefreshKey, setSourceLibraryRefreshKey] = useState(0);
  const reconciledUploadSourceIdsRef = useRef(new Set<string>());
  const [accountAssetsOpen, setAccountAssetsOpen] = useState(false);
  const [accountAssetVideos, setAccountAssetVideos] = useState<AccountGeneratedVideo[]>([]);
  const [accountAssetsLoading, setAccountAssetsLoading] = useState(false);
  const [accountAssetsError, setAccountAssetsError] = useState<string | null>(null);
  const [selectedAccountAssetIds, setSelectedAccountAssetIds] = useState<Set<string>>(() => new Set());
  const [accountAssetsAdopting, setAccountAssetsAdopting] = useState(false);
  const [accountAssetDeleteTarget, setAccountAssetDeleteTarget] = useState<AccountGeneratedVideo | null>(null);
  const [accountAssetDeleting, setAccountAssetDeleting] = useState(false);
  const [finalCutDeleteTarget, setFinalCutDeleteTarget] = useState<{
    renderJobId: string | null;
    cardKey: string;
    title: string;
  } | null>(null);
  const [finalCutDeletingId, setFinalCutDeletingId] = useState<string | null>(null);
  const [hiddenFinalCutCardKeys, setHiddenFinalCutCardKeys] = useState<Set<string>>(() => new Set());
  const [hiddenFinalCutHydratedKey, setHiddenFinalCutHydratedKey] = useState("");
  const accountAssetVideoGroups = useMemo(() => groupAccountVideosByDate(accountAssetVideos), [accountAssetVideos]);
  const [assetProfiles, setAssetProfiles] = useState<readonly AssetProfileSummary[]>([]);
  const [backendCanvasData, setBackendCanvasData] = useState<BackendCanvasData | null>(null);
  const [legacyRecommendation, setLegacyRecommendation] = useState<{scope: string; jobId: string} | null>(null);
  const legacyRecommendationScope = `${userId}:${projectId}:${backendCanvasData?.runId || "none"}`;
  useEffect(() => {
    const key = `moyag:canvas-recommendation:${legacyRecommendationScope}`;
    if (!backendCanvasData?.runId || backendCanvasData.agentExecutionId) return;
    const current = backendCanvasData.runStatus === "awaiting_user_selection" && backendCanvasData.hasRenderableOutput ? backendCanvasData.renderJobId : null;
    let saved = current;
    try {
      saved ||= window.localStorage.getItem(key);
      if (current) window.localStorage.setItem(key, current);
    } catch { /* Browser storage is optional; the in-memory pointer remains valid. */ }
    const jobId = saved;
    queueMicrotask(() => setLegacyRecommendation(previous => jobId
      ? {scope: legacyRecommendationScope, jobId}
      : previous?.scope === legacyRecommendationScope ? previous : null));
  }, [legacyRecommendationScope, backendCanvasData?.runId, backendCanvasData?.agentExecutionId, backendCanvasData?.runStatus, backendCanvasData?.hasRenderableOutput, backendCanvasData?.renderJobId]);

  const [candidateFilmstripState, setCandidateFilmstripState] = useState<{
    projectId: string;
    items: Record<string, CandidateFilmstripLoad>;
  }>(() => ({ projectId, items: {} }));
  const candidateFilmstrips = candidateFilmstripState.projectId === projectId
    ? candidateFilmstripState.items
    : {};
  const scriptInputRef = useRef<HTMLInputElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  const chatSendingRef = useRef(false);
  const canvasViewportRef = useRef<HTMLDivElement>(null);
  const gestureRef = useRef<CanvasGesture | null>(null);
  const pendingNodeClick = useRef<{ id: string; x: number; y: number; at: number; timer: number } | null>(null);
  const loadedProjectRef = useRef<string | null>(null);
  const fittedProjectRef = useRef<string | null>(null);
  const hasUserPositionedCanvasRef = useRef(false);
  const workflowRef = useRef<AutoCutWorkflowRenderProps | null>(null);
  const candidateFilmstripRequestsRef = useRef(new Set<string>());
  const candidateFilmstripProjectRef = useRef(projectId);
  const [viewport, setViewport] = useState(FIT_VIEWPORT);
  const sourceReviewViewportRef = useRef<typeof FIT_VIEWPORT | null>(null);
  const viewportFrameRef = useRef<number | null>(null);
  const outputHighlightTimerRef = useRef<number | null>(null);
  const [locatedOutputJobId, setLocatedOutputJobId] = useState<string | null>(null);
  const stopViewportMotion = useCallback(() => {
    if (viewportFrameRef.current !== null) window.cancelAnimationFrame(viewportFrameRef.current);
    viewportFrameRef.current = null;
  }, []);
  useEffect(() => () => {
    stopViewportMotion();
    if (outputHighlightTimerRef.current !== null) window.clearTimeout(outputHighlightTimerRef.current);
  }, [projectId, stopViewportMotion]);
  const moveViewport = (target: typeof FIT_VIEWPORT) => {
    stopViewportMotion();
    const origin = viewport;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || (origin.x === target.x && origin.y === target.y && origin.scale === target.scale)) {
      setViewport(target);
      return;
    }
    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / 220));
      const t = 1 - (1 - progress) ** 3;
      setViewport(progress === 1 ? target : {
        x: origin.x + (target.x - origin.x) * t,
        y: origin.y + (target.y - origin.y) * t,
        scale: origin.scale + (target.scale - origin.scale) * t,
      });
      viewportFrameRef.current = progress < 1 ? window.requestAnimationFrame(tick) : null;
    };
    viewportFrameRef.current = window.requestAnimationFrame(tick);
  };
  const focusStudioOutput = (output: StudioVideoOutput | null) => {
    if (!output) {
      setFocusedStudioOutput(null);
      return;
    }
    const index = studioOutputs.findIndex((item) => item.id === output.id);
    const el = canvasViewportRef.current;
    if (index < 0 || !el) return;
    setFocusedStudioOutput(output);
    hasUserPositionedCanvasRef.current = true;
    const scale = Math.min(1, el.clientWidth / 410, el.clientHeight / 340);
    moveViewport({ x: el.clientWidth / 2 - (224 + index * 350) * scale, y: el.clientHeight / 2 - (studioOutputY + 112) * scale, scale });
  };
  const [pendingAssetUploadBatch, setPendingAssetUploadBatch] = useState<PendingAssetUploadBatch | null>(null);
  const [assetUploadBusy, setAssetUploadBusy] = useState(false);
  const [assetProfilesRefreshKey, setAssetProfilesRefreshKey] = useState(0);
  const [canvasPositionsRevision, setCanvasPositionsRevision] = useState(0);
  const nodePositionsStorageKey = autoVideoNodePositionsStorageKey(projectId, userId);

  const hiddenMaterialsKey = `${nodePositionsStorageKey}:hidden`;
  const layoutScopeRef = useRef<string | null>(null);
  const clearPendingNodeClick = useCallback(() => {
    if (pendingNodeClick.current) window.clearTimeout(pendingNodeClick.current.timer);
    pendingNodeClick.current = null;
  }, []);
  useEffect(() => clearPendingNodeClick, [clearPendingNodeClick]);

  useLayoutEffect(() => {
    if (authLoading) return;
    let positions: CanvasPositionMap = {};
    let hidden = new Set<string>();
    try {
      positions = parseStoredNodePositions(window.localStorage.getItem(nodePositionsStorageKey));
      const stored: unknown = JSON.parse(window.localStorage.getItem(hiddenMaterialsKey) || "[]");
      if (Array.isArray(stored)) hidden = new Set(stored.filter((item): item is string => typeof item === "string"));
    } catch { /* Storage is optional. */ }
    layoutScopeRef.current = nodePositionsStorageKey;
    nodePositionsRef.current = positions;
    setHiddenCanvasNodeIds(hidden);
    setNodes((current) => current.map((node) => {
      const saved = positions[node.id] || (node.kind === "source" && positions[`project-source-video-source-media-${sourceIdentity(node.id)}`]);
      return saved ? { ...node, ...saved } : node;
    }));
    setCanvasPositionsRevision((value) => value + 1);
  }, [authLoading, nodePositionsStorageKey, hiddenMaterialsKey]);

  const saveCanvasPositions = useCallback((positions: CanvasPositionMap) => {
    nodePositionsRef.current = { ...nodePositionsRef.current, ...positions };
    if (layoutScopeRef.current === nodePositionsStorageKey) {
      try {
        window.localStorage.setItem(nodePositionsStorageKey, JSON.stringify(nodePositionsRef.current));
      } catch { /* Position persistence is best effort. */ }
    }
    setCanvasPositionsRevision((value) => value + 1);
  }, [nodePositionsStorageKey]);

  const saveCanvasPosition = useCallback((key: string, position: CanvasPosition) => {
    saveCanvasPositions({ [key]: position });
  }, [saveCanvasPositions]);

  useLayoutEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  // Remember initial placement too, so refresh can safely return a different
  // source order. Never persist transient positions or an upload placeholder.
  useEffect(() => {
    if (layoutScopeRef.current !== nodePositionsStorageKey || gestureRef.current?.kind === "node") return;
    const missing = Object.fromEntries(nodes.flatMap((node) => (
      node.kind === "source" && node.id.startsWith("project-source-") && !nodePositionsRef.current[node.id]
        ? [[node.id, { x: node.x, y: node.y }]] : []
    )));
    if (Object.keys(missing).length) saveCanvasPositions(missing);
  }, [authLoading, nodes, nodePositionsStorageKey, saveCanvasPositions]);

  const updateBackendCanvasData = useCallback((data: BackendCanvasData | null) => {
    setBackendCanvasData(data);
  }, []);

  const reconcileCommittedUploads = useCallback((uploads: AutoCutWorkflowRenderProps["uploadBatch"]) => {
    setNodes((current) => {
      let changed = false;
      const next = current.map((node) => {
        if (node.kind !== "source" || node.previewUrl || node.id.startsWith("source-media-")) return node;
        const upload = uploads.find((item) => item.fileName.replace(/\.[^/.]+$/, "") === node.title);
        if (!upload || upload.status !== "failed" || node.parseStatus === "failed") return node;
        changed = true;
        return { ...node, parseStatus: "failed" as const, detail: "素材上传失败，请在右侧重试" };
      });
      return changed ? next : current;
    });
    const pending = uploads.filter((item) => Boolean(item.sourceMediaId) && (item.status === "succeeded" || item.status === "deduplicated") && !reconciledUploadSourceIdsRef.current.has(item.sourceMediaId!));
    if (!pending.length) return;
    for (const item of pending) reconciledUploadSourceIdsRef.current.add(item.sourceMediaId!);
    // Keep upload completion local to the affected cards. The workflow already
    // republishes source status changes, so reloading the whole source library
    // here makes the canvas churn after every individual file completes.
    setNodes((current) => mergeCommittedUploadNodes(current, pending));
  }, []);

  const [focusCurrentVersion, setFocusCurrentVersion] = useState(true);
  const [chatCollapsed, setChatCollapsed] = useState(false);
  const studioOutputSourceIds = useMemo(() => {
    const names = new Set(studioOutputs.map((output) => output.fileName).filter(Boolean));
    return new Set((backendCanvasData?.sources ?? []).filter((source) =>
      source.origin === "auto_video_variant" && names.has(source.originalName)
    ).map((source) => source.id));
  }, [studioOutputs, backendCanvasData?.sources]);
  const visibleNodes = useMemo(() => nodes.filter((node) => (
    !hiddenCanvasNodeIds.has(node.id) && !(node.uploadPlaceholderId && hiddenCanvasNodeIds.has(node.uploadPlaceholderId))
    && (node.kind !== "source" || !studioOutputSourceIds.has(sourceIdentity(node.id)))
    && isCanvasNodeVisible(node, expandedShotGroupIds, expandedBeatIds)
    && (SHOW_SCRIPT_PLANNING_NODES || !["shot-group", "story-beat", "candidate"].includes(node.kind))
  )), [expandedBeatIds, expandedShotGroupIds, hiddenCanvasNodeIds, nodes, studioOutputSourceIds]);
  const studioOutputY = Math.max(112, ...visibleNodes.map((node) => node.y + canvasNodeSize(node).height + 48));
  const materials = visibleNodes.filter((node) => node.kind === "source" || node.kind === "asset");
  const isNodeSelected = (node: CanvasNode) => selectedNodeIds.has(node.id) || Boolean(node.uploadPlaceholderId && selectedNodeIds.has(node.uploadPlaceholderId));
  const selectedMaterialsForDeletion = materials.filter(isNodeSelected);
  const storyboardGroups = useMemo(() => nodes.filter((node) => node.kind === "shot-group").sort((left, right) => (left.groupOrdinal || 0) - (right.groupOrdinal || 0)), [nodes]);
  const storyboardBeats = useMemo(() => nodes.filter((node) => node.kind === "story-beat").sort((left, right) => (left.sequence || 0) - (right.sequence || 0)), [nodes]);
  const finalCutBasePosition = useMemo(() => {
    if (!SHOW_SCRIPT_PLANNING_NODES) {
      const hasCandidates = Boolean(backendCanvasData?.assembly?.candidates.length || backendCanvasData?.tableTennis?.catalog);
      if (!backendCanvasData?.hasRenderableOutput && !hasCandidates && legacyRecommendation?.scope !== legacyRecommendationScope) return null;
      // Stable initial placement: moving a source must not move either output.
      return { x: 1180, y: 92 };
    }
    const expandedGroups = storyboardGroups.filter((group) => Boolean(group.groupId && expandedShotGroupIds.has(group.groupId)));
    const lastGroup = expandedGroups.at(-1) || storyboardGroups.at(-1);
    if (lastGroup) {
      const expandedBeats = storyboardBeats.filter((beat) => Boolean(beat.groupId && expandedShotGroupIds.has(beat.groupId)));
      const right = expandedGroups.length
        ? Math.max(lastGroup.x + 184, ...nodes.filter((node) => node.kind === "candidate" && node.candidateFor && expandedBeatIds.has(node.candidateFor)).map((node) => node.x + 128))
        : lastGroup.x + 184;
      const y = expandedGroups.length && expandedBeats.length ? expandedBeats.at(-1)!.y + 22 : lastGroup.y + 22;
      return { x: right + 56, y };
    }
    const lastBeat = storyboardBeats.at(-1);
    if (lastBeat) return { x: lastBeat.x + 230, y: lastBeat.y + 22 };
    // A free-form Harness request can author a real TimelineRevision without a
    // legacy StorySpec/Assembly. The successful RenderJob is still a complete
    // user deliverable and must get a player instead of only a text URL.
    if (!backendCanvasData?.hasRenderableOutput) return null;
    // Final-cut cards live in their own fixed lane. Deriving their position
    // from the rightmost source makes every render move whenever a user drags
    // one uploaded material, which incorrectly looks like all videos moved.
    return { x: 1180, y: 92 };
  }, [backendCanvasData?.hasRenderableOutput, backendCanvasData?.assembly, backendCanvasData?.tableTennis, legacyRecommendation, legacyRecommendationScope, expandedBeatIds, expandedShotGroupIds, nodes, storyboardBeats, storyboardGroups]);
  const finalCutPosition = useMemo(() => {
    if (!finalCutBasePosition) return null;
    return nodePositionsRef.current["output:recommended"] ?? finalCutBasePosition;
  }, [canvasPositionsRevision, finalCutBasePosition]);
  const userSelectionState = useMemo(() => canvasUserSelectionState({
    runStatus: backendCanvasData?.runStatus,
    candidateSelectionApproved: backendCanvasData?.candidateSelectionApproved,
    assemblyRevisionId: backendCanvasData?.assemblyRevisionId,
    renderJobId: backendCanvasData?.renderJobId,
    agentExecutionId: backendCanvasData?.agentExecutionId,
  }), [backendCanvasData?.agentExecutionId, backendCanvasData?.assemblyRevisionId, backendCanvasData?.candidateSelectionApproved, backendCanvasData?.renderJobId, backendCanvasData?.runStatus]);
  const officialUserSelectionLineage = backendCanvasData?.tableTennis?.lineages.userSelected || null;
  // Keep the second lineage visible as soon as the server has persisted an
  // ordered rally selection.  A user-selected RenderJob may not exist yet;
  // hiding the node during that interval makes the canvas look as if the
  // recommendation will be overwritten and gives no durable place to show
  // the pending selection/review state.  The projection is server-derived,
  // so a stale or invalid catalog cannot manufacture this placeholder.
  const hasPersistedRallySelection = Boolean(backendCanvasData?.tableTennis?.selection);
  const userSelectionPosition = useMemo<CanvasPosition | null>(() => {
    if (!(userSelectionState.approved || Boolean(officialUserSelectionLineage) || hasPersistedRallySelection) || !finalCutBasePosition) return null;
    return nodePositionsRef.current["output:user-selection"] ?? { x: finalCutBasePosition.x + FINAL_CUT_COLUMN, y: finalCutBasePosition.y };
  }, [canvasPositionsRevision, finalCutBasePosition, hasPersistedRallySelection, officialUserSelectionLineage, userSelectionState.approved]);
  const savedCanvasPositions = useMemo(() => Object.values(nodePositionsRef.current), [canvasPositionsRevision]);
  const canvasWidth = useMemo(() => Math.max(
    1180,
    ...visibleNodes.map((node) => node.x + 250),
    ...savedCanvasPositions.map((position) => position.x + FINAL_CUT_COLUMN),
    finalCutPosition ? finalCutPosition.x + FINAL_CUT_COLUMN : 0,
    userSelectionPosition ? userSelectionPosition.x + FINAL_CUT_COLUMN : 0,
    backendCanvasData?.agentExecutionId && finalCutBasePosition
      ? finalCutBasePosition.x + FINAL_CUT_COLUMN * (userSelectionPosition ? 5 : 4)
      : 0,
  ), [backendCanvasData?.agentExecutionId, finalCutBasePosition, finalCutPosition, savedCanvasPositions, userSelectionPosition, visibleNodes]);
  const canvasHeight = useMemo(() => Math.max(
    760,
    ...visibleNodes.map((node) => node.y + 250),
    ...savedCanvasPositions.map((position) => position.y + FINAL_CUT_BOUNDS_HEIGHT),
    finalCutPosition ? finalCutPosition.y + FINAL_CUT_BOUNDS_HEIGHT + 300 : 0,
    userSelectionPosition ? userSelectionPosition.y + FINAL_CUT_BOUNDS_HEIGHT : 0,
  ), [finalCutPosition, savedCanvasPositions, userSelectionPosition, visibleNodes]);
  const selectedMaterials = useMemo(() => storyboardBeats.map((beat) => nodes.find((node) => node.kind === "candidate" && node.candidateFor === beat.id && node.isActiveCandidate)).filter((node): node is CanvasNode => Boolean(node)), [nodes, storyboardBeats]);
  const measureCanvasFit = useCallback(() => {
    const element = canvasViewportRef.current;
    if (!element) return;
    const generatedPositions = backendCanvasData?.agentExecutionId && finalCutBasePosition
      ? [1, 2, 3].map((slot) => ({
        x: finalCutBasePosition.x + (userSelectionPosition ? slot + 1 : slot) * FINAL_CUT_COLUMN,
        y: finalCutBasePosition.y,
      }))
      : [];
    return fitCanvasToContent(element, visibleNodes, finalCutPosition, expandedShotGroupIds, expandedBeatIds, [...(userSelectionPosition ? [userSelectionPosition] : []), ...generatedPositions]);
  }, [backendCanvasData?.agentExecutionId, expandedBeatIds, expandedShotGroupIds, finalCutBasePosition, finalCutPosition, visibleNodes, userSelectionPosition]);
  const focusStoryboard = useCallback(() => {
    const element = canvasViewportRef.current;
    if (!element) return;
    stopViewportMotion();
    const current = userSelectionPosition || finalCutPosition;
    if (!SHOW_SCRIPT_PLANNING_NODES && current) {
      const bounds = element.getBoundingClientRect();
      const composition = nodePositionsRef.current["selection:composition"] ?? { x: current.x, y: current.y + FINAL_CUT_BOUNDS_HEIGHT + 32 };
      const left = Math.min(current.x, composition.x), top = Math.min(current.y, composition.y);
      const width = Math.max(current.x + FINAL_CUT_WIDTH, composition.x + 656) - left;
      const height = Math.max(current.y + FINAL_CUT_BOUNDS_HEIGHT, composition.y + 300) - top;
      const scale = Math.min(1, (bounds.width - 64) / width, (bounds.height - 160) / height);
      setViewport({scale, x: (bounds.width - width * scale) / 2 - left * scale, y: 86 - top * scale});
    } else setViewport(SHOW_SCRIPT_PLANNING_NODES ? fitStoryboardForReading(element, nodes) : fitCanvasToContent(element, visibleNodes, finalCutPosition, new Set(), new Set()));
  }, [nodes, visibleNodes, finalCutPosition, userSelectionPosition, stopViewportMotion]);
  const focusShotGroup = useCallback((node: CanvasNode) => {
    const element = canvasViewportRef.current;
    if (!element) return;
    const bounds = element.getBoundingClientRect();
    const scale = Math.max(0.62, Math.min(0.8, viewport.scale));
    setViewport({
      scale,
      x: bounds.width * 0.28 - (node.x + canvasNodeSize(node).width / 2) * scale,
      y: bounds.height * 0.2 - (node.y + canvasNodeSize(node).height / 2) * scale,
    });
  }, [viewport.scale]);

  const locateFinalCut = (jobId: string) => {
    setFocusCurrentVersion(false);
    const element = canvasViewportRef.current;
    const card = Array.from(element?.querySelectorAll<HTMLElement>("[data-editing-result-card][data-render-job-id]") ?? [])
      .find((candidate) => candidate.dataset.renderJobId === jobId);
    if (!element || !card) {
      toast.info("这版成片的画布卡片暂不可用");
      return;
    }
    const bounds = element.getBoundingClientRect();
    const cardBounds = card.getBoundingClientRect();
    const centerX = (cardBounds.left - bounds.left + cardBounds.width / 2 - viewport.x) / viewport.scale;
    const centerY = (cardBounds.top - bounds.top + cardBounds.height / 2 - viewport.y) / viewport.scale;
    const scale = Math.min(Math.max(0.78, Math.min(1, viewport.scale)),
      (bounds.width - 32) * viewport.scale / cardBounds.width,
      (bounds.height - 32) * viewport.scale / cardBounds.height);
    if (!Number.isFinite(scale) || scale <= 0) return;
    hasUserPositionedCanvasRef.current = true;
    moveViewport({ scale, x: bounds.width / 2 - centerX * scale, y: bounds.height / 2 - centerY * scale });
    card.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 1023px)").matches) {
      element.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
    setLocatedOutputJobId(jobId);
    if (outputHighlightTimerRef.current !== null) window.clearTimeout(outputHighlightTimerRef.current);
    outputHighlightTimerRef.current = window.setTimeout(() => setLocatedOutputJobId(null), 950);
  };

  useEffect(() => {
    const focusChat = () => window.setTimeout(() => chatInputRef.current?.focus(), 0);
    window.addEventListener("moyag:canvas-new-conversation", focusChat);
    return () => window.removeEventListener("moyag:canvas-new-conversation", focusChat);
  }, []);

  useEffect(() => {
    let cancelled = false;
    candidateFilmstripProjectRef.current = projectId;
    setLocatedOutputJobId(null);
    candidateFilmstripRequestsRef.current.clear();
    // Save a snapshot of pending upload IDs so the library merge preserves
    // canvas nodes for uploads not yet confirmed by the server.
    // Don't clear the ref — otherwise CanvasWorkflowBridge's upload effect
    // re-processes committed items on every subsequent render, triggering
    // unwanted library refreshes that can disrupt the node state.
    const pendingUploadIds = new Set(reconciledUploadSourceIdsRef.current);
    setSourceLibraryError(null);
    void loadProjectSources(projectId)
      .then((library) => {
        if (cancelled) return;
        setSourceLibraryError(null);
        setSourceLibrary((current) => pendingUploadIds.size
          ? mergeAutoVideoSourceLibraries(current, library, pendingUploadIds)
          : library);
        const libraryIds = new Set(library.videos.map((item) => item.id));
        for (const sourceMediaId of pendingUploadIds) {
          if (libraryIds.has(`source-media-${sourceMediaId}`)) reconciledUploadSourceIdsRef.current.delete(sourceMediaId);
        }
        // Always merge library source nodes as a safety net so uploaded
        // cards are preserved even when workflow.sources is stale.
        const sourceNodes = initialCanvasNodesFromLibrary(library);
        loadedProjectRef.current = projectId;
        // Merge with existing nodes so uploaded-but-not-yet-committed cards
        // (temp nodes from addMedia) are not lost when the library refreshes.
        setNodes((current) => mergeProjectVideoNodes(current, sourceNodes, nodePositionsRef.current));
      })
      .catch(() => {
        if (!cancelled) setSourceLibraryError("项目素材暂时无法读取，请刷新重试。项目内容没有被修改。");
      });
    return () => { cancelled = true; };
  }, [projectId, sourceLibraryRefreshKey]);

  useEffect(() => {
    // Do not let the previous project's candidate-review card survive the
    // project switch while the workflow bridge hydrates the new scope.
    setBackendCanvasData(null);
    // Clear the previous project's source nodes immediately. The new
    // clip-center upload inventory loads asynchronously; retaining the old nodes
    // during that gap makes a project switch look like a cross-project leak.
    setNodes([]);
    setRaisedCanvasNodeId(null);
    setManualLinks([]);
    setLinkSourceId(null);
    setSelectedId(null);
  }, [projectId]);

  useEffect(() => {
    setExternalDropActive(false);
  }, [projectId]);

  const candidateFilmstripIds = useMemo(
    () => candidateFilmstripSourceIds(backendCanvasData?.assembly, expandedBeatIds),
    [backendCanvasData?.assembly, expandedBeatIds],
  );
  const candidateFilmstripKey = candidateFilmstripIds.join("|");

  useEffect(() => {
    const requestProjectId = projectId;
    const pendingIds = candidateFilmstripIds.filter((sourceMediaId) => !candidateFilmstripRequestsRef.current.has(sourceMediaId));
    if (!pendingIds.length) return;
    for (const sourceMediaId of pendingIds) candidateFilmstripRequestsRef.current.add(sourceMediaId);
    void runBoundedTasks(pendingIds, 3, async (sourceMediaId) => {
      try {
        const value = await getSourceMediaFilmstrip(projectId, sourceMediaId, { sampleIntervalSeconds: 2, width: 160, height: 90 });
        if (candidateFilmstripProjectRef.current === requestProjectId) {
          setCandidateFilmstripState((current) => ({
            projectId: requestProjectId,
            items: {
              ...(current.projectId === requestProjectId ? current.items : {}),
              [sourceMediaId]: { value, loading: false },
            },
          }));
        }
      } catch (error) {
        candidateFilmstripRequestsRef.current.delete(sourceMediaId);
        if (candidateFilmstripProjectRef.current === requestProjectId) {
          const reason = error instanceof Error ? error.message : "候选帧暂不可用";
          setCandidateFilmstripState((current) => ({
            projectId: requestProjectId,
            items: {
              ...(current.projectId === requestProjectId ? current.items : {}),
              [sourceMediaId]: {
                value: { status: "unavailable", sourceMediaId, reason },
                loading: false,
              },
            },
          }));
        }
      }
    });
  }, [candidateFilmstripKey, candidateFilmstripIds, projectId]);

  useEffect(() => {
    let cancelled = false;
    void listAssetProfiles(projectId)
      .then((profiles) => {
        if (!cancelled) setAssetProfiles(profiles);
      })
      .catch(() => {
        if (!cancelled) setAssetProfiles([]);
      });
    return () => { cancelled = true; };
  }, [assetProfilesRefreshKey, projectId]);

  useEffect(() => {
    if (!backendCanvasData) return;
    const filmstripsBySourceId = Object.fromEntries(Object.entries(candidateFilmstrips).flatMap(([sourceMediaId, state]) => state.value ? [[sourceMediaId, state.value]] : []));
    const next = storyboardNodesFromBackend({ ...backendCanvasData, filmstripsBySourceId });
    loadedProjectRef.current = projectId;
    setNodes((current) => mergeProjectVideoNodes(current, next.nodes, nodePositionsRef.current));
  }, [backendCanvasData, candidateFilmstrips, projectId]);

  useEffect(() => {
    const element = canvasViewportRef.current;
    if (!element || authLoading || !materials.length || loadedProjectRef.current !== projectId || fittedProjectRef.current === projectId) return;
    fittedProjectRef.current = projectId;
    if (!hasUserPositionedCanvasRef.current) {
      setViewport(fitCanvasToContent(element, materials, null, new Set(), new Set()));
    }
  }, [authLoading, materials, projectId]);

  useEffect(() => {
    const viewportElement = canvasViewportRef.current;
    if (!viewportElement) return;
    const onWheel = (event: WheelEvent) => {
      if (window.matchMedia("(max-width: 1023px)").matches || gestureRef.current) return;
      event.preventDefault();
      stopViewportMotion();
      hasUserPositionedCanvasRef.current = true;
      const bounds = viewportElement.getBoundingClientRect();
      const localX = event.clientX - bounds.left;
      const localY = event.clientY - bounds.top;
      setViewport((current) => {
        const scale = Math.max(0.1, Math.min(2.25, current.scale * Math.exp(-event.deltaY * 0.001)));
        const worldX = (localX - current.x) / current.scale;
        const worldY = (localY - current.y) / current.scale;
        return { scale, x: localX - worldX * scale, y: localY - worldY * scale };
      });
    };
    viewportElement.addEventListener("wheel", onWheel, { passive: false });
    return () => viewportElement.removeEventListener("wheel", onWheel);
  }, [stopViewportMotion]);

  const addMedia = (files: FileList | null, position?: { x: number; y: number }) => {
    if (!files?.length) return;
    if (workflowRef.current?.inputSelectionLocked) { toast.info("当前剪辑任务运行中，请在本轮结束后上传"); return; }
    const selectedFiles = Array.from(files);
    const acceptedFiles = supportedMediaFiles(selectedFiles);
    const scriptFiles = supportedScriptFiles(selectedFiles);
    const assetFiles = supportedAssetImageFiles(selectedFiles);
    if (!acceptedFiles.length && !scriptFiles.length && !assetFiles.length) {
      toast.error("请选择视频、音频、脚本或资产图片文件");
      return;
    }
    const workflow = workflowRef.current;
    if (workflow) {
      void (async () => {
        if (scriptFiles.length) {
          await workflow.handleScriptFiles(scriptFiles);
        }
        if (acceptedFiles.length) await workflow.uploadFiles(acceptedFiles);
        if (assetFiles.length) await processAssetFiles(assetFiles);
      })();
    }
    const additions = acceptedFiles.filter((file) => mediaFileKind(file) === "video").map((file): CanvasNode => ({
      id: makeId("source"),
      kind: "source",
      title: file.name.replace(/\.[^/.]+$/, "") || "未命名素材",
      detail: "正在登记 SourceMedia",
      x: 0,
      y: 0,
      mediaKind: "video",
      parseStatus: "unparsed",
    }));
    if (additions.length) setNodes((current) => {
      const next = [...current];
      for (const node of additions) next.push({ ...node, ...nextSourceGridPosition(next, position) });
      return next;
    });
  };

  const selectNode = (node: CanvasNode, event?: { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean }) => {
    if (!isConnectMode && node.kind === "shot-group") {
      if (!node.groupId) return;
      const willExpand = !expandedShotGroupIds.has(node.groupId);
      setExpandedShotGroupIds((current) => toggleCanvasSelection(current, node.groupId!));
      setExpandedBeatIds((current) => {
        const next = new Set(current);
        for (const beat of nodes) if (beat.kind === "story-beat" && beat.groupId === node.groupId) next.delete(beat.id);
        return next;
      });
      if (willExpand) {
        hasUserPositionedCanvasRef.current = true;
        window.requestAnimationFrame(() => focusShotGroup(node));
      }
      setSelectedId(null);
      return;
    }
    if (!isConnectMode && node.kind === "story-beat" && node.groupId && expandedShotGroupIds.has(node.groupId)) {
      const willExpand = !expandedBeatIds.has(node.id);
      setExpandedBeatIds((current) => toggleCanvasSelection(current, node.id));
      setSelectedId(willExpand ? node.id : null);
      return;
    }
    const action = canvasNodeInteractionAction({ connectMode: isConnectMode, linkSourceId, nodeId: node.id });
    if (action === "start-link") {
      setLinkSourceId(node.id);
      setSelectedId(null);
      return;
    }
    if (action === "cancel-link") {
      setLinkSourceId(null);
      setSelectedId(null);
      return;
    }
    if (action === "complete-link") {
      setManualLinks((current) => [
        ...current.filter((link) => !(link.fromId === linkSourceId && link.toId === node.id)),
        { id: `manual-link-${linkSourceId!}-${node.id}`, fromId: linkSourceId!, toId: node.id, kind: "manual" },
      ]);
      setLinkSourceId(null);
      setSelectedId(null);
      return;
    }
    // Multi-select support: Ctrl/Cmd click toggles selection, plain click selects just this node
    if (event && (event.ctrlKey || event.metaKey || event.shiftKey)) {
      setSelectedNodeIds((current) => {
        const next = new Set(current);
        if (next.has(node.id)) next.delete(node.id); else next.add(node.id);
        return next;
      });
      setSelectedId(null);
      return;
    }
    setSelectedNodeIds(new Set([node.id]));
    setSelectedId(node.kind === "source" ? null : node.id);
  };

  const handleScriptFile = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files || [])];
    event.target.value = "";
    if (!files.length) return;
    void workflowRef.current?.handleScriptFiles(files);
  };

  const processAssetFiles = async (selectedFiles: File[]) => {
    if (!selectedFiles.length) return;
    const files = supportedAssetImageFiles(selectedFiles);
    if (!files.length) {
      toast.error("资产请上传图片文件", { description: "支持 PNG、JPG、WebP。" });
      return;
    }
    if (files.length !== selectedFiles.length) {
      toast.warning("已跳过不支持的资产文件", { description: "仅会识别 PNG、JPG、WebP 图片。" });
    }
    setAssetUploadBusy(true);
    try {
      const results = await settleAssetUploads(files, async (file, index) => {
        const referenceUrl = await uploadAssetReference(file);
        const suggestion = await suggestAssetFromFilename(projectId, file.name);
        return { id: `${makeId("asset-upload")}-${index}`, fileName: file.name, referenceUrl, suggestion };
      });
      const uploads = results.flatMap((result) => result.upload ? [result.upload] : []);
      const failures = results.flatMap((result) => result.failure ? [result.failure] : []);
      if (!uploads.length) {
        toast.error("资产识别失败", { description: failures[0]?.reason || "请稍后重试" });
        return;
      }
      let enrichedUploads = uploads.map((upload) => ({ ...upload, recognition: null as AssetRecognitionSuggestion | null }));
      try {
        const recognitions = await recognizeAssetReferences(projectId, enrichedUploads.map((upload) => ({ id: upload.id, fileName: upload.fileName, sourceUrl: upload.referenceUrl })));
        const recognitionById = new Map(recognitions.map((recognition) => [recognition.id, recognition]));
        enrichedUploads = enrichedUploads.map((upload) => ({ ...upload, recognition: recognitionById.get(upload.id) || null }));
        if (recognitions.length) toast.success(`视觉模型已识别 ${recognitions.length} 张资产图`, { description: "请在确认窗口检查并确认识别建议后保存。" });
      } catch (error) {
        toast.warning("视觉模型识别暂不可用", { description: error instanceof Error ? `${error.message}；已保留文件名建议，可继续人工确认。` : "已保留文件名建议，可继续人工确认。" });
      }
      setPendingAssetUploadBatch({ uploads: enrichedUploads, failures });
      if (failures.length) {
        toast.warning(`${failures.length} 张资产图未能准备完成`, { description: "其余图片可先在确认窗口中继续处理。" });
      }
    } finally {
      setAssetUploadBusy(false);
    }
  };

  const handleMediaFile = (event: ChangeEvent<HTMLInputElement>) => {
    addMedia(event.target.files);
    event.target.value = "";
  };

  const openAccountAssetDialog = async () => {
    setAccountAssetsOpen(true);
    setSelectedAccountAssetIds(new Set());
    setAccountAssetsLoading(true);
    setAccountAssetsError(null);
    try {
      setAccountAssetVideos(await listAccountGeneratedVideos());
    } catch (error) {
      setAccountAssetsError(error instanceof Error ? error.message : "账号视频读取失败");
    } finally {
      setAccountAssetsLoading(false);
    }
  };

  const toggleAccountAssetSelection = (videoId: string) => {
    setSelectedAccountAssetIds((current) => {
      const next = new Set(current);
      if (next.has(videoId)) next.delete(videoId);
      else next.add(videoId);
      return next;
    });
  };

  const adoptSelectedAccountAssets = async () => {
    const selected = accountAssetVideos.filter((video) => selectedAccountAssetIds.has(video.id));
    if (!selected.length) return;
    setAccountAssetsAdopting(true);
    const failures: string[] = [];
    let succeeded = 0;
    try {
      for (const video of selected) {
        try {
          await adoptAccountGeneratedVideo(projectId, video.id);
          succeeded += 1;
        } catch (error) {
          failures.push(`${video.title}: ${error instanceof Error ? error.message : "导入失败"}`);
        }
      }
      if (succeeded) {
        setAccountAssetsOpen(false);
        setSelectedAccountAssetIds(new Set());
        setSourceLibraryRefreshKey((current) => current + 1);
        await workflowRef.current?.refreshButton();
      }
      if (failures.length) toast.error(`${failures.length} 个视频导入失败`, { description: failures.slice(0, 3).join("；") });
    } finally {
      setAccountAssetsAdopting(false);
    }
  };

  const closeAccountAssetDialog = () => {
    if (accountAssetsAdopting || accountAssetDeleting) return;
    setAccountAssetsOpen(false);
    setSelectedAccountAssetIds(new Set());
  };

  const deleteSelectedAccountAsset = async () => {
    const target = accountAssetDeleteTarget;
    if (!target || accountAssetDeleting) return;
    setAccountAssetDeleting(true);
    try {
      await deleteAccountGeneratedVideo(target.id);
      setAccountAssetVideos((current) => current.filter((video) => video.id !== target.id));
      setSelectedAccountAssetIds((current) => {
        const next = new Set(current);
        next.delete(target.id);
        return next;
      });
      setAccountAssetDeleteTarget(null);
      setSourceLibraryRefreshKey((current) => current + 1);
      void workflowRef.current?.refreshButton().catch(() => undefined);
      toast.success("生成视频已永久删除", {
        description: "只删除源视频及其同项目产物；其他项目已导入的独立副本不受影响。",
      });
    } catch (error) {
      toast.error("视频删除失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setAccountAssetDeleting(false);
    }
  };

  const deleteFinalCutOutput = async () => {
    const target = finalCutDeleteTarget;
    if (!target || finalCutDeletingId) return;
    const deletingId = target.renderJobId || target.cardKey;
    setFinalCutDeletingId(deletingId);
    try {
      if (target.renderJobId) await deleteAccountGeneratedVideo(`render_job:${target.renderJobId}`);
      setHiddenFinalCutCardKeys((current) => new Set(current).add(target.cardKey));
      if (target.renderJobId && workflowRef.current?.renderJob?.id === target.renderJobId) {
        workflowRef.current.setOutputReadyJobId(null);
        workflowRef.current.setOutputErrorJobId(null);
      }
      setFinalCutDeleteTarget(null);
      toast.success(target.renderJobId ? "自动剪辑成片已永久删除" : "待渲染成片卡片已移除", {
        description: target.renderJobId
          ? "只删除这张成片及其同项目产物；其他项目已导入的独立副本不受影响。"
          : "不会取消自动剪辑任务；后端完成后如需展示成片可重新刷新任务状态。",
      });
    } catch (error) {
      toast.error(target.renderJobId ? "成片删除失败" : "卡片移除失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setFinalCutDeletingId(null);
    }
  };

  const isExternalFileDrag = (event: DragEvent<HTMLDivElement>) => Array.from(event.dataTransfer.types).includes("Files");

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!isExternalFileDrag(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setExternalDropActive(true);
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (!isExternalFileDrag(event)) return;
    event.preventDefault();
    setExternalDropActive(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!isExternalFileDrag(event)) return;
    const relatedTarget = event.relatedTarget;
    if (relatedTarget instanceof Node && event.currentTarget.contains(relatedTarget)) return;
    setExternalDropActive(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setExternalDropActive(false);
    const bounds = event.currentTarget.getBoundingClientRect();
    addMedia(event.dataTransfer.files, {
      x: (event.clientX - bounds.left - viewport.x) / viewport.scale - 82,
      y: (event.clientY - bounds.top - viewport.y) / viewport.scale - 64,
    });
  };

  const handleCanvasNodeMenuAction = async (node: CanvasNode, action: CanvasNodeMenuAction) => {
    const workflow = workflowRef.current;
    if (action === "remove-canvas") {
      setDeleteTargets([node]);
      return;
    }
    if (!workflow) return;
    try {
      if (action === "parse-script") {
        const script = node.scriptId ? workflow.scripts.find((item) => item.script.id === node.scriptId) : null;
        if (script && script.script.id !== workflow.scriptCompilation?.script.id) {
          workflow.selectScript(script);
          toast.message(`已切换到 ${script.script.name || "脚本"}`, { description: "请确认脚本内容后点击解析。" });
          return;
        }
        if (!workflow.canCompileScript) {
          toast.warning("当前没有可解析的脚本", { description: "请先上传脚本或在 AI 对话中补充脚本内容。" });
          return;
        }
        await workflow.compile();
        return;
      }
      if (action === "bind-asset") {
        if (!node.assetProfileId) {
          toast.warning("资产档案尚未就绪", { description: "请先完成资产确认，再绑定素材。" });
          return;
        }
        workflow.setSelectedAssetProfileIds([node.assetProfileId]);
        onSidePanelModeChange("workflow");
        toast.message("已选中资产绑定范围", { description: "请在右侧任务面板确认要绑定的素材。" });
        return;
      }
      const sourceMediaId = node.id.startsWith("project-source-") ? node.id.slice("project-source-".length) : "";
      if (!sourceMediaId) {
        toast.message("素材仍在登记", { description: "稍等片刻，后台登记完成后即可重新解析。" });
        return;
      }
      if (action === "retry-media") {
        const source = workflow.sources.find((item) => item.id === sourceMediaId);
        await retrySourceMediaIndex(projectId, sourceMediaId, {
          prepareAudioIndex: Boolean(source?.audioIndexJobs?.length),
          technicalOnly: Boolean(source?.deferAnalysis && !source.analysisProxyJobs.length),
        });
        await workflow.refreshButton();
        toast.message("已重新提交素材解析");
      }
    } catch (error) {
      toast.error("操作未完成", { description: error instanceof Error ? error.message : "请稍后重试" });
    }
  };

  const updateHiddenMaterials = (next: Set<string>) => {
    setHiddenCanvasNodeIds(next);
    if (layoutScopeRef.current === nodePositionsStorageKey) {
      try { window.localStorage.setItem(hiddenMaterialsKey, JSON.stringify([...next])); } catch { /* Storage is optional. */ }
    }
  };

  const removeCanvasMaterials = () => {
    const removed = new Set(deleteTargets.map((node) => nodesRef.current.find((item) => item.uploadPlaceholderId === node.id)?.id ?? node.id));
    updateHiddenMaterials(new Set([...hiddenCanvasNodeIds, ...removed]));
    setSelectedNodeIds((current) => new Set([...current].filter((id) => !removed.has(id))));
    setSelectedId((current) => current && removed.has(current) ? null : current);
    setDeleteTargets([]);
    toast.message(`已从画布移除 ${deleteTargets.length} 项`, { description: "素材文件、候选镜头与已有成片均已保留。" });
  };

  const setMaterialPositions = (positions: CanvasPositionMap) => {
    const durable = Object.fromEntries(Object.entries(positions).filter(([id]) => !id.startsWith("source-") || id.startsWith("source-media-")));
    if (Object.keys(durable).length) saveCanvasPositions(durable);
    setNodes((current) => current.map((node) => positions[node.id] ? { ...node, ...positions[node.id] } : node));
  };

  const arrangeMaterials = () => {
    if (gestureRef.current) return;
    clearPendingNodeClick();
    const sorted = [...materials].sort((a, b) => a.y - b.y || a.x - b.x);
    const before: CanvasPositionMap = {};
    const after: CanvasPositionMap = {};
    sorted.forEach((node, index) => {
      const point = sourceGridPosition(index);
      if (point.x !== node.x || point.y !== node.y) {
        before[node.id] = { x: node.x, y: node.y };
        after[node.id] = point;
      }
    });
    if (!Object.keys(after).length) { toast.message("素材已排列整齐"); return; }
    setArrangeUndo(before);
    setMaterialPositions(after);
    toast.message("素材已整理", { description: "可在底部工具栏撤销本次整理。" });
  };

  const locateMaterialPoint = ({ x, y }: CanvasPosition, scale = viewport.scale) => {
    const element = canvasViewportRef.current;
    if (!element || gestureRef.current) return;
    hasUserPositionedCanvasRef.current = true;
    moveViewport({ scale, x: element.clientWidth / 2 - x * scale, y: element.clientHeight / 2 - y * scale });
  };

  const showPreview = (node: CanvasNode) => {
    clearPendingNodeClick();
    stopViewportMotion();
    setPreviewNode(node);
  };

  const beginGesture = (event: PointerEvent<HTMLElement>, node?: CanvasNode) => {
    const stage = canvasViewportRef.current;
    if (!stage || event.button !== 0 || !event.isPrimary || gestureRef.current) return;
    const target = event.target instanceof Element ? event.target : null;
    const previewControl = node ? target?.closest<HTMLElement>("[data-source-preview]") : null;
    if (!previewControl && target?.closest("input,textarea,select,a,video[controls],[contenteditable],[data-no-pan]")) return;
    if (target?.closest("button") && !target.closest("[data-canvas-node]")) return;
    stopViewportMotion();
    if (!previewControl) {
      stage.focus({ preventScroll: true });
      event.preventDefault();
    }
    event.stopPropagation();
    const bounds = stage.getBoundingClientRect();
    const start = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    const base = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, viewport, moved: false };
    gestureRef.current = node ? { ...base, kind: "node", mode: toolMode, node, previewOnTap: Boolean(previewControl) }
      : toolMode === "pan" ? { ...base, kind: "pan" } : { ...base, kind: "box", start };
    // Keep a short press on the preview button as a native click. A real
    // drag transfers capture to the stage, so releasing cannot click the button.
    (previewControl || stage).setPointerCapture(event.pointerId);
  };

  const moveGesture = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (!gesture.moved) {
      if (!shouldSuppressCanvasClickForNodeDrag(dx, dy)) return;
      gesture.moved = true;
      if (gesture.kind === "node" && gesture.mode === "pan") setRaisedCanvasNodeId(gesture.node.id);
      if (gesture.kind === "node" && gesture.previewOnTap) event.currentTarget.setPointerCapture(event.pointerId);
    }
    clearPendingNodeClick();
    if (gesture.kind === "pan") {
      hasUserPositionedCanvasRef.current = true;
      setIsPanning(true);
      setViewport({ ...gesture.viewport, x: gesture.viewport.x + dx, y: gesture.viewport.y + dy });
    } else if (gesture.kind === "box") {
      setSelectionBox({ startX: gesture.start.x, startY: gesture.start.y, currentX: gesture.start.x + dx, currentY: gesture.start.y + dy });
    } else if (gesture.mode === "pan") {
      setIsPanning(true);
      const { node, viewport: start } = gesture;
      setNodes((current) => current.map((item) => item.id === node.id || item.uploadPlaceholderId === node.id
        ? { ...item, x: node.x + dx / start.scale, y: node.y + dy / start.scale } : item));
    }
  };

  const endGesture = (event: Pick<PointerEvent, "pointerId" | "clientX" | "clientY" | "shiftKey" | "metaKey" | "ctrlKey">, cancelled = false) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    gestureRef.current = null;
    const stage = canvasViewportRef.current;
    if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    setIsPanning(false);
    setSelectionBox(null);
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    const moved = gesture.moved || shouldSuppressCanvasClickForNodeDrag(dx, dy);
    if (cancelled || moved) clearPendingNodeClick();

    if (gesture.kind === "pan") {
      if (cancelled && gesture.moved) setViewport(gesture.viewport);
      if (!cancelled && moved) {
        hasUserPositionedCanvasRef.current = true;
        setViewport({ ...gesture.viewport, x: gesture.viewport.x + dx, y: gesture.viewport.y + dy });
      }
      return;
    }
    if (gesture.kind === "box") {
      if (cancelled) return;
      const { scale, x, y } = gesture.viewport;
      const left = (gesture.start.x + Math.min(0, dx) - x) / scale;
      const right = (gesture.start.x + Math.max(0, dx) - x) / scale;
      const top = (gesture.start.y + Math.min(0, dy) - y) / scale;
      const bottom = (gesture.start.y + Math.max(0, dy) - y) / scale;
      const found = moved ? visibleNodes.filter((node) => {
        const size = canvasNodeSize(node);
        return node.x < right && node.x + size.width > left && node.y < bottom && node.y + size.height > top;
      }) : [];
      clearPendingNodeClick();
      setSelectedNodeIds((current) => new Set([...(event.shiftKey || event.metaKey || event.ctrlKey ? current : []), ...found.map((node) => node.id)]));
      setSelectedId(null);
      return;
    }

    const { node: startNode, mode } = gesture;
    const node = nodesRef.current.find((item) => item.id === startNode.id || item.uploadPlaceholderId === startNode.id) ?? startNode;
    if (mode === "pan") {
      if (!cancelled && moved) {
        setMaterialPositions({ [node.id]: { x: startNode.x + dx / gesture.viewport.scale, y: startNode.y + dy / gesture.viewport.scale } });
      } else if (cancelled && gesture.moved) {
        setNodes((current) => current.map((item) => (item.id === node.id || item.uploadPlaceholderId === startNode.id) ? { ...item, x: startNode.x, y: startNode.y } : item));
      }
      return;
    }
    if (cancelled || moved || gesture.previewOnTap) return;
    const modifiers = { ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey };
    const canPreview = (node.kind === "source" || node.kind === "candidate") && Boolean(node.playbackUrl || node.previewUrl);
    if (!canPreview || isConnectMode || Object.values(modifiers).some(Boolean)) {
      // A modifier click continues the previous selection, even while its
      // single-click timer is waiting to distinguish a double-click preview.
      const pending = pendingNodeClick.current;
      clearPendingNodeClick();
      if (!isConnectMode && pending && Object.values(modifiers).some(Boolean)) {
        const previousNode = nodesRef.current.find((item) => item.id === pending.id || item.uploadPlaceholderId === pending.id);
        if (previousNode) selectNode(previousNode);
      }
      selectNode(node, modifiers);
      return;
    }
    const pending = pendingNodeClick.current;
    const { clientX: x, clientY: y } = event;
    const at = performance.now();
    if (pending?.id === node.id && at - pending.at <= CANVAS_DOUBLE_CLICK_MS && Math.hypot(x - pending.x, y - pending.y) < 12) {
      showPreview(node);
      return;
    }
    clearPendingNodeClick();
    pendingNodeClick.current = { id: node.id, x, y, at, timer: window.setTimeout(() => {
      pendingNodeClick.current = null;
      selectNode(node);
    }, CANVAS_DOUBLE_CLICK_MS) };
  };

  const endGestureRef = useRef(endGesture);
  useLayoutEffect(() => { endGestureRef.current = endGesture; });
  useEffect(() => {
    // Capture can be lost before pointerup (observed in Chrome). It only
    // changes event routing; cancelling here would roll back a valid drop.
    // Listen above the stage so the release still commits outside its bounds.
    const finish = (event: globalThis.PointerEvent) => endGestureRef.current(event, event.type === "pointercancel");
    const cancelOnBlur = () => {
      const gesture = gestureRef.current;
      if (gesture) endGestureRef.current({ pointerId: gesture.pointerId, clientX: gesture.startX, clientY: gesture.startY, shiftKey: false, metaKey: false, ctrlKey: false }, true);
    };
    window.addEventListener("pointerup", finish, true);
    window.addEventListener("pointercancel", finish, true);
    window.addEventListener("blur", cancelOnBlur);
    return () => {
      window.removeEventListener("pointerup", finish, true);
      window.removeEventListener("pointercancel", finish, true);
      window.removeEventListener("blur", cancelOnBlur);
    };
  }, []);

  const changeToolMode = (mode: "pan" | "select") => {
    if (gestureRef.current || toolMode === mode) return;
    clearPendingNodeClick();
    setToolMode(mode);
    setSelectedNodeIds(new Set());
    setSelectedId(null);
  };

  const handleCanvasDeleteKey = (event: React.KeyboardEvent<HTMLElement>) => {
    if (toolMode !== "select" || !selectedMaterialsForDeletion.length || event.repeat || event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key !== "Delete" && event.key !== "Backspace") return;
    if (event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable],[role=textbox],[role=dialog],[role=alertdialog],video")) return;
    event.preventDefault();
    clearPendingNodeClick();
    setDeleteTargets(selectedMaterialsForDeletion);
  };

  const zoomAt = (clientX: number, clientY: number, nextScale: number) => {
    const bounds = canvasViewportRef.current?.getBoundingClientRect();
    if (!bounds) return;
    hasUserPositionedCanvasRef.current = true;
    setViewport((current) => {
      const scale = Math.max(0.1, Math.min(2.25, nextScale));
      const localX = clientX - bounds.left;
      const localY = clientY - bounds.top;
      const worldX = (localX - current.x) / current.scale;
      const worldY = (localY - current.y) / current.scale;
      return { scale, x: localX - worldX * scale, y: localY - worldY * scale };
    });
  };

  const zoomFromControl = (factor: number) => {
    const bounds = canvasViewportRef.current?.getBoundingClientRect();
    if (!bounds || gestureRef.current) return;
    stopViewportMotion();
    zoomAt(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, viewport.scale * factor);
  };

  useEffect(() => {
    const scope = `${userId}:${projectId}`;
    let restored = new Set<string>();
    if (typeof window !== "undefined") {
      try {
        restored = parseStoredHiddenFinalCutKeys(window.localStorage.getItem(autoVideoHiddenFinalCutStorageKey(projectId, userId)));
      } catch { /* Privacy mode keeps the current-session dismissal only. */ }
    }
    setHiddenFinalCutCardKeys(restored);
    setHiddenFinalCutHydratedKey(scope);
  }, [projectId, userId]);

  useEffect(() => {
    if (typeof window === "undefined" || hiddenFinalCutHydratedKey !== `${userId}:${projectId}`) return;
    const key = autoVideoHiddenFinalCutStorageKey(projectId, userId);
    try {
      if (hiddenFinalCutCardKeys.size) window.localStorage.setItem(key, JSON.stringify([...hiddenFinalCutCardKeys]));
      else window.localStorage.removeItem(key);
    } catch { /* Privacy mode must not block card deletion. */ }
  }, [hiddenFinalCutCardKeys, hiddenFinalCutHydratedKey, projectId, userId]);

  useEffect(() => {
    if (authLoading) return;
    const hydrationKey = `${userId}:${projectId}`;
    // Clear the committed marker before loading the new scope. The marker is
    // restored in a follow-up render after setMessages/setChatInput commit.
    setChatHydratedKey(null);
    let restoredMessages: ChatMessage[] = [];
    let restoredConversations: AutoVideoConversation[] = [];
    let restoredDraft = "";
    let restoredActiveId = "";
    let restoredGenerateSkill: boolean | undefined;
    conversationDraftsRef.current = {};
    if (typeof window !== "undefined") {
      try {
        restoredMessages = parseStoredAutoVideoChat(window.localStorage.getItem(autoVideoChatStorageKey(projectId, userId)));
        restoredConversations = parseStoredAutoVideoConversations(window.localStorage.getItem(autoVideoConversationsStorageKey(projectId, userId)));
        restoredDraft = window.sessionStorage.getItem(autoVideoChatDraftStorageKey(projectId, userId)) || "";
        const saved = JSON.parse(window.sessionStorage.getItem(`${autoVideoChatDraftStorageKey(projectId, userId)}:workspace`) || "null");
        if (saved && typeof saved === "object") {
          restoredActiveId = typeof saved.activeId === "string" ? saved.activeId : "";
          if (typeof saved.generateSkillOpen === "boolean") restoredGenerateSkill = saved.generateSkillOpen;
          if (saved.drafts && typeof saved.drafts === "object") {
            conversationDraftsRef.current = Object.fromEntries(Object.entries(saved.drafts).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
          }
          const v = saved.viewport;
          if (v && (typeof saved.viewportWidth !== "number" || (saved.viewportWidth < 1024) === (window.innerWidth < 1024)) && [v.x, v.y, v.scale].every(Number.isFinite) && v.scale >= 0.1 && v.scale <= 2.25) {
            setViewport({ x: v.x, y: v.y, scale: v.scale });
            hasUserPositionedCanvasRef.current = true;
            fittedProjectRef.current = projectId;
          }
        }
      } catch { /* Privacy mode may deny storage; chat remains usable in memory. */ }
    }
    const initialConversations = restoredConversations.length
      ? restoredConversations
      : [{ id: "main", title: "AI 对话", messages: restoredMessages }];
    setConversations(initialConversations);
    const initial = initialConversations.find((item) => item.id === restoredActiveId) || initialConversations[0];
    setActiveConversationId(initial?.id || "main");
    setMessages(initial?.messages || []);
    const initialMessages = initial?.messages || [];
    const lastStudioRequest = initialMessages.findLast((message) => message.role === "user" && readStudioVideoRequest(message.content));
    const reopenGenerateSkill = restoredGenerateSkill ?? (lastStudioRequest && readStudioVideoRequest(lastStudioRequest.content)?.mode === "generate");
    setSelectedEditingSkill(restoreBatchCutSkill(initialMessages) || (reopenGenerateSkill
      ? { ...STUDIO_VIDEO_SKILLS.generate, sourceKind: "builtin" }
      : null));
    setBatchCutOpen(false);
    setBatchCutPreview(null);
    setChatInput(conversationDraftsRef.current[initial?.id || "main"] ?? restoredDraft);
    setChatSending(false);
    setChatElapsedMs(0);
    chatSendingRef.current = false;
    setChatHydratedKey(hydrationKey);
  }, [authLoading, projectId, userId]);

  useEffect(() => {
    if (typeof window === "undefined" || chatHydratedKey !== userId + ":" + projectId || !conversations.length) return;
    try {
      window.localStorage.setItem(autoVideoConversationsStorageKey(projectId, userId), JSON.stringify(conversations));
    } catch { /* Storage failure must not blank or disable the editor. */ }
  }, [chatHydratedKey, conversations, projectId, userId]);

  useEffect(() => {
    if (typeof window === "undefined" || chatHydratedKey !== `${userId}:${projectId}`) return;
    const key = autoVideoChatStorageKey(projectId, userId);
    const durableMessages = persistableAutoVideoChatMessages(messages).slice(-MAX_STORED_CHAT_MESSAGES);
    try {
      if (!durableMessages.length) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, JSON.stringify(durableMessages));
    } catch { /* Storage failure must not blank or disable the editor. */ }
  }, [chatHydratedKey, messages, projectId, userId]);

  useEffect(() => {
    if (typeof window === "undefined" || chatHydratedKey !== `${userId}:${projectId}`) return;
    const key = autoVideoChatDraftStorageKey(projectId, userId);
    try {
      if (chatInput) window.sessionStorage.setItem(key, chatInput);
      else window.sessionStorage.removeItem(key);
    } catch { /* The textarea remains the source of truth when storage is blocked. */ }
  }, [chatHydratedKey, chatInput, projectId, userId]);

  useEffect(() => {
    if (chatHydratedKey !== `${userId}:${projectId}`) return;
    conversationDraftsRef.current[activeConversationId] = chatInput;
    const drafts = Object.fromEntries(conversations.map((item) => [item.id, conversationDraftsRef.current[item.id] || ""]));
    try {
      window.sessionStorage.setItem(`${autoVideoChatDraftStorageKey(projectId, userId)}:workspace`, JSON.stringify({ activeId: activeConversationId, drafts, generateSkillOpen: activeStudioVideoMode === "generate", viewportWidth: window.innerWidth, viewport: fittedProjectRef.current === projectId || hasUserPositionedCanvasRef.current ? sourceReviewViewportRef.current || viewport : null }));
    } catch { /* Drafts remain available in this mounted workspace. */ }
  }, [activeConversationId, activeStudioVideoMode, chatInput, chatHydratedKey, conversations, projectId, userId, viewport]);

  const appendConversationMessage = (message: ChatMessage) => {
    setMessages((current) => {
      const next = [...current, message];
      setConversations((items) => items.map((item) => item.id === activeConversationId ? { ...item, messages: next } : item));
      return next;
    });
  };

  const handleNewConversation = () => {
    setFocusedStudioOutput(null);
    setStudioRevisionBatch(null);
    setBatchCutOpen(false);
    setBatchCutPreview(null);
    setSelectedEditingSkill(null);
    const next = { id: makeId("conversation"), title: "新对话", messages: [] };
    setConversations((items) => [...items, next].slice(-20));
    setActiveConversationId(next.id);
    setMessages([]);
    setChatInput("");
  };

  const handleSwitchConversation = (conversationId: string) => {
    const target = conversations.find((item) => item.id === conversationId);
    if (!target) return;
    setFocusedStudioOutput(null);
    setStudioRevisionBatch(null);
    setBatchCutOpen(false);
    setBatchCutPreview(null);
    setSelectedEditingSkill(restoreBatchCutSkill(target.messages));
    setActiveConversationId(target.id);
    setMessages(target.messages);
    setChatInput(conversationDraftsRef.current[target.id] || "");
  };

  const handleRenameConversation = (nextTitle?: string) => {
    const current = conversations.find((item) => item.id === activeConversationId);
    const title = nextTitle?.trim();
    if (!title) return;
    setConversations((items) => items.map((item) => item.id === activeConversationId ? { ...item, title: title.slice(0, 40) } : item));
  };

  const handleDeleteConversation = () => {
    setBatchCutOpen(false);
    setBatchCutPreview(null);
    setSelectedEditingSkill(null);
    delete conversationDraftsRef.current[activeConversationId];
    if (conversations.length <= 1) {
      setChatInput("");
      setMessages([]);
      setConversations((items) => items.map((item) => item.id === activeConversationId ? { ...item, title: "AI 对话", messages: [] } : item));
      return;
    }
    const remaining = conversations.filter((item) => item.id !== activeConversationId);
    const next = remaining[0]!;
    setConversations(remaining);
    setActiveConversationId(next.id);
    setMessages(next.messages);
    setSelectedEditingSkill(restoreBatchCutSkill(next.messages));
    setChatInput(conversationDraftsRef.current[next.id] || "");
  };

  const bindRallyCatalogToConversation = (binding: NonNullable<AutoVideoConversation["rallyCatalog"]>) => {
    setConversations((items) => items.map((item) => {
      if (item.id !== activeConversationId) return item;
      const current = item.rallyCatalog;
      if (current
        && current.executionId === binding.executionId
        && current.operationId === binding.operationId
        && current.roundId === binding.roundId) return item;
      return { ...item, rallyCatalog: binding };
    }));
  };

  const openStudioVideoSkill = (mode: keyof typeof STUDIO_VIDEO_SKILLS, brief: typeof studioVideoBrief = null) => {
    setStudioVideoBrief(brief);
    setBatchCutOpen(false);
    setBatchCutPreview(null);
    setSelectedEditingSkill({ ...STUDIO_VIDEO_SKILLS[mode], sourceKind: "builtin" });
    setChatCollapsed(false);
    onSidePanelModeChange("agent");
    requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>("[data-studio-video-heading]");
      heading?.scrollIntoView({ block: "start" });
      heading?.focus({ preventScroll: true });
    });
  };

  const sendChat = async (requestedContent?: string, requestedSkillId?: string, restoreDraftOnFailure = true, displayContent?: string, continuation?: BatchCutContinuation) => {
    const requestedSkill = requestedSkillId || selectedEditingSkill?.id || AUTO_EDITING_SKILL_ID;
    const content = (requestedContent ?? chatInput).trim();
    const workflow = workflowRef.current;
    if (!content || chatSendingRef.current || !workflow) return;
    if (!requestedSkillId && EDITING_GREETING.test(content)) {
      const createdAt = new Date().toISOString();
      appendConversationMessage({ id: makeId("user"), role: "user", content, createdAt });
      appendConversationMessage({
        id: makeId("assistant"), role: "assistant", createdAt,
        content: "你好，我是 MOYAG 剪辑助手。我可以帮你剪短视频、整理分镜，或用同一批素材做多个版本。你想剪成什么样？",
        ...(requestedSkill === BATCH_CUT_SKILL_ID && { batchCutAction: "reply" }),
      });
      if (requestedContent === undefined) setChatInput("");
      return;
    }
    const studioRequest = readStudioVideoRequest(content);
    const selectedStudioMode = studioVideoSkillMode(requestedSkill);
    const videoMode = selectedStudioMode || requestedSkill === AUTO_EDITING_SKILL_ID
      ? studioRequest?.mode ?? selectedStudioMode
      : null;
    if (videoMode) {
      const createdAt = new Date().toISOString();
      const messageId = makeId("user");
      if (videoMode === "generate" && focusedStudioOutput && !studioRequest) {
        const output = focusedStudioOutput;
        appendConversationMessage({ id: messageId, role: "user", content, createdAt });
        if (requestedContent === undefined) setChatInput("");
        chatSendingRef.current = true;
        setChatSending(true);
        try {
          const batch = await requestAutoVideoRevision({
            projectId, batchId: output.batchId, variantId: output.id,
            instruction: content, requestId: `studio-revision:${crypto.randomUUID()}`, studio: true,
          });
          setStudioRevisionBatch(batch);
          setFocusedStudioOutput(null);
          appendConversationMessage({ id: makeId("assistant"), role: "assistant", createdAt, content: `正在根据你的要求修改 ${output.label}，新版本会出现在下方。` });
        } catch (error) {
          appendConversationMessage({ id: makeId("assistant"), role: "assistant", createdAt, content: error instanceof Error ? error.message : "这条成片暂时无法修改。" });
          if (requestedContent === undefined) setChatInput(content);
        } finally {
          chatSendingRef.current = false;
          setChatSending(false);
        }
        return;
      }
      if (studioRequest) setFocusedStudioOutput(null);
      const brief = studioRequest?.brief ?? content;
      appendConversationMessage({ id: messageId, role: "user", content, createdAt });
      const saved = readAutoVideoDraft(projectId, videoMode);
      const missing = [
        !saved.productAsset && "商品图",
        videoMode === "replica" && !saved.draft.referenceVideoUrl.trim() && "参考视频",
        videoMode !== "replica" && !brief && !saved.draft.productInfo.trim() && "商品卖点或使用场景",
      ].filter(Boolean);
      const received = brief ? "已记下你补充的商品要求。" : "";
      const guidance = missing.length
        ? `还需要${missing.join("、")}。可以在下方补充。`
        : videoMode === "replica" ? "素材已齐。可以直接生成，也可以先预览改拍分镜。" : "需要的素材和商品要求已齐，可以在下方检查设置并确认生成。";
      appendConversationMessage({
        id: makeId("assistant"), role: "assistant", createdAt,
        content: received + guidance,
      });
      openStudioVideoSkill(videoMode, brief ? { messageId, text: brief } : null);
      if (requestedContent === undefined) setChatInput("");
      return;
    }
    const useBatchCut = requestedSkill === BATCH_CUT_SKILL_ID
      || (requestedSkill === AUTO_EDITING_SKILL_ID && !requestedSkillId && isBatchCutRequest(content));
    const previousAssistant = messages.findLast((message) => message.role === "assistant" && !message.kind && !message.transient);
    const pendingContinuation = continuation ?? (useBatchCut && /^(?:继续(?:混剪)?|按刚才的要求继续|按刚才说的继续|看方案)[。！!\s]*$/u.test(content)
      ? previousAssistant?.batchCutContinuation : undefined);
    const transitionDecision = editingSkillTransitionDecision({
      executionStatus: workflow.agentExecution?.status,
      boundSkillId: workflow.agentExecution?.skillBinding?.id,
      requestedSkillId: requestedSkill,
      assistantRequestInProgress: workflow.agentExecution?.assistantRequestInProgress,
    });
    const transitionMessage = editingSkillTransitionMessage(transitionDecision);
    if (!useBatchCut && transitionMessage) {
      if (requestedContent === undefined) setChatInput(content);
      toast.error(transitionMessage);
      return;
    }
    // Thought steps are a presentation surface, not model conversation input.
    // Keep the provider-facing transcript limited to user/final assistant text.
    const conversation = messages
      .filter((message) => !message.kind && !message.transient && message.content.trim())
      .map(({ role, content: messageContent }) => ({ role, content: messageContent }));
    const userMessage = { id: makeId("user"), role: "user" as const, content: displayContent?.trim() || content, createdAt: new Date().toISOString() };
    const assistantId = makeId("assistant");
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      status: "streaming",
      createdAt: new Date().toISOString(),
    };
    chatSendingRef.current = true;
    setChatSending(true);
    setChatElapsedMs(0);
    const startedAt = Date.now();
    const progressTimer = window.setInterval(() => setChatElapsedMs(Date.now() - startedAt), 1_000);
    appendConversationMessage(userMessage);
    appendConversationMessage(assistantPlaceholder);
    if (requestedContent === undefined) setChatInput("");
    if (useBatchCut) {
      setSelectedEditingSkill(batchCutSkill);
      setBatchCutOpen(false);
      setBatchCutPreview(null);
    }
    try {
      // The server emits a safe public stage projection (labels/details only;
      // private provider reasoning is filtered before it reaches the browser).
      // Render those stages exactly like the infinite-canvas chat and keep the
      // final assistant response in the same round below the thought chain.
      const response = useBatchCut ? await sendBatchCutChat(projectId, {
        message: content,
        conversation: conversation.slice(-20).map((turn) => ({ ...turn, content: turn.content.slice(0, 4000) })),
        sourceIds: workflow.sources.filter((source) => source.kind === "video").slice(0, 100).map((source) => source.id),
        continuation: pendingContinuation,
      }) : await workflow.sendAgentMessage(
        content,
        conversation,
        requestedSkill,
        (event: AgentPublicStreamEvent) => {
          if (event.type !== "stage" || !event.label?.trim()) return;
          const thought: ChatMessage = {
            id: makeId("thought"),
            role: "assistant",
            kind: "step",
            step: event.label.trim(),
            content: event.detail?.trim() || "",
            createdAt: new Date().toISOString(),
          };
          setMessages((current) => {
            const index = current.findIndex((item) => item.id === assistantId);
            if (index >= 0) {
              const previous = current[index - 1];
              // Reasoning deltas can emit the same public stage many times.
              // Keep one durable stage and let the live panel animate it,
              // instead of growing the transcript with identical rows.
              if (previous?.kind === "step" && previous.step === thought.step && previous.content === thought.content) return current;
            }
            const next = index < 0
              ? [...current, thought]
              : [...current.slice(0, index), thought, ...current.slice(index)];
            setConversations((items) => items.map((item) => item.id === activeConversationId ? { ...item, messages: next } : item));
            return next;
          });
        },
      );
      const batchReply = useBatchCut ? response as BatchCutChatReply : null;
      if (batchReply?.pendingSourceIds?.length) await workflow.refreshButton();
      const batchCutAction: ChatMessage["batchCutAction"] = batchReply?.proposal ? "preview" : batchReply?.action ?? (useBatchCut ? "reply" : undefined);
      if (batchReply?.proposal) setBatchCutPreview({ id: assistantId, proposal: batchReply.proposal });
      setMessages((current) => {
        const next = current.map((item) => item.id === assistantId
          ? { ...item, content: response.message, status: undefined, ...(batchCutAction && { batchCutAction }), pendingSourceIds: batchReply?.pendingSourceIds, batchCutContinuation: batchReply?.continuation }
          : item);
        setConversations((items) => items.map((item) => item.id === activeConversationId ? { ...item, messages: next } : item));
        return next;
      });
    } catch (error) {
      if (restoreDraftOnFailure) {
        setChatInput(content);
        try { window.sessionStorage.setItem(autoVideoChatDraftStorageKey(projectId, userId), content); } catch { /* best effort */ }
      }
      setMessages((current) => {
        const next = current.map((item) => item.id === assistantId
          ? { ...item, content: useBatchCut && error instanceof Error ? error.message : formatAgentChatError(error), status: "error" as const, transient: true }
          : item);
        setConversations((items) => items.map((item) => item.id === activeConversationId ? { ...item, messages: next } : item));
        return next;
      });
    } finally {
      window.clearInterval(progressTimer);
      chatSendingRef.current = false;
      setChatSending(false);
      setChatElapsedMs(0);
    }
  };

  const submitUserRallySelection = async (rallyIds: readonly string[]) => {
    const workflow = workflowRef.current;
    const executionId = workflow?.agentExecution?.id;
    if (!executionId || !rallyIds.length) return;
    await submitRallySelection(projectId, executionId, rallyIds);
    await sendChat(
      "用户已通过网页回合选择器提交选择，服务端已经校验并记录。请继续生成成片，不要再次要求用户选择。",
      rallySelectionContinuationSkillId(workflow.agentExecution?.skillBinding),
      false,
      `已提交 ${rallyIds.length} 个回合，正在继续生成成片。`,
    );
  };

  const selectBatchCut = () => {
    setSelectedEditingSkill(batchCutSkill);
    setChatCollapsed(false);
    onSidePanelModeChange("agent");
    requestAnimationFrame(() => chatInputRef.current?.focus());
  };

  const openBatchCutTools = () => {
    const active = document.activeElement;
    const dockTrigger = active?.closest("[data-canvas-dock-menu]") &&
      document.querySelector<HTMLElement>('[data-canvas-dock] button[aria-label="剪辑技能"]');
    batchCutOpenerRef.current = dockTrigger || (active instanceof HTMLElement ? active : null);
    setBatchCutPreview(null);
    setBatchCutOpen(true);
  };

  const closeBatchCut = () => {
    setBatchCutOpen(false);
    setBatchCutPreview(null);
    requestAnimationFrame(() => {
      const target = batchCutOpenerRef.current;
      if (target?.isConnected && target !== document.body) target.focus();
      else chatInputRef.current?.focus();
    });
  };

  const useQuickTemplate = (template: string, skillId?: string) => {
    const videoMode = studioVideoSkillMode(skillId);
    if (videoMode) {
      openStudioVideoSkill(videoMode);
      return;
    }
    if (activeStudioVideoMode) setSelectedEditingSkill(null);
    if (skillId === BATCH_CUT_SKILL_ID) {
      selectBatchCut();
      return;
    }
    if (selectedEditingSkill?.id === BATCH_CUT_SKILL_ID) {
      setSelectedEditingSkill(null);
      setBatchCutOpen(false);
      setBatchCutPreview(null);
    }
    setChatInput(template);
    onSidePanelModeChange("agent");
    window.setTimeout(() => chatInputRef.current?.focus(), 0);
  };

  return <ScriptDrivenEditingMvp projectId={projectId} headless onOpenManual={onOpenManual} onTimelineRevisionChange={onTimelineRevisionChange}>
    {(workflow) => {
      workflowRef.current = workflow;
      const effectiveChatSending = chatSending || Boolean(workflow.agentExecution?.assistantRequestInProgress);
      const liveUserSelectionState = canvasUserSelectionState({
        runStatus: workflow.autoCutRun?.status,
        candidateSelectionApproved: workflow.autoCutRun?.candidateSelectionApproved,
        assemblyRevisionId: workflow.autoCutRun?.assemblyRevisionId,
        renderJobId: workflow.autoCutRun?.renderJobId,
        agentExecutionId: workflow.agentExecution?.id,
      });
      // Prefer the server-verified table-tennis projection. The bridge may be
      // one render behind while its effect commits, so read the workflow
      // projection first and retain the bridge value as a recovery fallback.
      const tableTennis = workflow.agentExecution
        ? workflow.agentExecution.tableTennis || null
        : backendCanvasData?.tableTennis || null;
      const officialRecommendedLineage = tableTennis?.lineages.recommended || null;
      const officialUserSelectedLineage = tableTennis?.lineages.userSelected || null;
      const finalCutScopeKey = workflow.agentExecution?.id || workflow.autoCutRun?.id || backendCanvasData?.agentExecutionId || "current";
      const recommendationCardKey = `output:recommended:${finalCutScopeKey}`;
      const userSelectionCardKey = `output:user-selection:${finalCutScopeKey}`;
      const successfulRenders = (workflow.agentExecution?.successfulRenders || [])
        .filter((render) => !hiddenFinalCutCardKeys.has(`output:generated:${render.renderJobId}`));
      const lineageRenderIds = new Set([
        officialRecommendedLineage?.renderJobId,
        officialUserSelectedLineage?.renderJobId,
      ].filter((value): value is string => Boolean(value)));
      const additionalGeneratedRenders = successfulRenders
        .filter((render) => !lineageRenderIds.has(render.renderJobId)
          && (Boolean(tableTennis) || render.renderJobId !== workflow.agentExecution?.latestSuccessfulRender?.renderJobId))
        .slice(0, 3);
      const currentRenderJobId = workflow.renderJob?.id || null;
      // Once a table-tennis projection exists, do not reinterpret a generic
      // latestSuccessfulRender (which may be the user-selected lineage) as
      // the recommendation. Legacy render fallback is used only when the
      // official projection is absent altogether.
      const recommendationRenderJobId = officialRecommendedLineage
        ? officialRecommendedLineage.renderJobId
        : tableTennis
          ? null
          : workflow.agentExecution?.latestSuccessfulRender?.renderJobId
            || (legacyRecommendation?.scope === legacyRecommendationScope ? legacyRecommendation.jobId : null)
            || (!liveUserSelectionState.approved && workflow.autoCutRun ? currentRenderJobId : null);
      const recommendationUsesCurrent = Boolean(recommendationRenderJobId && recommendationRenderJobId === currentRenderJobId);
      const recommendationHistoricalRenderJobId = recommendationRenderJobId && !recommendationUsesCurrent ? recommendationRenderJobId : null;
      const recommendationCurrentVisible = recommendationUsesCurrent && (Boolean(officialRecommendedLineage) || !liveUserSelectionState.approved);
      const userSelectionRenderJobId = officialUserSelectedLineage
        ? officialUserSelectedLineage.renderJobId
        : liveUserSelectionState.approved ? workflow.autoCutRun?.renderJobId || null : null;
      const userSelectionUsesCurrent = Boolean(userSelectionRenderJobId && userSelectionRenderJobId === currentRenderJobId);
      // The workflow controller refreshes the current AutoCut RenderJob after
      // approval. Until that exact ID arrives, keep the user card in a queued
      // state instead of mistaking an older recommendation/manual RenderJob
      // for the user's independent output.
      const userSelectionHistoricalRenderJobId = officialUserSelectedLineage && userSelectionRenderJobId && !userSelectionUsesCurrent
        ? userSelectionRenderJobId
        : null;
      const currentOutputOnCanvas = Boolean(finalCutPosition && currentRenderJobId && (
        (recommendationCurrentVisible && !hiddenFinalCutCardKeys.has(recommendationCardKey))
        || (userSelectionPosition && userSelectionUsesCurrent && !hiddenFinalCutCardKeys.has(userSelectionCardKey))
        || additionalGeneratedRenders.some((render) => render.renderJobId === currentRenderJobId)
      ));
      const showOutputFeedback = Boolean(currentRenderJobId && (
        currentOutputOnCanvas || workflow.autoCutRun?.renderJobId === currentRenderJobId
        || workflow.agentExecution?.latestSuccessfulRender?.renderJobId === currentRenderJobId
      ));
      return <CanvasShotRelationsProvider projectId={projectId} workflow={workflow} assembly={backendCanvasData?.assembly || null} onSubmitRallies={submitUserRallySelection} onLocate={(sourceId) => {
        const node = nodes.find(n => n.kind === "source" && sourceIdentity(n.id) === sourceId && !hiddenCanvasNodeIds.has(n.id));
        if (!node) { toast.info("来源素材已从画布移除，可在底部恢复"); return; }
        const size = canvasNodeSize(node);
        locateMaterialPoint({ x: node.x + size.width / 2, y: node.y + size.height / 2 });
      }}><CutReviewProvider projectId={projectId} initialLoading={workflow.initialLoading} jobId={workflow.renderJob?.status === "succeeded" ? workflow.renderJob.id : null} onReturn={() => {
        stopViewportMotion();
        if (sourceReviewViewportRef.current) setViewport(sourceReviewViewportRef.current);
        sourceReviewViewportRef.current = null;
      }} onReveal={() => {
        sourceReviewViewportRef.current ??= viewport;
        clearPendingNodeClick();
        setSelectedNodeIds(new Set());
        setSelectedId(null);
        hasUserPositionedCanvasRef.current = true;
        window.requestAnimationFrame(() => {
          const element = canvasViewportRef.current;
          if (!element) return;
          const target = measureReviewViewport(element);
          if (target) moveViewport(target);
        });
      }}><AutoCutAssetScopeContext.Provider value={{ selectedIds: workflow.selectedAssetProfileIds, setSelectedIds: workflow.setSelectedAssetProfileIds }}><section data-testid="auto-video-canvas-workspace" data-project-id={projectId} data-focus-current-version={Boolean(userSelectionPosition && focusCurrentVersion) || undefined} data-chat-collapsed={chatCollapsed || undefined} className="editing-automatic-workspace relative flex h-full min-h-0 flex-1 flex-col overflow-y-auto bg-[#141414] lg:flex-row lg:overflow-hidden">
    <CanvasWorkflowBridge workflow={workflow} sourceLibrary={sourceLibrary} assetProfiles={assetProfiles} onChange={updateBackendCanvasData} onUploadCommitted={reconcileCommittedUploads} />
    <AutoCutAssetSelectionSync workflow={workflow} profiles={assetProfiles} />
    <input ref={scriptInputRef} type="file" multiple accept=".txt,.md,.markdown,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={handleScriptFile} />
    <input ref={mediaInputRef} type="file" accept="video/*" multiple className="hidden" onChange={handleMediaFile} />
    <div className="editing-automatic-canvas relative min-h-[500px] min-w-0 flex-1 lg:min-h-0">
      {sourceLibrary === null && !sourceLibraryError ? <div data-testid="auto-video-source-loading" role="status" className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />正在读取项目素材…</div> : null}
      {sourceLibraryError ? <div data-testid="auto-video-source-load-error" role="alert" className="absolute left-4 right-4 top-4 z-30 flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-background/95 px-3 py-2 text-xs text-foreground shadow-sm backdrop-blur"><span>{sourceLibraryError}</span><Button type="button" variant="outline" size="sm" className="h-7 shrink-0 rounded-full px-2.5 text-xs" onClick={() => setSourceLibraryRefreshKey((current) => current + 1)}>重试</Button></div> : null}
      <div ref={canvasViewportRef} tabIndex={0} aria-label="素材画布" data-testid="material-canvas-stage" data-tool-mode={toolMode} onKeyDown={handleCanvasDeleteKey}
        onDragEnter={handleDragEnter} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
        onPointerDown={(event) => beginGesture(event)} onPointerMove={moveGesture} onPointerUp={(event) => endGesture(event)}
        onPointerCancel={(event) => endGesture(event, true)}
        className={cn("relative h-full touch-none overflow-clip focus:outline-none", toolMode === "select" ? "cursor-crosshair" : isPanning ? "cursor-grabbing" : "cursor-grab")}>
        {sourceLibrary !== null && !sourceLibraryError && nodes.length === 0 && workflow.sources.length === 0 && !finalCutPosition && !activeStudioVideoMode && !studioOutputs.length ? <div data-testid="auto-video-empty-upload" className="pointer-events-none absolute inset-0 z-10 grid place-items-center px-6">
          <div className="max-w-sm text-center">
            <Upload className="mx-auto size-8 text-muted-foreground" strokeWidth={1.5} />
            <p className="mt-4 text-[10px] tracking-[0.14em] text-muted-foreground">01 / 添加素材</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight">从一段视频开始</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">把视频拖到这里，或点击下方上传。<br />然后在右侧告诉我，你想剪成什么样。</p>
            <Button data-auto-video-tour-upload type="button" className="pointer-events-auto mt-6 h-11 rounded-lg px-7" onClick={() => mediaInputRef.current?.click()} disabled={workflow.inputSelectionLocked || workflow.busyAction !== null}><Upload className="mr-2 size-4" />上传视频</Button>
            <p className="mt-3 text-xs text-muted-foreground">支持一次添加多个视频</p>
          </div>
        </div> : null}
        {activeStudioVideoMode === "generate" && !studioOutputs.length && studioProduct && <div data-testid="studio-product-canvas" className="pointer-events-none absolute inset-0 z-10 grid place-items-center px-8">
          <figure className="flex w-full max-w-72 flex-col items-center">
            <div className="relative h-[min(45vh,340px)] w-full overflow-hidden rounded-lg bg-[#232323]">
              <img src={studioProduct.url} alt="当前商品图" className="absolute inset-0 block size-full object-contain p-6" />
            </div>
            <figcaption className="mt-3 w-full truncate text-center text-xs text-muted-foreground">{studioProduct.fileName}</figcaption>
          </figure>
        </div>}
        {externalDropActive ? <div data-testid="auto-video-external-drop-overlay" className="pointer-events-none absolute inset-4 z-50 grid place-items-center rounded-2xl border-2 border-dashed border-primary bg-primary/10 text-center backdrop-blur-[2px]"><div className="rounded-2xl border border-primary/30 bg-card/95 px-6 py-4 shadow-xl"><Upload className="mx-auto size-6 text-primary" /><p className="mt-2 text-sm font-semibold text-foreground">松开后添加到画布</p><p className="mt-1 text-xs text-muted-foreground">支持视频、音频、脚本和资产图片</p></div></div> : null}
        <div role="region" aria-roledescription="自动剪辑关系图" aria-label="自动剪辑关系图" className="relative origin-top-left will-change-transform" style={{ minWidth: canvasWidth, minHeight: canvasHeight, transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.scale})` }}>
          <CutReviewCanvas onDragStart={stopViewportMotion} canMove={toolMode === "pan"} scale={viewport.scale} onUpload={()=>mediaInputRef.current?.click()} uploadDisabled={workflow.inputSelectionLocked || workflow.busyAction !== null} />
          {studioOutputs.map((output, index) => (
            <button key={output.id} type="button" data-no-pan data-studio-output={output.id} aria-pressed={focusedStudioOutput?.id === output.id} onClick={() => {
              openStudioVideoSkill("generate");
              focusStudioOutput(output);
            }} style={{ left: 64 + index * 350, top: studioOutputY }} className={cn("absolute z-20 w-80 overflow-hidden rounded-xl border bg-[#252525] text-left shadow-lg", focusedStudioOutput?.id === output.id ? "border-primary ring-2 ring-primary/30" : "border-border")}>
              <video src={output.url} muted preload="metadata" className="pointer-events-none aspect-video w-full bg-black object-contain" />
              <span className="block truncate px-4 py-3 text-sm">{output.label} · {output.title}</span>
            </button>
          ))}
          <div data-legacy-canvas-content className="contents">
          {SHOW_SCRIPT_PLANNING_NODES ? <VlogStoryboardGroup nodes={nodes} expandedShotGroupIds={expandedShotGroupIds} expandedBeatIds={expandedBeatIds} connectMode={isConnectMode} linkSourceId={linkSourceId} onClearExpanded={() => { setExpandedShotGroupIds(new Set()); setExpandedBeatIds(new Set()); setSelectedId(null); }} onToggleConnect={() => { setIsConnectMode((current) => !current); setLinkSourceId(null); setSelectedId(null); }} /> : null}
          {SHOW_SCRIPT_PLANNING_NODES ? <VlogStoryboardLinks nodes={nodes} height={canvasHeight} expandedShotGroupIds={expandedShotGroupIds} expandedBeatIds={expandedBeatIds} manualLinks={manualLinks} finalCutPosition={finalCutPosition} /> : null}
          {(() => {
            let sourceOrdinal = 0;
            return visibleNodes.map((node) => {
              const nodeSourceOrdinal = node.kind === "source" ? sourceOrdinal++ : -1;
              const selected = selectedId === node.id || isNodeSelected(node) || linkSourceId === node.id;
              return <CanvasNodeCard key={node.uploadPlaceholderId || node.id} node={node} selected={selected} canMove={toolMode === "pan"}
                loadPreview={shouldLoadCanvasNodePreview(node, nodeSourceOrdinal, selected)}
                raised={node.id === raisedCanvasNodeId || node.uploadPlaceholderId === raisedCanvasNodeId}
                onPointerDown={(event) => beginGesture(event, node)}
                onActivate={() => { if (toolMode === "select") { clearPendingNodeClick(); selectNode(node); } }}
                onPreview={node.playbackUrl || node.previewUrl ? () => showPreview(node) : undefined}
                onShowResult={() => { clearPendingNodeClick(); setSelectedId((current) => current === node.id ? null : node.id); }}
                onMenuAction={(action) => void handleCanvasNodeMenuAction(node, action)}
                onSelectCandidate={(candidate) => { if (!workflow.agentExecution && candidate.isSelectableCandidate && candidate.beatId && candidate.candidateId) void workflow.replaceCandidate({ beatId: candidate.beatId, candidateId: candidate.candidateId }); }} />;
            });
          })()}
          <CanvasRelationLinks sources={visibleNodes.filter(n=>n.kind==="source")} target={nodePositionsRef.current["selection:composition"] ?? { x: userSelectionPosition?.x ?? finalCutPosition?.x ?? 1180, y: (userSelectionPosition?.y ?? finalCutPosition?.y ?? 64) + (finalCutPosition ? FINAL_CUT_BOUNDS_HEIGHT + 32 : 0) }} />
          <CanvasSelectionStrip canMove={toolMode === "pan"} position={nodePositionsRef.current["selection:composition"] ?? { x: userSelectionPosition?.x ?? finalCutPosition?.x ?? 1180, y: (userSelectionPosition?.y ?? finalCutPosition?.y ?? 64) + (finalCutPosition ? FINAL_CUT_BOUNDS_HEIGHT + 32 : 0) }} scale={viewport.scale} onMove={(position) => { hasUserPositionedCanvasRef.current = true; saveCanvasPosition("selection:composition", position); }} />
          {finalCutPosition ? <>
            {recommendationRenderJobId && !hiddenFinalCutCardKeys.has(recommendationCardKey) ? <FinalCutPreviewNode
              canMove={toolMode === "pan"} scale={viewport.scale}
              position={finalCutPosition}
              onPositionChange={(position) => saveCanvasPosition("output:recommended", position)}
              variant="recommended"
              projectId={projectId}
              materials={selectedMaterials}
              unmatchedCount={workflow.autoCutRun?.secondPassUnmatchedRequirements.length || 0}
              outputUrl={recommendationCurrentVisible ? workflow.outputPlaybackUrl : null}
              renderStatus={recommendationCurrentVisible ? workflow.renderJob?.status : recommendationHistoricalRenderJobId ? "succeeded" : null}
              renderManifest={recommendationCurrentVisible ? workflow.renderJob?.manifest : undefined}
              outputReady={Boolean(recommendationCurrentVisible && workflow.outputReadyJobId === currentRenderJobId)}
              outputError={Boolean(recommendationCurrentVisible && workflow.outputErrorJobId === currentRenderJobId)}
              renderJobId={recommendationRenderJobId}
              located={Boolean(recommendationRenderJobId && locatedOutputJobId === recommendationRenderJobId)}
              historicalRenderJobId={recommendationHistoricalRenderJobId}
              lineage={officialRecommendedLineage}
              runId={officialRecommendedLineage ? null : workflow.autoCutRun?.id || null}
              assemblyRevisionId={officialRecommendedLineage ? null : workflow.autoCutRun?.assemblyRevisionId || null}
              onOutputReady={() => { if (!recommendationCurrentVisible) return; workflow.setOutputErrorJobId(null); workflow.setOutputReadyJobId(currentRenderJobId); }}
              onOutputError={() => { if (!recommendationCurrentVisible) return; workflow.setOutputReadyJobId(null); workflow.setOutputErrorJobId(currentRenderJobId); }}
              deleting={finalCutDeletingId === (recommendationRenderJobId || recommendationCardKey)}
              onDelete={(title) => setFinalCutDeleteTarget({ renderJobId: recommendationRenderJobId, cardKey: recommendationCardKey, title })}
            /> : null}
            {additionalGeneratedRenders.map((render, index) => {
              const positionKey = `output:generated:${render.renderJobId}`;
              const basePosition = {
                x: (finalCutBasePosition?.x ?? finalCutPosition.x) + (index + (userSelectionPosition ? 2 : 1)) * FINAL_CUT_COLUMN,
                y: finalCutBasePosition?.y ?? finalCutPosition.y,
              };
              return <FinalCutPreviewNode
              canMove={toolMode === "pan"} scale={viewport.scale}
              key={`generated-render-${render.renderJobId}`}
              position={nodePositionsRef.current[positionKey] ?? basePosition}
              onPositionChange={(position) => saveCanvasPosition(positionKey, position)}
              variant="generated"
              outputSlot={index + 2}
              projectId={projectId}
              materials={selectedMaterials}
              unmatchedCount={0}
              renderStatus="succeeded"
              outputUrl={render.renderJobId === currentRenderJobId ? workflow.outputPlaybackUrl : null}
              outputReady={workflow.outputReadyJobId === render.renderJobId}
              outputError={workflow.outputErrorJobId === render.renderJobId}
              renderJobId={render.renderJobId}
              located={locatedOutputJobId === render.renderJobId}
              historicalRenderJobId={render.renderJobId === currentRenderJobId ? null : render.renderJobId}
              onOutputReady={() => { if (render.renderJobId === currentRenderJobId) { workflow.setOutputErrorJobId(null); workflow.setOutputReadyJobId(currentRenderJobId); } }}
              onOutputError={() => { if (render.renderJobId === currentRenderJobId) { workflow.setOutputReadyJobId(null); workflow.setOutputErrorJobId(currentRenderJobId); } }}
              deleting={finalCutDeletingId === render.renderJobId}
              onDelete={(title) => setFinalCutDeleteTarget({ renderJobId: render.renderJobId, cardKey: `output:generated:${render.renderJobId}`, title })}
            />;
            })}
            {userSelectionPosition && !hiddenFinalCutCardKeys.has(userSelectionCardKey) ? <FinalCutPreviewNode
              canMove={toolMode === "pan"} scale={viewport.scale}
              position={userSelectionPosition}
              onPositionChange={(position) => saveCanvasPosition("output:user-selection", position)}
              variant="user-selection"
              projectId={projectId}
              materials={selectedMaterials}
              draftStatus={!officialUserSelectedLineage && liveUserSelectionState.waitingForApproval ? workflow.autoCutRun?.status : null}
              unmatchedCount={workflow.autoCutRun?.secondPassUnmatchedRequirements.length || 0}
              outputUrl={userSelectionUsesCurrent ? workflow.outputPlaybackUrl : null}
              renderStatus={userSelectionUsesCurrent ? workflow.renderJob?.status : userSelectionHistoricalRenderJobId ? "succeeded" : officialUserSelectedLineage ? "queued" : liveUserSelectionState.approved ? "queued" : null}
              renderManifest={userSelectionUsesCurrent ? workflow.renderJob?.manifest : undefined}
              outputReady={Boolean(userSelectionUsesCurrent && workflow.outputReadyJobId === currentRenderJobId)}
              outputError={Boolean(userSelectionUsesCurrent && workflow.outputErrorJobId === currentRenderJobId)}
              renderJobId={userSelectionRenderJobId}
              located={Boolean(userSelectionRenderJobId && locatedOutputJobId === userSelectionRenderJobId)}
              historicalRenderJobId={userSelectionHistoricalRenderJobId}
              lineage={officialUserSelectedLineage}
              runId={officialUserSelectedLineage ? null : workflow.autoCutRun?.id || null}
              assemblyRevisionId={officialUserSelectedLineage ? null : workflow.autoCutRun?.assemblyRevisionId || null}
              approvalAllowed={!officialUserSelectedLineage && liveUserSelectionState.canApprove}
              approvalBusy={workflow.busyAction !== null}
              approvalError={!officialUserSelectedLineage && liveUserSelectionState.waitingForApproval ? workflow.phaseErrors.assembly?.message : null}
              onApprove={!officialUserSelectedLineage && liveUserSelectionState.canApprove ? () => {
                if (workflow.agentExecution || workflow.autoCutRun?.status !== "awaiting_user_selection" || !workflow.autoCutRun.assemblyRevisionId) return;
                void workflow.approveCandidateDraft();
              } : undefined}
              onOutputReady={() => { if (!userSelectionUsesCurrent) return; workflow.setOutputErrorJobId(null); workflow.setOutputReadyJobId(currentRenderJobId); }}
              onOutputError={() => { if (!userSelectionUsesCurrent) return; workflow.setOutputReadyJobId(null); workflow.setOutputErrorJobId(currentRenderJobId); }}
              deleting={finalCutDeletingId === (userSelectionRenderJobId || userSelectionCardKey)}
              onDelete={(title) => setFinalCutDeleteTarget({ renderJobId: userSelectionRenderJobId, cardKey: userSelectionCardKey, title })}
            /> : null}
          </> : null}
          {(() => {
            if (isConnectMode) return null;
            const selectedNode = nodes.find((node) => node.id === selectedId);
            if (!selectedNode) return null;
            if (selectedNode.kind === "story-beat") return <ShotDetailPopover node={selectedNode} candidates={nodes.filter((node) => node.kind === "candidate" && node.candidateFor === selectedNode.id)} onViewCandidate={selectNode} onSelectCandidate={(candidate) => { if (!workflow.agentExecution && candidate.isSelectableCandidate && candidate.beatId && candidate.candidateId) void workflow.replaceCandidate({ beatId: candidate.beatId, candidateId: candidate.candidateId }); }} />;
            if (selectedNode.kind === "asset") return <AssetNodeDetailPopover node={selectedNode} />;
            if (selectedNode.kind === "source" && selectedNode.mediaKind === "video") return <SourceParseResultPopover node={selectedNode} />;
            if (selectedNode.kind === "candidate") {
              const matchedBeat = nodes.find((node) => node.id === selectedNode.candidateFor && node.kind === "story-beat");
              return <MediaNodeDetailPopover node={selectedNode} matchedBeat={matchedBeat} anchor={expandedBeatIds.size ? selectedNode : matchedBeat || selectedNode} />;
            }
            return null;
          })()}
          </div>
        </div>
        {selectionBox ? <div aria-hidden="true" data-testid="canvas-marquee" className="pointer-events-none absolute z-30 border border-primary bg-primary/15" style={{
          left: Math.min(selectionBox.startX, selectionBox.currentX), top: Math.min(selectionBox.startY, selectionBox.currentY),
          width: Math.abs(selectionBox.currentX - selectionBox.startX), height: Math.abs(selectionBox.currentY - selectionBox.startY),
        }} /> : null}
      </div>
      <CanvasDock
        onNavigate={go}
        inCanvas={false}
        quietAccent
        onUploadMedia={() => mediaInputRef.current?.click()}
        onUploadScript={() => scriptInputRef.current?.click()}
        onUploadAsset={() => void openAccountAssetDialog()}
        onSelectTemplate={useQuickTemplate}
      />
      {<button data-no-pan className="auto-video-chat-toggle absolute right-5 top-4 z-30 hidden lg:inline-flex" aria-label={chatCollapsed ? "展开 AI 对话" : "收起 AI 对话"} aria-controls="auto-video-chat-rail" aria-expanded={!chatCollapsed} onClick={()=>setChatCollapsed(v=>!v)}><span>AI 对话</span><ChevronDown aria-hidden="true" size={14}/></button>}
      <div data-no-pan className="legacy-review-navigation absolute right-4 z-30 flex gap-2 text-xs">
        {userSelectionPosition ? <button className="rounded-md border border-white/10 bg-[#202020] px-4 py-2 hover:bg-[#303030]" onClick={()=>{setFocusCurrentVersion(false);const el=canvasViewportRef.current;if(el){hasUserPositionedCanvasRef.current=true;moveViewport(fitCanvasToContent(el,[],finalCutPosition,new Set(),new Set(),[userSelectionPosition]));}}}>版本对比</button> : null}
        {finalCutPosition ? <button className="rounded-md bg-[#eae6df] px-4 py-2 text-[#242220] hover:bg-white" onClick={()=>{setFocusCurrentVersion(true);hasUserPositionedCanvasRef.current=true;focusStoryboard();}}>查看当前剪辑</button> : null}
      </div>
      <EditingCanvasMiniMap viewport={viewport}
        materials={materials.map((node) => ({ id: node.id, x: node.x, y: node.y, ...canvasNodeSize(node) }))}
        onLocate={locateMaterialPoint}
        onViewportChange={({ x, y, zoom }) => {
          if (gestureRef.current || (x === viewport.x && y === viewport.y && zoom === viewport.scale)) return;
          stopViewportMotion();
          hasUserPositionedCanvasRef.current = true;
          setViewport({ x, y, scale: zoom });
        }} />
      <MotionControlGroup data-no-pan className="automatic-canvas-controls absolute bottom-5 left-5 z-30 flex max-w-[calc(100%-2.5rem)] flex-wrap items-center gap-1 rounded-md border border-white/10 bg-[#1c1c1c] p-0.5" role="group" aria-label="画布工具栏" onKeyDown={handleCanvasDeleteKey}>
        <div role="group" aria-label="画布缩放控制" className="flex items-center gap-1">
          <CanvasControlButton label="缩小画布" onClick={() => zoomFromControl(1 / 1.2)}><Minus className="size-4" /></CanvasControlButton>
          <span className="min-w-10 text-center text-[11px] font-medium tabular-nums text-muted-foreground">{Math.round(viewport.scale * 100)}%</span>
          <CanvasControlButton label="放大画布" onClick={() => zoomFromControl(1.2)}><Plus className="size-4" /></CanvasControlButton>
          <span className="mx-0.5 h-4 w-px bg-border" />
          <CanvasControlButton label="适应窗口" onClick={() => {
            if (gestureRef.current) return;
            setFocusCurrentVersion(false);
            const target = measureCanvasFit();
            if (!target) return;
            hasUserPositionedCanvasRef.current = true;
            moveViewport(target);
          }}><Maximize2 className="size-4" /></CanvasControlButton>
          <span className="mx-0.5 h-4 w-px bg-border" />
          <CanvasControlButton
            label={toolMode === "pan" ? "当前手型模式，切换到鼠标模式" : "当前鼠标模式，切换到手型模式"}
            text={toolMode === "pan" ? "手型" : "鼠标"}
            onClick={() => changeToolMode(toolMode === "pan" ? "select" : "pan")}
          >{toolMode === "pan" ? <Hand className="size-4" /> : <MousePointer2 className="size-4" />}</CanvasControlButton>
        </div>
        <div data-material-only className="flex items-center gap-1">
          {materials.length > 0 ? <>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <CanvasControlButton label="整理素材" onClick={arrangeMaterials}><LayoutGrid className="size-4" /></CanvasControlButton>
          </> : null}
          {arrangeUndo ? <CanvasControlButton label="撤销整理" onClick={() => {
            if (gestureRef.current) return;
            setMaterialPositions(arrangeUndo);
            setArrangeUndo(null);
          }}><Undo2 className="size-4" /></CanvasControlButton> : null}
          {hiddenCanvasNodeIds.size > 0 ? <CanvasControlButton label="恢复已移除素材" onClick={() => updateHiddenMaterials(new Set())}><RefreshCcw className="size-4" /></CanvasControlButton> : null}
          {toolMode === "select" && selectedMaterialsForDeletion.length > 0 ? <>
            <span className="mx-0.5 h-4 w-px bg-border" />
            <span role="status" className="whitespace-nowrap px-1 text-xs text-muted-foreground">已选 {selectedMaterialsForDeletion.length} 项</span>
            <CanvasControlButton label="删除选中素材" onClick={() => {
              clearPendingNodeClick();
              setDeleteTargets(selectedMaterialsForDeletion);
            }}><Trash2 className="size-4" /></CanvasControlButton>
          </> : null}
        </div>
        <CutReviewNotice />
      </MotionControlGroup>

      <Dialog open={previewNode !== null} onOpenChange={(open) => { if (!open) setPreviewNode(null); }}>
        <DialogContent className="w-[min(92vw,840px)] max-w-none sm:max-w-none" onCloseAutoFocus={(event) => {
          event.preventDefault();
          canvasViewportRef.current?.focus({ preventScroll: true });
        }}>
          <DialogHeader><DialogTitle className="pr-8">预览 · {previewNode?.title}</DialogTitle>
            <DialogDescription className="sr-only">素材预览</DialogDescription></DialogHeader>
          {previewNode ? <div className="aspect-video max-h-[68vh] overflow-hidden rounded-lg bg-black">
            {previewNode.playbackUrl || (previewNode.previewKind === "video" && previewNode.previewUrl)
              ? <InlineCanvasVideo playbackUrl={(previewNode.playbackUrl || previewNode.previewUrl)!} startSeconds={previewNode.playbackStartSeconds} endSeconds={previewNode.playbackEndSeconds} />
              : previewNode.previewUrl ? <MediaPreview src={previewNode.previewUrl} mediaKind={previewNode.previewKind || previewNode.mediaKind} /> : null}
          </div> : null}
        </DialogContent>
      </Dialog>
      <AlertDialog open={deleteTargets.length > 0} onOpenChange={(open) => { if (!open) setDeleteTargets([]); }}>
        <AlertDialogContent onCloseAutoFocus={(event) => {
          event.preventDefault();
          canvasViewportRef.current?.focus({ preventScroll: true });
        }}>
          <AlertDialogHeader>
            <AlertDialogTitle>从画布移除 {deleteTargets.length} 项？</AlertDialogTitle>
            <AlertDialogDescription>这些卡片会从此浏览器的画布和小地图移除。候选镜头、已有成片及时间线仍可引用原素材，不会重新剪辑或删除文件。可用底部「恢复已移除素材」找回。</AlertDialogDescription>
          </AlertDialogHeader>
          <p className="max-h-24 overflow-auto break-words text-sm text-muted-foreground">{deleteTargets.map((node) => node.title).join("、")}</p>
          <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction onClick={removeCanvasMaterials}>从画布移除</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    <AutoVideoChatPanel collapsed={chatCollapsed} projectId={projectId} workflow={workflow} showOutputFeedback={showOutputFeedback} onLocateOutput={currentOutputOnCanvas && currentRenderJobId ? () => locateFinalCut(currentRenderJobId) : undefined} onOpenManual={onOpenManual} mode="agent" messages={messages} chatSending={effectiveChatSending} chatElapsedMs={chatElapsedMs} input={chatInput} inputRef={chatInputRef} selectedEditingSkill={selectedEditingSkill} assetUploading={assetUploadBusy} assetProfilesRefreshKey={assetProfilesRefreshKey} conversations={conversations} activeConversationId={activeConversationId} onChange={(value) => setChatInput(value)} onSelectEditingSkill={(skill) => {
      const videoMode = studioVideoSkillMode(skill?.id);
      if (videoMode) openStudioVideoSkill(videoMode);
      else if (skill?.id === BATCH_CUT_SKILL_ID) selectBatchCut();
      else {
        setBatchCutOpen(false);
        setBatchCutPreview(null);
        setSelectedEditingSkill(skill);
      }
    }} studioVideoTarget={activeStudioVideoMode === "generate" ? focusedStudioOutput : null} onClearStudioVideoTarget={() => setFocusedStudioOutput(null)} studioVideoPanel={activeStudioVideoMode ? <AutoVideoWorkspace
      key={`${projectId}:${activeStudioVideoMode}`}
      projectId={projectId}
      skillMode={activeStudioVideoMode}
      brief={studioVideoBrief ?? undefined}
      onProductPreview={activeStudioVideoMode === "generate" ? setStudioProduct : undefined}
      onOutputs={activeStudioVideoMode === "generate" ? setStudioOutputs : undefined}
      onFocusOutput={activeStudioVideoMode === "generate" ? focusStudioOutput : undefined}
      focusedOutput={activeStudioVideoMode === "generate" ? focusedStudioOutput : undefined}
      revisionBatch={activeStudioVideoMode === "generate" ? studioRevisionBatch : undefined}
      onClose={() => {
        setSelectedEditingSkill(null);
        requestAnimationFrame(() => chatInputRef.current?.focus());
      }}
    /> : null} batchCutPanel={batchCutOpen || batchCutPreview ? <BatchCutSkillPanel
      key={batchCutPreview?.id ?? "manual"}
      projectId={projectId}
      sources={workflow.sources}
      proposal={batchCutPreview?.proposal}
      preferredRenderJobId={workflow.renderJob?.status === "succeeded" ? workflow.renderJob.id : null}
      onClose={closeBatchCut}
      onUpload={addMedia}
      onPrepare={async (sourceIds) => {
        await runBoundedTasks(sourceIds, 2, (sourceId) => retrySourceMediaIndex(projectId, sourceId, { technicalOnly: true })).then((results) => {
          const failed = results.find((result) => result.status === "rejected");
          if (failed) throw failed.reason;
        });
        await workflow.refreshButton();
      }}
    /> : null} onOpenBatchCut={openBatchCutTools} onToggleMode={() => onSidePanelModeChange(nextAutoVideoSidePanelMode(sidePanelMode))} onOpenAgentPanel={() => onSidePanelModeChange("agent")} onSend={() => { void sendChat(); }} onQuickReply={(value, continuation) => { void sendChat(value, undefined, false, undefined, continuation); }} onBindRallyCatalog={bindRallyCatalogToConversation} onSubmitRallySelection={(rallyIds) => submitUserRallySelection(rallyIds)} onAddRallyToCanvas={(sourceMediaId) => {
      // The asset-library route namespaces persisted uploads as
      // `source-media-${id}`, while the rally catalog intentionally exposes
      // the underlying SourceMedia id. Accept both forms so the plus action
      // remains reliable across uploaded and canvas-backed material.
      const selectedVideo = sourceLibrary?.videos.find((video) => video.id === sourceMediaId || video.id === `source-media-${sourceMediaId}`);
      if (!selectedVideo) {
        toast.info("该素材不在当前剪辑素材列表中");
        return;
      }
      const incoming = initialCanvasNodesFromLibrary({ images: [], videos: [selectedVideo] });
      setNodes((current) => mergeProjectVideoNodes(current, incoming, nodePositionsRef.current));
      updateHiddenMaterials(new Set([...hiddenCanvasNodeIds].filter((id) => !incoming.some((node) => node.id === id))));
      const matchingSource = workflow.sources.find((source) => source.id === sourceMediaId || source.id === selectedVideo.id.replace(/^source-media-/, "") || source.previewUrl === selectedVideo.url);
      if (matchingSource) workflow.setSelectedSourceIds([...new Set([...workflow.selectedSourceIds, matchingSource.id])]);
      toast.success("已添加到无限画布");
    }} onUploadScript={() => scriptInputRef.current?.click()} onUploadAsset={() => void openAccountAssetDialog()} onUploadMedia={() => mediaInputRef.current?.click()} onNewConversation={handleNewConversation} onSwitchConversation={handleSwitchConversation} onRenameConversation={handleRenameConversation} onDeleteConversation={handleDeleteConversation} />
    <Dialog open={accountAssetsOpen} onOpenChange={(open) => { if (!open) closeAccountAssetDialog(); }}>
      <DialogContent className="canvas-floating-chrome flex !h-[85vh] !w-[60vw] !max-w-[60vw] flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>上传资产</DialogTitle>
          <DialogDescription>选择当前账号下任意项目已经生成并保存的视频，加入当前剪辑项目。</DialogDescription>
        </DialogHeader>
        {accountAssetsLoading ? <div className="grid min-h-48 place-items-center text-sm text-muted-foreground"><LoaderCircle className="size-5 animate-spin" /></div> : accountAssetsError ? (
          <p role="alert" className="rounded-lg border border-red-500/25 bg-red-500/[0.06] px-3 py-2 text-sm text-red-700 dark:text-red-300">{accountAssetsError}</p>
        ) : accountAssetVideos.length ? (
          <div className="moyag-scroll min-h-0 flex-1 overflow-y-auto pr-1">
            <div className="space-y-5">
              {accountAssetVideoGroups.map((group) => (
                <section key={group.key} className="space-y-2">
                  <div className="sticky top-0 z-10 flex items-center justify-between rounded-md bg-[#202020]/95 px-2 py-1.5 backdrop-blur">
                    <h3 className="text-sm font-semibold">{group.label}</h3>
                    <span className="text-[11px] text-muted-foreground">{group.videos.length} 个视频</span>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {group.videos.map((video) => (
                      <AccountAssetVideoCard
                        key={video.id}
                        video={video}
                        selected={selectedAccountAssetIds.has(video.id)}
                        busy={accountAssetsAdopting && selectedAccountAssetIds.has(video.id)}
                        deleting={accountAssetDeleting && accountAssetDeleteTarget?.id === video.id}
                        onToggle={() => toggleAccountAssetSelection(video.id)}
                        onDelete={() => setAccountAssetDeleteTarget(video)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        ) : (
          <p className="grid min-h-48 place-items-center text-sm text-muted-foreground">当前账号还没有已经生成并保存的视频。</p>
        )}
        <DialogFooter className="shrink-0 border-t border-border pt-4 sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">已选择 {selectedAccountAssetIds.size} 个视频</p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={closeAccountAssetDialog} disabled={accountAssetsAdopting}>取消</Button>
            <Button
              type="button"
              onClick={() => void adoptSelectedAccountAssets()}
              disabled={selectedAccountAssetIds.size === 0 || accountAssetsAdopting}
            >
              {accountAssetsAdopting ? <><LoaderCircle className="mr-1 size-3.5 animate-spin" />正在上传</> : "确定"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <AlertDialog open={accountAssetDeleteTarget !== null} onOpenChange={(open) => { if (!open && !accountAssetDeleting) setAccountAssetDeleteTarget(null); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>永久删除「{accountAssetDeleteTarget?.title || "生成视频"}」？</AlertDialogTitle>
          <AlertDialogDescription>删除后不可恢复，源视频及其同项目产物会被彻底清理。已经导入其他项目的素材是独立副本，不受影响。</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={accountAssetDeleting}>取消</AlertDialogCancel>
          <AlertDialogAction
            disabled={accountAssetDeleting}
            onClick={(event) => { event.preventDefault(); void deleteSelectedAccountAsset(); }}
          >
            {accountAssetDeleting ? "正在删除" : "永久删除"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <AlertDialog open={finalCutDeleteTarget !== null} onOpenChange={(open) => { if (!open && !finalCutDeletingId) setFinalCutDeleteTarget(null); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{finalCutDeleteTarget?.renderJobId ? "永久删除" : "移除"}「{finalCutDeleteTarget?.title || "自动剪辑成片"}」？</AlertDialogTitle>
          <AlertDialogDescription>{finalCutDeleteTarget?.renderJobId
            ? "删除后不可恢复，只删除这张成片及其同项目产物。已经导入其他项目的素材是独立副本，不受影响。"
            : "这张卡片还没有生成成片，只会从当前画布移除卡片，不会取消自动剪辑任务或其他渲染步骤。"}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={Boolean(finalCutDeletingId)}>取消</AlertDialogCancel>
          <AlertDialogAction
            disabled={Boolean(finalCutDeletingId)}
            onClick={(event) => { event.preventDefault(); void deleteFinalCutOutput(); }}
          >
            {finalCutDeletingId ? "正在处理" : finalCutDeleteTarget?.renderJobId ? "永久删除" : "移除卡片"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <AssetUploadBatchConfirmationDialog key={pendingAssetUploadBatch?.uploads.map((upload) => upload.id).join("|") || "asset-upload-dialog"} projectId={projectId} pending={pendingAssetUploadBatch} sources={workflow.sources.filter((source) => source.kind === "video")} onClose={() => setPendingAssetUploadBatch(null)} onSaved={() => { setPendingAssetUploadBatch(null); setAssetProfilesRefreshKey((current) => current + 1); void workflow.refreshButton(); }} />
      </section></AutoCutAssetScopeContext.Provider></CutReviewProvider></CanvasShotRelationsProvider>;
    }}
  </ScriptDrivenEditingMvp>;
}

type TableTennisRallyPickerProps = Readonly<{
  catalog: RallyCatalogProjection | null;
  loading: boolean;
  error: string | null;
  selectedRallyIds: readonly string[];
  submitted?: boolean;
  disabled: boolean;
  onToggleRally: (rallyId: string) => void;
  onMoveRally: (rallyId: string, direction: -1 | 1) => void;
  onSubmit: () => void | Promise<void>;
  onAddToCanvas: (sourceMediaId: string) => void;
}>;

function EditingQuickReplyBar({ replies, disabled, onSelect }: {
  replies: readonly EditingQuickReply[];
  disabled: boolean;
  onSelect: (value: string) => void;
}) {
  if (!replies.length) return null;
  return <div data-testid="editing-quick-replies" className="mt-2 flex flex-wrap gap-2">
    {replies.map((reply) => <Button key={reply.value} type="button" size="sm" variant="outline" disabled={disabled} onClick={() => onSelect(reply.value)}>{reply.label}</Button>)}
  </div>;
}

/**
 * Read-only catalog affordance.  It only reads the execution-scoped catalog;
 * submitting an order delegates to the official Harness conversation callback
 * supplied by the parent, so this component never writes timeline/DB state.
 */
function TableTennisRallyPicker({ catalog, loading, error, selectedRallyIds, submitted = false, disabled, onToggleRally, onMoveRally, onSubmit, onAddToCanvas }: TableTennisRallyPickerProps) {
  const [submitting, setSubmitting] = useState(false);
  if (!catalog && !loading && !error) return null;
  const selectedSet = new Set(selectedRallyIds);
  const selectedCount = selectedRallyIds.length;
  const locked = disabled || submitting;
  const submit = async () => {
    if (locked || selectedCount === 0) return;
    setSubmitting(true);
    try { await onSubmit(); }
    finally { setSubmitting(false); }
  };
  return <section data-testid="table-tennis-rally-picker" data-catalog-operation-id={catalog?.operationId || undefined} data-catalog-digest={catalog?.catalogDigest || undefined} data-directory-digest={catalog?.directoryDigest || undefined} data-source-snapshot-digest={catalog?.sourceSnapshotDigest || undefined} aria-busy={loading || undefined} className="mb-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.035] p-3 shadow-sm">
    <div className="flex items-center justify-between gap-2">
      <div>
        <p className="text-xs font-semibold text-foreground">乒乓球回合目录</p>
        <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">只读查看官方识别结果；勾选后可用上下箭头保留你的成片顺序。</p>
      </div>
      {catalog ? <span data-testid="table-tennis-rally-count" className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">{selectedCount}/{catalog.rallyCount} 已选</span> : null}
    </div>
    {loading ? <p data-testid="table-tennis-rally-loading" aria-live="polite" className="mt-2 rounded-lg bg-background/60 px-2.5 py-2 text-[10px] text-muted-foreground">正在读取官方回合目录…</p> : null}
    {error ? <p data-testid="table-tennis-rally-error" role="alert" className="mt-2 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-2.5 py-2 text-[10px] leading-4 text-red-700 dark:text-red-300">回合目录暂不可用：{error}</p> : null}
    {catalog && selectedCount === 0 ? <p data-testid="table-tennis-rally-select-hint" className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-2.5 py-2 text-[10px] leading-4 text-amber-800 dark:text-amber-200">请先勾选至少一个回合，再点击“提交官方选择”。</p> : null}
    {catalog ? <ol className="mt-2 max-h-64 space-y-1.5 overflow-y-auto pr-0.5" aria-label="官方乒乓球回合列表">
      {catalog.rallyCatalog.map((rally, catalogIndex) => {
        const checked = selectedSet.has(rally.rallyId);
        const selectedIndex = selectedRallyIds.indexOf(rally.rallyId);
        const title = typeof rally.title === "string" && rally.title.trim() ? rally.title.trim() : `回合 ${catalogIndex + 1}`;
        const sourceName = typeof rally.sourceName === "string" && rally.sourceName.trim() ? rally.sourceName.trim() : rally.sourceMediaId;
        const timeLabel = Number.isFinite(rally.startSeconds) && Number.isFinite(rally.endSeconds)
          ? `${Number(rally.startSeconds).toFixed(1)}s–${Number(rally.endSeconds).toFixed(1)}s`
          : `PTS ${rally.sourceInPts}–${rally.sourceOutPts}`;
        const outcomeLabel = ({
          winner: "得分",
          forced_error: "迫使失误",
          unforced_error: "非受迫失误",
          net: "下网",
          out: "出界",
          missed_return: "漏接",
          double_bounce: "二跳",
          serve_fault: "发球失误",
          unknown: "结果待确认",
        } as Record<string, string>)[String(rally.pointOutcome || "unknown")];
        const qualityLabel = ({ highlight: "精彩回合", ordinary: "普通回合", poor: "低质量", uncertain: "待确认" } as Record<string, string>)[String(rally.rallyQuality || "uncertain")];
        return <li key={rally.rallyId} className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-background/70 px-2 py-1.5">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
            <input type="checkbox" checked={checked} onChange={() => onToggleRally(rally.rallyId)} disabled={locked} className="size-4 shrink-0 accent-emerald-600" aria-label={`选择${title}`} />
            <span className="min-w-0 truncate text-[10px] text-foreground"><span className="font-medium">{title}</span><span className="ml-1 text-muted-foreground">· {sourceName} · {timeLabel}</span></span>
          </label>
          <span title={`${outcomeLabel} · ${qualityLabel}`} className={cn("shrink-0 rounded-full px-1.5 py-0.5 text-[9px]", rally.rallyQuality === "highlight" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : rally.rallyQuality === "poor" ? "bg-red-500/10 text-red-700 dark:text-red-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300")}>{qualityLabel}</span>
          <span className={cn("hidden shrink-0 rounded-full px-1.5 py-0.5 text-[9px] sm:inline", rally.status === "eligible" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300")}>{rally.status === "eligible" ? "可用" : "待复核"}</span>
          <span className="hidden shrink-0 text-[9px] text-muted-foreground sm:inline">{outcomeLabel}</span>
          {checked ? <span className="flex shrink-0 items-center gap-0.5">
            <span className="min-w-5 text-center text-[9px] font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">{selectedIndex + 1}</span>
            <button type="button" className="grid size-11 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40" aria-label={`将${title}上移`} onClick={() => onMoveRally(rally.rallyId, -1)} disabled={locked || selectedIndex <= 0}><ChevronUp className="size-3.5" /></button>
            <button type="button" className="grid size-11 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40" aria-label={`将${title}下移`} onClick={() => onMoveRally(rally.rallyId, 1)} disabled={locked || selectedIndex < 0 || selectedIndex >= selectedRallyIds.length - 1}><ChevronDown className="size-3.5" /></button>
          </span> : null}
          <button type="button" className="grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 disabled:cursor-not-allowed disabled:opacity-40" aria-label={`将${title}添加到无限画布`} title="添加到无限画布" onClick={() => onAddToCanvas(rally.sourceMediaId)} disabled={locked}>
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </li>;
      })}
    </ol> : null}
    <div className="mt-2 flex items-center justify-between gap-2">
      <p className="text-[9px] leading-4 text-muted-foreground">{submitted ? "本次选择已提交，不能重复提交。" : "提交后由官方 Skill 校验目录身份、回合顺序和素材范围。"}</p>
      <button data-testid="table-tennis-rally-submit" type="button" className="min-h-11 shrink-0 rounded-lg bg-emerald-600 px-3 text-[10px] font-medium text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50" onClick={() => void submit()} disabled={locked || !catalog || selectedCount === 0}>{submitting ? "提交中" : submitted ? "已提交" : "提交官方选择"}</button>
    </div>
  </section>;
}

function AccountAssetVideoCard({ video, selected, busy, deleting, onToggle, onDelete }: {
  video: AccountGeneratedVideo;
  selected: boolean;
  busy: boolean;
  deleting: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const rawPlaybackUrl = video.playbackUrl || video.videoUrl || video.previewUrl;
  const playbackUrl = rawPlaybackUrl ? sameOriginApiMediaUrl(rawPlaybackUrl) : null;
  const protectedPlayback = Boolean(playbackUrl && isProtectedApiMediaUrl(playbackUrl));
  const authenticatedPlayback = useSourceMediaPlayback(protectedPlayback ? playbackUrl : null);
  const resolvedPlaybackUrl = protectedPlayback ? authenticatedPlayback.url : playbackUrl;
  const rawThumbnailUrl = video.thumbnailUrl || video.posterUrl;
  const thumbnailUrl = rawThumbnailUrl ? sameOriginApiMediaUrl(rawThumbnailUrl) : null;
  const protectedThumbnail = Boolean(thumbnailUrl && isProtectedApiMediaUrl(thumbnailUrl));
  const authenticatedThumbnail = useSourceMediaPlayback(protectedThumbnail ? thumbnailUrl : null);
  const resolvedThumbnailUrl = protectedThumbnail ? authenticatedThumbnail.url : thumbnailUrl;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${selected ? "取消选择" : "选择"}${video.title}`}
      aria-disabled={busy || deleting}
      onClick={() => { if (!busy && !deleting) onToggle(); }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!busy && !deleting) onToggle();
      }}
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-background/50 text-left transition-colors hover:border-primary/40 hover:bg-accent/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        selected ? "border-primary ring-2 ring-primary/20" : "border-border",
      )}
    >
      <button
        type="button"
        aria-label={selected ? `取消选择${video.title}` : `选择${video.title}`}
        aria-pressed={selected}
        disabled={busy || deleting}
        onClick={(event) => { event.stopPropagation(); onToggle(); }}
        className={cn(
          "absolute left-2 top-2 z-20 grid size-5 place-items-center rounded-full border bg-background/90 shadow-sm",
          selected ? "border-primary bg-primary text-primary-foreground" : "border-white/80 text-transparent",
        )}
      >
        {selected ? <CheckCircle2 className="size-3.5" /> : null}
      </button>
      {video.canDelete ? <button
        type="button"
        aria-label={`永久删除${video.title}`}
        title="永久删除"
        disabled={busy || deleting}
        onClick={(event) => { event.stopPropagation(); onDelete(); }}
        className="absolute right-2 top-2 z-20 grid size-7 place-items-center rounded-full border border-white/70 bg-black/55 text-white shadow-sm transition-colors hover:border-red-300 hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {deleting ? <LoaderCircle className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
      </button> : null}
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-black/30">
        {playing && resolvedPlaybackUrl ? (
          <video
            key={resolvedPlaybackUrl}
            src={resolvedPlaybackUrl}
            controls
            autoPlay
            playsInline
            className="absolute inset-0 size-full bg-black object-contain"
            onError={() => setPlaybackError(authenticatedPlayback.error || "视频加载失败")}
          />
        ) : (
          <>
            <Video className="size-6 text-muted-foreground" />
            {resolvedThumbnailUrl ? (
              <img
                src={resolvedThumbnailUrl}
                alt=""
                className="absolute inset-0 size-full object-cover"
                onError={(event) => { event.currentTarget.style.display = "none"; }}
              />
            ) : null}
            {playing && protectedPlayback && !resolvedPlaybackUrl ? (
              <span className="absolute inset-0 grid place-items-center bg-black/35">
                <LoaderCircle className="size-5 animate-spin text-white" />
              </span>
            ) : null}
            {!playing ? (
              <button
                type="button"
                aria-label={`播放${video.title}`}
                title="播放视频"
                disabled={busy || deleting}
                onClick={(event) => { event.stopPropagation(); setPlaying(true); }}
                className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-900 shadow-lg transition-transform hover:scale-105"
              >
                <Play className="ml-0.5 size-4 fill-current" />
              </button>
            ) : null}
          </>
        )}
        {playbackError ? <span className="absolute inset-x-2 bottom-2 rounded bg-black/70 px-2 py-1 text-center text-[10px] text-red-200">{playbackError}</span> : null}
      </div>
      <div className="p-3">
        <p className="truncate text-sm font-medium">{video.title}</p>
        <p className="mt-1 truncate text-[11px] text-muted-foreground">{video.projectTitle}{video.duration ? ` · ${video.duration} 秒` : ""}</p>
        {busy || deleting ? <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground"><LoaderCircle className="size-3 animate-spin" />{deleting ? "正在永久删除" : "正在上传"}</p> : null}
      </div>
    </div>
  );
}

function AutoVideoChatPanel({ collapsed, projectId, workflow, showOutputFeedback, onLocateOutput, onOpenManual, mode, messages, input, chatSending, chatElapsedMs, inputRef, selectedEditingSkill, assetUploading, assetProfilesRefreshKey, conversations, activeConversationId, onChange, onSelectEditingSkill, batchCutPanel, studioVideoPanel, studioVideoTarget, onClearStudioVideoTarget, onOpenBatchCut, onToggleMode, onOpenAgentPanel, onSend, onQuickReply, onBindRallyCatalog, onSubmitRallySelection, onAddRallyToCanvas, onUploadScript, onUploadAsset, onUploadMedia, onNewConversation, onSwitchConversation, onRenameConversation, onDeleteConversation }: {
  collapsed: boolean;
  projectId: string;
  workflow: AutoCutWorkflowRenderProps;
  showOutputFeedback: boolean;
  onLocateOutput?: () => void;
  onOpenManual?: (timelineRevisionId: string) => void;
  mode: AutoVideoSidePanelMode;
  messages: ChatMessage[];
  input: string;
  chatSending: boolean;
  chatElapsedMs: number;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  selectedEditingSkill: EditingSkillOption | null;
  assetUploading: boolean;
  assetProfilesRefreshKey: number;
  onChange: (value: string) => void;
  onSelectEditingSkill: (skill: EditingSkillOption | null) => void;
  batchCutPanel: React.ReactNode;
  studioVideoPanel: React.ReactNode;
  studioVideoTarget: StudioVideoOutput | null;
  onClearStudioVideoTarget: () => void;
  onOpenBatchCut: () => void;
  onToggleMode: () => void;
  onOpenAgentPanel: () => void;
  onSend: () => void;
  onQuickReply: (value: string, continuation?: BatchCutContinuation) => void;
  onBindRallyCatalog: (binding: NonNullable<AutoVideoConversation["rallyCatalog"]>) => void;
  onSubmitRallySelection: (rallyIds: readonly string[]) => void;
  onAddRallyToCanvas: (sourceMediaId: string) => void;
  onUploadScript: () => void;
  onUploadAsset: () => void;
  onUploadMedia: () => void;
  conversations: readonly AutoVideoConversation[];
  activeConversationId: string;
  onNewConversation: () => void;
  onSwitchConversation: (conversationId: string) => void;
  onRenameConversation: (title: string) => void;
  onDeleteConversation: () => void;
}) {
  const finalRenderAuthorized = conversationAuthorizesFinalRender(messages);
  const canReviewOutput = showOutputFeedback && workflow.renderJob?.status === "succeeded"
    && Boolean(workflow.outputPlaybackUrl) && workflow.outputReadyJobId === workflow.renderJob.id
    && workflow.outputErrorJobId !== workflow.renderJob.id;
  const autoScopeBudgetApprovalRef = useRef<string | null>(null);
  useEffect(() => {
    if (!finalRenderAuthorized || workflow.busyAction !== null || !workflow.agentExecution) return;
    const request = workflow.pendingAgentApprovals.find((candidate) => candidate.kind === "scope_budget");
    if (!request || autoScopeBudgetApprovalRef.current === request.id) return;
    autoScopeBudgetApprovalRef.current = request.id;
    void workflow.approveAgentApproval(request, { authorizeFinalRender: true, autoApproved: true }).finally(() => {
      if (autoScopeBudgetApprovalRef.current === request.id) autoScopeBudgetApprovalRef.current = null;
    });
  }, [finalRenderAuthorized, workflow.agentExecution, workflow.approveAgentApproval, workflow.busyAction, workflow.pendingAgentApprovals]);
  const autoAuthorizedGenerationResumeRef = useRef<string | null>(null);
  useEffect(() => {
    const execution = workflow.agentExecution;
    if (!finalRenderAuthorized
      || execution?.status !== "awaiting_user"
      || execution.assistantRequestInProgress
      || workflow.busyAction !== null
      || workflow.pendingAgentApprovals.length > 0) return;
    const lastAssistant = [...messages].reverse().find((message) => (
      message.role === "assistant" && !message.kind && message.content.trim()
    ));
    if (!lastAssistant || !isRequirementClarificationResponse(lastAssistant.content)) return;
    if (autoAuthorizedGenerationResumeRef.current === execution.id) return;
    autoAuthorizedGenerationResumeRef.current = execution.id;
    onQuickReply("直接生成");
  }, [
    finalRenderAuthorized,
    messages,
    onQuickReply,
    workflow.agentExecution,
    workflow.busyAction,
    workflow.pendingAgentApprovals.length,
  ]);
  const uploadFailures = workflow.uploadBatch.filter((item) => item.status === "failed");
  const uploadCompleted = workflow.uploadBatch.filter((item) => ["succeeded", "deduplicated"].includes(item.status)).length;
  const isAgentMode = mode === "agent";
  const panelRef = useRef<HTMLElement | null>(null);
  const chatMessagesRef = useRef<HTMLDivElement>(null);
  const previousConversationRef = useRef(activeConversationId);
  useLayoutEffect(() => {
    if (previousConversationRef.current === activeConversationId) return;
    previousConversationRef.current = activeConversationId;
    const element = chatMessagesRef.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Keep the input, header and scroller mounted. Only the new conversation body comes into focus.
    const animation = element.animate([
      { opacity: 0.36, filter: "blur(5px)", transform: "translateY(3px)" },
      { opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" },
    ], { duration: 230, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    return () => animation.cancel();
  }, [activeConversationId]);
  const chatStickToBottomRef = useRef(true);
  const chatInitialScrollPendingRef = useRef(true);
  const conversationScrollRef = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const element = chatMessagesRef.current;
    if (!element) return;
    const savedTop = conversationScrollRef.current.get(activeConversationId);
    element.scrollTop = savedTop ?? element.scrollHeight;
    chatStickToBottomRef.current = element.scrollHeight - element.scrollTop - element.clientHeight < 80;
    chatInitialScrollPendingRef.current = false;
    return () => { conversationScrollRef.current.set(activeConversationId, element.scrollTop); };
  }, [activeConversationId]);
  const rallyCatalogAutoOpenedRef = useRef<string | null>(null);
  const previousModeRef = useRef<AutoVideoSidePanelMode | null>(null);
  const panelResizeRef = useRef<Readonly<{ pointerId: number; startX: number; startWidth: number }> | null>(null);
  const [editingSkills, setEditingSkills] = useState<EditingSkillOption[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(true);
  const [skillsLoadFailed, setSkillsLoadFailed] = useState(false);
  const [skillRefreshKey, setSkillRefreshKey] = useState(0);
  const [slashSkillMenuOpen, setSlashSkillMenuOpen] = useState(false);
  useEffect(() => {
    if (!slashSkillMenuOpen) return;
    const dismiss = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && !target.closest('[data-auto-video-skill-row], [data-auto-video-tour-composer]')) setSlashSkillMenuOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [slashSkillMenuOpen]);
  const [mentionHit, setMentionHit] = useState<MentionHit | null>(null);
  const [panelWidthBounds, setPanelWidthBounds] = useState(() => autoVideoChatPanelWidthBounds(0));
  const [panelWidth, setPanelWidth] = useState<number | null>(null);
  const [skillOpen, setSkillOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [deleteConversationOpen, setDeleteConversationOpen] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");
  const tableTennisExecution = workflow.agentExecution?.tableTennis || null;
  const tableTennisCatalogIdentity = tableTennisExecution?.catalog || null;
  const tableTennisExecutionId = workflow.agentExecution?.id || null;
  const tableTennisSkillLoaded = workflow.agentExecution?.skillBinding?.id === "table-tennis-rally"
    && Boolean(workflow.agentExecution.skillLoadEvidence && workflow.agentExecution.skillRoute);
  const [rallyCatalog, setRallyCatalog] = useState<RallyCatalogProjection | null>(null);
  const [rallyCatalogLoading, setRallyCatalogLoading] = useState(false);
  const [rallyCatalogError, setRallyCatalogError] = useState<string | null>(null);
  const canvasRelations = useCanvasShotRelations();
  const [fallbackRallyIds, setFallbackRallyIds] = useState<string[]>([]);
  const selectedRallyIds = canvasRelations?.selectedRallyIds ?? fallbackRallyIds;
  const setSelectedRallyIds = canvasRelations?.setSelectedRallyIds ?? setFallbackRallyIds;
  const groupedRounds = useMemo(() => groupMessagesIntoRounds(messages), [messages]);
  const lastBatchActionMessage = messages.findLast((message) => message.role === "assistant" && !message.kind);
  const batchSourceUploaded = workflow.sources.some((source) =>
    source.kind === "video" && source.storageStatus === "available");
  const pendingBatchIds = lastBatchActionMessage?.pendingSourceIds;
  const batchSourcesSettled = (pendingBatchIds ?? []).every((id) => workflow.sources.some((source) =>
    source.id === id && (source.readabilityStatus === "failed" || source.frameIndexStatus === "failed"
      || source.storageStatus === "missing" || source.storageStatus === "unavailable"
      || (source.readabilityStatus === "ready" && source.frameIndexStatus === "ready"))));
  const activeConversation = conversations.find((conversation) => conversation.id === activeConversationId);
  const persistedRallySelection = tableTennisExecution?.selection || null;
  const persistedRallySelectionKey = persistedRallySelection
    ? `${persistedRallySelection.operationId}:${persistedRallySelection.catalogOperationId}:${persistedRallySelection.selectionDigest}:${persistedRallySelection.rallyIds.join(",")}`
    : "none";
  useEffect(() => {
    let cancelled = false;
    if (!tableTennisSkillLoaded || !tableTennisExecutionId || !tableTennisCatalogIdentity) {
      queueMicrotask(() => {
        if (cancelled) return;
        setRallyCatalog(null);
        setRallyCatalogLoading(false);
        setRallyCatalogError(null);
      });
      return () => { cancelled = true; };
    }
    queueMicrotask(() => {
      if (cancelled) return;
      setRallyCatalog(null);
      setRallyCatalogLoading(true);
      setRallyCatalogError(null);
    });
    void getRallyCatalog(projectId, tableTennisExecutionId)
      .then((catalog) => {
        if (cancelled) return;
        const identityMatches = catalog.operationId === tableTennisCatalogIdentity.operationId
          && catalog.catalogDigest === tableTennisCatalogIdentity.catalogDigest
          && catalog.directoryDigest === tableTennisCatalogIdentity.directoryDigest
          && catalog.sourceSnapshotDigest === tableTennisCatalogIdentity.sourceSnapshotDigest;
        if (!identityMatches) {
          setRallyCatalogError("目录身份已变化，请刷新后重新读取官方结果");
          return;
        }
        setRallyCatalog(catalog);
      })
      .catch((error) => {
        if (!cancelled) setRallyCatalogError(error instanceof Error ? error.message : "官方回合目录读取失败");
      })
      .finally(() => {
        if (!cancelled) setRallyCatalogLoading(false);
      });
    return () => { cancelled = true; };
  }, [projectId, tableTennisCatalogIdentity?.catalogDigest, tableTennisCatalogIdentity?.directoryDigest, tableTennisCatalogIdentity?.operationId, tableTennisCatalogIdentity?.sourceSnapshotDigest, tableTennisExecutionId, tableTennisSkillLoaded]);
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (!persistedRallySelection || persistedRallySelection.catalogOperationId !== tableTennisCatalogIdentity?.operationId) {
        setSelectedRallyIds([]);
        return;
      }
      setSelectedRallyIds([...persistedRallySelection.rallyIds]);
    });
    return () => { cancelled = true; };
  }, [persistedRallySelectionKey, tableTennisCatalogIdentity?.operationId]);
  useEffect(() => {
    const catalogOperationId = tableTennisCatalogIdentity?.operationId;
    if (!catalogOperationId || workflow.agentExecution?.status !== "awaiting_user") return;
    if (rallyCatalogAutoOpenedRef.current === catalogOperationId) return;
    rallyCatalogAutoOpenedRef.current = catalogOperationId;
    const lastRoundIndex = groupedRounds.length - 1;
    const lastRound = groupedRounds[lastRoundIndex];
    const roundId = lastRound ? `round:${lastRoundIndex}:${lastRound.user?.id || "unbound"}` : null;
    if (tableTennisExecutionId && roundId) {
      onBindRallyCatalog({
        executionId: tableTennisExecutionId,
        operationId: catalogOperationId,
        roundId,
      });
    }
    if (!isAgentMode) onOpenAgentPanel();
  }, [groupedRounds, isAgentMode, onBindRallyCatalog, onOpenAgentPanel, tableTennisCatalogIdentity?.operationId, tableTennisExecutionId, workflow.agentExecution?.status]);
  const toggleRally = (rallyId: string) => {
    if (!rallyCatalog?.rallyCatalog.some((rally) => rally.rallyId === rallyId)) return;
    setSelectedRallyIds((current) => current.includes(rallyId) ? current.filter((id) => id !== rallyId) : [...current, rallyId]);
  };
  const moveRally = (rallyId: string, direction: -1 | 1) => {
    setSelectedRallyIds((current) => moveRallySelection(current, rallyId, direction));
  };
  const rallySelectionSubmitted = Boolean(persistedRallySelection);
  const rallyPickerDisabled = Boolean(canvasRelations?.busy) || chatSending
    || rallyCatalogLoading
    || !rallyCatalog
    || rallySelectionSubmitted
    || !canConverseAgentExecution(workflow.agentExecution);
  const activeRallyCatalogBinding = activeConversation?.rallyCatalog;
  const currentCatalogOperationId = tableTennisCatalogIdentity?.operationId || null;
  const showRallyPickerMessage = tableTennisSkillLoaded
    && Boolean(currentCatalogOperationId)
    && activeRallyCatalogBinding?.executionId === tableTennisExecutionId
    && activeRallyCatalogBinding?.operationId === currentCatalogOperationId
    && (workflow.agentExecution?.status === "awaiting_user" || Boolean(persistedRallySelection));
  const slashQuery = slashEditingSkillQuery(input);
  const batchCutSelected = selectedEditingSkill?.id === BATCH_CUT_SKILL_ID;
  const canSend = canSendEditingChatInput(input, Boolean(mentionHit || slashSkillMenuOpen), chatSending);
  const dismissSkillPicker = () => {
    setSlashSkillMenuOpen(false);
    if (slashQuery !== null) {
      onChange(removeSlashEditingSkillToken(input));
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      panelRef.current?.querySelector<HTMLButtonElement>('[data-testid="select-editing-skill"]')?.focus();
    }
  };
  const dismissMentionPicker = () => {
    setMentionHit(null);
    inputRef.current?.focus();
  };
  const firstPickerOption = () => panelRef.current?.querySelector<HTMLButtonElement>(mentionHit
    ? '#editing-material-mention-menu [role="option"]'
    : slashQuery ? '#video-editing-slash-menu [data-skill-match]' : '#video-editing-slash-menu [role="option"]');
  const displayedSkills = editingSkills.filter((skill) => !slashQuery || (skill.name + " " + (skill.description || "")).toLocaleLowerCase().includes(slashQuery.toLocaleLowerCase()));
  const selectedSkillNeedsOfficialTableTennis = selectedEditingSkill?.sourceKind === "user"
    && /乒乓球/.test(selectedEditingSkill.name);
  const mentionCandidates = useMemo(() => {
    if (!mentionHit) return [];
    const query = mentionHit.query.toLocaleLowerCase();
    return agentMentionableItems(workflow.sources, workflow.scripts)
      .filter((source) => !query || source.label.toLocaleLowerCase().includes(query) || source.kind.toLocaleLowerCase().includes(query))
      .slice(0, 12);
  }, [mentionHit, workflow.scripts, workflow.sources]);
  const latestMessageContent = messages[messages.length - 1]?.content || "";
  const handleMessagesScroll = () => {
    const element = chatMessagesRef.current;
    if (!element) return;
    const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
    chatStickToBottomRef.current = shouldAutoScrollChat({ distanceFromBottom });
  };
  const handleSend = () => {
    if (!canSend) return;
    // A deliberate send should reveal the new user bubble and its response,
    // even when the user was reading an older part of the conversation.
    chatStickToBottomRef.current = true;
    setMentionHit(null);
    setSlashSkillMenuOpen(false);
    onSend();
  };
  const refreshMention = (value: string, caret: number) => {
    const nextMention = detectMention(value, caret);
    setMentionHit(nextMention);
    if (nextMention) setSlashSkillMenuOpen(false);
  };
  const handleMentionPick = (item: EditingMaterialMentionItem) => {
    if (!mentionHit) return;
    const next = applyMentionToInput(input, mentionHit, item.label);
    const nextCaret = mentionHit.start + item.label.length + 2;
    onChange(next);
    if (!workflow.inputSelectionLocked) {
      if (item.kind === "video") {
        workflow.setSelectedSourceIds([...new Set([...workflow.selectedSourceIds, item.id])]);
      } else if (item.scriptId) {
        const selectedScript = workflow.scripts.find((script) => script.script.id === item.scriptId);
        if (selectedScript) workflow.selectScript(selectedScript);
      }
    }
    setMentionHit(null);
    setSlashSkillMenuOpen(false);
    window.requestAnimationFrame(() => {
      const element = inputRef.current;
      if (!element) return;
      element.focus();
      element.setSelectionRange(nextCaret, nextCaret);
    });
  };
  const beginPanelResize = (event: PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel || !panelWidthBounds.min) return;
    event.preventDefault();
    event.stopPropagation();
    panelResizeRef.current = { pointerId: event.pointerId, startX: event.clientX, startWidth: panel.getBoundingClientRect().width };
    event.currentTarget.setPointerCapture(event.pointerId);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };
  const updatePanelResize = (event: PointerEvent<HTMLDivElement>) => {
    const resize = panelResizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    const nextWidth = clampAutoVideoChatPanelWidth(resize.startWidth + resize.startX - event.clientX, window.innerWidth);
    if (nextWidth) setPanelWidth(nextWidth);
  };
  const finishPanelResize = (event: PointerEvent<HTMLDivElement>) => {
    const resize = panelResizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    panelResizeRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    const finalWidth = panelRef.current ? Math.round(panelRef.current.getBoundingClientRect().width) : panelWidth;
    if (finalWidth !== null) {
      try { window.localStorage.setItem("moyag:auto-video-chat-panel-width", String(finalWidth)); } catch { /* Width persistence is optional. */ }
    }
  };
  const resetPanelWidth = () => {
    setPanelWidth(null);
    try { window.localStorage.removeItem("moyag:auto-video-chat-panel-width"); } catch { /* Width persistence is optional. */ }
  };
  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      authFetch("/api/skills?category=video_editing").then(async (response) => {
        if (!response.ok) throw new Error("builtin skills unavailable");
        const payload = await response.json() as { skills?: EditingSkillOption[] };
        return Array.isArray(payload.skills) ? payload.skills : [];
      }),
      authFetch("/api/user-skills").then(async (response) => {
        if (!response.ok) throw new Error("user skills unavailable");
        const payload = await response.json() as EditingSkillOption[] | { skills?: EditingSkillOption[] };
        return Array.isArray(payload) ? payload : Array.isArray(payload.skills) ? payload.skills : [];
      }),
    ]).then(([builtins, custom]) => {
      if (cancelled) return;
      const byId = new Map<string, EditingSkillOption>();
      [
        ...builtins.map((skill) => ({ ...skill, sourceKind: "builtin" as const })),
        ...custom.map((skill) => ({ ...skill, sourceKind: "user" as const })),
      ].forEach((skill) => { if (skill.id && skill.name) byId.set(skill.id, skill); });
      setEditingSkills([...byId.values()]);
      setSkillsLoadFailed(false);
    }).catch(() => { if (!cancelled) setSkillsLoadFailed(true); }).finally(() => { if (!cancelled) setSkillsLoading(false); });
    return () => { cancelled = true; };
  }, [skillRefreshKey]);
  const selectEditingSkill = (skill: EditingSkillOption) => {
    onSelectEditingSkill(skill.id === AUTO_EDITING_SKILL_ID ? null : skill);
    onChange(removeSlashEditingSkillToken(input));
    setMentionHit(null);
    setSlashSkillMenuOpen(false);
    if (skill.id !== BATCH_CUT_SKILL_ID && !studioVideoSkillMode(skill.id)) window.setTimeout(() => inputRef.current?.focus(), 0);
  };
  const startRename = () => {
    if (chatSending || !activeConversation) return;
    setRenameDraft(activeConversation.title);
    setRenaming(true);
  };
  const commitRename = () => {
    const title = renameDraft.trim();
    if (title) onRenameConversation(title);
    setRenaming(false);
  };
  const showBatchCutPanel = Boolean(batchCutPanel);
  useEffect(() => {
    if (!isAgentMode || (!messages.length && !chatSending)) return;
    const element = chatMessagesRef.current;
    if (!element) return;
    if (chatInitialScrollPendingRef.current || chatStickToBottomRef.current) {
      element.scrollTop = element.scrollHeight;
    }
    chatInitialScrollPendingRef.current = false;
  }, [chatSending, isAgentMode, latestMessageContent, messages.length, showBatchCutPanel, showRallyPickerMessage]);
  useLayoutEffect(() => {
    const previousMode = previousModeRef.current;
    previousModeRef.current = mode;
    if (mode !== "agent" || previousMode !== "workflow") return;
    // Switching from task progress should put the caret where the next keyboard action
    // belongs. Otherwise the mode button keeps focus and a following Enter natively clicks
    // it back to task progress, which looks like the chat is toggling by itself.
    inputRef.current?.focus({ preventScroll: true });
  }, [inputRef, mode]);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = Number(window.localStorage.getItem("moyag:auto-video-chat-panel-width"));
        if (Number.isFinite(stored) && stored > 0) {
          const width = clampAutoVideoChatPanelWidth(stored, window.innerWidth);
          if (width) setPanelWidth(width);
        }
      } catch { /* Width persistence is optional. */ }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const syncBounds = () => {
      const bounds = autoVideoChatPanelWidthBounds(window.innerWidth);
      setPanelWidthBounds(bounds);
      setPanelWidth((current) => current === null ? null : clampAutoVideoChatPanelWidth(current, window.innerWidth));
    };
    syncBounds();
    window.addEventListener("resize", syncBounds);
    return () => {
      window.removeEventListener("resize", syncBounds);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, []);
  const panelInlineStyle = panelWidthBounds.min > 0 && panelWidth !== null
    ? ({
      "--auto-video-chat-panel-width": `${panelWidth}px`,
      "--auto-video-chat-panel-min-width": `${panelWidthBounds.min}px`,
    } as CSSProperties)
    : undefined;
  return <aside id="auto-video-chat-rail" inert={collapsed && panelWidthBounds.min > 0} ref={panelRef} data-auto-video-chat-panel data-width-customized={panelWidth !== null ? "true" : undefined} style={panelInlineStyle} className={cn("editing-chat-panel canvas-chat-panel-aligned canvas-floating-chrome relative flex min-h-[480px] w-full shrink-0 flex-col border-t border-border text-foreground lg:min-h-0", CHAT_PANEL_WIDTH_CLASS, "lg:border-l lg:border-t-0")}>
    {panelWidthBounds.min > 0 ? <div
      role="separator"
      aria-orientation="vertical"
      aria-label="拖动调整 Agent 宽度"
      title="拖动调整宽度，双击恢复默认"
      onPointerDown={beginPanelResize}
      onPointerMove={updatePanelResize}
      onPointerUp={finishPanelResize}
      onPointerCancel={finishPanelResize}
      onDoubleClick={resetPanelWidth}
      className="group absolute -left-1 top-0 z-30 hidden h-full w-2 cursor-ew-resize touch-none select-none lg:block"
    >
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-transparent transition-colors group-hover:bg-primary/45 group-active:bg-primary" />
    </div> : null}
    <div data-panel-mode={mode} className="min-h-0 flex flex-1 flex-col">
      <div data-testid="auto-video-conversation-header" data-conversation-bar className="flex h-10 shrink-0 items-center gap-1.5 border-b border-white/10 px-4">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          {renaming && activeConversationId ? <input data-conversation-rename-input aria-label="对话名称" autoFocus value={renameDraft} onChange={(event) => setRenameDraft(event.target.value)} onKeyDown={(event) => { if (isImeCompositionKey(event) || event.key === "Process") return; if (isEnterKey(event)) { event.preventDefault(); commitRename(); } if (event.key === "Escape") { event.preventDefault(); setRenaming(false); } }} onBlur={() => setRenaming(false)} maxLength={40} placeholder="对话名称，Enter 保存" className="h-10 min-w-0 flex-1 rounded-xl border border-primary/45 bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/25" /> : <>
            <MessagesSquare className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button data-conversation-picker aria-label="切换 AI 对话" disabled={chatSending} className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left text-sm">
                  <span className="min-w-0 flex-1 truncate">{activeConversation?.title || "AI 对话"}</span><ChevronDown className="size-3.5 shrink-0 opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="conversation-picker-menu min-w-56 max-w-80 motion-reduce:animate-none">
                <DropdownMenuRadioGroup value={activeConversationId} onValueChange={onSwitchConversation}>
                  {conversations.map((conversation) => <DropdownMenuRadioItem key={conversation.id} value={conversation.id} className="min-h-9"><span className="truncate">{conversation.title}</span></DropdownMenuRadioItem>)}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <MotionControlGroup data-conversation-actions className="relative flex shrink-0 items-center gap-0.5">
            <button data-conversation-new type="button" title="新建对话" aria-label="新建对话" onClick={onNewConversation} disabled={chatSending} className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-background text-foreground hover:bg-accent disabled:opacity-40"><Plus className="size-5" /></button>
            <button data-conversation-rename type="button" title="重命名当前对话" aria-label="重命名当前对话" onClick={startRename} disabled={chatSending || !activeConversationId} className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-background text-foreground hover:bg-accent disabled:opacity-40"><Pencil className="size-5" /></button>
            <button data-conversation-delete type="button" title="删除当前对话" aria-label="删除当前对话" onClick={() => setDeleteConversationOpen(true)} disabled={chatSending} className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-background text-muted-foreground hover:bg-accent hover:text-destructive disabled:opacity-40"><Trash2 className="size-5" /></button>
            <button data-conversation-distill type="button" title={messages.length === 0 ? "创建自定义 Skill" : "基于当前对话创建技能"} aria-label={messages.length === 0 ? "创建自定义 Skill" : "基于当前对话创建技能"} onClick={() => setSkillOpen(true)} disabled={chatSending} className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-background text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"><FlaskConical className="size-5" /></button>
            </MotionControlGroup>
          </>}
        </div>
      </div>
      {isAgentMode ? <div className="flex min-h-0 flex-1 flex-col">
        <div ref={chatMessagesRef} onScroll={handleMessagesScroll} data-testid="auto-video-chat-messages" className="moyag-scroll min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {!messages.length && !studioVideoPanel && <div className="space-y-3 px-1 py-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles aria-hidden="true" className="size-4 text-primary" />你好，我是 MOYAG 剪辑助手
            </div>
            <p className="text-sm leading-6 text-foreground/85">我可以帮你剪短视频、整理分镜，或用同一批素材做多个版本。也可以用商品图生成短片，或按参考视频复刻。</p>
            <p className="text-sm leading-6 text-muted-foreground">{batchCutSelected
              ? "告诉我你想怎么混剪。我会先看项目里有哪些视频，再问你还缺的信息。"
              : canReviewOutput
                ? "告诉我想怎么调整这条成片，我会跟你确认需要的细节。"
                : "告诉我你想剪成什么样。你可以先说目标，有缺的素材或信息，我会再问你。"}
            </p>
            {!batchCutSelected && <div className="flex flex-wrap gap-2">
              {[["剪一条短片", EDITING_REQUEST_EXAMPLE], ["做多个版本", "我想用这些素材做多个版本"], ["生成爆款", "生成爆款"], ["复刻爆款", "复刻爆款"]].map(([label, draft]) =>
                <Button key={label} type="button" variant="flat" size="sm" data-editing-feedback disabled={Boolean(input.trim()) || chatSending} onClick={() => {
                  onChange(draft);
                  inputRef.current?.focus();
                }}>{label}</Button>)}
            </div>}
          </div>}
          {groupedRounds.map((round, index, rounds) => {
            const roundId = `round:${index}:${round.user?.id || "unbound"}`;
            const showRallyPickerForRound = showRallyPickerMessage && activeRallyCatalogBinding?.roundId === roundId;
            return (
              <div key={round.user?.id || `round-${index}`} className="space-y-3">
                {round.user ? <MessageRenderer key={round.user.id} message={round.user} /> : null}
                {showRallyPickerForRound ? <div data-testid="table-tennis-rally-picker-message" className="flex justify-start">
                  <div className="w-full max-w-[92%]">
                    <TableTennisRallyPicker catalog={rallyCatalog} loading={rallyCatalogLoading} error={rallyCatalogError} selectedRallyIds={selectedRallyIds} submitted={rallySelectionSubmitted} disabled={rallyPickerDisabled} onToggleRally={toggleRally} onMoveRally={moveRally} onSubmit={() => onSubmitRallySelection(selectedRallyIds)} onAddToCanvas={onAddRallyToCanvas} />
                  </div>
                </div> : null}
                {round.finals.map((message) => {
                  if (showRallyPickerForRound && message.role === "assistant") return null;
                  if (message.status === "streaming" && !message.content.trim()) return null;
                  const quickReplies = message.role === "assistant" && message.status !== "error"
                    ? deriveEditingQuickReplies(message.content)
                    : [];
                  const actionDisabled = chatSending
                    || index !== rounds.length - 1
                    || message.id !== round.finals.at(-1)?.id;
                  const batchAction = lastBatchActionMessage?.id === message.id ? lastBatchActionMessage.batchCutAction : undefined;
                  const canContinueBatch = (batchAction === "upload" && batchSourceUploaded) || (batchAction === "wait" && batchSourcesSettled);
                  return <div key={message.id}>
                    <MessageRenderer message={message} />
                    <EditingQuickReplyBar replies={quickReplies} disabled={actionDisabled} onSelect={onQuickReply} />
                    {batchCutSelected && batchAction && batchAction !== "reply" && !actionDisabled && !input.trim() && <div className="mt-1 flex flex-wrap gap-2">
                      {batchAction === "upload" && !canContinueBatch && <Button variant="outline" size="sm" disabled={workflow.inputSelectionLocked || workflow.busyAction !== null} onClick={onUploadMedia}>上传视频</Button>}
                      {canContinueBatch && <Button variant="outline" size="sm" onClick={() => onQuickReply("按刚才的要求继续", lastBatchActionMessage?.batchCutContinuation)}>继续混剪</Button>}
                      {batchAction === "preview" && !batchCutPanel && <Button variant="outline" size="sm" onClick={() => onQuickReply("按刚才的要求重新查看混剪方案")}>再看混剪方案</Button>}
                    </div>}
                  </div>;
                })}
              </div>
            );
          })}
          {batchCutPanel}
          {studioVideoPanel}
          {chatSending ? <div data-testid="agent-chat-thinking" role="status" aria-live="polite" className="sr-only">正在实时更新剪辑状态</div> : null}
          {chatSending ? <div data-testid="agent-chat-progress" role="status" aria-live="polite" aria-label={agentChatProgressCopy(chatElapsedMs).label} className="flex items-center gap-2 px-1 py-1.5 text-xs text-muted-foreground"><span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-primary" /><span>{agentChatProgressCopy(chatElapsedMs).label}</span></div> : null}
        </div>
        <div className="shrink-0 p-4 pt-2">
          <div data-auto-video-tour-status>
            {chatSending || workflow.pendingAgentApprovals.length || (!showOutputFeedback && selectedEditingSkill?.id !== STUDIO_VIDEO_SKILLS.generate.id) ? <p className="mb-2 px-1 text-xs text-muted-foreground" role="status">{chatSending ? "正在处理你的请求…" : workflow.pendingAgentApprovals.length ? "有一项操作需要你确认" : "成片生成后，可以在这里定位"}</p> : null}
            {showOutputFeedback ? <AutoVideoOutputFeedback workflow={workflow} onLocate={onLocateOutput} /> : null}
          </div>
          <AutoVideoUploadFeedback workflow={workflow} />
          <AutoVideoUserActions workflow={workflow} authorizeFinalRender={finalRenderAuthorized} />
          <div data-auto-video-skill-row className="relative mb-2 flex items-center gap-2 px-1 text-xs text-muted-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>剪辑技能</span>
            <span className="font-medium text-foreground">{selectedEditingSkill?.name || "自动选择"}</span>
            {batchCutSelected && !batchCutPanel && <Button type="button" variant="ghost" size="sm" disabled={chatSending} onClick={onOpenBatchCut}>手动安排片段</Button>}
            <button data-testid="select-editing-skill" type="button" aria-controls={slashSkillMenuOpen ? "video-editing-slash-menu" : undefined} onKeyDown={(event) => {
              if (event.key === "Escape" && slashSkillMenuOpen) {
                event.preventDefault();
                dismissSkillPicker();
                return;
              }
              if (event.key !== "ArrowDown") return;
              event.preventDefault(); setSlashSkillMenuOpen(true);
              requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('#video-editing-slash-menu [role="option"]')?.focus());
            }} aria-haspopup="listbox" aria-expanded={slashSkillMenuOpen} disabled={chatSending || skillsLoading} onClick={() => setSlashSkillMenuOpen((open) => !open)} className="ml-auto inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-transparent px-2 text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40" title="选择剪辑 Skill">
              <ChevronDown className={cn("size-3.5 transition-transform", slashSkillMenuOpen && "rotate-180")} />
              选择 Skill
            </button>
            {slashSkillMenuOpen ? <EditingSkillSlashMenu id="video-editing-slash-menu" selectedId={selectedEditingSkill?.id || AUTO_EDITING_SKILL_ID} skills={displayedSkills} hasQuery={Boolean(slashQuery)} loading={skillsLoading} loadFailed={skillsLoadFailed} onSelect={selectEditingSkill} onDismiss={dismissSkillPicker} /> : null}
          </div>
          {selectedSkillNeedsOfficialTableTennis ? <p data-testid="official-table-tennis-skill-required" role="alert" className="mb-2 rounded-lg border border-amber-500/30 bg-amber-500/[0.06] px-2.5 py-1.5 text-[10px] leading-4 text-amber-800 dark:text-amber-200">当前是自定义乒乓球 Skill，不会加载官方 table-tennis-rally 工具。请改选不带“（自定义）”的内置模板。</p> : null}
          {studioVideoTarget ? <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">正在修改 {studioVideoTarget.label} · {studioVideoTarget.title}</span>
            <button type="button" onClick={onClearStudioVideoTarget} className="shrink-0 rounded px-2 py-1 hover:bg-accent">取消选中</button>
          </div> : null}
          <div data-editing-composer className="relative rounded-md border border-white/10 bg-[#222] p-2.5">
            {mentionHit ? <EditingMaterialMentionMenu id="editing-material-mention-menu" items={mentionCandidates} onSelect={handleMentionPick} onDismiss={dismissMentionPicker} /> : null}
            <textarea
              data-auto-video-tour-composer
              ref={inputRef}
              aria-label="给 MOYAG 发消息"
              aria-describedby="auto-video-chat-keyboard-hint"
              aria-keyshortcuts="Enter Shift+Enter"
              aria-autocomplete="list"
              aria-controls={mentionHit ? "editing-material-mention-menu" : slashSkillMenuOpen ? "video-editing-slash-menu" : undefined}
              value={input}
              readOnly={chatSending}
              aria-busy={chatSending || undefined}
              onChange={(event) => {
                const value = event.target.value;
                const caret = event.target.selectionStart ?? value.length;
                onChange(value);
                refreshMention(value, caret);
                setSlashSkillMenuOpen(detectMention(value, caret) ? false : slashEditingSkillQuery(value) !== null);
              }}
              onFocus={() => {
                if (!chatSending && slashQuery !== null) setSlashSkillMenuOpen(true);
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                if ((event.key === "ArrowDown" || event.key === "ArrowUp") && (mentionHit || slashSkillMenuOpen)) {
                  event.preventDefault();
                  const menu = mentionHit ? "editing-material-mention-menu" : "video-editing-slash-menu";
                  const option = event.key === "ArrowDown" ? firstPickerOption()
                    : Array.from(panelRef.current?.querySelectorAll<HTMLButtonElement>(`#${menu} [role="option"]`) ?? []).at(-1);
                  option?.focus();
                  return;
                }
                if (event.key === "Escape" && (mentionHit || slashSkillMenuOpen)) {
                  event.preventDefault();
                  event.stopPropagation();
                  if (mentionHit) dismissMentionPicker();
                  else dismissSkillPicker();
                  return;
                }
                if (isPlainEnterSubmit(event)) {
                  event.preventDefault();
                  event.stopPropagation();
                  if (mentionHit || slashSkillMenuOpen) firstPickerOption()?.click();
                  else handleSend();
                }
              }}
              onBlur={(event) => { if (!(event.relatedTarget instanceof Element) || !event.relatedTarget.closest("#editing-material-mention-menu")) window.setTimeout(() => setMentionHit(null), 150); }}
              placeholder={chatSending ? "MOYAG 正在处理…" : batchCutSelected ? "告诉我这些视频要怎么混剪" : selectedEditingSkill?.id === STUDIO_VIDEO_SKILLS.generate.id ? studioVideoTarget ? "说说这条成片要改哪里" : "说说你想怎么拍，或输入 @ 引用素材" : "描述你想怎么剪，输入 @ 引用素材"}
              className={cn("min-h-16 w-full resize-none border-0 bg-transparent px-1 py-1 text-sm leading-6 outline-none placeholder:text-muted-foreground", chatSending && "opacity-60")}
            />
            <div className="flex justify-end px-1 pt-1 text-[10px] leading-4 text-muted-foreground"><span id="auto-video-chat-keyboard-hint">{slashSkillMenuOpen || mentionHit ? "↑ ↓ 浏览 · Enter 选择 · Esc 关闭" : "Enter 发送 · Shift+Enter 换行 · / 选择技能"}</span></div>
            <div className="mt-1 flex items-center gap-1 border-t border-border/70 pt-2">
              <MotionControlGroup className="relative flex min-w-0 items-center gap-1">
              <span data-auto-video-tour-upload className="inline-flex"><ChatToolButton label="上传素材" onClick={onUploadMedia} disabled={workflow.inputSelectionLocked || workflow.busyAction !== null}><Upload className="size-3.5" /></ChatToolButton></span>
              <ChatToolButton label="上传脚本" onClick={onUploadScript} disabled={workflow.inputSelectionLocked || workflow.busyAction !== null}><FileUp className="size-3.5" /></ChatToolButton>
              <ChatToolButton label={assetUploading ? "正在识别资产" : "上传资产"} onClick={onUploadAsset} disabled={assetUploading || workflow.inputSelectionLocked || workflow.busyAction !== null}><ImagePlus className="size-3.5" /></ChatToolButton>
              </MotionControlGroup>
              <span className="flex-1" />
              <ChatIconButton label={chatSending ? "正在发送" : "发送消息"} onClick={handleSend} disabled={!canSend}>{chatSending ? "发送中…" : "发送"}</ChatIconButton>
            </div>
          </div>
        </div>
      </div> : <div className="moyag-scroll min-h-0 flex-1 overflow-y-auto p-4"><AutoCutWorkflowPanel workflow={workflow} onOpenManual={onOpenManual} onOpenChat={onToggleMode} onUploadMedia={onUploadMedia} onUploadScript={onUploadScript} assetProfilesRefreshKey={assetProfilesRefreshKey} authorizeFinalRender={finalRenderAuthorized} /></div>}
    </div>
    <AlertDialog open={deleteConversationOpen} onOpenChange={setDeleteConversationOpen}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>删除当前对话？</AlertDialogTitle><AlertDialogDescription>将删除“{activeConversation?.title || "AI 对话"}”的聊天记录和草稿。项目素材、时间线和成片会保留。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction onClick={onDeleteConversation}>删除对话</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <SkillDistillDialog open={skillOpen} onOpenChange={setSkillOpen} messages={messages.filter((message) => !message.transient && !message.kind).map((message) => ({ role: message.role, content: message.content }))} onSaved={() => setSkillRefreshKey((value) => value + 1)} />
  </aside>;
}

/**
 * Asset grounding used to be mounted only inside the legacy workflow panel.
 * The panel is now an opt-in progress view, so keep the reference-profile
 * selection side effect alive even while the default AI conversation is open.
 * This component deliberately renders no UI; editing controls stay in the
 * collapsed task settings section below.
 */
function AutoCutAssetSelectionSync({ workflow, profiles }: { workflow: AutoCutWorkflowRenderProps; profiles: readonly AssetProfileSummary[] }) {
  const autoSelectedProfileIdsRef = useRef(new Set<string>());
  useEffect(() => {
    const referenceProfileIds = profiles.filter((profile) => profile.referenceUrls.length > 0).map((profile) => profile.id);
    const newlyDiscovered = referenceProfileIds.filter((id) => !autoSelectedProfileIdsRef.current.has(id));
    if (!newlyDiscovered.length) return;
    newlyDiscovered.forEach((id) => autoSelectedProfileIdsRef.current.add(id));
    workflow.setSelectedAssetProfileIds([...new Set([...workflow.selectedAssetProfileIds, ...newlyDiscovered])]);
  }, [profiles, workflow.selectedAssetProfileIds, workflow.setSelectedAssetProfileIds]);
  return null;
}

export function autoVideoOutputFeedback(status: string | undefined, ready: boolean, unavailable: boolean) {
  if (!status) return null;
  if (status === "succeeded") {
    if (unavailable) return { label: "成片暂不可播放", detail: "文件读取失败，刷新状态后可再试。", state: "failed" } as const;
    if (ready) return { label: "成片可播放", detail: "在画布中预览或下载。", state: "ready" } as const;
    return { label: "正在检查成片", detail: "渲染已完成，正在读取视频。", state: "working" } as const;
  }
  if (["failed", "retryable_failed", "blocked"].includes(status)) {
    return { label: "成片未完成", detail: "可在对话中查看原因。", state: "failed" } as const;
  }
  return status === "queued"
    ? { label: "成片已排队", detail: "等待开始渲染。", state: "working" } as const
    : { label: "正在生成成片", detail: "你可以继续查看画布或对话。", state: "working" } as const;
}

function AutoVideoOutputFeedback({ workflow, onLocate }: { workflow: AutoCutWorkflowRenderProps; onLocate?: () => void }) {
  const job = workflow.renderJob;
  const feedback = autoVideoOutputFeedback(job?.status,
    Boolean(job && workflow.outputReadyJobId === job.id && workflow.outputPlaybackUrl),
    Boolean(job && workflow.outputErrorJobId === job.id));
  if (!feedback) return null;
  const Icon = feedback.state === "ready" ? CheckCircle2 : feedback.state === "failed" ? AlertTriangle : Clock3;
  return <div data-auto-video-tour-output className="editing-output-feedback mb-2 flex min-w-0 items-center gap-2.5 border-t border-white/10 px-1 pt-3 pb-1.5">
    <Icon className={cn("size-4 shrink-0", feedback.state === "failed" ? "text-amber-300" : "text-muted-foreground")} aria-hidden="true" />
    <div className="min-w-0 flex-1" role="status">
      <p className="text-xs font-medium">{feedback.label}</p>
      <p className={feedback.state === "ready" && onLocate ? "sr-only" : "mt-0.5 text-[11px] leading-4 text-muted-foreground"}>{feedback.detail}</p>
    </div>
    {feedback.state === "ready" && onLocate ? <button data-editing-feedback type="button" onClick={onLocate} className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-foreground hover:bg-accent"><Maximize2 className="size-3" aria-hidden="true" />定位成片</button> : null}
    {feedback.state === "failed" && job?.status === "succeeded" ? <button data-editing-feedback type="button" disabled={workflow.busyAction !== null} onClick={() => void workflow.refreshButton()} className="shrink-0 rounded-md border border-border px-2 py-1.5 text-[11px] hover:bg-accent">刷新状态</button> : null}
  </div>;
}

function AutoVideoUploadFeedback({ workflow }: { workflow: AutoCutWorkflowRenderProps }) {
  const uploadFailures = workflow.uploadBatch.filter((item) => item.status === "failed");
  const uploadCompleted = workflow.uploadBatch.filter((item) => ["succeeded", "deduplicated"].includes(item.status)).length;
  const uploadHasStatus = workflow.uploadProgress !== null || uploadFailures.length > 0;
  return (uploadHasStatus ? <div data-testid="auto-cut-upload-progress" aria-live="polite" className={cn("rounded-[16px] border p-3 text-sm shadow-sm", uploadFailures.length ? "border-red-500/25 bg-red-500/[0.05] text-red-700 dark:text-red-200" : "border-primary/20 bg-primary/[0.05] text-primary")}><div className="flex items-center justify-between gap-3"><span>{workflow.uploadProgress !== null ? "正在上传素材 · " + uploadCompleted + "/" + workflow.uploadBatch.length : "素材上传未完成"}</span>{workflow.uploadProgress !== null ? <span className="font-medium tabular-nums">{workflow.uploadProgress}%</span> : null}</div>{workflow.uploadProgress !== null ? <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/15"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: workflow.uploadProgress + "%" }} /></div> : null}{uploadFailures.length ? <div className="mt-2 flex items-center justify-between gap-3"><span className="text-xs">{uploadFailures.length} 个素材需要重试</span><button type="button" className="rounded-full border border-current/25 px-2.5 py-1 text-xs font-medium underline-offset-2 hover:underline" onClick={() => void workflow.retryFailedUploads()} disabled={workflow.busyAction !== null}>仅重试失败素材</button></div> : null}</div> : null);
}

function AutoVideoUserActions({ workflow, authorizeFinalRender }: { workflow: AutoCutWorkflowRenderProps; authorizeFinalRender: boolean }) {
  const execution = workflow.agentExecution;
  const [confirmStop, setConfirmStop] = useState(false);
  const active = execution?.status === "running" || execution?.status === "cancelling";
  return <div className="space-y-2">
    {execution && (workflow.timelinePreviews.length || workflow.phaseErrors.assembly) ? <div data-testid="agent-execution-timeline-previews" className="rounded-[18px] border border-primary/20 bg-card p-3.5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">剪辑预览</p><p className="mt-1 text-xs text-muted-foreground">确认后才会替换当前时间线。</p></div><span className="rounded-full border border-primary/20 bg-primary/[0.05] px-2 py-1 text-[11px] text-primary">{workflow.timelinePreviews.length} 项</span></div>{workflow.phaseErrors.assembly ? <p role="alert" className="mt-3 rounded-[14px] border border-red-500/25 bg-red-500/[0.05] px-3 py-2 text-xs leading-5 text-red-700 dark:text-red-200">预览暂时无法更新，请刷新后重新确认。</p> : null}<div className="mt-3 space-y-2">{workflow.timelinePreviews.map((preview) => { const approval = findPreviewReplaceApproval(preview, workflow.availableAgentApprovals); return <div key={preview.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-border bg-background/60 p-3 text-sm"><div className="min-w-0"><p className="font-medium">{preview.status === "accepted" ? "已使用此预览" : "预览待确认"}</p><p className="mt-1 text-xs text-muted-foreground">{preview.status === "accepted" ? "当前时间线已更新。" : approval ? "确认后将写入当前项目时间线。" : "需要先完成对应确认。"}</p></div>{preview.status === "accepted" ? <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs text-emerald-700 dark:text-emerald-300">已接受</span> : <Button size="sm" className="rounded-full" onClick={() => void workflow.acceptTimelinePreview(preview, { authorizeFinalRender })} disabled={workflow.busyAction !== null || !approval} title={approval ? "确认使用这个剪辑预览" : "请先完成对应确认"}>使用此预览</Button>}</div>; })}</div></div> : null}
    {execution && workflow.pendingAgentApprovals.length ? <div data-testid="agent-execution-approvals" className="rounded-[18px] border border-amber-500/25 bg-amber-500/[0.05] p-3.5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">需要你的确认</p><p className="mt-1 text-xs text-muted-foreground">确认前不会替换当前时间线。</p></div><span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-800 dark:text-amber-200">{workflow.pendingAgentApprovals.length} 项</span></div><div className="mt-3 space-y-2">{workflow.pendingAgentApprovals.map((request) => { const presentation = approvalPresentation(request, { authorizeFinalRender }); return <div key={request.id} className="flex flex-wrap items-start justify-between gap-3 rounded-[14px] border border-amber-500/20 bg-background/60 p-3 text-sm"><div className="min-w-0 flex-1"><p className="font-medium">{presentation.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{presentation.description}</p><details className="mt-2 text-xs text-muted-foreground"><summary className="cursor-pointer select-none">查看确认详情</summary><p className="mt-1">请求将在确认后继续执行。</p></details></div><Button size="sm" className="rounded-full" onClick={() => void workflow.approveAgentApproval(request, { authorizeFinalRender })} disabled={workflow.busyAction !== null}>{presentation.actionLabel}</Button></div>; })}</div></div> : null}
    {active ? <Button variant="ghost" size="sm" disabled={execution?.status === "cancelling"} onClick={() => setConfirmStop(true)}>停止剪辑</Button> : null}
    <AlertDialog open={confirmStop} onOpenChange={setConfirmStop}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>停止当前剪辑？</AlertDialogTitle><AlertDialogDescription>已完成的处理和现有成片会保留。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>继续等待</AlertDialogCancel><AlertDialogAction onClick={() => void workflow.stopPipeline()}>停止剪辑</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}

function AutoCutWorkflowPanel({ workflow, onOpenManual, onOpenChat, onUploadMedia, onUploadScript, assetProfilesRefreshKey, authorizeFinalRender }: { workflow: AutoCutWorkflowRenderProps; onOpenManual?: (timelineRevisionId: string) => void; onOpenChat: () => void; onUploadMedia: () => void; onUploadScript: () => void; assetProfilesRefreshKey: number; authorizeFinalRender: boolean }) {
  const [stopConfirmationOpen, setStopConfirmationOpen] = useState(false);
  const showLocalPathImport = shouldExposeLocalPathImport({
    nodeEnv: process.env.NODE_ENV,
    operatorEnabled: process.env.NEXT_PUBLIC_EDITING_LOCAL_PATH_IMPORT === "1",
  });
  const run = workflow.autoCutRun;
  const execution = workflow.agentExecution;
  const videoSources = workflow.sources.filter((source) => source.kind === "video");
  const selectedVideoIds = selectedProjectVideoIds(workflow.sources, workflow.selectedSourceIds);
  const readyVideoCount = videoSources.filter((source) => source.readabilityStatus === "ready" && source.frameIndexStatus === "ready" && (source.analysisProxyJobs || []).some((job) => job.status === "succeeded")).length;
  const executionActive = Boolean(execution && !["completed", "failed", "cancelled", "legacy_read_only"].includes(execution.status));
  const executionProcessing = Boolean(execution && ["running", "cancelling"].includes(execution.status));
  const executionAwaitingUser = execution?.status === "awaiting_user";
  const harnessOwnedSession = Boolean(execution);
  const harnessRenderSucceeded = Boolean(
    execution?.latestSuccessfulRender
    && workflow.renderJob?.id === execution.latestSuccessfulRender.renderJobId
    && workflow.renderJob.status === "succeeded",
  );
  const executionProgress = execution ? agentExecutionProgressCopy({
    status: execution.status,
    hasSuccessfulRender: harnessRenderSucceeded,
    currentOperationKind: execution.currentOperation?.kind || null,
  }) : null;
  const activeRun = run && !["awaiting_user_selection", "succeeded", "failed", "blocked", "retryable_failed"].includes(run.status) ? run : null;
  const runLabel = execution
    ? executionProgress?.label || "任务状态同步中"
    : !run ? "准备开始" : ({ awaiting_user_selection: "候选草稿待确认", succeeded: "自动剪辑已完成", failed: "自动剪辑未完成", blocked: "等待补充信息", retryable_failed: "可以重新尝试" }[run.status] || "正在自动剪辑");
  const currentStageLabel = execution?.currentOperation?.kind
    ? executionStageLabel(execution.currentOperation.kind) || "处理中"
    : run?.currentStage
      ? executionStageLabel(run.currentStage) || run.currentStage
      : null;
  const executionDetail = execution
    ? workflow.pendingAgentApprovals.length
      ? "请在下方完成确认，确认前不会替换当前时间线。"
      : executionProgress?.detail || "任务状态已更新，请刷新查看最新进度。"
    : null;
  const startDisabledReason = workflow.busyAction !== null
    ? "正在处理自动剪辑任务"
    : executionActive
      ? "任务正在后台处理，无需重复启动"
    : activeRun
      ? "已有自动剪辑任务运行中"
      : !workflow.selectedSources.length
        ? "请先选择至少一个视频素材"
        : workflow.selectedSources.some((source) => source.readabilityStatus !== "ready" || source.frameIndexStatus !== "ready" || !(source.analysisProxyJobs || []).some((job) => job.status === "succeeded"))
          ? "等待素材准备完成"
          : workflow.scriptCompilation?.status !== "ready" || !workflow.scriptCompilation?.storySpec?.id || !workflow.scriptCompilation?.script.confirmedAt
            ? "请先解析并确认脚本"
            : workflow.autoCutStartBlockReason || undefined;
  const rawFailureMessage = run?.failureMessage || workflow.phaseErrors.source?.message || workflow.phaseErrors.assembly?.message || null;
  const isInternalDiagnostic = rawFailureMessage ? /非网页验收|保留审计|成功证据|diagnostic|acceptance/i.test(rawFailureMessage) : false;
  const failureMessage = isInternalDiagnostic
    ? workflow.scriptCompilation?.questions[0]?.question || "本次自动剪辑未生成可用结果，请检查脚本后重新启动。"
    : rawFailureMessage;
  // The visible succeeded film is rendered on the canvas. Keep only compact
  // delivery links here so the task panel remains a progress surface.
  const manualTimelineRevisionId = workflow.renderJob?.status === "succeeded"
    ? workflow.renderJob.timelineRevisionId
    : workflow.tracked.timelineRevisionId;
  const renderJob = workflow.renderJob;
  const outputVerified = Boolean(renderJob?.id && workflow.outputReadyJobId === renderJob.id);
  const outputFailed = Boolean(renderJob?.id && workflow.outputErrorJobId === renderJob.id);
  const nextAction = harnessRenderSucceeded
    ? "成片已生成，可在画布预览；需要修改时回到 AI 对话。"
    : execution?.status === "awaiting_user"
      ? "请在下方完成确认，或回到 AI 对话补充要求。"
    : executionActive
      ? "任务正在后台处理，可以等待、刷新状态或停止任务。"
    : run?.status === "awaiting_user_selection"
      ? "候选草稿已生成，请确认后继续生成成片。"
    : run?.status === "succeeded"
      ? "成片已渲染完成，可在画布预览或进入手动时间线。"
    : activeRun
      ? "正在自动剪辑，请等待当前阶段完成。"
    : run?.status === "blocked"
      ? workflow.autoCutStartBlockReason || workflow.scriptCompilation?.questions[0]?.question || "请补充剪辑要求后重新启动。"
      : startDisabledReason || "素材和脚本已就绪，可以启动自动剪辑。";
  const showNextAction = shouldShowAutoCutNextAction({
    hasFailure: Boolean(failureMessage),
    executionStatus: execution?.status || null,
    hasPendingApproval: workflow.pendingAgentApprovals.length > 0,
    runStatus: run?.status || null,
    hasNoRunnableInputs: !run && !execution && !workflow.canStartAutoCut,
  });
  const legacyStageRows = workflow.mainStages;
  const executionStageRows = execution ? executionProgressRows(execution) : [];
  const stageRows: readonly ProgressStageRow[] = execution ? executionStageRows : legacyStageRows;
  const stageDataAvailable = execution ? executionStageRows.length > 0 : stageRows.some(([, state]) => state.status !== "empty");
  const completedStageCount = stageRows.filter(([, state]) => state.status === "succeeded").length;
  const activeStageIndex = execution
    ? stageRows.findIndex(([key, , operationId]) =>
      operationId === execution.currentOperationId
      || operationId === execution.currentOperation?.id
      || key === execution.currentOperation?.kind)
    : stageRows.findIndex(([, state]) => ["loading", "queued", "running", "blocked", "retryable_failed"].includes(state.status));
  const currentStageIndex = activeStageIndex >= 0
    ? activeStageIndex
    : (run?.status === "succeeded" || execution?.status === "succeeded")
      ? stageRows.length - 1
      : -1;
  const uploadFailures = workflow.uploadBatch.filter((item) => item.status === "failed");
  const uploadCompleted = workflow.uploadBatch.filter((item) => ["succeeded", "deduplicated"].includes(item.status)).length;
  const uploadHasStatus = workflow.uploadProgress !== null || uploadFailures.length > 0;
  const scriptLabel = !workflow.scriptCompilation
    ? "等待脚本"
    : workflow.scriptCompilation.status === "draft"
      ? "脚本草稿已保存"
      : workflow.scriptCompilation.status === "ready"
        ? workflow.scriptCompilation.script.confirmedAt ? "脚本已确认" : "等待确认脚本"
        : workflow.scriptCompilation.status === "needs_clarification" || workflow.scriptCompilation.status === "invalid"
          ? "需要补充脚本信息"
          : "正在解析脚本";
  const stageLabels: Record<string, string> = {
    ...AUTO_CUT_STAGE_LABELS,
    ...EXECUTION_STAGE_LABELS,
    understand: "理解剪辑要求",
    "source media processing": "准备素材",
    "script compiling": "理解剪辑要求",
    "visual inventory": "理解画面",
    "evidence extraction": "提取证据",
    "assembly planning": "规划剪辑",
    "timeline projection": "生成时间线",
  };
  const statusLabels: Record<string, string> = {
    empty: "未开始",
    loading: "处理中",
    queued: "排队中",
    running: "处理中",
    succeeded: "已完成",
    failed: "失败",
    cancelled: "已停止",
    blocked: "需要处理",
    retryable_failed: "可重试",
    unknown: "状态异常",
  };
  const progressConnectionLabel: Record<string, string> = {
    idle: "尚未开始",
    connecting: "连接中",
    connected: "已连接",
    reconnecting: "正在重连",
    polling: "轮询恢复中",
    unavailable: "暂不可用",
    terminal: "任务已结束",
    closed: "连接已关闭",
  };
  const showProgressConnectionDetails = ["connecting", "reconnecting", "polling", "unavailable"].includes(workflow.progressConnection);
  const statusClass = (status: string) => {
    if (status === "succeeded") return "border-emerald-500/25 bg-emerald-500/[0.05] text-emerald-700 dark:text-emerald-300";
    if (status === "failed") return "border-red-500/25 bg-red-500/[0.05] text-red-700 dark:text-red-300";
    if (status === "blocked" || status === "retryable_failed") return "border-amber-500/25 bg-amber-500/[0.06] text-amber-800 dark:text-amber-200";
    if (status === "unknown") return "border-amber-500/35 bg-amber-500/[0.08] text-amber-900 dark:text-amber-100";
    if (status === "loading" || status === "queued" || status === "running") return "border-primary/20 bg-primary/[0.05] text-primary";
    return "border-border bg-muted/20 text-muted-foreground";
  };
  const statusIcon = (status: string) => {
    if (status === "succeeded") return <CheckCircle2 className="size-4" />;
    if (status === "failed") return <XCircle className="size-4" />;
    if (status === "loading" || status === "running") return <Activity className="size-4 animate-pulse" />;
    if (status === "queued") return <Clock3 className="size-4" />;
    if (status === "unknown") return <AlertTriangle className="size-4" />;
    return <span className="size-2 rounded-full bg-current" />;
  };
  return <section data-testid="auto-cut-workflow-panel" aria-label="自动剪辑任务进度" className="space-y-3">
    <div data-testid="auto-cut-progress-summary" className="rounded-[20px] border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.02em] text-primary">任务进度</p>
          <p className="mt-1 text-base font-semibold leading-6">{runLabel}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">{workflow.project?.title || "当前项目"}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon" className="rounded-full" title="刷新自动剪辑状态" aria-label="刷新自动剪辑状态" onClick={() => void workflow.refreshButton()} disabled={workflow.busyAction !== null}><RefreshCcw className="size-3.5" /></Button>
          {executionProcessing ? <Button variant="destructive" size="sm" className="rounded-full" onClick={() => setStopConfirmationOpen(true)} disabled={workflow.busyAction !== null} title="停止当前智能剪辑任务"><XCircle className="mr-1 size-3.5" />停止</Button> : null}
        </div>
      </div>
      {execution ? <div data-testid="agent-execution-status" role="status" aria-live="polite" className="mt-3 flex items-start gap-2 rounded-[16px] border border-primary/15 bg-primary/[0.05] p-3 text-sm leading-5"><span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-primary/[0.1] text-primary">{statusIcon(executionProcessing ? "running" : execution.status)}</span><div className="min-w-0"><p className="font-medium text-foreground">{executionDetail}</p>{currentStageLabel && !(executionProgress?.detail || "").includes(currentStageLabel) ? <p className="mt-1 text-xs text-muted-foreground">当前阶段：{currentStageLabel}</p> : null}</div></div> : null}
      {run && !execution ? <div className="mt-3 flex items-center justify-between gap-3 rounded-[16px] border border-border bg-background/60 px-3 py-2.5 text-sm"><span className="text-muted-foreground">当前阶段</span><span className="truncate font-medium text-foreground">{currentStageLabel || "等待任务开始"}</span></div> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {run?.status === "awaiting_user_selection" && !harnessOwnedSession ? <Button size="sm" className="rounded-full" onClick={() => void workflow.approveCandidateDraft()} disabled={workflow.busyAction !== null || !run.assemblyRevisionId} title="确认当前候选并生成成片">{workflow.busyAction === "approve-candidates" ? "提交中" : "确认生成"}<Play className="ml-1 size-3.5" /></Button> : executionProcessing ? null : executionAwaitingUser ? <Button size="sm" onClick={onOpenChat} className="rounded-full" disabled={workflow.busyAction !== null} title={harnessRenderSucceeded ? "在 AI 对话中说明要修改的内容" : "回到 AI 对话补充要求"} aria-label={harnessRenderSucceeded ? "请在 AI 对话中修改成片" : "回到 AI 对话补充要求"}><MessageCircle className="mr-1 size-3.5" />{harnessRenderSucceeded ? "对话修改" : "补充要求"}</Button> : !run && !execution && !workflow.canStartAutoCut ? null : <Button variant={workflow.canStartAutoCut ? "default" : "outline"} size="sm" className="rounded-full" onClick={() => void workflow.startPipeline()} disabled={!workflow.canStartAutoCut} title={run?.status === "succeeded" ? "使用当前素材和脚本创建新的自动剪辑任务" : startDisabledReason} aria-label={run?.status === "succeeded" ? "重新启动自动剪辑" : workflow.canStartAutoCut ? "启动自动剪辑" : "启动自动剪辑（" + (startDisabledReason || "") + "）"}>{workflow.busyAction === "pipeline" ? "提交中" : run?.status === "succeeded" ? "重新剪辑" : "启动"}<Play className="ml-1 size-3.5" /></Button>}
        {execution && !executionProcessing && harnessRenderSucceeded && !executionAwaitingUser ? <Button variant="outline" size="sm" className="rounded-full" onClick={onOpenChat}><MessageCircle className="mr-1 size-3.5" />对话修改</Button> : null}
      </div>
    </div>
    <section data-testid="auto-cut-script-cards" className="rounded-[18px] border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div><p className="text-sm font-semibold">脚本</p><p className="mt-0.5 text-xs text-muted-foreground">{workspaceScriptCards(workflow.scripts).length} 个脚本</p></div>
        <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={onUploadScript} disabled={workflow.busyAction !== null || workflow.inputSelectionLocked}><Upload className="mr-1.5 size-3.5" />上传脚本</Button>
      </div>
      <p data-testid="script-cut-only-note" className="mt-3 rounded-[12px] border border-border/70 bg-muted/[0.18] px-3 py-2 text-xs leading-5 text-muted-foreground">脚本只用于匹配并裁剪已上传的视频片段，不会生成新画面。</p>
      {workspaceScriptCards(workflow.scripts).length ? <div className="mt-3 space-y-2">{workspaceScriptCards(workflow.scripts).map((item) => { const selected = workflow.scriptCompilation?.script.id === item.script.id; return <div key={item.script.id} className={cn("relative rounded-[14px] border p-3 transition-colors", selected ? "border-primary/55 bg-primary/[0.05]" : "border-border bg-background/60 hover:bg-accent/40")}><button type="button" className="w-full pr-7 text-left" onClick={() => workflow.selectScript(item)} disabled={workflow.busyAction !== null || workflow.inputSelectionLocked}><p className="truncate text-xs font-semibold">{workspaceScriptTitle(item)}</p><p className="mt-1 line-clamp-2 text-[10px] leading-4 text-muted-foreground">{item.script.rawText.replace(/\s+/g, " ").trim().slice(0, 120) || "暂无脚本内容"}</p><p className="mt-2 text-[10px] text-muted-foreground">revision {item.script.revision} · {item.script.status}{item.script.confirmedAt ? " · 已确认" : ""}</p></button>{!item.script.confirmedAt ? <button type="button" aria-label={`删除脚本 ${workspaceScriptTitle(item)}`} title="删除脚本" className="absolute right-2 top-2 grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-red-500/10 hover:text-red-600 disabled:opacity-50" onClick={() => void workflow.deleteScript(item)} disabled={workflow.busyAction !== null || workflow.inputSelectionLocked}><Trash2 className="size-3.5" /></button> : null}</div>; })}</div> : <p className="mt-3 rounded-[14px] border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">还没有脚本，请上传 TXT、Markdown 或 DOCX 文件。</p>}
    </section>
    <div data-testid="auto-cut-progress-steps" className="rounded-[18px] border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">处理阶段</p>
        <span className="rounded-full border border-border bg-muted/30 px-2 py-1 text-[11px] text-muted-foreground">{stageDataAvailable ? completedStageCount + "/" + stageRows.length + " 已完成" : "等待开始"}</span>
      </div>
      {stageDataAvailable ? <ol role="list" className="mt-3 space-y-1.5">{stageRows.map(([key, state, phase], index) => {
        const isCurrent = index === currentStageIndex;
        const label = stageLabels[key] || key;
        return <li key={phase} aria-current={isCurrent ? "step" : undefined} className={cn("flex items-center gap-3 rounded-[14px] px-2.5 py-2", isCurrent && "bg-primary/[0.04]")}>
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border", statusClass(state.status))}>{statusIcon(state.status)}</span>
          <div className="min-w-0 flex-1"><p className="text-sm font-medium text-foreground">{label}</p><p className="mt-0.5 truncate text-xs text-muted-foreground">{state.detail || statusLabels[state.status] || state.status}</p></div>
          <span className={cn("shrink-0 rounded-full border px-2 py-1 text-[11px] font-medium", statusClass(state.status))}>{statusLabels[state.status] || state.status}</span>
        </li>;
      })}</ol> : <p className="mt-3 rounded-[14px] border border-dashed border-border px-3 py-3 text-sm leading-5 text-muted-foreground">{execution ? "DSH 正在准备任务，收到第一个操作后会显示具体阶段。" : "提交自动剪辑后，处理阶段会显示在这里。"}</p>}
    </div>
    <details data-testid="auto-cut-task-settings" className="rounded-[18px] border border-border bg-card shadow-sm">
      <summary className="flex cursor-pointer select-none items-center justify-between gap-3 px-3.5 py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
        <span>任务设置</span>
        <span className="min-w-0 truncate text-xs font-normal text-muted-foreground">{selectedVideoIds.length}/{videoSources.length} 个素材已选 · {readyVideoCount} 个画面可剪辑 · {scriptLabel}</span>
      </summary>
      <div className="space-y-3 border-t border-border px-3.5 py-3">
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium">剪辑素材</p>
            <span className="text-xs text-muted-foreground">{selectedVideoIds.length}/{videoSources.length} 已选</span>
          </div>
          {videoSources.length ? <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
            {videoSources.map((source) => <label key={source.id} className="flex items-start gap-2 rounded-[12px] border border-border bg-background/60 p-2.5 text-sm">
              <input
                type="checkbox"
                checked={selectedVideoIds.includes(source.id)}
                disabled={workflow.inputSelectionLocked || workflow.busyAction !== null}
                onChange={(event) => {
                  const next = new Set(selectedVideoIds);
                  if (event.target.checked) next.add(source.id);
                  else next.delete(source.id);
                  workflow.setSelectedSourceIds([...next]);
                }}
                className="mt-0.5 size-4"
              />
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{source.originalName}</span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{sourceReadinessLabel(source)}</span></span>
            </label>)}
          </div> : <p className="mt-2 rounded-[12px] border border-dashed border-border px-3 py-2.5 text-sm leading-5 text-muted-foreground">暂无视频素材，请从 AI 对话上传。</p>}
          <Button type="button" variant="outline" size="sm" className="mt-2 w-full rounded-full" onClick={onUploadMedia} disabled={workflow.inputSelectionLocked || workflow.busyAction !== null}><Upload className="mr-1.5 size-3.5" />上传视频</Button>
          <AssetGroundingControls projectId={workflow.project?.id || null} sources={videoSources} disabled={workflow.busyAction !== null || workflow.inputSelectionLocked} refreshKey={`${workflow.autoCutRun ? `${workflow.autoCutRun.id}:${workflow.autoCutRun.status}:${workflow.autoCutRun.currentStage}` : "no-run"}:${assetProfilesRefreshKey}`} showCreate={false} />
          {showLocalPathImport ? <details className="mt-2 rounded-[12px] border border-dashed border-border p-2.5 text-xs text-muted-foreground"><summary className="cursor-pointer select-none font-medium text-foreground">登记本机视频路径</summary><div className="mt-2 flex gap-2"><Input value={workflow.localPath} onChange={(event) => workflow.setLocalPath(event.target.value)} placeholder="/allowed/project/source.mp4" className="h-8 text-xs" disabled={workflow.busyAction !== null} /><Button variant="outline" size="sm" className="h-8 shrink-0 rounded-full" onClick={() => void workflow.registerPath()} disabled={workflow.busyAction !== null || !workflow.localPath.trim()}>登记</Button></div><p className="mt-1.5 leading-5">仅允许登记本地配置白名单内的路径。</p></details> : null}
        </div>
        <div className="border-t border-border pt-3">
          <div className="flex items-center justify-between gap-3"><p className="text-sm font-medium">剪辑要求</p><span className="text-xs text-muted-foreground">{scriptLabel}</span></div>
          <textarea value={workflow.scriptText} onChange={(event) => workflow.setScriptText(event.target.value)} placeholder="在这里补充剪辑目标，或回到 AI 对话描述要求" className="mt-2 min-h-20 w-full resize-y rounded-[12px] border border-border bg-background/60 px-3 py-2 text-sm leading-5 outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/30" disabled={workflow.busyAction !== null} />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => void workflow.compile()} disabled={!workflow.canCompileScript || workflow.busyAction !== null}>{workflow.busyAction === "compile" ? "解析中" : "解析脚本"}</Button>
            {workflow.scriptCompilation?.status === "ready" && !workflow.scriptCompilation.script.confirmedAt ? <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => void workflow.confirm()} disabled={workflow.busyAction !== null}>确认脚本</Button> : null}
          </div>
          {workflow.scriptCompilation?.questions[0] ? <p className="mt-2 rounded-[12px] border border-amber-500/20 bg-amber-500/[0.05] px-2.5 py-2 text-xs leading-5 text-amber-800 dark:text-amber-200">{workflow.scriptCompilation.questions[0].question}</p> : null}
        </div>
      </div>
    </details>
    {uploadHasStatus ? <div data-testid="auto-cut-upload-progress" aria-live="polite" className={cn("rounded-[16px] border p-3 text-sm shadow-sm", uploadFailures.length ? "border-red-500/25 bg-red-500/[0.05] text-red-700 dark:text-red-200" : "border-primary/20 bg-primary/[0.05] text-primary")}><div className="flex items-center justify-between gap-3"><span>{workflow.uploadProgress !== null ? "正在上传素材 · " + uploadCompleted + "/" + workflow.uploadBatch.length : "素材上传未完成"}</span>{workflow.uploadProgress !== null ? <span className="font-medium tabular-nums">{workflow.uploadProgress}%</span> : null}</div>{workflow.uploadProgress !== null ? <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/15"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: workflow.uploadProgress + "%" }} /></div> : null}{uploadFailures.length ? <div className="mt-2 flex items-center justify-between gap-3"><span className="text-xs">{uploadFailures.length} 个素材需要重试</span><button type="button" className="rounded-full border border-current/25 px-2.5 py-1 text-xs font-medium underline-offset-2 hover:underline" onClick={() => void workflow.retryFailedUploads()} disabled={workflow.busyAction !== null}>仅重试失败素材</button></div> : null}</div> : null}
    {execution && (workflow.timelinePreviews.length || workflow.phaseErrors.assembly) ? <div data-testid="agent-execution-timeline-previews" className="rounded-[18px] border border-primary/20 bg-card p-3.5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">剪辑预览</p><p className="mt-1 text-xs text-muted-foreground">确认后才会替换当前时间线。</p></div><span className="rounded-full border border-primary/20 bg-primary/[0.05] px-2 py-1 text-[11px] text-primary">{workflow.timelinePreviews.length} 项</span></div>{workflow.phaseErrors.assembly ? <p role="alert" className="mt-3 rounded-[14px] border border-red-500/25 bg-red-500/[0.05] px-3 py-2 text-xs leading-5 text-red-700 dark:text-red-200">预览暂时无法更新，请刷新后重新确认。</p> : null}<div className="mt-3 space-y-2">{workflow.timelinePreviews.map((preview) => { const approval = findPreviewReplaceApproval(preview, workflow.availableAgentApprovals); return <div key={preview.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-border bg-background/60 p-3 text-sm"><div className="min-w-0"><p className="font-medium">{preview.status === "accepted" ? "已使用此预览" : "预览待确认"}</p><p className="mt-1 text-xs text-muted-foreground">{preview.status === "accepted" ? "当前时间线已更新。" : approval ? "确认后将写入当前项目时间线。" : "需要先完成对应确认。"}</p></div>{preview.status === "accepted" ? <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs text-emerald-700 dark:text-emerald-300">已接受</span> : <Button size="sm" className="rounded-full" onClick={() => void workflow.acceptTimelinePreview(preview, { authorizeFinalRender })} disabled={workflow.busyAction !== null || !approval} title={approval ? "确认使用这个剪辑预览" : "请先完成对应确认"}>使用此预览</Button>}</div>; })}</div></div> : null}
    {execution && workflow.pendingAgentApprovals.length ? <div data-testid="agent-execution-approvals" className="rounded-[18px] border border-amber-500/25 bg-amber-500/[0.05] p-3.5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold">需要你的确认</p><p className="mt-1 text-xs text-muted-foreground">确认前不会替换当前时间线。</p></div><span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-800 dark:text-amber-200">{workflow.pendingAgentApprovals.length} 项</span></div><div className="mt-3 space-y-2">{workflow.pendingAgentApprovals.map((request) => { const presentation = approvalPresentation(request, { authorizeFinalRender }); return <div key={request.id} className="flex flex-wrap items-start justify-between gap-3 rounded-[14px] border border-amber-500/20 bg-background/60 p-3 text-sm"><div className="min-w-0 flex-1"><p className="font-medium">{presentation.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{presentation.description}</p><details className="mt-2 text-xs text-muted-foreground"><summary className="cursor-pointer select-none">查看确认详情</summary><p className="mt-1">请求将在确认后继续执行。</p></details></div><Button size="sm" className="rounded-full" onClick={() => void workflow.approveAgentApproval(request, { authorizeFinalRender })} disabled={workflow.busyAction !== null}>{presentation.actionLabel}</Button></div>; })}</div></div> : null}
    {failureMessage ? <div role="alert" className="rounded-[16px] border border-red-500/25 bg-red-500/[0.05] p-3 text-sm leading-5 text-red-700 dark:text-red-200"><p className="font-medium">任务未完成</p><p className="mt-1">{failureMessage}</p></div> : null}
    {showNextAction ? <div data-testid="auto-cut-next-action" className="rounded-[18px] border border-primary/20 bg-primary/[0.05] p-3.5 shadow-sm"><p className="text-[11px] font-semibold text-primary">下一步</p><p className="mt-1 text-sm leading-6 text-foreground">{nextAction}</p></div> : null}
    {renderJob?.status === "succeeded" ? <div data-testid="auto-cut-output-status" className="rounded-[18px] border border-emerald-500/25 bg-emerald-500/[0.05] p-3.5 shadow-sm"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="size-4" /></span><p className="text-sm font-semibold">成片已生成</p></div><span className="text-xs text-emerald-700 dark:text-emerald-300">{outputFailed ? "文件不可访问" : outputVerified ? "已验证" : "验证中"}</span></div><p className="mt-2 text-xs leading-5 text-muted-foreground">{outputFailed ? "成片文件暂时不可访问，请刷新后重试。" : outputVerified ? "可在画布中的“最终成片”卡片预览。" : "正在读取成片文件，确认可播放后会更新状态。"}</p>{workflow.outputPlaybackUrl || manualTimelineRevisionId && onOpenManual ? <div className="mt-3 flex flex-wrap items-center gap-2">{workflow.outputPlaybackUrl ? <><a className="inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground shadow-sm hover:border-primary/30 hover:text-primary" href={workflow.outputPlaybackUrl} target="_blank" rel="noreferrer">打开成片</a><a className="inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground shadow-sm hover:border-primary/30 hover:text-primary" href={workflow.outputPlaybackUrl} download>下载成片</a></> : null}{manualTimelineRevisionId && onOpenManual ? <Button variant="outline" size="sm" className="rounded-full" onClick={() => onOpenManual(manualTimelineRevisionId)}>进入手动时间线</Button> : null}</div> : null}</div> : null}
    {showProgressConnectionDetails ? <details className="rounded-[16px] border border-border bg-card px-3 py-2.5 text-xs text-muted-foreground shadow-sm"><summary className="cursor-pointer select-none font-medium text-foreground">更新状态</summary><p className="mt-2">实时连接：<span data-testid="auto-cut-progress-connection">{progressConnectionLabel[workflow.progressConnection] || "状态未知"}</span>{workflow.lastProgressAt ? " · " + new Date(workflow.lastProgressAt).toLocaleTimeString("zh-CN") : ""}</p>{run ? <p className="mt-1">当前阶段：{currentStageLabel || "等待任务开始"}</p> : null}</details> : null}
    <AlertDialog open={stopConfirmationOpen} onOpenChange={setStopConfirmationOpen}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>确认停止自动剪辑？</AlertDialogTitle><AlertDialogDescription>系统会停止后续步骤；已经完成的处理和现有时间线会保留。停止后可从当前项目重新开始。</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>继续等待</AlertDialogCancel><AlertDialogAction onClick={() => void workflow.stopPipeline()}>确认停止自动剪辑</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </section>;
}

function formatAudioEvidenceSnapshot(snapshot: AudioIndexRunSnapshot | null | undefined) {
  if (!snapshot) return null;
  const counts = new Map<string, number>();
  for (const job of snapshot.jobs) counts.set(job.status, (counts.get(job.status) || 0) + 1);
  const outcomeLabels = [...counts.entries()].sort(([left], [right]) => left.localeCompare(right)).map(([status, count]) => `${status}=${count}`).join(" · ");
  const readiness = snapshot.readiness.status;
  return `${readiness}${outcomeLabels ? ` · ${outcomeLabels}` : ""}${snapshot.readiness.pendingJobIds.length ? ` · 待处理=${snapshot.readiness.pendingJobIds.length}` : ""}`;
}

const AUDIO_INDEX_STATUS_LABELS: Record<string, string> = {
  queued: "排队中",
  leased: "已领取",
  running: "处理中",
  succeeded: "转写成功",
  no_speech: "无语音（不是供应商失败）",
  no_audio: "无音轨",
  provider_failed: "供应商失败（无可信转写）",
  retryable_failed: "重试失败（已终态）",
  failed: "失败",
  blocked: "已阻断",
  disabled: "未启用",
};

export function formatAudioIndexStatus(status: string) {
  return AUDIO_INDEX_STATUS_LABELS[status] || status;
}

export function formatAudioIndexNextRetry(nextAttemptAt: string | null) {
  if (!nextAttemptAt) return null;
  const timestamp = Date.parse(nextAttemptAt);
  return Number.isFinite(timestamp)
    ? new Date(timestamp).toLocaleString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "待定";
}

export function formatAudioIndexJobs(jobs: readonly AutoCutAudioIndexJob[] | null | undefined) {
  if (!jobs?.length) return null;
  return jobs.map((job) => ({
    id: job.id,
    status: formatAudioIndexStatus(job.status),
    attempts: Math.max(job.attemptCount, job.attempts.length),
    nextRetry: formatAudioIndexNextRetry(job.nextAttemptAt),
  }));
}

function AssetGroundingControls({ projectId, sources, disabled, refreshKey, showCreate = true }: { projectId: string | null; sources: readonly Pick<EditingSourceMedia, "id" | "originalName">[]; disabled: boolean; refreshKey: string; showCreate?: boolean }) {
  const runAssetScope = useContext(AutoCutAssetScopeContext);
  const [profiles, setProfiles] = useState<readonly AssetProfileSummary[]>([]);
  const [occurrences, setOccurrences] = useState<readonly AssetOccurrenceSummary[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [kind, setKind] = useState("product");
  const [name, setName] = useState("");
  const [aliases, setAliases] = useState("");
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [assetSourceIds, setAssetSourceIds] = useState<readonly string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const selectedProfileIdRef = useRef("");
  const autoSelectedProfileIdsRef = useRef(new Set<string>());
  const sourceIdsKey = sources.map((source) => source.id).join("\u0000");

  const refresh = useCallback(async () => {
    if (!projectId) return;
    const [next, nextOccurrences] = await Promise.all([listAssetProfiles(projectId), listAssetOccurrences(projectId)]);
    setProfiles(next);
    setOccurrences(nextOccurrences);
    const nextSelectedId = selectedProfileIdRef.current && next.some((profile) => profile.id === selectedProfileIdRef.current) ? selectedProfileIdRef.current : next[0]?.id || "";
    selectedProfileIdRef.current = nextSelectedId;
    setSelectedProfileId(nextSelectedId);
    if (runAssetScope) {
      const referenceProfileIds = next.filter((profile) => profile.referenceUrls.length > 0).map((profile) => profile.id);
      const newlyDiscovered = referenceProfileIds.filter((id) => !autoSelectedProfileIdsRef.current.has(id));
      if (newlyDiscovered.length) {
        newlyDiscovered.forEach((id) => autoSelectedProfileIdsRef.current.add(id));
        runAssetScope.setSelectedIds([...new Set([...runAssetScope.selectedIds, ...newlyDiscovered])]);
      }
    }
    const sourceIds = new Set(sourceIdsKey ? sourceIdsKey.split("\u0000") : []);
    const selected = next.find((profile) => profile.id === nextSelectedId);
    setAssetSourceIds(selected?.links.filter((link) => link.status === "confirmed" && sourceIds.has(link.sourceMediaId)).map((link) => link.sourceMediaId) || []);
  }, [projectId, sourceIdsKey]);

  useEffect(() => {
    let disposed = false;
    const timer = window.setTimeout(() => {
      void refresh().catch((error) => {
        if (!disposed) setMessage(error instanceof Error ? error.message : "资产档案读取失败");
      });
    }, 0);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
    };
  }, [refresh, refreshKey]);

  const create = async () => {
    if (!projectId || !name.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      const referenceUrls = referenceFile ? [await uploadAssetReference(referenceFile)] : [];
      const created = await createAssetProfile(projectId, { name: name.trim(), kind, aliases: aliases.split(/[，,\n]/u).map((item) => item.trim()).filter(Boolean), referenceUrls });
      selectedProfileIdRef.current = created.id;
      await refresh();
      setSelectedProfileId(created.id);
      setKind("product");
      setName("");
      setAliases("");
      setReferenceFile(null);
      setMessage(`已创建资产“${created.name}”`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "资产创建失败");
    } finally {
      setBusy(false);
    }
  };

  const linkSources = async () => {
    if (!projectId || !selectedProfileId) return;
    setBusy(true);
    setMessage(null);
    try {
      const currentConfirmed = new Set(selectedProfile?.links.filter((link) => link.status === "confirmed").map((link) => link.sourceMediaId) || []);
      const selected = new Set(assetSourceIds);
      const removed = [...currentConfirmed].filter((sourceMediaId) => !selected.has(sourceMediaId));
      if (removed.length) await linkAssetProfileSources(projectId, selectedProfileId, removed, "rejected");
      if (assetSourceIds.length) await linkAssetProfileSources(projectId, selectedProfileId, assetSourceIds, "confirmed");
      await refresh();
      setMessage(`已确认 ${assetSourceIds.length} 个资产视频；这些素材不会在二次分析前被文本排序淘汰`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "素材关联失败");
    } finally {
      setBusy(false);
    }
  };

  const selectedProfile = profiles.find((profile) => profile.id === selectedProfileId);
  const confirmedCount = selectedProfile?.links.filter((link) => link.status === "confirmed").length || 0;
  const selectedOccurrences = occurrences.filter((occurrence) => occurrence.assetProfile.id === selectedProfileId);
  const presentCount = selectedOccurrences.filter((occurrence) => occurrence.decision === "present").length;
  const decisionLabel = (decision: string) => decision === "present" ? "已识别" : decision === "uncertain" ? "不确定" : "未识别";
  const decisionClass = (decision: string) => decision === "present" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : decision === "uncertain" ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300" : "border-border bg-muted/40 text-muted-foreground";
  const sourceNameById = new Map(sources.map((source) => [source.id, source.originalName]));
  return <details className="mt-2 border border-border/70 p-2.5" data-testid="asset-grounding-controls">
    <summary className="cursor-pointer select-none text-[10px] font-medium text-muted-foreground hover:text-foreground">资产档案与识别证据{profiles.length ? ` · ${profiles.length} 个档案` : " · 可在 AI 对话中点击“上传资产”"}</summary>
    <div className="mt-2 space-y-2 text-[10px]">
      {selectedProfile && runAssetScope ? <label className="flex items-center gap-2 border border-sky-500/30 bg-sky-500/[0.06] p-2 font-medium text-foreground"><input type="checkbox" checked={runAssetScope.selectedIds.includes(selectedProfile.id)} onChange={(event) => { const next = new Set(runAssetScope.selectedIds); if (event.target.checked) next.add(selectedProfile.id); else next.delete(selectedProfile.id); runAssetScope.setSelectedIds([...next]); }} disabled={disabled || busy} /><span>用于本次自动剪辑 · 当前已选 {runAssetScope.selectedIds.length} 个资产</span></label> : null}
      {profiles.length ? <><div className="flex gap-2"><select aria-label="目标资产" value={selectedProfileId} onChange={(event) => { const nextProfileId = event.target.value; selectedProfileIdRef.current = nextProfileId; setSelectedProfileId(nextProfileId); const nextProfile = profiles.find((profile) => profile.id === nextProfileId); setAssetSourceIds(nextProfile?.links.filter((link) => link.status === "confirmed").map((link) => link.sourceMediaId) || []); }} className="h-8 min-w-0 flex-1 border border-border bg-background px-2 text-[10px]" disabled={disabled || busy}>{profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name}</option>)}</select><Button variant="outline" size="sm" onClick={() => void linkSources()} disabled={disabled || busy || !selectedProfileId || (!assetSourceIds.length && !confirmedCount)}>保存关联</Button></div><details className="border border-border/60 p-2"><summary className="cursor-pointer select-none text-muted-foreground">选择确实包含该资产的视频 · {assetSourceIds.length} 个</summary><p className="mt-1.5 leading-4 text-muted-foreground">只勾选画面中确实出现该产品、人物或品牌的视频。</p><div className="mt-2 max-h-40 space-y-1 overflow-y-auto">{sources.map((source) => <label key={source.id} className="flex items-center gap-2 border border-border/60 px-2 py-1.5"><input type="checkbox" checked={assetSourceIds.includes(source.id)} onChange={(event) => { const next = new Set(assetSourceIds); if (event.target.checked) next.add(source.id); else next.delete(source.id); setAssetSourceIds([...next]); }} disabled={disabled || busy} /><span className="min-w-0 flex-1 truncate">{source.originalName}</span></label>)}</div></details></> : null}
      {selectedProfile ? <div className="flex items-start gap-2 border border-border/60 bg-muted/20 p-2"><div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-background">{selectedProfile.referenceUrls[0] ? <img src={selectedProfile.referenceUrls[0]} alt={`${selectedProfile.name} 参考图`} className="size-full object-cover" /> : <ImagePlus className="size-4 text-muted-foreground" />}</div><div className="min-w-0 flex-1"><p className="truncate font-medium">{selectedProfile.name}</p><p className="mt-0.5 truncate text-muted-foreground">{selectedProfile.kind} · {selectedProfile.aliases.length ? `别名：${selectedProfile.aliases.join("、")}` : "暂无别名"}</p><p className="mt-0.5 text-muted-foreground">已绑定 {confirmedCount} 个视频 · 参考图 {selectedProfile.referenceUrls.length} 张 · 已识别 {presentCount} 个窗口</p></div></div> : null}
      {selectedProfile ? <div className="border-t border-border/60 pt-2"><div className="flex items-center justify-between gap-2"><p className="font-medium">模型识别窗口</p><span className="text-muted-foreground">{selectedOccurrences.length} 条证据</span></div>{selectedOccurrences.length ? <div className="mt-1.5 space-y-1.5">{selectedOccurrences.slice(0, 8).map((occurrence) => <div key={occurrence.id} className="border border-border/60 p-2"><div className="flex items-center justify-between gap-2"><span className={cn("rounded-full border px-1.5 py-0.5", decisionClass(occurrence.decision))}>{decisionLabel(occurrence.decision)} · {(occurrence.confidence * 100).toFixed(0)}%</span><span className="text-muted-foreground">PTS {occurrence.sourceInPts}–{occurrence.sourceOutPts}</span></div><p className="mt-1 truncate text-muted-foreground">{sourceNameById.get(occurrence.sourceMediaId) || occurrence.sourceMediaId}</p><p className="mt-1 leading-4 text-foreground/80">{occurrence.rationale}</p></div>)}</div> : <p className="mt-1.5 leading-4 text-muted-foreground">启动短剧自动剪辑并完成首次视频理解后，这里会出现每个分析窗口的资产判断。没有证据时不会把资产伪装成已识别。</p>}</div> : null}
      {showCreate ? <div className="space-y-1.5 border-t border-border/60 pt-2"><div className="flex gap-2"><select aria-label="新资产类型" value={kind} onChange={(event) => setKind(event.target.value)} className="h-8 w-20 shrink-0 border border-border bg-background px-2 text-[10px]" disabled={disabled || busy}><option value="product">产品</option><option value="character">人物</option><option value="brand">品牌</option><option value="prop">道具</option></select><Input aria-label="新资产名称" value={name} onChange={(event) => setName(event.target.value)} placeholder="资产名称，例如：赵秀琴" className="h-8 text-[10px]" disabled={disabled || busy} /></div><Input aria-label="资产别名" value={aliases} onChange={(event) => setAliases(event.target.value)} placeholder="别名，用逗号分隔" className="h-8 text-[10px]" disabled={disabled || busy} /><div className="flex items-center gap-2"><label className="flex h-8 min-w-0 flex-1 cursor-pointer items-center border border-dashed border-border px-2 text-muted-foreground"><Upload className="mr-1.5 size-3" /><span className="truncate">{referenceFile?.name || "上传一张参考图（可选）"}</span><input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => setReferenceFile(event.target.files?.[0] || null)} disabled={disabled || busy} /></label><Button size="sm" onClick={() => void create()} disabled={disabled || busy || !name.trim()}>{busy ? "处理中" : "新建资产"}</Button></div></div> : null}
      {message ? <p className="leading-4 text-muted-foreground">{message}</p> : null}
    </div>
  </details>;
}

function normalizeAssetBindingText(value: string) {
  return value
    .trim()
    .replace(/\.[a-z0-9]{1,12}$/iu, "")
    .toLocaleLowerCase()
    .replace(/[\s_.\-—–:：/\\()[\]{}]+/gu, "");
}

function suggestedAssetSourceIds(input: Readonly<{ name: string; aliases: string; upload: PendingAssetUpload }>, sources: readonly Pick<EditingSourceMedia, "id" | "originalName">[]) {
  const candidates = [
    input.name,
    ...input.aliases.split(/[，,\n]/u),
    input.upload.suggestion.suggestedName,
    ...input.upload.suggestion.suggestedAliases,
    input.upload.recognition?.suggestedName || "",
    ...(input.upload.recognition?.suggestedAliases || []),
  ].map(normalizeAssetBindingText).filter((value) => value.length >= 2);
  const uniqueCandidates = [...new Set(candidates)];
  if (!uniqueCandidates.length) return [];
  return sources
    .filter((source) => {
      const sourceName = normalizeAssetBindingText(source.originalName);
      return uniqueCandidates.some((candidate) => sourceName.includes(candidate));
    })
    .map((source) => source.id);
}

export function assetUploadDraftsFromBatch(
  pending: PendingAssetUploadBatch | null,
  sources: readonly Pick<EditingSourceMedia, "id" | "originalName">[] = [],
) {
  if (!pending) return [];
  return pending.uploads.map((upload): AssetUploadDraft => {
    const name = upload.recognition?.suggestedName || upload.suggestion.suggestedName;
    const aliases = (upload.recognition?.suggestedAliases || upload.suggestion.suggestedAliases).join("、");
    return {
      upload,
      included: true,
      name,
      kind: upload.recognition?.suggestedKind || upload.suggestion.suggestedKind || "product",
      aliases,
      targetMode: upload.suggestion.matchedProfile ? "existing" : "new",
      // These are conservative filename/name suggestions only. The user must
      // still review the checked sources before saveAll() writes confirmed
      // Source Asset Links.
      assetSourceIds: suggestedAssetSourceIds({ name, aliases, upload }, sources),
      persistedProfile: null,
      status: "ready",
      error: null,
    };
  });
}

export function assetProfileBatchKey(input: Readonly<{ name: string; kind: string }>) {
  return `${input.kind.trim().toLowerCase()}::${input.name.trim().replace(/\s+/gu, " ").toLowerCase()}`;
}

function AssetUploadBatchConfirmationDialog({ projectId, pending, sources, onClose, onSaved }: {
  projectId: string;
  pending: PendingAssetUploadBatch | null;
  sources: readonly Pick<EditingSourceMedia, "id" | "originalName">[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [drafts, setDrafts] = useState(() => assetUploadDraftsFromBatch(pending, sources));
  const [busy, setBusy] = useState(false);
  const profileReferenceUrlsRef = useRef(new Map<string, readonly string[]>());
  const unsavedIncludedCount = drafts.filter((draft) => draft.included && draft.status !== "saved").length;

  const updateDraft = (uploadId: string, update: Partial<AssetUploadDraft>) => {
    setDrafts((current) => current.map((draft) => draft.upload.id === uploadId ? { ...draft, ...update } : draft));
  };

  const saveAll = async () => {
    const targets = drafts.filter((draft) => draft.included && draft.status !== "saved");
    if (!targets.length) return;
    let savedCount = 0;
    let failedCount = 0;
    const savedProfilesByBatchKey = new Map<string, AssetProfileSummary>();
    setBusy(true);
    for (const draft of targets) {
      const name = draft.name.trim();
      if (!name) {
        failedCount += 1;
        updateDraft(draft.upload.id, { status: "failed", error: "资产名称不能为空。" });
        continue;
      }
      updateDraft(draft.upload.id, { status: "saving", error: null });
      try {
        const parsedAliases = draft.aliases.split(/[，,\n]/u).map((item) => item.trim()).filter(Boolean);
        const matchedProfile = draft.upload.suggestion.matchedProfile;
        const batchKey = assetProfileBatchKey({ name, kind: draft.kind });
        const existingProfile = draft.persistedProfile || savedProfilesByBatchKey.get(batchKey) || (draft.targetMode === "existing" ? matchedProfile : null);
        const aliases = existingProfile ? [...new Set([...existingProfile.aliases, ...parsedAliases])] : parsedAliases;
        const existingReferenceUrls = existingProfile
          ? profileReferenceUrlsRef.current.get(existingProfile.id) || existingProfile.referenceUrls
          : [];
        const existingVisualMemory: AssetVisualMemory | null = existingProfile && "visualMemory" in existingProfile
          ? (existingProfile.visualMemory as AssetVisualMemory | null | undefined) ?? null
          : null;
        const referenceUrls = [...new Set([...existingReferenceUrls, draft.upload.referenceUrl])];
        const profile = existingProfile
          ? await updateAssetProfile(projectId, { assetProfileId: existingProfile.id, name, kind: draft.kind, aliases, referenceUrls, visualMemory: draft.upload.recognition ? confirmedAssetVisualMemory({ suggestion: draft.upload.recognition, name, kind: draft.kind, aliases }) : existingVisualMemory })
          : await createAssetProfile(projectId, { name, kind: draft.kind, aliases, referenceUrls, visualMemory: draft.upload.recognition ? confirmedAssetVisualMemory({ suggestion: draft.upload.recognition, name, kind: draft.kind, aliases }) : null });
        profileReferenceUrlsRef.current.set(profile.id, profile.referenceUrls);
        savedProfilesByBatchKey.set(batchKey, profile);
        updateDraft(draft.upload.id, { persistedProfile: profile });
        if (draft.assetSourceIds.length) {
          await linkAssetProfileSources(projectId, profile.id, draft.assetSourceIds, "confirmed");
        }
        savedCount += 1;
        updateDraft(draft.upload.id, { status: "saved", error: null });
      } catch (error) {
        failedCount += 1;
        updateDraft(draft.upload.id, { status: "failed", error: error instanceof Error ? error.message : "请稍后重试。" });
      }
    }
    setBusy(false);
    if (failedCount) {
      toast.error(`${failedCount} 项资产未能保存`, { description: "已保存的项目会保留；请检查标红项目后重试。" });
      return;
    }
    toast.success(`已确认 ${savedCount} 项资产`, { description: "资产档案与确认的视频素材关联已更新。" });
    onSaved();
  };

  return <Dialog open={Boolean(pending)} onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto moyag-scroll">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2"><ImagePlus className="size-4 text-primary" />批量确认资产识别</DialogTitle>
        <DialogDescription>文件名只用于给出资产档案候选；视频素材不会默认全选，请逐项勾选后再确认。移除或取消不会创建资产档案或视频素材关联。</DialogDescription>
      </DialogHeader>
      {pending ? <div className="space-y-4 text-xs">
        {pending.failures.length ? <div className="rounded-lg border border-amber-500/35 bg-amber-500/[0.07] p-3 text-[11px] text-amber-900 dark:text-amber-100"><p className="font-medium">{pending.failures.length} 张图片暂未准备完成</p><div className="mt-1.5 space-y-1">{pending.failures.map((failure) => <p key={`${failure.fileName}-${failure.reason}`} className="truncate">{failure.fileName}：{failure.reason}</p>)}</div></div> : null}
        {drafts.length ? <div className="space-y-3">{drafts.map((draft, index) => {
          const matchedProfile = draft.upload.suggestion.matchedProfile;
          const itemDisabled = busy || draft.status === "saved";
          return <section key={draft.upload.id} className={cn("rounded-xl border p-3", draft.status === "failed" ? "border-red-500/50 bg-red-500/[0.04]" : draft.status === "saved" ? "border-emerald-500/35 bg-emerald-500/[0.04]" : "border-border/70 bg-muted/[0.12]")}>
            <div className="flex items-start gap-3"><input aria-label={`保留 ${draft.upload.fileName}`} type="checkbox" checked={draft.included} disabled={itemDisabled} onChange={(event) => updateDraft(draft.upload.id, { included: event.target.checked })} className="mt-1" /><div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-md bg-background">{draft.upload.referenceUrl ? <img src={draft.upload.referenceUrl} alt={`${draft.upload.fileName} 预览`} className="size-full object-cover" /> : <ImagePlus className="size-5 text-muted-foreground" />}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate font-medium">{index + 1}. {draft.upload.fileName}</p><p className="mt-0.5 text-[11px] text-muted-foreground">文件名识别置信度 {(draft.upload.suggestion.confidence * 100).toFixed(0)}% · {draft.upload.suggestion.reason}</p></div>{draft.status === "saved" ? <span className="shrink-0 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">已保存</span> : <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-[10px]" onClick={() => setDrafts((current) => current.filter((item) => item.upload.id !== draft.upload.id))} disabled={busy}>移除</Button>}</div></div></div>
            {draft.upload.recognition ? <div className="mt-2 rounded-md border border-sky-500/25 bg-sky-500/[0.06] p-2 text-[11px] leading-4 text-sky-950 dark:text-sky-100"><p className="font-medium">视觉模型建议：{draft.upload.recognition.suggestedKind} · {(draft.upload.recognition.confidence * 100).toFixed(0)}%</p><p className="mt-0.5">{draft.upload.recognition.description || "模型未提供补充描述。"}</p>{draft.upload.recognition.distinguishingFeatures.length ? <p className="mt-0.5 text-sky-900/75 dark:text-sky-100/75">可观察线索：{draft.upload.recognition.distinguishingFeatures.join("、")}</p> : null}<p className="mt-1 text-[10px] text-sky-900/70 dark:text-sky-100/70">这是待确认建议，保存后才会作为视频分析记忆。</p></div> : null}
            {!draft.included ? <p className="mt-2 text-[11px] text-muted-foreground">此图已从本次确认中排除，不会写入资产档案。</p> : <div className="mt-3 space-y-3 border-t border-border/60 pt-3">
              {matchedProfile ? <div className="rounded-lg border border-primary/25 bg-primary/[0.05] p-2.5"><p className="font-medium">检测到现有资产档案：{matchedProfile.name}</p><div className="mt-2 flex gap-2"><Button type="button" size="sm" variant={draft.targetMode === "existing" ? "default" : "outline"} onClick={() => updateDraft(draft.upload.id, { targetMode: "existing" })} disabled={itemDisabled || Boolean(draft.persistedProfile)}>使用现有档案</Button><Button type="button" size="sm" variant={draft.targetMode === "new" ? "default" : "outline"} onClick={() => updateDraft(draft.upload.id, { targetMode: "new" })} disabled={itemDisabled || Boolean(draft.persistedProfile)}>新建资产</Button></div></div> : <p className="rounded-lg border border-amber-500/25 bg-amber-500/[0.06] p-2.5 text-[11px] leading-4 text-amber-900 dark:text-amber-100">没有找到同名资产档案，将按下面的候选信息新建；你可以直接修改。</p>}
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]"><label className="block"><span className="mb-1.5 block text-[11px] font-medium text-muted-foreground">资产名称</span><Input aria-label={`确认资产名称 ${index + 1}`} value={draft.name} onChange={(event) => updateDraft(draft.upload.id, { name: event.target.value })} placeholder="例如：赵秀琴" disabled={itemDisabled} /></label><label className="block"><span className="mb-1.5 block text-[11px] font-medium text-muted-foreground">资产类型</span><select aria-label={`确认资产类型 ${index + 1}`} value={draft.kind} onChange={(event) => updateDraft(draft.upload.id, { kind: event.target.value })} className="h-10 w-full border border-border bg-background px-2" disabled={itemDisabled}><option value="product">产品</option><option value="character">人物</option><option value="brand">品牌</option><option value="prop">道具</option><option value="location">场景</option><option value="other">其他</option></select></label></div>
              <label className="block"><span className="mb-1.5 block text-[11px] font-medium text-muted-foreground">别名（可选）</span><Input aria-label={`确认资产别名 ${index + 1}`} value={draft.aliases} onChange={(event) => updateDraft(draft.upload.id, { aliases: event.target.value })} placeholder="用逗号分隔，例如：秀琴" disabled={itemDisabled} /></label>
              <details className="rounded-lg border border-border/70 p-2.5"><summary className="cursor-pointer select-none text-[11px] font-medium text-muted-foreground">确认包含该资产的视频 · 当前选择 {draft.assetSourceIds.length} 个</summary><p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">系统仅按资产名称、别名和视频文件名预选可能素材；请逐项检查，保存后才会建立确认关联。</p>{sources.length ? <div className="mt-2 max-h-32 space-y-1 overflow-y-auto">{sources.map((source) => <label key={source.id} className="flex items-center gap-2 rounded-md border border-border/70 px-2.5 py-2"><input type="checkbox" checked={draft.assetSourceIds.includes(source.id)} onChange={(event) => { const sourceIds = new Set(draft.assetSourceIds); if (event.target.checked) sourceIds.add(source.id); else sourceIds.delete(source.id); updateDraft(draft.upload.id, { assetSourceIds: [...sourceIds] }); }} disabled={itemDisabled} /><span className="min-w-0 truncate">{source.originalName}</span></label>)}</div> : <p className="mt-2 text-[11px] text-muted-foreground">当前项目还没有可绑定的视频素材。</p>}<p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">只有确认绑定的视频会进入短剧工作流的资产召回；视觉模型仍会在分析窗口中再次判断是否出现。</p></details>
            </div>}
            {draft.error ? <p className="mt-2 text-[11px] leading-4 text-red-700 dark:text-red-300">{draft.persistedProfile ? "资产档案已写入；" : ""}{draft.error}</p> : null}
          </section>;
        })}</div> : <p className="rounded-lg border border-dashed border-border p-4 text-center text-muted-foreground">没有保留待确认的资产图片。</p>}
      </div> : null}
      <DialogFooter><Button type="button" variant="outline" onClick={onClose} disabled={busy}>取消</Button><Button type="button" onClick={() => void saveAll()} disabled={busy || !unsavedIncludedCount || !pending}>{busy ? "保存中" : `确认并保存 ${unsavedIncludedCount} 项`}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}

function EditingMaterialMentionMenu({ id, items, onSelect, onDismiss }: { id: string; items: readonly EditingMaterialMentionItem[]; onSelect: (item: EditingMaterialMentionItem) => void; onDismiss: () => void }) {
  return <div id={id} data-testid="editing-material-mention-menu" onKeyDown={(event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onDismiss();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'));
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    options[event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length]?.focus();
  }} role="listbox" aria-label="选择要引用的剪辑素材" onPointerDown={(event) => event.stopPropagation()} className="absolute bottom-[calc(100%+8px)] left-0 right-0 z-50 max-h-72 overflow-y-auto rounded-xl border border-border !bg-background p-1.5 !text-foreground shadow-xl">
    <div className="px-2 pb-1 pt-1 text-[10px] text-muted-foreground">视频与脚本 · 自动匹配名称</div>
    {!items.length ? <p className="px-2 py-3 text-xs text-muted-foreground">暂无可引用的视频或脚本</p> : null}
    {items.map((item) => <button key={item.id} type="button" role="option" aria-selected={false} onMouseDown={(event) => event.preventDefault()} onClick={() => onSelect(item)} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-accent">
      {item.previewUrl ? <span className="size-7 shrink-0 overflow-hidden rounded-[2px] bg-muted"><MediaPreview src={item.previewUrl} mediaKind="image" /></span> : <span className="grid size-7 shrink-0 place-items-center rounded-[2px] bg-muted text-muted-foreground">{item.kind === "video" ? <Video className="size-3.5" /> : item.kind === "script" ? <FileText className="size-3.5" /> : <Play className="size-3.5" />}</span>}
      <span className="min-w-0 flex-1 truncate text-xs font-medium">{item.label}</span>
      <span className="shrink-0 rounded border border-border bg-background px-1.5 py-0.5 text-[9px] text-muted-foreground">{item.kind === "video" ? "视频" : "脚本"}</span>
    </button>)}
  </div>;
}

function EditingSkillSlashMenu({ id, selectedId, skills, hasQuery, loading, loadFailed, onSelect, onDismiss }: {
  id: string;
  selectedId: string;
  skills: readonly EditingSkillOption[];
  hasQuery: boolean;
  loading: boolean;
  loadFailed: boolean;
  onSelect: (skill: EditingSkillOption) => void;
  onDismiss: () => void;
}) {
  const automatic = { id: AUTO_EDITING_SKILL_ID, name: "自动选择", description: "由 MOYAG 根据任务选择剪辑技能。" };
  const options = [automatic, ...skills.map((skill) => ({
    ...skill,
    name: `${presentEditingSkillName(skill.id, skill.name)}${skill.sourceKind === "user" ? "（自定义）" : ""}`,
    description: presentEditingSkillDescription(skill.id, skill.description || "用户可选剪辑技能"),
  }))];
  return <div
    id={id}
    data-testid="video-editing-slash-menu"
    role="listbox"
    aria-label="选择剪辑技能"
    onPointerDown={(event) => event.stopPropagation()}
    onKeyDown={(event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'));
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    }}
    className="absolute bottom-[calc(100%+8px)] left-0 z-50 max-h-72 w-full overflow-y-auto rounded-lg border border-white/10 bg-[#222] p-1 text-neutral-100 shadow-lg"
  >
    {options.map((skill) => <button
      key={skill.id}
      type="button"
      role="option"
      data-skill-match={skill.id !== AUTO_EDITING_SKILL_ID ? "" : undefined}
      aria-selected={selectedId === skill.id}
      onClick={() => onSelect(skill)}
      className="flex w-full items-center justify-between gap-3 rounded px-2.5 py-2 text-left"
    >
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium">{skill.name}</span>
        <span className="mt-0.5 line-clamp-2 block text-[11px] leading-4 text-neutral-400">{skill.description}</span>
      </span>
      {selectedId === skill.id ? <Check className="size-3.5 shrink-0 text-neutral-300" aria-hidden="true" /> : null}
    </button>)}
    {loading ? <p className="px-2.5 py-2 text-[11px] text-neutral-400">正在读取技能库…</p> : null}
    {!loading && !loadFailed && hasQuery && !skills.length ? <p className="border-t border-white/10 px-2.5 py-2 text-[11px] text-neutral-400">没有匹配的技能</p> : null}
    {loadFailed ? <p className="border-t border-white/10 px-2.5 py-2 text-[11px] text-neutral-400">技能库暂时不可用，仍可自动选择。</p> : null}
  </div>;
}

function CanvasNodeCard({ node, selected, raised, loadPreview, onPointerDown, canMove, onActivate, onPreview, onShowResult, onMenuAction, onSelectCandidate }: { node: CanvasNode; selected: boolean; raised?: boolean; loadPreview: boolean; onPointerDown: (event: PointerEvent<HTMLElement>) => void; canMove: boolean; onPreview?: () => void; onShowResult: () => void; onActivate: () => void; onMenuAction?: (action: CanvasNodeMenuAction) => void; onSelectCandidate?: (node: CanvasNode) => void }) {
  const relations = useCanvasShotRelations();
  const relationSourceId = sourceIdentity(node.id);
  const candidatesExpanded = relations?.expanded === relationSourceId;
  const sourceRelated = relations?.highlighted === relationSourceId;
  const keyboardActivate = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    onActivate();
  };
  if (node.kind === "candidate") {
    return <div role="group" tabIndex={0} aria-label={`${node.candidateLabel || "候选镜头"} ${node.title}`} onKeyDown={keyboardActivate} data-canvas-node="" onPointerDown={onPointerDown} onClick={(event) => event.stopPropagation()} style={{ left: node.x, top: node.y, zIndex: raised ? 30 : undefined }} className={cn("absolute w-[128px] cursor-grab select-none overflow-hidden rounded-lg border bg-card text-left shadow-sm transition-[border-color,box-shadow] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing", node.isActiveCandidate ? "border-emerald-500/70 ring-1 ring-emerald-500/20" : "border-border/70", selected && "z-20 border-primary")}><div className="relative h-[76px] overflow-hidden bg-muted/50">{node.previewUrl ? <MediaPreview src={node.previewUrl} mediaKind={node.mediaKind} /> : <ImagePlus className="mx-auto mt-5 size-4 text-muted-foreground" />}<span className={cn("absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[8px] font-semibold", node.isActiveCandidate ? "bg-emerald-950/80 text-emerald-100" : "bg-background/85 text-muted-foreground")}>{node.candidateLabel}</span></div><div className="px-2.5 py-2"><p className="truncate text-[10px] font-medium">{node.title}</p><p className="mt-0.5 truncate text-[9px] text-muted-foreground">{node.detail}</p>{!node.isActiveCandidate && node.isSelectableCandidate && node.candidateId && onSelectCandidate ? <button type="button" aria-label={`选用 ${node.candidateLabel || "候选镜头"} · ${node.title}${node.beatId ? ` · 分镜 ${node.beatId}` : ""}`} onKeyDown={(event) => event.stopPropagation()} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); onSelectCandidate(node); }} className="mt-1.5 min-h-6 w-full rounded-md border border-primary/40 px-1.5 py-1 text-[9px] font-medium text-primary transition-colors hover:bg-primary/10">选用</button> : null}</div></div>;
  }
  if (node.kind === "story-beat") {
    const number = String(node.sequence || 1).padStart(2, "0");
    return <button type="button" onKeyDown={keyboardActivate} data-canvas-node="" onPointerDown={onPointerDown} onClick={(event) => event.stopPropagation()} style={{ left: node.x, top: node.y, zIndex: raised ? 30 : undefined }} className={cn("absolute w-[154px] cursor-grab select-none overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-[border-color,box-shadow] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing", selected ? "z-20 border-primary ring-1 ring-primary/20" : "z-10 border-border/70")}><div className="relative flex h-[84px] items-end bg-muted px-3 pb-2"><span className="text-3xl font-semibold leading-none text-muted-foreground">{number}</span><span className={cn("absolute right-2 top-2 rounded px-1.5 py-0.5 text-[9px] font-medium", node.status === "已选中" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-100" : "bg-background/85 text-muted-foreground")}>{node.status}</span></div><div className="px-3 py-2.5"><p className="line-clamp-2 min-h-8 text-xs font-semibold leading-4 text-foreground">{node.title}</p><p className="mt-1 truncate text-[10px] text-muted-foreground">{node.candidateCount ? `${node.candidateCount} 个候选镜头` : "等待候选镜头"}</p></div></button>;
  }
  if (node.kind === "shot-group") {
    return <button type="button" onKeyDown={keyboardActivate} data-canvas-node="" onPointerDown={onPointerDown} onClick={(event) => event.stopPropagation()} style={{ left: node.x, top: node.y, zIndex: raised ? 30 : undefined }} className={cn("absolute w-[184px] cursor-grab select-none overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-[border-color,box-shadow] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing", selected ? "z-20 border-primary ring-1 ring-primary/20" : "z-10 border-border/70")}><div className="flex h-[84px] items-end bg-muted px-3 pb-2"><span className="text-3xl font-semibold leading-none text-muted-foreground">{String(node.groupOrdinal || 1).padStart(2, "0")}</span></div><div className="px-3 py-3"><p className="line-clamp-2 min-h-8 text-xs font-semibold leading-4 text-foreground">{node.title}</p><p className="mt-1 text-[10px] text-muted-foreground">{node.detail} · 点击或按回车展开</p>{node.candidateCount ? <p className="mt-1 text-[9px] text-primary">{node.candidateCount} 个候选镜头</p> : null}</div></button>;
  }
  if (node.kind === "asset") {
    return <div role="button" tabIndex={0} aria-label={`资产 ${node.title}`} onKeyDown={keyboardActivate} data-canvas-node="" onPointerDown={onPointerDown} onClick={(event) => event.stopPropagation()} style={{ left: node.x, top: node.y, zIndex: raised ? 30 : undefined }} className={cn("absolute w-[184px] cursor-grab select-none overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-[border-color,box-shadow,transform] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing", selected ? "z-20 border-primary ring-2 ring-primary/20" : "z-10 border-primary/30")}><div className="relative grid h-[104px] place-items-center bg-primary/[0.08]">{node.previewUrl ? <MediaPreview src={node.previewUrl} mediaKind="image" /> : <ImagePlus className="size-5 text-primary" />}<span className="absolute left-2 top-2 rounded-md bg-background/85 px-1.5 py-0.5 text-[10px] text-foreground">资产</span>{onMenuAction ? <CanvasNodeActionMenu node={node} onAction={onMenuAction} /> : null}</div><div className="p-3"><p className="truncate text-sm font-medium">{node.title}</p><p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-4 text-muted-foreground">{node.detail}</p></div></div>;
  }
  const Icon = node.kind === "script" ? FileText : node.mediaKind === "video" ? Video : ImagePlus;
  const nodeLabel = node.kind === "source" ? "素材" : "脚本";
  const sourceVideo = node.kind === "source" && node.mediaKind === "video";
  if (sourceVideo) {
    return <div data-canvas-node="" data-selected={selected || undefined} data-source-node-id={relationSourceId} onPointerDown={onPointerDown} onDragStart={(event) => event.preventDefault()} style={{ left: node.x, top: node.y, zIndex: raised ? 30 : undefined }} className={cn("absolute w-[480px] select-none text-left", canMove ? "cursor-grab active:cursor-grabbing" : "cursor-default", sourceRelated && "outline outline-1 outline-[#df8b80]/70 outline-offset-8 rounded-sm")}>
      <div
        data-testid="source-video-drag-handle"
        className="flex h-9 items-center justify-between rounded-md bg-muted/45 px-2"
        title={canMove ? "拖动移动素材" : undefined}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {canMove ? <GripVertical className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
          <span className="min-w-0 truncate text-[11px] font-medium leading-4">{node.title}</span>
        </div>
        <span className="ml-2 shrink-0 text-[9px] uppercase text-muted-foreground">video</span>
      </div>
      <div style={{ height: candidatesExpanded ? 128 : 328 }} className={cn("relative grid w-full place-items-center overflow-hidden rounded-lg border bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary", selected ? "z-20 border-primary ring-2 ring-primary/30" : "z-10 border-black/15 dark:border-white/25")}>
        <div role="button" tabIndex={0} aria-label={`${nodeLabel} ${node.title}`} aria-pressed={selected} onKeyDown={keyboardActivate} onClick={(event) => {
          if (event.detail === 0) onActivate();
        }} className="absolute inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          {node.previewUrl && loadPreview ? <MediaPreview src={node.previewUrl} mediaKind={node.previewKind || node.mediaKind} /> : <Icon className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 text-muted-foreground" />}
        </div>
        {onPreview ? <button type="button" data-no-pan data-source-preview aria-label={`预览 ${node.title}`} onClick={onPreview} className="canvas-source-preview absolute bottom-3 left-3 z-20 inline-flex h-9 items-center gap-2 rounded-md border border-white/25 bg-black/80 px-3 text-sm font-medium text-white hover:bg-black focus-visible:ring-2 focus-visible:ring-primary"><Play size={15} />预览</button> : null}
        <span className="absolute left-2 top-2 rounded bg-background/80 px-1.5 py-0.5 text-[9px] text-foreground">{nodeLabel}</span>
        {onMenuAction ? <CanvasNodeActionMenu node={node} onAction={onMenuAction} onShowResult={onShowResult} /> : null}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[6] rounded-lg ring-1 ring-inset ring-border/70" />
      </div>
      <div data-no-pan><SourceCandidates sourceId={relationSourceId} /></div>
    </div>;
  }
  return <div role="button" tabIndex={0} aria-label={`${nodeLabel} ${node.title}`} onKeyDown={keyboardActivate} data-canvas-node="" onPointerDown={onPointerDown} onClick={(event) => event.stopPropagation()} style={{ left: node.x, top: node.y, zIndex: raised ? 30 : undefined }} className={cn("absolute w-[184px] cursor-grab select-none overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-[border-color,box-shadow,transform] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:cursor-grabbing", selected ? "z-20 border-primary ring-2 ring-primary/20" : "z-10 border-border/70")}><div className="relative grid h-[104px] place-items-center bg-muted/50">{node.previewUrl && loadPreview ? <MediaPreview src={node.previewUrl} mediaKind={node.previewKind || node.mediaKind} /> : <Icon className="size-5 text-muted-foreground" />}<span className="absolute left-2 top-2 rounded-md bg-background/80 px-1.5 py-0.5 text-[10px] text-foreground">{nodeLabel}</span>{onMenuAction ? <CanvasNodeActionMenu node={node} onAction={onMenuAction} /> : null}</div><div className="p-3"><p className="truncate text-sm font-medium">{node.title}</p><p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-4 text-muted-foreground">{node.detail}</p></div></div>;
}

function CanvasNodeActionMenu({ node, onAction, onShowResult }: { node: CanvasNode; onAction: (action: CanvasNodeMenuAction) => void; onShowResult?: () => void }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const items: ReadonlyArray<Readonly<{ action: CanvasNodeMenuAction; label: string }>> = node.kind === "script"
    ? [{ action: "parse-script", label: "解析脚本" }, { action: "remove-canvas", label: "从画布移除" }]
    : node.kind === "asset"
      ? [{ action: "bind-asset", label: "绑定素材" }, { action: "remove-canvas", label: "从画布移除" }]
      : [{ action: "retry-media", label: "重新解析素材" }, { action: "remove-canvas", label: "删除剪辑副本" }];
  return <div data-no-pan className="absolute right-2 top-2 z-20 flex items-center gap-1.5" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}>
    {node.kind === "source" && node.mediaKind === "video" && node.parseStatus ? <button type="button" aria-label={`查看${node.title}解析结果`} title="查看解析结果" onClick={() => onShowResult?.()} className={cn("inline-flex h-6 shrink-0 items-center gap-1 font-medium shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary", mediaParseStatusClass(node.parseStatus, true))}><SourceParseBadge node={node} /></button> : null}
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <button ref={triggerRef} type="button" aria-label={`${node.title} 操作`} className="canvas-source-menu-trigger grid size-7 place-items-center rounded-md border border-white/15 bg-[#202020] text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"><MoreHorizontal className="size-4" /></button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} collisionPadding={12} className="automatic-material-menu" onPointerDown={(event) => event.stopPropagation()} onCloseAutoFocus={(event) => {
        // Restore keyboard focus without scrolling the transformed canvas.
        event.preventDefault();
        triggerRef.current?.focus({ preventScroll: true });
      }}>
        {items.map((item) => <DropdownMenuItem key={item.action} onSelect={() => onAction(item.action)}>
          {item.action === "remove-canvas" ? <Trash2 className="size-3.5" /> : <RefreshCcw className="size-3.5" />}
          {item.label}
        </DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  </div>;
}

function AssetNodeDetailPopover({ node }: { node: CanvasNode }) {
  return <div data-no-pan onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()} style={{ left: node.x + 200, top: Math.max(24, node.y - 40) }} className="pointer-events-auto absolute z-40 w-[304px] overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-xl">
    <div className="flex items-start gap-3 border-b border-border px-4 py-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><ImagePlus className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{node.title}</p><p className="mt-0.5 text-[10px] text-muted-foreground">资产档案</p></div><span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">{node.status || "已保存"}</span></div>
    <div className="mx-4 mt-3 h-[170px] overflow-hidden rounded-xl bg-muted/50">{node.previewUrl ? <MediaPreview src={node.previewUrl} mediaKind="image" /> : <span className="grid h-full place-items-center"><ImagePlus className="size-5 text-muted-foreground" /></span>}</div>
    <div className="space-y-3 px-4 py-3"><DetailLine label="资产信息" value={node.detail} />{node.assetAliases?.length ? <DetailLine label="别名" value={node.assetAliases.join("、")} /> : null}<DetailLine label="识别状态" value="已进入项目资产档案；模型识别窗口将在视频理解后补充" /></div>
  </div>;
}

function ShotDetailPopover({ node, candidates, onViewCandidate, onSelectCandidate }: { node: CanvasNode; candidates: CanvasNode[]; onViewCandidate: (node: CanvasNode) => void; onSelectCandidate?: (node: CanvasNode) => void }) {
  return <div data-no-pan onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()} style={{ left: node.x + 170, top: node.y - 355 }} className="pointer-events-auto absolute z-40 w-[264px] overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-xl">
    <div className="flex items-start gap-3 border-b border-border px-4 py-3"><div className={cn("grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xs font-bold text-white", node.tone)}>{String(node.sequence || 1).padStart(2, "0")}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{node.title}</p><p className="mt-0.5 text-[10px] text-muted-foreground">分镜与候选镜头对比</p></div><span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">{node.status}</span></div>
    <div className="grid grid-cols-2 gap-2 px-4 py-3"><DetailMetric icon={<Clock3 className="size-3.5" />} label="预计时长" value={node.duration || "待分析"} /><DetailMetric icon={<CheckCircle2 className="size-3.5" />} label="素材状态" value={node.previewUrl ? "已有候选" : "待补素材"} /></div>
    <div className="space-y-3 border-t border-border px-4 py-3"><DetailLine label="镜头意图" value={node.intent || "根据脚本上下文完成画面表达。"} /><DetailLine label="文案 / 旁白" value={node.narration || node.detail} /></div>
    <div className="border-t border-border px-4 py-3"><div className="mb-2 flex items-center justify-between"><p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">候选镜头对比</p><span className="text-[10px] text-muted-foreground">{candidates.length} 个结果</span></div>{candidates.length ? <div className="space-y-1.5">{candidates.map((candidate) => <div key={candidate.id} className={cn("flex w-full items-start gap-2 rounded-xl border p-1.5", candidate.isActiveCandidate ? "border-primary/50 bg-primary/[0.06]" : "border-border")}><button type="button" onClick={() => onViewCandidate(candidate)} className="flex min-w-0 flex-1 items-start gap-2 text-left transition-colors hover:bg-accent"><span className="size-10 shrink-0 overflow-hidden rounded-lg bg-muted">{candidate.previewUrl ? <MediaPreview src={candidate.previewUrl} mediaKind={candidate.mediaKind} /> : null}</span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-medium">{candidate.title}</span><span className="block text-[9px] text-muted-foreground">{candidate.candidateLabel}</span><span className="mt-0.5 block line-clamp-2 text-[9px] leading-3 text-muted-foreground">{candidate.detail}</span></span></button>{candidate.isActiveCandidate ? <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" /> : candidate.isSelectableCandidate && onSelectCandidate ? <Button type="button" aria-label={`选用 ${candidate.candidateLabel || "候选镜头"} · ${candidate.title}${candidate.beatId ? ` · 分镜 ${candidate.beatId}` : ""}`} variant="outline" size="sm" className="h-6 shrink-0 px-1.5 text-[9px]" onClick={() => onSelectCandidate(candidate)}>选用</Button> : null}</div>)}</div> : <p className="rounded-xl border border-dashed border-border px-3 py-2 text-[10px] text-muted-foreground">这个分镜暂时没有通过证据校验的候选镜头。</p>}</div>
  </div>;
}

function SourceParseBadge({ node }: { node: CanvasNode }) {
  const { label, working } = sourceParsePresentation(node);
  return <span data-testid="source-parse-status" className="inline-flex items-center gap-1">
    {working ? <LoaderCircle aria-hidden="true" className="size-3 animate-spin motion-reduce:animate-none" /> : null}
    {label}
  </span>;
}

function SourceParseResultPopover({ node }: { node: CanvasNode }) {
  const details = node.parseDetails;
  const status = node.parseStatus || "unparsed";
  const resolution = details?.dimensions
    ? `${details.dimensions.width} × ${details.dimensions.height}`
    : "暂未返回";
  const duration = details?.durationSeconds
    ? `${details.durationSeconds.toFixed(1)} 秒`
    : "暂未返回";
  const updatedAt = details?.updatedAt
    ? new Date(details.updatedAt).toLocaleString("zh-CN")
    : "暂未返回";
  return <div data-no-pan data-testid="source-parse-result-popover" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()} style={{ left: node.x + 500, top: Math.max(24, node.y) }} className="pointer-events-auto absolute z-40 w-[340px] overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-xl">
    <div className="flex items-start gap-3 border-b border-border px-4 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Video className="size-4" /></span>
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{node.title}</p><p className="mt-0.5 text-[10px] text-muted-foreground">素材解析结果</p></div>
      <span className={cn("shrink-0 font-medium", mediaParseStatusClass(status))}>{sourceParsePresentation(node).label}</span>
    </div>
    <div className="space-y-3 px-4 py-3">
      <div className="grid grid-cols-2 gap-2">
        <DetailMetric icon={<CheckCircle2 className="size-3.5" />} label="技术解析" value={sourceJobStatusLabel(details?.technicalIndexStatus || details?.readabilityStatus)} />
        <DetailMetric icon={<Clock3 className="size-3.5" />} label="帧索引" value={sourceJobStatusLabel(details?.frameIndexStatus)} />
        <DetailMetric icon={<Activity className="size-3.5" />} label="画面预处理" value={sourceJobStatusLabel(details?.analysisProxyStatus, "尚未创建")} />
        <DetailMetric icon={<Play className="size-3.5" />} label="音频理解" value={sourceJobStatusLabel(details?.audioIndexStatus, "未启用")} />
      </div>
      <div className="border-t border-border pt-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">媒体信息</p>
        <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
          <DetailLine label="分辨率" value={resolution} />
          <DetailLine label="时长" value={duration} />
          <DetailLine label="文件大小" value={sourceByteSizeLabel(details?.byteSize)} />
          <DetailLine label="更新时间" value={updatedAt} />
        </div>
      </div>
      {details?.analysisProxyError || details?.audioIndexError ? <div className="rounded-xl border border-red-500/25 bg-red-500/[0.06] px-3 py-2 text-[10px] leading-4 text-red-700 dark:text-red-200">
        {details.analysisProxyError ? <p>画面预处理：{details.analysisProxyError}{details.analysisProxyErrorCode ? `（${details.analysisProxyErrorCode}）` : ""}</p> : null}
        {details.audioIndexError ? <p className={details.analysisProxyError ? "mt-1" : ""}>音频理解：{details.audioIndexError}{details.audioIndexErrorCode ? `（${details.audioIndexErrorCode}）` : ""}</p> : null}
      </div> : null}
      <p className="text-[10px] leading-4 text-muted-foreground">重新解析后这里会自动刷新；只有技术解析和画面预处理都完成，素材才会显示“已解析”。完整视觉观察会在自动剪辑流程中另行生成。</p>
    </div>
  </div>;
}

function MediaNodeDetailPopover({ node, matchedBeat, anchor = node }: { node: CanvasNode; matchedBeat?: CanvasNode; anchor?: CanvasNode }) {
  const isCandidate = node.kind === "candidate";
  const status = isCandidate ? node.candidateLabel || "候选镜头" : node.parseStatus ? STATUS_LABEL[node.parseStatus] : "已上传";
  return <div data-no-pan onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()} style={{ left: anchor.x + (anchor.kind === "story-beat" ? 170 : anchor.kind === "candidate" ? 144 : 200), top: Math.max(24, anchor.y + (anchor.kind === "story-beat" ? -310 : -40)) }} className="pointer-events-auto absolute z-40 w-[304px] overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-xl">
    <div className="flex items-start gap-3 border-b border-border px-4 py-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-foreground text-background"><Video className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{node.title}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{isCandidate ? "候选镜头详情" : "已上传素材详情"}</p></div><span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">{status}</span></div>
    <div className="mx-4 mt-3 h-[170px] overflow-hidden rounded-xl bg-black">{node.playbackUrl ? <InlineCanvasVideo playbackUrl={node.playbackUrl} startSeconds={node.playbackStartSeconds} endSeconds={node.playbackEndSeconds} /> : node.previewUrl ? <MediaPreview src={node.previewUrl} mediaKind={node.mediaKind} /> : <span className="grid h-full place-items-center"><Video className="size-5 text-white/55" /></span>}</div>
    <div className="space-y-3 px-4 py-3">{matchedBeat ? <DetailLine label="对应分镜" value={matchedBeat.title} /> : null}<DetailLine label={isCandidate ? "候选信息" : "素材信息"} value={node.detail} />{!isCandidate ? <DetailLine label="素材状态" value={node.parseStatus ? STATUS_LABEL[node.parseStatus] : "已上传"} /> : null}</div>
  </div>;
}

function InlineCanvasVideo({ playbackUrl, startSeconds = 0, endSeconds }: { playbackUrl: string; startSeconds?: number; endSeconds?: number }) {
  const playback = useSourceMediaPlayback(playbackUrl);
  const videoRef = useRef<HTMLVideoElement>(null);
  const firstPlayRef = useRef(true);
  if (playback.error) return <span className="grid h-full place-items-center px-3 text-center text-[9px] leading-3 text-red-300">{playback.error}</span>;
  if (!playback.url) return <span className="grid h-full place-items-center text-[9px] text-white/60">正在载入视频</span>;
  return <span data-no-pan className="block h-full min-h-0 w-full min-w-0" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}><video ref={videoRef} src={playback.url} controls playsInline preload="metadata" className="h-full w-full object-contain" onLoadedMetadata={() => { if (videoRef.current) { firstPlayRef.current = true; videoRef.current.currentTime = representativeFrameTime(startSeconds, endSeconds ?? videoRef.current.duration); } }} onPlay={() => { const video = videoRef.current; if (video && firstPlayRef.current) { firstPlayRef.current=false; if (Math.abs(video.currentTime-representativeFrameTime(startSeconds,endSeconds ?? video.duration))<.15) video.currentTime=startSeconds; } if (video && endSeconds !== undefined && video.currentTime >= endSeconds - 0.05) video.currentTime = startSeconds; }} onTimeUpdate={() => { const video = videoRef.current; if (video && endSeconds !== undefined && video.currentTime >= endSeconds) { video.pause(); video.currentTime = endSeconds; } }} onError={playback.retry} /></span>;
}

function DetailMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="rounded-xl bg-muted/50 px-2.5 py-2"><div className="flex items-center gap-1 text-muted-foreground">{icon}<span className="text-[9px]">{label}</span></div><p className="mt-1 text-xs font-semibold">{value}</p></div>;
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return <div><p className="mb-1 text-[10px] font-medium text-muted-foreground">{label}</p><p className="text-[11px] leading-4 text-foreground/85">{value}</p></div>;
}

export function finalCutOutputState(input: Readonly<{
  draftStatus?: string | null;
  renderStatus?: string | null;
  outputUrl?: string | null;
  outputReady: boolean;
  outputError: boolean;
}>) {
  if (input.draftStatus === "awaiting_user_selection") return "candidate_draft" as const;
  if (input.renderStatus === "succeeded") {
    // A successful media load is newer and stronger evidence than a previous
    // transient route error for the same job.
    if (input.outputUrl && input.outputReady) return "ready" as const;
    if (input.outputError) return "failed" as const;
    return "verifying" as const;
  }
  if (["failed", "blocked", "retryable_failed"].includes(input.renderStatus || "")) return "failed" as const;
  return "waiting" as const;
}

export function finalCutMetadata(input: Readonly<{
  materialCount: number;
  platform?: string;
  manifest?: unknown;
  playbackDimensions?: Readonly<{ width: number; height: number }> | null;
  hasRenderedOutput: boolean;
}>) {
  const manifest = input.manifest && typeof input.manifest === "object" ? input.manifest as Record<string, unknown> : null;
  const width = Number(manifest?.width);
  const height = Number(manifest?.height);
  const manifestHasDimensions = Number.isSafeInteger(width) && width > 0 && Number.isSafeInteger(height) && height > 0;
  const playbackWidth = Number(input.playbackDimensions?.width);
  const playbackHeight = Number(input.playbackDimensions?.height);
  const playbackHasDimensions = Number.isSafeInteger(playbackWidth) && playbackWidth > 0 && Number.isSafeInteger(playbackHeight) && playbackHeight > 0;
  const presentation = resolveEditingOutputPresentation({
    renderSucceeded: input.hasRenderedOutput,
    manifest: manifestHasDimensions ? manifest : playbackHasDimensions ? { width: playbackWidth, height: playbackHeight } : manifest,
  });
  return {
    shotLabel: input.materialCount > 0 ? `${input.materialCount} 个镜头` : input.hasRenderedOutput ? "真实时间线" : "镜头待生成",
    formatLabel: presentation.formatLabel,
  };
}

type FinalCutPreviewVariant = "recommended" | "user-selection" | "generated";

type FinalCutPreviewNodeProps = Readonly<{
  canMove: boolean;
  scale: number;
  position: CanvasPosition;
  onPositionChange: (position: CanvasPosition) => void;
  variant?: FinalCutPreviewVariant;
  outputSlot?: number;
  projectId: string;
  materials: CanvasNode[];
  draftStatus?: string | null;
  unmatchedCount: number;
  outputUrl?: string | null;
  renderStatus?: string | null;
  renderManifest?: unknown;
  outputReady: boolean;
  outputError: boolean;
  runId?: string | null;
  assemblyRevisionId?: string | null;
  renderJobId?: string | null;
  historicalRenderJobId?: string | null;
  located?: boolean;
  /** Optional server-verified table-tennis lineage for this output card. */
  lineage?: TableTennisOutputLineageProjection | null;
  approvalAllowed?: boolean;
  approvalBusy?: boolean;
  approvalError?: string | null;
  onApprove?: () => void;
  onOutputReady: () => void;
  onOutputError: () => void;
  deleting?: boolean;
  onDelete?: (title: string) => void;
}>;

function FinalCutPreviewNode({
  canMove,
  scale,
  position,
  onPositionChange,
  variant = "recommended",
  outputSlot = 1,
  projectId,
  materials,
  draftStatus,
  unmatchedCount,
  outputUrl,
  renderStatus,
  renderManifest,
  outputReady,
  outputError,
  runId,
  assemblyRevisionId,
  renderJobId,
  historicalRenderJobId,
  located = false,
  lineage = null,
  approvalAllowed = false,
  approvalBusy = false,
  approvalError,
  onApprove,
  onOutputReady,
  onOutputError,
  deleting = false,
  onDelete,
}: FinalCutPreviewNodeProps) {
  const [playbackDimensions, setPlaybackDimensions] = useState<{ width: number; height: number } | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const titleDragRef = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const lineageRallyCount = lineage?.rallyIds.length || 0;
  const materialCount = draftStatus === "awaiting_user_selection" ? materials.length : lineageRallyCount;
  const previewCount = Math.max(materialCount, 1);
  // Historical recommendation output is resolved by the same authenticated
  // playback-ticket hook as the current output. This prevents a user-selected
  // RenderJob from replacing the recommendation card after approval.
  const historicalPlayback = useRenderOutputPlayback(projectId, historicalRenderJobId || null, Boolean(historicalRenderJobId));
  const usesHistoricalOutput = Boolean(historicalRenderJobId);
  const resolvedOutputUrl = usesHistoricalOutput ? historicalPlayback.url : outputUrl;
  const resolvedRenderStatus = usesHistoricalOutput ? "succeeded" : renderStatus;
  const resolvedOutputReady = usesHistoricalOutput ? Boolean(historicalPlayback.url) : outputReady;
  const resolvedOutputError = usesHistoricalOutput ? Boolean(historicalPlayback.error) : outputError;
  const outputState = finalCutOutputState({ draftStatus: variant === "user-selection" ? draftStatus : null, renderStatus: resolvedRenderStatus, outputUrl: resolvedOutputUrl, outputReady: resolvedOutputReady, outputError: resolvedOutputError });
  const isCandidateDraft = variant === "user-selection" && outputState === "candidate_draft";
  const hasRenderedOutput = outputState === "ready";
  const canLoadRenderedOutput = resolvedRenderStatus === "succeeded" && Boolean(resolvedOutputUrl);
  const metadata = finalCutMetadata({ materialCount, manifest: renderManifest, playbackDimensions, hasRenderedOutput: resolvedRenderStatus === "succeeded" });
  const outputPresentation = resolveEditingOutputPresentation({ renderSucceeded: resolvedRenderStatus === "succeeded", manifest: renderManifest });
  const isRecommendation = variant === "recommended";
  const isGenerated = variant === "generated";
  const title = isRecommendation ? "自动剪辑成片" : isGenerated ? `自动剪辑成片 ${outputSlot}` : "用户选择成片";
  const outputSubtitle = isRecommendation
    ? hasRenderedOutput
      ? `${lineage ? "乒乓球官方推荐版" : "基于上传脚本与视频片段剪辑"} · 与用户选择版独立保存`
      : `${lineage ? "乒乓球官方推荐版" : "基于上传脚本与视频片段剪辑"} · 候选片段预览`
    : isGenerated
      ? hasRenderedOutput ? "独立 RenderJob · 与其他成片分开保存" : "等待生成"
      : isCandidateDraft
      ? `已选候选 · ${unmatchedCount} 个要求待确认`
      : hasRenderedOutput
        ? `${lineage ? "乒乓球官方用户选择版" : "用户选择版"} · 已生成`
        : outputState === "verifying"
          ? "用户选择版渲染已结束 · 正在验证成片文件"
          : outputState === "failed"
            ? "用户选择版成片不可访问或渲染失败"
            : "用户选择版正在准备";
  const outputBadge = isCandidateDraft
    ? "待用户确认"
    : hasRenderedOutput
      ? "已完成"
      : outputState === "verifying"
        ? "验证成片中"
        : outputState === "failed"
          ? "成片异常"
    : "待后端渲染";
  const canDeleteOutput = Boolean(onDelete);
  const beginTitleDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!canMove || event.button !== 0) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    titleDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
    };
  };
  const moveTitleDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = titleDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.stopPropagation();
    setDragOffset({
      x: drag.originX + (event.clientX - drag.startX) / scale,
      y: drag.originY + (event.clientY - drag.startY) / scale,
    });
  };
  const endTitleDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = titleDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.stopPropagation();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    titleDragRef.current = null;
    if (event.type === "pointerup" && shouldSuppressCanvasClickForNodeDrag(event.clientX - drag.startX, event.clientY - drag.startY)) {
      onPositionChange({ x: position.x + (event.clientX - drag.startX) / scale, y: position.y + (event.clientY - drag.startY) / scale });
    }
    setDragOffset({ x: 0, y: 0 });
  };
  return <div
    data-no-pan
    data-testid={isRecommendation ? "canvas-recommended-film" : isGenerated ? `canvas-generated-film-${outputSlot}` : "canvas-user-selection-film"}
    data-editing-result-card data-output-variant={variant}
    data-output-located={located ? "" : undefined}
    role="region" aria-label={title} tabIndex={-1}
    data-run-id={runId || undefined}
    data-assembly-revision-id={assemblyRevisionId || undefined}
    data-render-job-id={renderJobId || undefined}
    data-lineage={lineage?.lineage || undefined}
    data-timeline-operation-id={lineage?.timelineOperationId || undefined}
    data-render-operation-id={lineage?.renderOperationId || undefined}
    data-timeline-revision-id={lineage?.timelineRevisionId || undefined}
    data-catalog-operation-id={lineage?.catalogOperationId || undefined}
    data-catalog-digest={lineage?.catalogDigest || undefined}
    data-directory-digest={lineage?.directoryDigest || undefined}
    data-source-snapshot-digest={lineage?.sourceSnapshotDigest || undefined}
    data-selection-digest={lineage?.selectionDigest || undefined}
    data-rally-ids={lineage?.rallyIds.join(",") || undefined}
    style={{ left: position.x + dragOffset.x, top: position.y + dragOffset.y, width: FINAL_CUT_WIDTH }}
    className="absolute z-20 text-neutral-100"
  >
    <div
      data-testid="final-cut-drag-handle"
      onPointerDown={beginTitleDrag}
      onPointerMove={moveTitleDrag}
      onPointerUp={endTitleDrag}
      onPointerCancel={endTitleDrag}
      className="flex min-h-11 cursor-grab items-center gap-3 pb-2 active:cursor-grabbing"
      title="拖动移动成片卡片"
    >
      <div className="flex min-w-0 flex-1 items-baseline gap-3">
        <p className="shrink-0 text-lg font-medium tracking-tight">{title}</p>
        <p className={hasRenderedOutput ? "sr-only" : "truncate text-xs text-neutral-400"}>{outputSubtitle}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className={cn("inline-flex items-center gap-1.5 text-xs", outputState === "failed" ? "text-red-300" : hasRenderedOutput ? "text-neutral-300" : "text-amber-200")}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current opacity-60" />
          {outputBadge}
        </span>
        {canDeleteOutput ? <button
          type="button"
          aria-label={`删除${title}`}
          title={renderJobId ? "永久删除成片" : "移除待渲染卡片"}
          disabled={deleting}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => { event.stopPropagation(); onDelete?.(title); }}
          className="grid size-7 place-items-center rounded-md text-neutral-400 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {deleting ? <LoaderCircle className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
        </button> : null}
      </div>
    </div>
    <div className="relative flex items-center justify-center overflow-hidden rounded-[3px] bg-black outline outline-1 outline-white/10" style={{ height: FINAL_CUT_FRAME_HEIGHT }}>
      {canLoadRenderedOutput ? <video
        key={resolvedOutputUrl}
        src={resolvedOutputUrl || undefined}
        controls
        playsInline
        preload="metadata"
        aria-label={title}
        className="h-full w-full object-contain"
        onLoadedMetadata={(event) => { const video=event.currentTarget; video.dataset.coverTime=String(representativeFrameTime(0,video.duration)); video.currentTime=Number(video.dataset.coverTime); setPlaybackDimensions({ width: event.currentTarget.videoWidth, height: event.currentTarget.videoHeight }); onOutputReady(); }}
        onPlay={(event)=>{const video=event.currentTarget;if(video.dataset.coverTime){if(Math.abs(video.currentTime-Number(video.dataset.coverTime))<.15)video.currentTime=0;delete video.dataset.coverTime;}}}
        onCanPlay={onOutputReady}
        onError={onOutputError}
      /> : <div className="relative h-full max-w-full overflow-hidden rounded-lg shadow-inner" style={{ aspectRatio: outputPresentation.aspectRatio }}>
        <div className="grid h-full w-full" style={{ gridTemplateColumns: `repeat(${previewCount}, minmax(0, 1fr))` }}>
          {Array.from({ length: previewCount }, (_, index) => {
            const material = materials[index];
            return <span key={material?.id || index} className="relative overflow-hidden border-r border-white/10 last:border-r-0">
              {material?.previewUrl ? <MediaPreview src={material.previewUrl} mediaKind={material.mediaKind} /> : <span className="absolute inset-0 bg-foreground/80" />}
              <span className="absolute bottom-1.5 left-1.5 rounded bg-black/65 px-1 py-0.5 text-[8px] font-medium text-white">{String(index + 1).padStart(2, "0")}</span>
            </span>;
          })}
        </div>
        <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <button type="button" disabled title="等待生成服务" aria-label={`预览${title}`} className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-900 shadow-lg disabled:cursor-not-allowed"><Play className="ml-0.5 size-4 fill-current" /></button>
        <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/65 px-1.5 py-0.5 text-[8px] text-white">预览画面</span>
      </div>}
    </div>
    <div className="flex items-center justify-between gap-3 border-b border-white/10 py-2">
      <div className="flex items-center gap-2 text-xs text-neutral-400">
        <span>{metadata.formatLabel}</span>
        <span aria-hidden="true">·</span>
        <span>{metadata.shotLabel}</span>
        {hasRenderedOutput && lineage ? <span className="text-neutral-300">· {isRecommendation ? "官方推荐版" : "官方用户选择版"}</span> : null}
      </div>
      {resolvedOutputUrl ? <div className="flex shrink-0 items-center gap-4 text-xs font-medium">
        <a data-testid={isRecommendation ? "canvas-recommended-open" : "canvas-user-selection-open"} className="inline-flex h-7 items-center rounded-sm text-neutral-300 underline-offset-4 hover:text-white hover:underline" href={resolvedOutputUrl} target="_blank" rel="noreferrer">打开成片</a>
        <a data-testid={isRecommendation ? "canvas-recommended-download" : "canvas-user-selection-download"} className="inline-flex h-7 items-center rounded-sm text-neutral-300 underline-offset-4 hover:text-white hover:underline" href={resolvedOutputUrl} download>下载成片</a>
      </div> : null}
    </div>
    <OutputSourceStrip projectId={projectId} jobId={renderJobId} />
    {variant === "user-selection" && isCandidateDraft ? <div className="flex items-center justify-between gap-2 px-3.5 pt-3">
      <p className="text-[9px] text-muted-foreground">确认后只生成用户选择版，不会替换 AI 推荐成片。</p>
      {approvalAllowed && onApprove ? <Button data-testid="canvas-candidate-approve" type="button" size="sm" className="h-7 shrink-0 rounded-full px-2.5 text-[10px]" onClick={onApprove} disabled={approvalBusy} aria-label="确认选择并生成用户成片">{approvalBusy ? "提交中" : "确认选择并生成"}<Play className="ml-1 size-3" /></Button> : null}
    </div> : null}
    {approvalError ? <p data-testid="canvas-candidate-render-error" role="alert" className="mx-3.5 mt-2 rounded-lg border border-red-500/25 bg-red-500/[0.06] px-2.5 py-2 text-[9px] leading-4 text-red-700 dark:text-red-300">用户选择版未生成：{approvalError}。推荐成片仍保留。</p> : null}
    <span className="sr-only">{hasRenderedOutput ? "成片已验证可播放" : outputState === "verifying" ? "正在读取成片" : outputState === "failed" ? "请查看错误详情" : isRecommendation ? "推荐版保持独立" : "请确认后生成"}</span>
  </div>;
}

function VlogStoryboardGroup({ nodes, expandedShotGroupIds, expandedBeatIds, connectMode, linkSourceId, onClearExpanded, onToggleConnect }: { nodes: CanvasNode[]; expandedShotGroupIds: ReadonlySet<string>; expandedBeatIds: ReadonlySet<string>; connectMode: boolean; linkSourceId: string | null; onClearExpanded: () => void; onToggleConnect: () => void }) {
  const storyboardNodes = nodes.filter((node) => node.kind === "shot-group" || isCanvasNodeVisible(node, expandedShotGroupIds, expandedBeatIds) && (node.kind === "story-beat" || node.kind === "candidate"));
  if (!storyboardNodes.length) return null;
  const left = Math.min(...storyboardNodes.map((node) => node.x)) - 24;
  const top = Math.min(...storyboardNodes.map((node) => node.y)) - 38;
  const right = Math.max(...storyboardNodes.map((node) => node.x + canvasNodeSize(node).width));
  const bottom = Math.max(...storyboardNodes.map((node) => node.y + canvasNodeSize(node).height));
  return <div className="pointer-events-none absolute z-0 rounded-xl border border-dashed border-border bg-muted/[0.04]" style={{ left, top, width: right - left, height: bottom - top }}><div data-no-pan className="pointer-events-auto absolute -top-8 left-3 flex items-center gap-2"><span className="text-[11px] font-medium text-muted-foreground">{expandedShotGroupIds.size ? "镜头组 · 小镜头顺序" : "镜头组"}</span>{expandedShotGroupIds.size ? <button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); onClearExpanded(); }} className="flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[10px] font-medium text-muted-foreground shadow-sm hover:text-foreground">收起全部<ChevronUp className="size-3" /></button> : null}<button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); onToggleConnect(); }} className={cn("flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium shadow-sm transition-colors", connectMode ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}><Link2 className="size-3" />{connectMode ? (linkSourceId ? "请选择终点" : "请选择起点") : "连接节点"}</button></div>{expandedBeatIds.size ? <div className="pointer-events-none absolute bottom-2 right-3 rounded bg-card px-2 py-1 text-[9px] text-muted-foreground">候选镜头已展开</div> : null}</div>;
}

function VlogStoryboardLinks({ nodes, height, expandedShotGroupIds, expandedBeatIds, manualLinks, finalCutPosition }: { nodes: CanvasNode[]; height: number; expandedShotGroupIds: ReadonlySet<string>; expandedBeatIds: ReadonlySet<string>; manualLinks: CanvasLink[]; finalCutPosition: { x: number; y: number } | null }) {
  const script = nodes.find((node) => node.kind === "script");
  const groups = nodes.filter((node) => node.kind === "shot-group").sort((left, right) => (left.groupOrdinal || 0) - (right.groupOrdinal || 0));
  const fallbackBeats = nodes.filter((node) => node.kind === "story-beat" && !node.groupId).sort((left, right) => (left.sequence || 0) - (right.sequence || 0));
  const chain = groups.length ? (script ? [script, ...groups] : groups) : (script ? [script, ...fallbackBeats] : fallbackBeats);
  const expandedBeats = nodes.filter((node) => node.kind === "story-beat" && Boolean(node.groupId && expandedShotGroupIds.has(node.groupId))).sort((left, right) => (left.sequence || 0) - (right.sequence || 0));
  const selectedCandidates = nodes.filter((node) => node.kind === "candidate" && Boolean(node.candidateFor && expandedBeatIds.has(node.candidateFor)));
  if (chain.length < 2 && !expandedBeats.length && !selectedCandidates.length) return null;
  const width = Math.max(1180, ...nodes.map((node) => node.x + 240));
  const nodeWidth = (node: CanvasNode) => canvasNodeSize(node).width;
  const centerY = (node: CanvasNode) => node.y + canvasNodeSize(node).height / 2;
  return <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible" style={{ width, height }}>
    <style>{`@keyframes vlog-line-flow { to { stroke-dashoffset: -14; } } .vlog-flow-line { animation: vlog-line-flow 2.4s linear infinite; }`}</style>
    <defs><marker id="vlog-story-arrow" markerHeight="8" markerWidth="8" orient="auto" refX="7" refY="4"><path d="M 0 0 L 8 4 L 0 8 z" fill="var(--muted-foreground)" /></marker></defs>
    {chain.slice(0, -1).map((node, index) => {
      const next = chain[index + 1];
      const y = centerY(node);
      const nextY = centerY(next);
      const path = `M ${node.x + nodeWidth(node)} ${y} C ${node.x + nodeWidth(node) + 32} ${y}, ${next.x - 32} ${nextY}, ${next.x} ${nextY}`;
      return <path className="vlog-flow-line" key={`${node.id}-${next.id}`} d={path} fill="none" markerEnd="url(#vlog-story-arrow)" stroke="var(--muted-foreground)" strokeDasharray="8 7" strokeLinecap="round" strokeOpacity="0.68" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />;
    })}
    {[...expandedShotGroupIds].map((groupId) => {
      const group = groups.find((node) => node.groupId === groupId);
      const beats = expandedBeats.filter((node) => node.groupId === groupId);
      if (!group || !beats.length) return null;
      return <Fragment key={`group-chain-${groupId}`}><path className="vlog-flow-line" d={`M ${group.x + nodeWidth(group) / 2} ${group.y + canvasNodeSize(group).height} C ${group.x + nodeWidth(group) / 2} ${group.y + canvasNodeSize(group).height + 24}, ${beats[0]!.x + nodeWidth(beats[0]!) / 2} ${beats[0]!.y - 22}, ${beats[0]!.x + nodeWidth(beats[0]!) / 2} ${beats[0]!.y}`} fill="none" markerEnd="url(#vlog-story-arrow)" stroke="var(--muted-foreground)" strokeDasharray="10 6" strokeLinecap="round" strokeOpacity="0.78" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />{beats.slice(0, -1).map((beat, index) => { const next = beats[index + 1]!; return <path className="vlog-flow-line" key={`${beat.id}-${next.id}`} d={`M ${beat.x + nodeWidth(beat) / 2} ${beat.y + canvasNodeSize(beat).height} C ${beat.x + nodeWidth(beat) / 2} ${beat.y + canvasNodeSize(beat).height + 18}, ${next.x + nodeWidth(next) / 2} ${next.y - 18}, ${next.x + nodeWidth(next) / 2} ${next.y}`} fill="none" markerEnd="url(#vlog-story-arrow)" stroke="var(--muted-foreground)" strokeDasharray="10 6" strokeLinecap="round" strokeOpacity="0.78" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />; })}</Fragment>;
    })}
    {[...expandedBeatIds].map((beatId) => {
      const beat = expandedBeats.find((node) => node.id === beatId);
      const candidates = selectedCandidates.filter((node) => node.candidateFor === beatId);
      if (!beat || !candidates.length) return null;
      const first = candidates[0]!;
      return <Fragment key={`candidate-chain-${beatId}`}><path className="vlog-flow-line" d={`M ${beat.x + nodeWidth(beat)} ${centerY(beat)} C ${beat.x + nodeWidth(beat) + 24} ${centerY(beat)}, ${first.x - 24} ${centerY(first)}, ${first.x} ${centerY(first)}`} fill="none" markerEnd="url(#vlog-story-arrow)" stroke="var(--muted-foreground)" strokeDasharray="10 6" strokeLinecap="round" strokeOpacity="0.72" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />{candidates.slice(0, -1).map((candidate, index) => { const next = candidates[index + 1]!; return <path className="vlog-flow-line" key={`${candidate.id}-${next.id}`} d={`M ${candidate.x + nodeWidth(candidate)} ${centerY(candidate)} C ${candidate.x + nodeWidth(candidate) + 24} ${centerY(candidate)}, ${next.x - 24} ${centerY(next)}, ${next.x} ${centerY(next)}`} fill="none" markerEnd="url(#vlog-story-arrow)" stroke="var(--muted-foreground)" strokeDasharray="10 6" strokeLinecap="round" strokeOpacity="0.68" strokeWidth="2" vectorEffect="non-scaling-stroke" />; })}</Fragment>;
    })}
    {finalCutPosition && chain.length ? (() => { const last = expandedBeats.length ? expandedBeats.at(-1)! : chain.at(-1)!; return <path className="vlog-flow-line" d={`M ${last.x + nodeWidth(last)} ${centerY(last)} C ${last.x + nodeWidth(last) + 32} ${centerY(last)}, ${finalCutPosition.x - 32} ${finalCutPosition.y + 94}, ${finalCutPosition.x} ${finalCutPosition.y + 94}`} fill="none" markerEnd="url(#vlog-story-arrow)" stroke="var(--foreground)" strokeDasharray="10 6" strokeLinecap="round" strokeOpacity="0.82" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />; })() : null}
    {manualLinks.map((link) => { const from = nodes.find((node) => node.id === link.fromId); const to = nodes.find((node) => node.id === link.toId); if (!from || !to || !isCanvasNodeVisible(from, expandedShotGroupIds, expandedBeatIds) || !isCanvasNodeVisible(to, expandedShotGroupIds, expandedBeatIds)) return null; const path = `M ${from.x + nodeWidth(from)} ${centerY(from)} C ${from.x + nodeWidth(from) + 34} ${centerY(from)}, ${to.x - 34} ${centerY(to)}, ${to.x} ${centerY(to)}`; return <path className="vlog-flow-line" key={link.id} d={path} fill="none" markerEnd="url(#vlog-story-arrow)" stroke="var(--primary)" strokeDasharray="10 6" strokeLinecap="round" strokeOpacity="0.9" strokeWidth="2.8" vectorEffect="non-scaling-stroke" />; })}
  </svg>;
}

function MediaPreview({ src, mediaKind }: { src: string; mediaKind?: SourceMedia["kind"] }) {
  const [authenticatedSrc, setAuthenticatedSrc] = useState<{ source: string; objectUrl: string } | null>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const authenticatedSource = sameOriginApiMediaUrl(src);
  const requiresAuthenticatedFetch = mediaKind !== "video" && isProtectedApiMediaUrl(authenticatedSource);
  const requiresAuthenticatedPlayback = mediaKind === "video" && (Boolean(sourceMediaPreviewTicketUrl(authenticatedSource)) || isProtectedApiMediaUrl(authenticatedSource));
  const playback = useSourceMediaPlayback(requiresAuthenticatedPlayback ? src : null);
  useEffect(() => {
    if (!requiresAuthenticatedFetch) return;
    let disposed = false;
    let objectUrl: string | null = null;
    const controller = new AbortController();
    void authFetch(authenticatedSource, { cache: "no-store", signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error(`素材封面读取失败（${response.status}）`);
      const blob = await response.blob();
      if (!blob.size || !blob.type.toLowerCase().startsWith("image/")) throw new Error("素材封面响应无效");
      objectUrl = URL.createObjectURL(blob);
      if (disposed) return URL.revokeObjectURL(objectUrl);
      setAuthenticatedSrc({ source: src, objectUrl });
    }).catch(() => {
      if (!disposed) setFailedSource(src);
    });
    return () => {
      disposed = true;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [authenticatedSource, requiresAuthenticatedFetch, src]);
  if (requiresAuthenticatedPlayback) {
    if (playback.error) return <span role="status" className="grid h-full w-full place-items-center bg-muted/70 px-2 text-center text-[9px] leading-3 text-red-300">{playback.error}</span>;
    if (!playback.url) return <span role="status" className="grid h-full w-full place-items-center bg-muted/70 text-[9px] text-muted-foreground">正在载入视频</span>;
    return <video src={playback.url} muted preload="metadata" playsInline className="h-full w-full object-cover" onError={playback.retry} />;
  }
  const resolvedSrc = requiresAuthenticatedFetch ? authenticatedSrc?.source === src ? authenticatedSrc.objectUrl : null : src;
  if (failedSource === src) return <span className="grid h-full w-full place-items-center bg-muted/70"><Video className="size-3 text-muted-foreground" /></span>;
  if (!resolvedSrc) return <span className="grid h-full w-full place-items-center bg-muted/70"><ImagePlus className="size-3 text-muted-foreground" /></span>;
  return mediaKind === "video" && !requiresAuthenticatedFetch
    ? <video src={resolvedSrc} muted preload="metadata" className="h-full w-full object-cover" onError={() => setFailedSource(src)} />
    : <img src={resolvedSrc} alt="" className="h-full w-full object-cover" onError={() => setFailedSource(src)} />;
}

function ChatIconButton({ label, onClick, children, disabled = false }: { label: string; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className="inline-flex h-8 shrink-0 items-center rounded-md bg-neutral-200 px-3 text-xs font-medium text-neutral-900 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-400">{children}</button>;
}

function ChatToolButton({ label, showLabel = true, onClick, children, disabled = false }: { label: string; showLabel?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:cursor-wait disabled:opacity-50">{children}{showLabel ? <span>{label}</span> : null}</button>;
}

function CanvasControlButton({ label, text, onClick, children }: { label: string; text?: string; onClick: () => void; children: React.ReactNode }) {
  return <CanvasTooltip label={label}><button type="button" aria-label={label} onClick={onClick} className={cn("canvas-control-button inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-muted-foreground transition-colors hover:text-foreground", text ? "px-2 text-xs" : "w-9")}>{children}{text ? <span>{text}</span> : null}</button></CanvasTooltip>;
}
