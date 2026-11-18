import type { BatchCutContinuation } from "@/lib/video-studio/batch-cut-chat";

export type VideoProjectsStatus = "loading" | "ready" | "unauthenticated" | "unavailable";

export type VideoStudioAccess =
  | "select_project"
  | "no_project"
  | "loading"
  | "login_required"
  | "unavailable"
  | "project_unavailable"
  | "ready";

export function resolveVideoStudioAccess(input: Readonly<{
  status: VideoProjectsStatus;
  currentProjectId: string | null;
  projects: readonly Readonly<{ id: string }>[];
}>): VideoStudioAccess {
  if (input.status === "loading") return "loading";
  if (input.status === "unauthenticated") return "login_required";
  if (input.status === "unavailable") return "unavailable";
  if (!input.currentProjectId) return input.projects.length > 0 ? "select_project" : "no_project";
  return input.projects.some((project) => project.id === input.currentProjectId)
    ? "ready"
    : "project_unavailable";
}

type ProjectForDisplay = Readonly<{
  id: string;
  title: string;
  type: string;
  updatedAt?: string | null;
  assetCount: number;
}>;

export function describeVideoProjects(projects: readonly ProjectForDisplay[]) {
  return projects.map((project) => {
    const updated = typeof project.updatedAt === "string" && /^\d{4}-\d{2}-\d{2}/.test(project.updatedAt)
      ? project.updatedAt.slice(5, 10)
      : "日期未知";
    const suffix = project.id.slice(-6) || project.id;
    return {
      ...project,
      detail: `${project.type} · ${project.assetCount} 个素材 · ${updated} · ${suffix}`,
      selectLabel: `${project.title} · ${updated} · ${suffix}`,
    };
  });
}

export function shouldExposeLocalPathImport(input: Readonly<{
  nodeEnv: string | undefined;
  operatorEnabled: boolean;
}>) {
  return input.nodeEnv !== "production" && input.operatorEnabled;
}

export type PersistableAutoVideoChatMessage = Readonly<{
  id: string;
  role: "assistant" | "user";
  content: string;
  transient?: boolean;
  /** Public assistant progress step (never raw provider reasoning). */
  kind?: "step";
  step?: string;
  createdAt?: string;
  batchCutAction?: "reply" | "upload" | "wait" | "preview";
  pendingSourceIds?: readonly string[];
  batchCutContinuation?: BatchCutContinuation;
}>;

export function persistableAutoVideoChatMessages(messages: readonly PersistableAutoVideoChatMessage[]) {
  return messages
    .filter((message) => !message.transient && (message.content.trim() || message.kind === "step"))
    .map(({ id, role, content, kind, step, createdAt, batchCutAction, pendingSourceIds, batchCutContinuation }) => ({
      id,
      role,
      content,
      ...(kind === "step" ? { kind, ...(step ? { step } : {}) } : {}),
      ...(createdAt ? { createdAt } : {}),
      ...(batchCutAction ? { batchCutAction } : {}),
      ...(pendingSourceIds?.length ? { pendingSourceIds } : {}),
      ...(batchCutContinuation ? { batchCutContinuation } : {}),
    }));
}

const UNVERIFIED_EDITING_ASSISTANT_CAPABILITY = /(?:我|MOYAG).{0,32}(?:集成|覆盖|可以|能够|支持).{0,80}(?:飞书|Lark|邮箱|考勤|审批|日历|会议室|云盘|OpenAPI)/isu;
const VERIFIED_RENDER_APPENDIX = /\n{2,}已由服务端核验本 Session 的真实成片：[\s\S]*$/u;

const PUBLIC_ASSISTANT_ACTIONS = new Set([
  "create_operation",
  "request_approval",
  "retry_operation",
  "await_user",
  "stop_execution",
  "complete",
]);

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function tryParseJson(value: string): unknown {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

/**
 * The editing runtime normally returns a public string, but a provider can
 * occasionally serialize the action envelope into that string. Only unwrap
 * the known action shape; arbitrary JSON messages must remain user-visible.
 */
function unwrapPublicAssistantEnvelope(content: string): { content: string; decodeTransportEscapes: boolean } {
  let candidate: unknown = content;

  // A retry/provider boundary can encode the envelope twice. Two passes are
  // enough to recover it without turning normal prose into a JSON parser.
  for (let pass = 0; pass < 2 && typeof candidate === "string"; pass += 1) {
    const parsed = tryParseJson(candidate.trim());
    if (parsed === null) break;
    candidate = parsed;
  }

  if (!isRecord(candidate)) return { content, decodeTransportEscapes: true };

  const action = candidate.action;
  const actionKind = typeof action === "string"
    ? action
    : isRecord(action) && typeof action.kind === "string"
      ? action.kind
      : null;
  // A valid but unrelated JSON message is not a transport envelope. Keep it
  // byte-for-byte intact instead of rewriting an escaped value inside it.
  if (!actionKind || !PUBLIC_ASSISTANT_ACTIONS.has(actionKind)) {
    return { content, decodeTransportEscapes: false };
  }

  const actionRecord = isRecord(action) ? action : null;
  for (const key of ["message", "reason", "summary"] as const) {
    if (typeof candidate[key] === "string") return { content: candidate[key], decodeTransportEscapes: true };
    if (actionRecord && typeof actionRecord[key] === "string") {
      return { content: actionRecord[key], decodeTransportEscapes: true };
    }
  }
  return { content, decodeTransportEscapes: false };
}

function decodeAssistantTransportEscapes(content: string, enabled: boolean): string {
  if (!enabled) return content;
  // JSON.parse above handles the normal single-encoded case. These markers
  // cover the double-encoded response that produced the screenshot.
  const hasEscapedTransportText = /\\+(?:r\\+n|n|r)|\\+"/u.test(content);
  const normalizedLineEndings = content.replace(/\r\n?/g, "\n");
  if (!hasEscapedTransportText) return normalizedLineEndings;

  return normalizedLineEndings
    .replace(/\\+r\\+n/g, "\n")
    .replace(/\\+n/g, "\n")
    .replace(/\\+r/g, "\n")
    .replace(/\\+"/g, '"');
}

export function publicEditingAssistantText(content: string) {
  const unwrapped = unwrapPublicAssistantEnvelope(content);
  const normalized = decodeAssistantTransportEscapes(unwrapped.content, unwrapped.decodeTransportEscapes);
  return normalized.replace(VERIFIED_RENDER_APPENDIX, "")
    .replace("我还需要你补充或确认一些信息，请查看上方任务进度。", "本轮处理已暂停，但系统没有返回明确的待确认事项。你可以直接在对话中说明下一步要求。")
    .trim();
}

export type EditingQuickReply = Readonly<{ label: string; value: string }>;

const QUICK_REPLY_CHOICE_HINT = /(?:请选择|可选项|选项|方案|您可以|请告诉我|以下|下列|是否|要不要|确认|继续|决定)/u;
const QUICK_REPLY_NOISE = /(?:```|https?:\/\/|\/api\/|sourceMediaId|timelineRevisionId|RenderJob\s|SHA-?256|PTS\b|\{|\})/iu;

/**
 * Turn an ordinary assistant clarification into visible click targets. This
 * intentionally stays conservative: only explicit numbered/bulleted choices
 * or a clear yes/no confirmation question produce buttons.
 */
export function deriveEditingQuickReplies(content: string): readonly EditingQuickReply[] {
  const text = publicEditingAssistantText(content);
  if (!text || !QUICK_REPLY_CHOICE_HINT.test(text)) return [];
  const optionLines = text.split(/\r?\n/).flatMap((line) => {
    const match = line.trim().match(/^(?:\d+[.)、]|[-*•·])\s+(.+)$/u);
    if (!match) return [];
    const value = match[1]
      .replace(/\*\*/g, "")
      .replace(/`([^`]+)`/g, "$1")
      .trim();
    if (value.length < 2 || value.length > 180 || QUICK_REPLY_NOISE.test(value)) return [];
    const head = value.split(/[：:]/, 1)[0].trim();
    const label = head.length >= 2 && head.length <= 24 ? head : value;
    return [{ label: label.slice(0, 28), value: value.slice(0, 180) }];
  });
  const uniqueOptions = optionLines.filter((option, index, all) => all.findIndex((candidate) => candidate.value === option.value) === index);
  if (uniqueOptions.length >= 2 && uniqueOptions.length <= 4) return uniqueOptions;
  if (/(?:是否|要不要)(?:现在|立即|直接|按.{1,40})?(?:开始|继续|生成|导出|替换|删除|应用|执行)|(?:请确认|确认一下)[：: ]*(?:是否|要不要)/u.test(text.slice(-800))) {
    return [
      { label: "确认继续", value: "确认继续" },
      { label: "暂不继续", value: "暂不继续" },
    ];
  }
  return [];
}

/**
 * Older local chat records predate the editing-page capability boundary and
 * may keep displaying fabricated office integrations after the prompt was
 * fixed. Preserve the conversation and the user's words, but do not replay an
 * assistant capability claim that this page cannot prove.
 */
export function safePersistedAutoVideoChatMessage(message: PersistableAutoVideoChatMessage): PersistableAutoVideoChatMessage {
  if (message.role !== "assistant") return message;
  const publicContent = publicEditingAssistantText(message.content);
  if (!UNVERIFIED_EDITING_ASSISTANT_CAPABILITY.test(publicContent)) return { ...message, content: publicContent };
  return {
    id: message.id,
    role: "assistant",
    content: "这条历史回复包含当前剪辑页面未验证的能力声明，已隐藏。请重新提问，MOYAG 会按当前已接入的剪辑能力回答。",
  };
}

export function resolveEditingOutputPresentation(input: Readonly<{
  renderSucceeded: boolean;
  manifest: unknown;
}>) {
  const manifest = input.manifest && typeof input.manifest === "object"
    ? input.manifest as Record<string, unknown>
    : null;
  const width = Number(manifest?.width);
  const height = Number(manifest?.height);
  const hasDimensions = Number.isSafeInteger(width) && width > 0 && Number.isSafeInteger(height) && height > 0;
  if (input.renderSucceeded && hasDimensions) return {
    aspectRatio: `${width} / ${height}`,
    formatLabel: `${width}×${height}`,
  };
  if (input.renderSucceeded) return {
    aspectRatio: "16 / 9",
    formatLabel: "实际规格以播放器为准",
  };
  return {
    aspectRatio: "16 / 9",
    formatLabel: "画幅待生成",
  };
}
