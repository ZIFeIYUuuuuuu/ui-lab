"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent as ReactDragEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Activity, Bot, ChevronDown, Clapperboard, Cpu, Film, Loader2, MessagesSquare, Mic, Paperclip, Pencil, Plus, RefreshCw, Send, Sparkles, Square, Trash2, Wand2, X } from "@/components/moyag/icons";
import { ModelPreferencePanel } from "@/components/moyag/ModelPreferencePanel";
import { ThinkingPill } from "@/components/moyag/fx/ThinkingOrb";
import { ThinkingProcess } from "@/components/moyag/chat/ThinkingProcess";
import { getModel } from "@/config/model-registry";
import type { AddReferenceImages, ChatCanvasGenerate, ChatPlaceElement, ListCanvasImages, MarkedCanvasImage, VideoDirectGenerate } from "../canvas/CanvasFlow";
import {
  CHAT_UPLOAD_ACCEPT,
  partitionUploads,
  planPasteIntake,
  screenChatUploads,
  shouldInterceptDrop,
  shouldInterceptPaste,
} from "@/lib/canvas/upload-intake";
import { buildReferenceUrlList } from "@/lib/canvas/reference-limits";
import { planAttachDoc, type AttachedDoc } from "@/lib/canvas/doc-attachments";
import type { CreativeRefMeta } from "@/lib/canvas/creative-ref";
import { consumePendingCreativeSeed } from "@/lib/canvas/creative-seed";
import { marksPromptBlock, resolveReference } from "@/lib/canvas/marks";
import { CONFIRM_PROMPT, confirmPromptForPlanText, isPlanConfirmationMessage } from "@/lib/canvas-agent/protocol";
import { LookChip, LookPanel } from "./LookPicker";
import { BrandChip, BrandPanel } from "./BrandPicker";
import { buildBrandMenu, toBrandOptions, type BrandOption } from "@/lib/brands/composer-menu";
// 只引数据层:catalog.ts 那条路挂着词典与整段 prompt 文案,没理由打进浏览器包(有结构守卫钉着)
import { findLook } from "@/lib/looks/catalog-view";
import { authFetch, authHeaders, requireLogin } from "@/store/auth";
import { useMoyag } from "@/store/moyag";
import { requestRechargeOnProfile } from "@/components/moyag/recharge-request";
import { isAudioUpload } from "../canvas/narration-audio";
import { toast } from "sonner";
import { nextCanvasSeed } from "@/components/moyag/workspace-handoff";
import { normalizeRemoteMediaUrl } from "@/lib/client/media-url";
import { ensureUploadedProjectAsset } from "@/lib/client/project-upload-asset";
import { uploadAutoVideoAsset } from "@/lib/auto-video/client";
import { assetNodeId } from "@/lib/canvas/generation";
import { markProjectContentMutated } from "@/lib/projects/project-draft";
import { collapseWaitSteps, groupMessagesIntoRounds } from "./chat-rounds";
import { SessionLruCache } from "./history-cache";
import { HistoryLoadTimeout, RetryableLoadError, isTransientLoadError, loadWithRetry } from "./history-load";
import { CreativeRefCard } from "./CreativeRefCard";
import { applyMentionToInput, detectMention, type MentionHit } from "./mention";
import { maybeAutoNameProject } from "./project-auto-name";
import MessageRenderer, { type CanvasChatPanelMessage } from "./MessageRenderer";
import {
  PLAN_EXECUTED_STEP,
  PLAN_REGISTERED_STEP,
  pendingPlanFromHistory,
  shouldOfferPlanConfirmation,
} from "./plan-confirm";
import SkillsEmptyState from "./SkillsEmptyState";
import SkillsPopup from "./SkillsPopup";
import {
  formatEcommerceSetFinalText,
  mergeGateText,
  pickConfirmed,
  renderEcommercePlanText,
  toConfirmedPrint,
  type ConfirmedGateData,
} from "./ecommerce-plan-text";
import { DETAIL_POOL_MAX } from "@/lib/ecommerce/prompt";
import { isEnterKey, isImeCompositionKey, isPlainEnterSubmit } from "@/lib/ime-composition";
import { appendCandidate, appendConfirm, firstPlaceholderRange } from "./chip-input";
import {
  canvasChatPanelWidthBounds,
  CHAT_PANEL_WIDTH_CLASS,
  clampCanvasChatPanelWidth,
} from "./chat-panel-layout";
import {
  DEFAULT_AGENT_REASONING_EFFORT,
  type AgentReasoningEffort,
} from "@/lib/canvas-agent/reasoning-effort";
import {
  applySkillToComposer,
  buildChatGeneratePayload,
  isEcommerceConfirm,
  buildDirectBrief,
  resolveComposerRoute,
  buildEcommerceSetPayload,
  viralFrameUrlsForSend,
  type CanvasSkill,
  type ComposerMode,
  type SelectedCanvasSkill,
} from "./skill-utils";

/** 视频生成等待的实时秒表:挂载即计时;key 绑「提交视频生成」步 id,新任务自动重置 */
function LiveElapsed() {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
  const mm = Math.floor(sec / 60);
  return <>{mm > 0 ? `${mm} 分 ${sec % 60} 秒` : `${sec} 秒`}（实时）</>;
}

function markActiveProjectContentMutated() {
  const projectId = useMoyag.getState().currentProjectId;
  if (projectId) markProjectContentMutated(projectId);
}

interface CanvasChatPanelProps {
  canvasId: string;
  /** 服务端解析出的、本轮会被应用的品牌。null=没有品牌被应用(未绑定/多品牌无默认/无品牌);
      ⚠️chip 不因此隐藏——恰恰在「多品牌无默认」时它必须可见,否则要选品牌的人看不到入口。 */
  appliedBrand?: { id: string; name: string } | null;
  /** 把本项目绑定到某个品牌(null=解绑)。菜单选中即调用;实现见 canvas.tsx 的 bindBrand。
      **返回值必须消费**:true=服务端确实写进去了。失败时本画布的 brandOff 不许跟着变。 */
  onBindBrand: (brandId: string | null) => Promise<boolean>;
  /** 画布注册的真出图通道;缺省时图像技能发送回退普通对话。 */
  generateImage?: ChatCanvasGenerate;
  /** 画布注册的视频直出通道;缺省时视频档位回落普通对话(不假装能出片)。 */
  generateVideo?: VideoDirectGenerate;
  /** agent 出图的 element 落画布通道(走 commit)。 */
  placeElement?: ChatPlaceElement;
  /** 当前画布图片清单(@提及数据源)。 */
  listCanvasImages?: ListCanvasImages;
  /** 画布编号标记集(标记按钮联动):composer 上方渲染编号芯片,发送时自动引用。 */
  markedImages?: MarkedCanvasImage[];
  /** 多选上传的图片落画布并自动打编号标记的通道;缺省时退回单值参考图(只用得上第一张)。 */
  addReferenceImages?: AddReferenceImages;
  /** 芯片点 X → 反向移除画布上的编号徽标。 */
  onRemoveMark?: (nodeId: string) => void;
  /** 面板头右侧附加内容(对话/资料库切换器)。 */
  headerExtra?: ReactNode;
  /** 生成/发送态上抛父级:画布级切换/新建须在生成中禁用,否则流式图元会丢失并落到错画布。 */
  onSendingChange?: (sending: boolean) => void;
  /**
   * 方案是否正等着用户确认。上抛给「带我做一遍」清单用 ——
   * 它据此决定要不要插入「确认生成」那一步,不必自己去 DOM 里找提示条。
   */
  onPendingPlanChange?: (pending: boolean) => void;
  /** 最近一次错误上抛父级(清空传 null)。同上,给引导做容错提示用。 */
  onError?: (message: string | null) => void;
  /**
   * 选中特定技能时上抛父级(口播:你的声音需在画布层弹材料窗收录音+人像,而非挤进聊天面板)。
   * 第二参=对话框当前挂着的参考图:口播材料窗拿它预填人像格,省掉"刚传过图还要再传一次"。
   */
  onSkillPick?: (skill: CanvasSkill, portrait?: { url: string; label: string } | null) => void;
  /** 对话框里传的录音、用户选了「用作口播音色」→ 上抛画布层直接落进材料窗音色槽,不必再传一遍。 */
  // portrait 与 onSkillPick 同源(对话框现挂的参考图):录音和图往往是一起传的,
  // 只递录音的话,人像格还是空的,用户照样得再传一次图——正是这次要根治的那句"我明明传过了"
  onAudioForVoice?: (file: File, portrait?: { url: string; label: string } | null) => void;
}

/** 发送档位选项(ComposerMode 定义随 resolveComposerRoute 收在 skill-utils)。
 * 两态可以「点一下翻面」,三态翻不动——循环切换让人点不准,而视频档位点错一次就是 60 积分,
 * 所以改成点开弹菜单选,每行把代价写在脸上。 */
const MODE_OPTIONS: Array<{ id: ComposerMode; label: string; hint: string; cost?: string }> = [
  { id: "agent", label: "Agent", hint: "顾问对话，确认后出" },
  { id: "image", label: "图像", hint: "发送即出图", cost: "10 积分" },
  { id: "video", label: "视频", hint: "一句话直出片", cost: "60 积分" },
];

const REASONING_OPTIONS: Array<{ id: AgentReasoningEffort; label: string; hint: string }> = [
  { id: "none", label: "不思考", hint: "最快，适合直接执行" },
  { id: "minimal", label: "极速", hint: "少量思考，优先响应速度" },
  { id: "low", label: "标准", hint: "平衡速度与复杂任务质量" },
  { id: "medium", label: "深度", hint: "复杂方案优先，等待更久" },
  { id: "high", label: "最强", hint: "最充分推理，速度最慢" },
];

function isUserCreditShortage(message?: string | null): boolean {
  return typeof message === "string" && /积分不足|余额不足/.test(message);
}

function creditShortageText(message: string): string {
  return isUserCreditShortage(message) ? "余额不足，请充值后再试" : message;
}

function modeIcon(id: ComposerMode) {
  if (id === "agent") return <Bot className="size-3.5" />;
  if (id === "image") return <Wand2 className="size-3.5" />;
  return <Clapperboard className="size-3.5" />;
}

/** 套图确认门在途态:登记待确认的技能 + 参考图 + 累计补充需求。 */
// 门的确认字段(specTable/aiPoints/pointDetails/category/functions/scene/audience/photoRoles)全部继承自
// ConfirmedGateData —— **唯一真源**;新增门键在那里加一次即自动进 pendingEc,不再各手写一份 optional 表
// (漏了不报错,正是 audience/photoRoles 反复漏回生成侧的土壤)。这里只列非门字段。
interface PendingEcommerce extends ConfirmedGateData {
  skill: SelectedCanvasSkill;
  referenceUrl?: string;
  userText?: string;
  /** P2 在途门里追加的补充照片(第1张→功能状态参考,第2-3张→细节图插图) */
  detailUrls?: string[];
  /** 品类卖点候选(带 __ 数值空),渲染成 tick-and-fill 快捷条 */
  pointCandidates?: string[];
  /** 还没确认的功能候选:渲染成 chips,点一下即追加进输入框(判据保证点了就解锁) */
  functionCandidates?: string[];
}

/** 绘画=画布内的独立对话,一个画布可开多个(亚马逊套图/淘宝套图各占一个,互不串) */
interface ConversationMeta {
  id: string;
  title: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ChatAssetContext {
  url: string;
  label: string;
  assetId?: string;
  kind?: "image" | "video";
  posterUrl?: string;
}

type StreamEventHandler = (event: string, data: Record<string, unknown>) => void;

function nextMessageId(prefix: string): string {
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
  return `${prefix}_${id}`;
}

async function readChatStream(response: Response, onEvent: StreamEventHandler): Promise<void> {
  const reader = response.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  let buffer = "";
  let eventName = "message";
  let dataText = "";
  // 只吞坏 JSON;回调抛出的业务异常(如 error 事件转 throw)记下来,读完流后向调用方传播
  let callbackError: unknown = null;

  const flush = () => {
    if (!dataText) {
      eventName = "message";
      return;
    }
    let payload: Record<string, unknown> | null = null;
    try {
      payload = JSON.parse(dataText) as Record<string, unknown>;
    } catch {
      // Ignore malformed SSE payloads and keep the stream alive.
    }
    if (payload && !callbackError) {
      try {
        onEvent(eventName, payload);
      } catch (err) {
        callbackError = err;
      }
    }
    eventName = "message";
    dataText = "";
  };

  const consume = (chunk: string) => {
    buffer += chunk;
    let newline = buffer.indexOf("\n");
    while (newline >= 0) {
      const line = buffer.slice(0, newline).replace(/\r$/, "");
      buffer = buffer.slice(newline + 1);

      if (!line) flush();
      else if (line.startsWith("event:")) eventName = line.slice(6).trim();
      else if (line.startsWith("data:")) dataText += `${dataText ? "\n" : ""}${line.slice(5).trimStart()}`;

      newline = buffer.indexOf("\n");
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    consume(decoder.decode(value, { stream: true }));
  }

  consume(decoder.decode());
  if (buffer.trim()) consume("\n");
  flush();
  if (callbackError) throw callbackError;
}

function fallbackAssistantText(prompt: string): string {
  return `**MOYAG 已收到。**\n\n我会围绕“${prompt.slice(0, 80)}”继续帮你整理画面方向。`;
}

async function saveCanvasMessage(
  canvasId: string,
  message: CanvasChatPanelMessage,
  conversationId?: string
): Promise<void> {
  // authFetch 带 Bearer:服务端写入门要求 assistant 消息登录+归属匹配(防伪造注入历史)
  const response = await authFetch(`/api/canvas/${canvasId}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: message.id,
      role: message.role,
      content: message.content,
      elementIds: [],
      ...(message.creativeRef ? { creativeRef: message.creativeRef } : {}),
      ...(conversationId ? { conversationId } : {}),
    }),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "对话保存失败");
  }
}

/**
 * 会话级缓存(模块级,组件重挂/SPA 切页不丢;F5 刷新走 sessionStorage,细节见 history-cache.ts)。
 * 加载期间当预览、拉取失败时当兜底 —— 服务器返回永远覆盖它,它不是数据源,是断流时的最后一帧。
 */
const conversationListCache = new SessionLruCache<ConversationMeta[]>("conversations");
const historyCache = new SessionLruCache<CanvasChatPanelMessage[]>("history");

/** 最近更新的一条(默认选中口径,与历史行为一致:updatedAt 字符串倒序)。 */
function pickLatestConversation(list: ConversationMeta[]): ConversationMeta | null {
  if (!list.length) return null;
  return [...list].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))[0];
}

/**
 * 面板取数的单发形状(列表/历史共用):网络层失败与 5xx 标为可重试(RetryableLoadError),
 * 4xx 是明确的业务答案原样抛;中止(超时/卸载)原样上抛交给重试壳分类。
 * 2xx 却解析不出 JSON 按「传输被截断」算可重试 —— 旧代码在这里静默吞掉 abort 把空对象当
 * 成功,超时恰好赶上响应体传输中会把好端端的历史渲染成"空对话",这是一并修掉的第二个坑。
 */
async function fetchJsonRetryable<T>(url: string, signal: AbortSignal, fallbackError: string): Promise<T & { error?: string }> {
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: authHeaders() });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new RetryableLoadError(err instanceof Error ? err.message : "网络错误");
  }
  let data: T & { error?: string };
  try {
    data = (await res.json()) as T & { error?: string };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    if (!res.ok) {
      if (res.status >= 500) throw new RetryableLoadError(`HTTP ${res.status}`);
      throw new Error(fallbackError);
    }
    throw new RetryableLoadError("响应解析失败");
  }
  if (!res.ok) {
    if (res.status >= 500) throw new RetryableLoadError(data.error || `HTTP ${res.status}`);
    throw new Error(data.error || fallbackError);
  }
  return data;
}

/**
 * 无限画布一律「无状态入场」:每次进画布,品牌与画面风格都回到未选中 ——
 * 既不套用账号默认/唯一品牌,也不恢复这张画布上次挑过的记录(见下方 brandOff/lookId 的初值)。
 * 原先按画布记在 localStorage 的两套读/写(readBrandOff/readLookId + set/removeItem)已整体移除:
 * 用户要品牌或风格就在本轮手动挑,进画布 / 切画布即复位。
 */

/** 对话框一次多选最多传几张图。比 MAX_REFERENCE_IMAGES(6) 宽:超出的照样落画布当素材,
 * 只是不打标记(见 planReferenceIntake)。卡这里是为了拦住"选中整个相册"那种并发风暴。 */
const MAX_CHAT_UPLOAD = 12;

/** 拖入悬停态的自愈超时(ms):OS 文件拖拽的 dragend 发在拖拽源(资源管理器)上,页面永远收不到,
 * 所以悬停高亮不能靠 enter/leave 计数器(dragleave 也会丢、会与 enter 乱序)。改用「dragover 心跳」:
 * 命中时刷新时间戳,超过 TTL 没再收到心跳就自熄。拖离面板 / 松手在窗外 / 按 Esc 取消都停发心跳 → 自熄。 */
const DROP_HOVER_TTL_MS = 600;
const CANVAS_CHAT_PANEL_WIDTH_KEY = "moyag:canvas-chat-panel-width";

/** 粘贴截图的命名时间戳(HHmmss):肉眼可分辨即可,不追求全局唯一。 */
const pasteStamp = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
};

export function CanvasChatPanel({ canvasId, appliedBrand, onBindBrand, generateImage, generateVideo, placeElement, listCanvasImages, markedImages, addReferenceImages, onRemoveMark, headerExtra, onSendingChange, onPendingPlanChange, onError, onSkillPick, onAudioForVoice }: CanvasChatPanelProps) {
  const [panelWidth, setPanelWidth] = useState<number | null>(null);
  const [panelWidthBounds, setPanelWidthBounds] = useState(() => canvasChatPanelWidthBounds(0));
  const panelResizeRef = useRef<{ pointerId: number; startX: number; startWidth: number } | null>(null);
  const [messages, setMessages] = useState<CanvasChatPanelMessage[]>([]);
  const [input, setInput] = useState("");
  const [conversations, setConversations] = useState<ConversationMeta[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  // 会话列表已加载到哪个画布;历史已加载到哪个「画布:绘画」
  const [convCanvasId, setConvCanvasId] = useState<string | null>(null);
  const [conversationReload, setConversationReload] = useState(0);
  const [conversationLoadError, setConversationLoadError] = useState<{ canvasId: string; message: string } | null>(null);
  const [historyKey, setHistoryKey] = useState<string | null>(null);
  // 历史加载失败态绑定到「哪条绘画的 key 失败了」,而非自由布尔:会话一跃迁(切换/新建/删除)
  // historyWantedKey 变、派生的 historyFailed 自动归零,无需在每个跃迁处手动复位,杜绝锁存错挂。
  const [historyFailedKey, setHistoryFailedKey] = useState<string | null>(null);
  // 帧来源标记(provenance):conversations/messages 当前内容是否「来自服务器」(成功加载或
  // 缓存收口),失败复位不算。缓存写穿只认它 —— 不然失败路径清空的 [] 会被写进缓存,
  // 下次进来被当成「服务器说的空」:列表静默消失、重试按钮被吃掉、发消息还会另起新对话。
  const [listProvenance, setListProvenance] = useState<string | null>(null);
  const [historyProvenance, setHistoryProvenance] = useState<string | null>(null);
  // 收口到缓存后的「内容较旧」标记,驱动常驻横幅:error 红条会被下一次任意操作清掉,扛不住这个职责
  const [historyStaleKey, setHistoryStaleKey] = useState<string | null>(null);
  // 本画布内用户是否手动选过绘画:选过则迟到的列表刷新不许把选择顶回「最新一条」;
  // 没选过则保持旧口径 —— 进画布落到最新(多设备/多标签时跟上别处的进展)。
  const userPickedConvRef = useRef(false);
  // 会话列表本地增删改的代号:列表请求起飞后若发生过增删改,落地的那份就是过期名单
  // (会把刚建的绘画顶没、把刚删的复活),整份丢弃,状态以本地这次服务器确认过的操作为准。
  const convMutationSeqRef = useRef(0);
  const [convBusy, setConvBusy] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 品牌注入开关:进画布一律 true(不带品牌)。brandOff=true 时服务端整段跳过品牌解析,
  // 出图确实不带品牌 —— 所以 chip 显示"未选中"与"不注入"一致,不是只藏 UI 的假象。
  // 用户在菜单里挑了具体品牌(setBrandOffFor(false))才这一轮生效,进画布 / 切画布即复位。
  const [brandOff, setBrandOff] = useState(true);
  // 切画布渲染期复位:随 prop 调整 state 是 React 官方写法,也是本仓惯例(canvas.tsx 的 trackedProjectId)。
  // 画面风格同理:进画布一律不指定,不恢复这张画布上次挑过的风格。
  const [lookId, setLookId] = useState<string | null>(null);
  const [brandOffCanvas, setBrandOffCanvas] = useState(canvasId);
  if (canvasId !== brandOffCanvas) {
    setBrandOffCanvas(canvasId);
    setBrandOff(true);
    setLookId(null);
  }
  // 只更新本轮 state,不落 localStorage:画面风格不跨「进画布」记忆(无状态入场)。
  const pickLook = useCallback((next: string | null) => setLookId(next), []);
  const selectedLook = useMemo(() => findLook(lookId), [lookId]);
  // 面板挂在输入框容器上(与 SkillsPopup 同一模式),故开合状态由这一层持有
  const [lookOpen, setLookOpen] = useState(false);
  // 只更新本轮 state,不落 localStorage:品牌开关不跨「进画布」记忆(无状态入场)。
  const setBrandOffFor = useCallback((next: boolean) => setBrandOff(next), []);
  // 品牌面板:开合状态与列表缓存都归这一层(面板挂输入框容器上,且关闭即卸载)
  const [brandOpen, setBrandOpen] = useState(false);
  const [brands, setBrands] = useState<BrandOption[] | null>(null);
  const [brandsError, setBrandsError] = useState(false);
  // 首次展开才拉:不点的人零额外请求。失败不缓存(brands 仍是 null),下次展开自动重试。
  // ⚠️失败态在「展开 chip」那个事件处理器里清,不在这儿同步 setState:
  //   effect 体内同步 setState 会被 react-hooks/set-state-in-effect 判死(本文件已有两处历史违规,别再添第三处)。
  //   而 brandOpen 转 true 只有 chip 那一条路,清在那里覆盖得全。
  useEffect(() => {
    if (!brandOpen || brands !== null) return;
    let alive = true;
    // ⚠️必须 authFetch:裸 fetch 会让登录着的用户也吃 401(本仓已有生产事故)
    authFetch("/api/brands")
      .then(async (r) => {
        if (!alive) return;
        if (!r.ok) throw new Error("load failed");
        setBrands(toBrandOptions((await r.json())?.brands));
      })
      .catch(() => {
        if (alive) setBrandsError(true);
      });
    return () => {
      alive = false;
    };
  }, [brandOpen, brands]);
  const brandMenu = useMemo(
    () => buildBrandMenu({ brands: brands ?? [], appliedBrandId: appliedBrand?.id ?? null, brandOff }),
    [brands, appliedBrand, brandOff],
  );
  // 始终指向「当前这张画布」:绑定是异步的,用它在回调里判断用户有没有已经切走。
  const canvasIdRef = useRef(canvasId);
  useEffect(() => {
    canvasIdRef.current = canvasId;
  }, [canvasId]);
  const pickBrand = useCallback(
    (brandId: string | null) => {
      setBrandOpen(false);
      if (brandId === null) {
        setBrandOffFor(true);
        return;
      }
      // 选了具体品牌 = 要用品牌,把本画布的关闭开关收掉,否则选完还是不生效。
      // ⚠️**必须等绑定成功再收**:抢先收掉的话,PATCH 失败(掉登录/品牌被别处删了)会留下
      //   「用户亲手关掉的开关被打开、项目却仍绑着旧品牌」——此后这张画布每张图都按旧品牌出,
      //   而用户只看到一句「绑定品牌失败」,合理理解是"什么都没变"。chip 此时也不算撒谎(它显示的就是旧品牌),
      //   所以没有任何诚实性守卫拦得住,只能靠这里的顺序。
      // ⚠️还要记下「在哪张画布上挑的」:无状态入场后每张画布默认 brandOff=true,用户挑完立刻切走时,
      //   这个迟到的回调会把**新画布**的开关误清成 false → 一张没碰过的画布莫名带上品牌。只认同一张画布。
      const pickedOn = canvasIdRef.current;
      void onBindBrand(brandId).then((ok) => {
        if (ok && canvasIdRef.current === pickedOn) setBrandOffFor(false);
      });
    },
    [onBindBrand, setBrandOffFor],
  );
  const [showSkills, setShowSkills] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<SelectedCanvasSkill | null>(null);
  const [assetContext, setAssetContext] = useState<ChatAssetContext | null>(null);
  /**
   * 本轮刚上传的那批图里的第一张。**存在的唯一理由是堵一条语义翻转**:
   * 改造前上传写 `assetContext`,而 `assetContext` 恒压过画布标记 —— 语义是「最新上传的那张」。
   * 上传改走标记链路后,回落项变成 `marks[0]`,而 `nextMarkNumber` 是 max+1、标记集按编号升序,
   * 于是「最新」被翻转成了「画布上最老的那张」:传 A 发一轮、再传 B 说"把这张改成白底",
   * i2i 锚点会拿 A 而不是 B。口播人像格、电商细节图同源。
   * 优先级 `assetContext ?? lastUploaded ?? marks[0]` 恢复原语义,且 n=1 时与改造前逐字等价。
   */
  const [lastUploaded, setLastUploaded] = useState<ChatAssetContext | null>(null);
  // 对话框里传进来的音频:先挂着问一句"这是要用作口播音色吗",别替用户决定(既不当资料静默收录,也不直接建音色)
  const [audioAsk, setAudioAsk] = useState<File | null>(null);
  // 创意库引用(应用脚本/灵感/场景):卡片挂输入框上方,prompt 随卡片走不糊进输入框;发送即消费
  const [appliedRef, setAppliedRef] = useState<(Omit<CreativeRefMeta, "displayText"> & { prompt: string }) | null>(null);
  // 本轮附件(chip):粘/传进来的文档,发送时以 pinnedMaterialIds 直读。属"这个对话"的上下文,
  // 切换/新建绘画清空、刷新即清(纯 client 态,不持久化)。ref 供回调读当前值,避免 stale 闭包。
  const [attachedDocs, setAttachedDocs] = useState<AttachedDoc[]>([]);
  const attachedDocsRef = useRef<AttachedDoc[]>([]);
  attachedDocsRef.current = attachedDocs;
  // 标记芯片一次性语义:本轮用过并**真正完成**后自动摘除(见 sendMessage 的 clearConsumedReferences)。
  // 经 ref 转发与 attachedDocsRef 同款:两者都不在 sendMessage 依赖表里,直调会闭包住旧值。
  // markedImagesRef 供收口时读**当下**在册标记(轮中被用户摘掉/重打新号的不动,见清除守卫)。
  const onRemoveMarkRef = useRef(onRemoveMark);
  onRemoveMarkRef.current = onRemoveMark;
  const markedImagesRef = useRef(markedImages);
  markedImagesRef.current = markedImages;
  // 拖入上传的悬停态。dropHover 只驱动描边+提示行的显隐;判定逻辑读 ref 版(避免 stale 闭包)。
  // lastDragOverAtRef=心跳时间戳(见 DROP_HOVER_TTL_MS 自愈);internalDragRef=拖拽是否从面板内部
  // 发起(把成品图往外拖时置真,豁免接管,免得误亮描边、误弹「没读到文件」)。
  const [dropHover, setDropHover] = useState(false);
  const dropHoverRef = useRef(false);
  const lastDragOverAtRef = useRef(0);
  const internalDragRef = useRef(false);
  const [pendingPlan, setPendingPlan] = useState<string | null>(null);
  // 电商套图确认门:选套图先出方案登记于此,用户打字回「确认」才真出图(避免默认套图直接烧一整套)
  const [pendingEcommerce, setPendingEcommerce] = useState<PendingEcommerce | null>(null);
  // 同一追问只答一次:选项/就地输入行发出后按 assistant 消息 id 锁住,避免旧问题被反复点选。
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  // 口播声音样本:随下一条消息送后端 enroll 建音色;consent=朗读授权声明勾选(后端硬门,这里再拦一道)
  const [mentionHit, setMentionHit] = useState<MentionHit | null>(null);
  const [mode, setMode] = useState<ComposerMode>("agent");
  // 输入框高度:用户拖拽拖柄上下调,localStorage 记忆(键 moyag_composer_h)。
  // 初始 80(= 旧 min-h-20 静息高,SSR 确定值防 hydration 差异);挂载后桌面放宽到 128、或恢复用户存值,均按面板夹。
  const [composerH, setComposerH] = useState(80);
  const asideRef = useRef<HTMLElement>(null);
  const msgsRef = useRef<HTMLDivElement>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  // 夹取用「实测」而非写死常量:footer 上方的会话栏/品牌chip行/报错条都是可变高度,任何魔数都会算错(审查 D1)。
  // 允许输入框长到「消息区正好剩 80」为止:maxH = 当前消息高 + 当前输入框高 - 80,与结构无关。
  const clampComposerH = useCallback((h: number) => {
    const msgs = msgsRef.current?.clientHeight;
    const ta = inputRef.current?.clientHeight;
    let maxH: number;
    if (msgs != null && ta != null) {
      maxH = Math.max(80, msgs + ta - 80);
    } else {
      // refs 未就绪(极早期)兜底:面板高 - 实测固定 chrome(~181)- 消息区最小 80
      const panel = asideRef.current?.clientHeight ?? 320;
      maxH = Math.max(80, panel - 261);
    }
    return Math.min(maxH, Math.max(80, h));
  }, []);
  const persistComposerH = useCallback((h: number) => {
    try {
      window.localStorage.setItem("moyag_composer_h", String(Math.round(h)));
    } catch {
      /* 隐私模式/禁存储:忽略 */
    }
  }, []);
  // 挂载后:有存值则恢复,否则桌面放宽到 128(手机会被夹回 80);一律按当前面板夹一次
  useEffect(() => {
    let target = 128;
    try {
      const v = Number.parseInt(window.localStorage.getItem("moyag_composer_h") ?? "", 10);
      if (Number.isFinite(v)) target = v;
    } catch {
      /* 忽略 */
    }
    setComposerH(clampComposerH(target));
  }, [clampComposerH]);
  // 面板尺寸变化(窗口缩放/旋屏/断点切换)重新夹,防已拖高的输入框把消息区压塌(审查 D2)
  useEffect(() => {
    const el = asideRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setComposerH((h) => clampComposerH(h)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [clampComposerH]);
  const handleComposerResizeStart = useCallback(
    (e: ReactPointerEvent) => {
      e.preventDefault();
      const startY = e.clientY;
      const startH = composerH;
      let latest = startH;
      const onMove = (ev: PointerEvent) => {
        // 拖柄在输入框上缘:上拖(clientY 减小)= 输入框变高
        latest = clampComposerH(startH - (ev.clientY - startY));
        setComposerH(latest);
      };
      const cleanup = () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onEnd);
        document.removeEventListener("pointercancel", onEnd);
        document.body.style.userSelect = "";
        dragCleanupRef.current = null;
      };
      const onEnd = () => {
        persistComposerH(latest);
        cleanup();
      };
      document.body.style.userSelect = "none";
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onEnd);
      document.addEventListener("pointercancel", onEnd); // 触屏隐式捕获被取消/中途卸载也收尾(审查 D3)
      dragCleanupRef.current = cleanup;
    },
    [composerH, clampComposerH, persistComposerH],
  );
  // 卸载兜底:拖拽途中切画布/重载会卸载本组件,补掉遗留监听并复位 userSelect(否则全站选字被锁死)
  useEffect(() => () => dragCleanupRef.current?.(), []);
  const resetComposerHeight = useCallback(() => {
    const h = clampComposerH(128);
    setComposerH(h);
    persistComposerH(h);
  }, [clampComposerH, persistComposerH]);
  const beginPanelResize = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const panel = asideRef.current;
    if (!panel || !panelWidthBounds.min) return;
    event.preventDefault();
    event.stopPropagation();
    panelResizeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startWidth: panel.getBoundingClientRect().width,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, [panelWidthBounds.min]);
  const updatePanelResize = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const resize = panelResizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    const nextWidth = clampCanvasChatPanelWidth(
      resize.startWidth + resize.startX - event.clientX,
      window.innerWidth,
    );
    if (nextWidth) setPanelWidth(nextWidth);
  }, []);
  const finishPanelResize = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const resize = panelResizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    panelResizeRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    const finalWidth = asideRef.current
      ? Math.round(asideRef.current.getBoundingClientRect().width)
      : panelWidth;
    if (finalWidth !== null) {
      try {
        window.localStorage.setItem(CANVAS_CHAT_PANEL_WIDTH_KEY, String(finalWidth));
      } catch {
        // Width persistence is optional.
      }
    }
  }, [panelWidth]);
  const resetPanelWidth = useCallback(() => {
    setPanelWidth(null);
    try {
      window.localStorage.removeItem(CANVAS_CHAT_PANEL_WIDTH_KEY);
    } catch {
      // Width persistence is optional.
    }
  }, []);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = Number(window.localStorage.getItem(CANVAS_CHAT_PANEL_WIDTH_KEY));
        if (Number.isFinite(stored) && stored > 0) {
          const width = clampCanvasChatPanelWidth(stored, window.innerWidth);
          if (width) setPanelWidth(width);
        }
      } catch {
        // Width persistence is optional.
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const syncBounds = () => {
      setPanelWidthBounds(canvasChatPanelWidthBounds(window.innerWidth));
      setPanelWidth((current) =>
        current === null ? null : clampCanvasChatPanelWidth(current, window.innerWidth)
      );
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
        "--canvas-chat-panel-width": `${panelWidth}px`,
        "--canvas-chat-panel-min-width": `${panelWidthBounds.min}px`,
      } as CSSProperties)
    : undefined;
  /**
   * 品牌与画面风格**只在走 Agent 路由那一档才注入**。
   *
   * 判据取 `resolveComposerRoute` 的真实结果,而不是只看 mode —— 因为 Agent 档配上
   * 出图类技能同样会被路由成 `generate-image`(见 skill-utils),只看 mode 会漏掉这一支,
   * chip 照样在撒谎。这里复用发送时用的同一个函数,判据与行为不可能对不上。
   *
   * `ecommerce-set`(技能卡整套图)**现在同样注入**:它与 agent 走同一个 resolveStyleContext,
   * 白底合规主图那张按平台规则豁免,其余各张照上。
   *
   * 仍不注入的是 /api/canvas/[id]/generate 那条(图像/视频直出档):它整段没有品牌/风格解析
   * (实测那 231 行路由 brand/anchor/expand 零命中),不是漏接线,是它本来就"发什么出什么"。
   */
  const injectionLive = useMemo(() => {
    const route = resolveComposerRoute(mode, selectedSkill, Boolean(generateImage), Boolean(generateVideo));
    return route === "chat" || route === "ecommerce-set";
  }, [mode, selectedSkill, generateImage, generateVideo]);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [modelPanelOpen, setModelPanelOpen] = useState(false);
  const [reasoningMenuOpen, setReasoningMenuOpen] = useState(false);
  const [reasoningEffort, setReasoningEffort] = useState<AgentReasoningEffort>(DEFAULT_AGENT_REASONING_EFFORT);
  const [modelKind, setModelKind] = useState<"image" | "video">("image");
  const [autoModel, setAutoModel] = useState(true);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [selectedModelLabel, setSelectedModelLabel] = useState<string | null>(null);
  // 首句自动命名用的当前项目 id(与画布视图同源:store 路由态)
  const projectId = useMoyag((s) => s.currentProjectId);
  const go = useMoyag((s) => s.go);
  const openRecharge = useCallback(() => {
    requestRechargeOnProfile();
    go("profile");
  }, [go]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  // 本轮是否已有生成物经流抵达(agent event:asset / 套图 event:image):流断文案据此
  // 决定能否承诺「图片会自动回到画布」——纯文本轮次断流不许诺一张不存在的图
  const sawAssetRef = useRef(false);
  // 钉住的模型:关掉自动才生效;按注册表类别归位(图/视频各走各的注入口),
  // 不看当前 tab——防"图片 tab 选完切去视频 tab 看看"就丢钉,也防图像 id 串进视频钉
  const pinnedEntry = !autoModel && selectedModel ? getModel(selectedModel) : undefined;
  // 自定义视频接口(custom:<id>)不在注册表里,getModel 查不到——只按 pinnedEntry 归位会
  // 把它整个丢掉,而且丢得无声无息:钉住的按钮还高亮着,实际却回落默认模型走平台通道、
  // 照扣 60 积分(用户在面板上看到的是"不计费")。它天然只属于视频档。
  const pinnedCustomVideo = !autoModel && selectedModel?.startsWith("custom:") ? selectedModel : undefined;
  const pinnedImageModel = pinnedEntry?.category === "image" ? (selectedModel ?? undefined) : undefined;
  const pinnedVideoModel = pinnedCustomVideo ?? (pinnedEntry?.category === "video" ? (selectedModel ?? undefined) : undefined);
  const pinnedModelLabel = !autoModel && selectedModel
    ? selectedModelLabel || pinnedEntry?.name || (pinnedCustomVideo ? "自定义视频接口" : selectedModel)
    : null;
  const reasoningLabel =
    REASONING_OPTIONS.find((option) => option.id === reasoningEffort)?.label ?? "不思考";
  const loadingConversations = convCanvasId !== canvasId;
  const conversationListError = conversationLoadError?.canvasId === canvasId ? conversationLoadError.message : null;
  const conversationListFailed = Boolean(conversationListError && listProvenance !== canvasId);
  const historyWantedKey = loadingConversations ? null : `${canvasId}:${activeConversationId ?? "empty"}`;
  const loadingHistory = !historyWantedKey || historyWantedKey !== historyKey;
  // 仅当「当前想加载的这条」正是「失败的那条」且已停止加载,才算失败态(切走即自动不成立)。
  const historyFailed = conversationListFailed || (!loadingHistory && historyFailedKey !== null && historyFailedKey === historyWantedKey);
  // 「收口到缓存」的常驻提醒:仅当现在看的这条正是收口的那条才亮,切走自动熄。
  const historyStale = !loadingHistory && historyStaleKey !== null && historyStaleKey === historyWantedKey;
  // 加载期间的缓存预览:上一帧内容直接可读(只读——发送仍等真实加载收口,composer 照旧被
  // loadingHistory 闸着),转圈墙只在真没帧可显时出现。get 是纯查询,渲染期反复调用无副作用。
  const historyPreview = loadingHistory && activeConversationId && historyWantedKey ? historyCache.get(historyWantedKey) : undefined;

  // 切画布时清参考图/待确认计划/绘画状态(渲染期检测 prop 变化重置,不走 effect)
  const [contextCanvasId, setContextCanvasId] = useState(canvasId);
  if (contextCanvasId !== canvasId) {
    setContextCanvasId(canvasId);
    setAssetContext(null);
    setLastUploaded(null); // 换了画布,上一张画布传的图当然不能继续当锚点
    setAudioAsk(null); // 同上:换了画布,那条「这是要用作口播音色吗」不该还挂着
    setAppliedRef(null);
    setAttachedDocs([]); // 附件属"这个对话",换画布必清
    setPendingPlan(null);
    setPendingEcommerce(null);
    setConversations([]);
    setActiveConversationId(null);
    setRenaming(false);
  }

  // 会话列表缓存秒开(渲染期检测,同上方 contextCanvasId 的官方写法,不在 effect 里 setState):
  // 进画布/切画布后、列表请求回来前,本会话缓存里有这张画布的列表就先落态 —— 内容立即可读;
  // 下方 effect 的拉取照常执行,服务器结果永远覆盖这里。setConvCanvasId 即自熄,本块只跑一次。
  if (convCanvasId !== canvasId) {
    const cachedList = conversationListCache.get(canvasId);
    if (cachedList) {
      setConversations(cachedList);
      const cachedLatest = pickLatestConversation(cachedList);
      setActiveConversationId(cachedLatest ? cachedLatest.id : null);
      if (!cachedLatest) {
        setMessages([]);
        setHistoryKey(`${canvasId}:empty`);
      }
      setConvCanvasId(canvasId);
      // 缓存里只会有服务器给过的帧(写穿被 provenance 闸着),所以这里可以直接授予来源标记
      setListProvenance(canvasId);
      setError(null); // 上一张画布残留的红条不该跟进新画布
    }
  }

  // 画布动作条「加到对话框」→ 作为后续生成的参考图(可手动清除;自 2026-09-02 起为一次性:
  // 在一轮真正出图完成后被 clearConsumedReferences 自动清掉,不再常驻)
  useEffect(() => {
    const onCanvasImageAction = (event: Event) => {
      const detail = (event as CustomEvent).detail as {
        action?: string;
        url?: string;
        label?: string;
        kind?: "image" | "video";
        posterUrl?: string;
      } | undefined;
      if (detail?.action === "to-chat" && typeof detail.url === "string" && detail.url) {
        setAssetContext({
          url: detail.url,
          label: detail.label || "画布素材",
          ...(detail.kind === "image" || detail.kind === "video" ? { kind: detail.kind } : {}),
          ...(typeof detail.posterUrl === "string" && detail.posterUrl ? { posterUrl: detail.posterUrl } : {}),
        });
      }
    };
    window.addEventListener("moyag:canvas-image-action", onCanvasImageAction);
    return () => window.removeEventListener("moyag:canvas-image-action", onCanvasImageAction);
  }, []);

  // 进画布先拉绘画列表;默认选最近更新的一条,一条没有则空态等首条消息懒建。
  // 有会话级缓存先秒开(切页/刷新回来内容立即可读),随后照常拉取对齐服务器;
  // 拉取带短超时×3 自动重试,拉挂了但缓存已在屏上就保留缓存,没缓存才落失败态。
  useEffect(() => {
    let cancelled = false;
    const external = new AbortController();
    // 只读不落态(落态在上面的渲染期缓存块):这里记住「缓存是否已在屏上」,决定失败时保留还是报错
    const cachedList = conversationListCache.get(canvasId);
    // 进画布 = 回到「默认落最新一条」的口径;之后用户手动选过才转为尊重选择
    userPickedConvRef.current = false;
    // 请求起飞时的增删改代号:落地时变了 = 这份名单已过期
    const mutationSeqAtStart = convMutationSeqRef.current;

    (async () => {
      try {
        // authHeaders 而非 authFetch:读面 401 不触发 logout(),理由同 canvas.tsx 的 state 读
        const data = await loadWithRetry(
          (signal) =>
            fetchJsonRetryable<{ conversations?: ConversationMeta[] }>(
              `/api/canvas/${canvasId}/conversations`,
              signal,
              "对话列表加载失败"
            ),
          { external: external.signal }
        );
        if (cancelled) return;
        if (convMutationSeqRef.current !== mutationSeqAtStart) {
          // 拉取期间用户建/删/改过绘画:这份名单已过期,应用它会把刚建的顶没、把刚删的复活。
          // 本地状态是逐笔经服务器确认的操作结果,比这份旧快照新 —— 整份丢弃,只收掉加载态。
          setError(null);
          setConvCanvasId(canvasId);
          return;
        }
        const list = Array.isArray(data.conversations) ? data.conversations : [];
        setConversationLoadError(null);
        conversationListCache.set(canvasId, list);
        setConversations(list);
        const latest = pickLatestConversation(list);
        setActiveConversationId((prev) => {
          if (sendingRef.current) return prev; // 发送/流式中绝不换会话,屏上那轮不能被换走
          // 用户在本画布手动选过且选择仍有效 → 尊重;否则回默认口径:落到最新一条(旧行为)
          if (userPickedConvRef.current && prev && list.some((c) => c.id === prev)) return prev;
          return latest ? latest.id : null;
        });
        if (!latest) {
          // 没有绘画:空态即"已加载",历史 effect 不再介入
          setMessages([]);
          setHistoryKey(`${canvasId}:empty`);
        }
        setError(null);
        setConvCanvasId(canvasId);
        setListProvenance(canvasId);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof DOMException && err.name === "AbortError") return; // 卸载/切画布:静默
        if (convMutationSeqRef.current !== mutationSeqAtStart) return;
        const message = err instanceof HistoryLoadTimeout
          ? "对话列表加载超时，请重试"
          : err instanceof Error ? err.message : "对话列表加载失败";
        setConversationLoadError({ canvasId, message });
        if (cachedList && isTransientLoadError(err)) return; // 保留已有内容，并提供原地重试
        // 4xx(未登录/无权/画布没了)是明确答案,或者根本没有缓存:如实落失败态
        setConversations([]);
        setActiveConversationId(null);
        setMessages([]);
        setHistoryKey(`${canvasId}:empty`);
        setError(null);
        setConvCanvasId(canvasId);
        setListProvenance(null); // 失败复位的空列表不是服务器帧,不许被写穿进缓存
      }
    })();

    return () => {
      cancelled = true;
      external.abort();
    };
  }, [canvasId, conversationReload]);

  const retryConversations = useCallback(() => {
    setConversationLoadError(null);
    setConvCanvasId(null);
    setConversationReload((value) => value + 1);
  }, []);

  // 按「画布:绘画」加载历史。空态清空由把列表清空的那一侧负责置位(列表加载/删除),这里只管拉取。
  // 短超时(8s)×3 发自动重试取代单发 15s 硬超时:生产 48h 日志里本接口 99% 在 0.5s 内返回,
  // 超时的那些请求根本没到服务器(代理断流/部署重启窗口/后台标签页僵尸连接)——每次超时 abort
  // 换新请求,给浏览器一次丢弃僵死连接的机会,把用户手点「重试」就能成功的那一下自动化掉。
  // 有缓存时缓存已作预览在屏上(见渲染处),拉挂了就收口到缓存;没缓存才落失败态(historyFailed)。
  useEffect(() => {
    if (!historyWantedKey || historyWantedKey === historyKey) return;
    if (!activeConversationId) return;

    let cancelled = false;
    const external = new AbortController();
    const cached = historyCache.get(historyWantedKey);

    (async () => {
      try {
        const data = await loadWithRetry(
          (signal) =>
            fetchJsonRetryable<{ messages?: CanvasChatPanelMessage[] }>(
              `/api/canvas/${canvasId}/chat?conversationId=${encodeURIComponent(activeConversationId)}`,
              signal,
              "对话历史加载失败"
            ),
          { external: external.signal }
        );
        if (cancelled) return;
        const fresh = Array.isArray(data.messages) ? data.messages : [];
        historyCache.set(historyWantedKey, fresh);
        setMessages(fresh);
        setPendingPlan(pendingPlanFromHistory(fresh));
        setError(null);
        setHistoryFailedKey(null);
        setHistoryStaleKey(null);
        setHistoryKey(historyWantedKey);
        setHistoryProvenance(historyWantedKey);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof DOMException && err.name === "AbortError") return; // 卸载/切会话:静默
        if (cached && isTransientLoadError(err)) {
          // 瞬态失败(超时/网络层/5xx)且屏上是本会话真实拉到过的内容:收口到缓存继续可用,
          // 不打失败墙;「内容较旧」由常驻横幅(historyStale)提醒并给出重新加载入口。
          // 4xx 不走这条 —— 未登录/无权/画布没了是服务端的明确答案,拿缓存糊过去等于撒谎。
          setMessages(cached);
          setPendingPlan(pendingPlanFromHistory(cached));
          setHistoryFailedKey(null);
          setHistoryKey(historyWantedKey);
          setHistoryProvenance(historyWantedKey); // 缓存本身就是服务器帧,后续本地发送继续写穿
          setHistoryStaleKey(historyWantedKey);
          return;
        }
        const timedOut = err instanceof HistoryLoadTimeout;
        setMessages([]);
        setError(timedOut ? "对话历史加载超时,请点重试" : err instanceof Error ? err.message : "对话历史加载失败");
        setHistoryFailedKey(historyWantedKey);
        setHistoryKey(historyWantedKey); // 收掉 loadingHistory,让失败态可渲染(否则永远转圈)
        setHistoryProvenance(null); // 失败复位的空消息串不是服务器帧,不许被写穿进缓存
        setHistoryStaleKey(null);
      }
    })();

    return () => {
      cancelled = true;
      external.abort();
    };
  }, [activeConversationId, canvasId, historyKey, historyWantedKey]);

  // 「重试」:清失败 key 并把 historyKey 置空,强制上面的历史 effect 重跑一次(重新拉取当前绘画)。
  // 重试块仅在 activeConversationId 存在时才渲染(historyFailedKey 永为真实绘画 key,不会是 empty),
  // 故这里 setHistoryKey(null) 后 effect 的 activeConversationId 守卫不会导致空转。
  const retryHistory = useCallback(() => {
    setHistoryFailedKey(null);
    setHistoryStaleKey(null);
    setError(null);
    setHistoryKey(null);
  }, []);

  // 缓存写穿:面板内任何路径(发消息/agent 流/建删改绘画)改了 state,缓存跟着走 ——
  // 断流兜底显示的才是「最后一帧」,而不是上一次整页加载时的旧帧。三道守卫:
  // ① key 对得上(切换瞬间的旧 state 不污染新 key);② provenance 对得上(失败复位的
  // 空帧不是服务器数据,绝不入缓存 —— 否则 [] 会被下次当成「真的空」);③ 流式中不写
  // (agent 每个 token 都触发一次 setMessages,每次整包序列化+同步写盘会卡主线程;
  //  sending 在依赖里,收笔翻 false 时这里自动补一次终帧)。
  useEffect(() => {
    if (convCanvasId !== canvasId || listProvenance !== canvasId) return;
    conversationListCache.set(canvasId, conversations);
  }, [canvasId, convCanvasId, conversations, listProvenance]);

  useEffect(() => {
    if (sending) return;
    if (!historyKey || historyKey !== historyWantedKey || !activeConversationId) return;
    if (historyProvenance !== historyKey) return;
    // 在飞状态(sending/streaming)是本次会话的瞬时态,落盘后 F5 会渲染成永远的「正在思考…」;
    // error 态保留 —— 那是有信息量的终态
    historyCache.set(historyKey, messages.filter((m) => m.status !== "sending" && m.status !== "streaming"));
  }, [activeConversationId, historyKey, historyProvenance, historyWantedKey, messages, sending]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages, sending, historyPreview]);

  const patchMessage = useCallback((id: string, patch: Partial<CanvasChatPanelMessage>) => {
    setMessages((current) => current.map((message) => (message.id === id ? { ...message, ...patch } : message)));
  }, []);

  /**
   * 口播「人像格」的取图口径,与发送路径、自动命名共用 `resolveReference`(唯一实现)。
   *
   * ⚠️ 这条 fallback 不是锦上添花,是**堵回归**:上传改走「落画布打编号标记」之后,`assetContext`
   * 对上传路径永远是 null。若这里仍只认 assetContext,就会把二轮审查修过的那个 bug 原样打回来 ——
   * 用户"录音和图都传了",音色格填上了、人像格却空着,他还得再传一次那张图。三级优先级与
   * 「lastUploaded 在册闸」都收在 resolveReference 里,三个调用点不可能再各写各的、彼此漂移。
   */
  const portraitRef = useMemo<ChatAssetContext | null>(
    () => resolveReference(assetContext, lastUploaded, markedImages),
    [assetContext, lastUploaded, markedImages],
  );

  const handleSkillSelect = useCallback((skill: CanvasSkill) => {
    if (skill.workspace) {
      onSkillPick?.(skill, portraitRef);
      setShowSkills(false);
      setError(null);
      return;
    }
    const next = applySkillToComposer(skill);
    setInput(next.input);
    setSelectedSkill(next.selectedSkill);
    // 与「应用创意库引用会清技能」对称:技能与引用卡互斥,防两者叠发而气泡只显示卡片(失真)
    setAppliedRef(null);
    setShowSkills(false);
    setError(null);
    // 口播需要先在画布层弹材料窗收录音+人像,通知父级开窗(其余技能无副作用)
    // 顺手把对话框现挂的参考图带过去:用户刚传的那张人像照就是他要用的那张,没理由让他再传一次
    if (skill.id === "voice-narration") onSkillPick?.(skill, portraitRef);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, [portraitRef, onSkillPick]);

  // 文档(PDF/Word/TXT/MD)→ 企业资料库:对齐资料库上传链(/api/upload scope=material 高抽取上限
  // → POST /api/materials 落库),落库后对话按相关性自动引用——旧 brief 表单页"上传参考资料"的承接。
  // 登录后重跑续传走 latest-ref,不自引用(exhaustive-deps 干净)
  const uploadDocRef = useRef<(file: File) => void>(() => {});
  const uploadDocumentToMaterials = useCallback(async (file: File) => {
    if (!requireLogin("上传产品资料需要先登录", () => uploadDocRef.current(file))) return;
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("scope", "material");
      // ⚠️必须 authFetch:/api/upload 在带 projectId 时要求登录(服务端 authenticate 只读
      // Authorization 头,无 Cookie 兜底)。裸 fetch 会让登录着的用户被当成匿名 → 401
      // 「登录后才能把上传文件保存到项目」;即便不带 projectId,裸 fetch 也会把文件落进
      // 匿名 pool 段(assetAccess 对 pool 一律放行 = 任何拿到 URL 的人都能读),归属丢失。
      // 下面图片那条同理 —— 用户点「上传素材」必 401,报的就是「上传失败」。
      const res = await authFetch("/api/upload", { method: "POST", body: form });
      const up = (await res.json().catch(() => ({}))) as {
        url?: string; fileName?: string; size?: number; parsedText?: string; summary?: string; error?: string;
      };
      if (!res.ok || !up.url) throw new Error(up.error || "上传失败");
      const ext = file.name.split(".").pop()?.toLowerCase() || null;
      const saved = await authFetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: up.fileName || file.name,
          fileUrl: up.url,
          fileType: ext,
          size: up.size ?? file.size,
          parsedText: up.parsedText,
          summary: up.summary,
        }),
      });
      const savedData = (await saved.json().catch(() => ({}))) as { material?: { id?: string }; error?: string };
      if (!saved.ok) {
        throw new Error(savedData.error || "资料保存失败");
      }
      markActiveProjectContentMutated();
      const name = up.fileName || file.name;
      const materialId = savedData.material?.id;
      // 「对话可直接引用」看的是真抽出字没有,不是文件类型:录音抽不出一个字,扫描件同理。
      // 抽空了还报"可直接引用",就是又一次假成功——用户照着提示去问,AI 一句也引不到。
      if ((up.parsedText || "").trim() && materialId) {
        // 抽到字 → 挂成本轮附件 chip:直读绕过品牌门,不再有 brandOff 那句"选品牌才参考"的分叉。
        const plan = planAttachDoc(attachedDocsRef.current, { id: materialId, name });
        if (plan.rejectedNote) {
          // 名册已满:文件仍进了资料库(不看品牌门那句"可稍后引用"是假的——没选品牌就引不到),
          // 只给能落地的下一步。别把"没附上"读成"没收录"。
          toast.error(`${plan.rejectedNote}(文件已存进资料库)`);
        } else {
          setAttachedDocs(plan.next);
          toast.success(`《${name}》已附给本次对话,可直接提问;同时已收录进企业资料库`);
          // 不预填引导句:pinned 绕过相关性打分,那句话喂不进分词、还会污染节选窗口选择;
          // chip 本身已经明示"已附上",足够。
        }
      } else if ((up.parsedText || "").trim()) {
        // 抽到字但没拿到 id(极少数):至少诚实告知已收录,不假称已附上。
        toast.success(`已收录资料《${name}》`);
      } else {
        toast.success(`《${name}》已存进资料库，但没抽出可检索的文字，对话引用不到它`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setUploading(false);
    }
    // 附件名册经 attachedDocsRef 读当前值(不进依赖),brandOff 分叉已随附件直读移除 → 无外部依赖。
  }, []);
  uploadDocRef.current = (file) => void uploadDocumentToMaterials(file);

  // 上传图 → 作为参考图上下文(与「加到对话框」/@提及同一机制);音频先问一句,其余非图片走文档收录分支
  /**
   * 多选上传。三路分流的判据与改造前的单文件路径逐字相同(见 lib/canvas/upload-intake)。
   *
   * 图片这一路改了落点:不再挂成输入框上方那张单值「参考图」卡片,而是**落画布 + 自动打编号标记**。
   * 理由不是"顺手":单值槽位天然只装得下一张,多参考图这条链路(marks → referenceImageUrls →
   * 融合通道)本来就已经全线通着,唯一缺的就是把上传接进去。落画布还顺带修好了三件事 ——
   * 图看得见、能单独取消、刷新后还在(assetContext 是纯内存态,刷新即丢)。
   *
   * ⚠️ 单张上传的行为因此也变了(以前出卡片,现在落画布)。这是有意统一,不是漏改:
   * 留两套机制就等于留一个"1 张和 2 张表现不一样"的坑。
   */
  const handleFileUploads = useCallback(async (incoming: readonly File[]) => {
    if (!incoming.length) return;

    // 所有交代攒进一处最后统一落。分散着写 setError 会互相覆盖:选「2 段录音 + 13 张图」时
    // 录音那句会被张数那句顶掉,用户以为第二段收了。error 是单槽,所以只能攒。
    const notes: string[] = [];

    // 收货硬闸 —— 与粘贴共用同一道(见 screenChatUploads)。
    // input 的 accept 只是文件选择器的**提示**:用户在系统对话框里切「所有文件」照样挑得出
    // .mp4/.exe,进来后 partitionUploads 的"其余当文档"会把它兜进资料库,传完抽 0 个字,
    // 只换回一句「已存进资料库但引用不到」。粘贴那条路进来前已经滤过,这里再滤是幂等的。
    const { accepted: files, rejectedNote } = screenChatUploads(incoming);
    if (rejectedNote) notes.push(rejectedNote);
    if (!files.length) {
      setError(notes.length ? notes.join(";") : null);
      return;
    }

    const { images, videos, audio, documents } = partitionUploads(files);

    // 音频要用户回一句「音色还是素材」,一次只问得了一段;多选到好几段就先收第一段,其余明说没收。
    if (audio.length > 1) {
      notes.push(`一次只能处理一段录音,已收「${audio[0].name}」,其余 ${audio.length - 1} 段请稍后再传`);
    }
    if (audio.length) setAudioAsk(audio[0]);
    else setError(null);

    for (const doc of documents) {
      await uploadDocumentToMaterials(doc);
    }

    if (videos.length) {
      if (!projectId) {
        notes.push("当前项目未就绪，视频没有保存");
      } else {
        const pickedVideos = videos.slice(0, MAX_CHAT_UPLOAD);
        if (videos.length > pickedVideos.length) {
          notes.push(`一次最多上传 ${MAX_CHAT_UPLOAD} 个视频，已取前 ${pickedVideos.length} 个，其余请分批`);
        }
        setUploading(true);
        try {
          for (const file of pickedVideos) {
            try {
              const uploaded = await uploadAutoVideoAsset(file, projectId);
              const url = normalizeRemoteMediaUrl(uploaded.url) || uploaded.url;
              const assetId = await ensureUploadedProjectAsset({
                projectId,
                title: file.name,
                url,
                kind: "video",
                assetId: uploaded.assetId,
              });
              if (!placeElement) throw new Error("画布尚未就绪");
              placeElement({
                id: assetNodeId(assetId),
                type: "image",
                label: file.name,
                x: 0,
                y: 0,
                width: 480,
                height: 270,
                thumbnail_url: url,
                assetId,
                asset_ref: { type: "video", url, asset_id: assetId },
                metadata: {
                  label: file.name,
                  url,
                  kind: "video",
                  source: "chat-upload",
                },
              });
              markActiveProjectContentMutated();
            } catch (error) {
              notes.push(`${file.name} 上传失败：${error instanceof Error ? error.message : "未知错误"}`);
            }
          }
        } finally {
          setUploading(false);
        }
      }
    }

    if (!images.length) {
      if (notes.length) setError(notes.join(";"));
      return;
    }
    // 封顶再上传:没有这道闸,选中整个相册就是几十个并发 POST /api/upload 同时打出去。
    // 截断必须说出来 —— 悄悄少传几张,用户只会看到"有几张没进来"。
    const picked = images.slice(0, MAX_CHAT_UPLOAD);
    if (images.length > picked.length) {
      notes.push(`一次最多上传 ${MAX_CHAT_UPLOAD} 张图,已取前 ${picked.length} 张,其余请分批`);
    }
    setUploading(true);
    try {
      // ⚠️必须 allSettled 不能 Promise.all:一张被服务端拒(超 20MB / 类型不收),Promise.all 整体 reject,
      // 另外那些**已经传成功、URL 已在服务端**的图会一张都不落画布,用户看不到也找不回,服务端还留一堆孤儿。
      // 结果按原顺序取,编号标记才会跟用户选文件的顺序一致。
      const settled = await Promise.allSettled(
        picked.map(async (file) => {
          const form = new FormData();
          form.append("file", file);
          if (projectId) form.append("projectId", projectId);
          const res = await authFetch("/api/upload", { method: "POST", body: form });
          const data = (await res.json().catch(() => ({}))) as { url?: string; assetId?: string; error?: string };
          if (!res.ok || !data.url) throw new Error(data.error || "上传失败");
          const url = normalizeRemoteMediaUrl(data.url) || data.url;
          const assetId = projectId
            ? await ensureUploadedProjectAsset({
                projectId,
                title: file.name,
                url,
                thumbnailUrl: url,
                assetId: data.assetId,
              })
            : data.assetId;
          return { url, label: file.name, assetId };
        })
      );
      const uploaded: ChatAssetContext[] = [];
      const failed: string[] = [];
      settled.forEach((result, index) => {
        if (result.status === "fulfilled") uploaded.push(result.value);
        else failed.push(picked[index].name);
      });
      if (failed.length) notes.push(`${failed.length} 张上传失败:${failed.join("、")}`);

      if (uploaded.length) {
        markActiveProjectContentMutated();
        // 落位与取舍提示都由画布那边弹(图落在那儿),这里不重复报一遍、更不能塞进红色报错框。
        // 但**画布没接住**要在这儿兜:父级恒传转发函数,所以判据只能是它回报的 placed,不能是函数在不在。
        const outcome = addReferenceImages?.(uploaded);
        if (!outcome || outcome.placed === 0) {
          // 挂载竞态:退回单值参考图,至少第一张还能用,不假装整批都成功了
          setAssetContext(uploaded[0]);
          if (uploaded.length > 1) {
            notes.push(`画布还没就绪,只挂上了「${uploaded[0].label}」作参考图,其余 ${uploaded.length - 1} 张请重传`);
          }
        } else if (outcome.markedCount === 0) {
          // 落了画布但一个编号都没拿到(额度已满,markedCount 合法为 0,见 AddReferenceImages 头注):
          // 它进不了 markedImages,若写 lastUploaded 会被 resolveReference 的「在册闸」误判成幽灵图、
          // 让位给编号最小的那张。挂成 assetContext(可见、可删、这一档不设在册闸)才是"刚传的这张"的
          // 正确归宿——否则满 6 标记时新传的图会被静默换成最老那张(对抗审查 F1)。
          setAssetContext(uploaded[0]);
        } else {
          // 本轮新落的这批要记住:发送时的 i2i 锚点必须是"用户刚给的图",不是画布上编号最小的那张。
          // 详见 lastUploadedRef 的注释 —— 少了这一步,改造前"上传即覆盖"的语义会翻转成"永远用最老那张"。
          setLastUploaded(uploaded[0]);
        }
      }
      setError(notes.length ? notes.join(";") : null);
    } catch (err) {
      notes.push(err instanceof Error ? err.message : "上传失败");
      setError(notes.join(";"));
    } finally {
      setUploading(false);
    }
  }, [addReferenceImages, placeElement, projectId, uploadDocumentToMaterials]);

  // ── 拖入即上传(第三运输层,与上传按钮/粘贴共用 handleFileUploads) ──
  // 悬停态用「心跳时间戳」而非 enter/leave 计数器:OS 文件拖拽的 dragend 发在拖拽源(资源管理器)
  // 上、页面永远收不到,dragleave 又会丢/乱序,计数器会被减成负数导致悬停态永久失灵。改成命中即刷心跳、
  // 超时(DROP_HOVER_TTL_MS)自熄,对「dragend 不来 / dragleave 丢 / enter-leave 乱序」三类全免疫。
  const markDropHover = useCallback(() => {
    lastDragOverAtRef.current = Date.now();
    if (!dropHoverRef.current) {
      dropHoverRef.current = true;
      setDropHover(true);
    }
  }, []);
  const extinguishDropHover = useCallback(() => {
    if (dropHoverRef.current) {
      dropHoverRef.current = false;
      setDropHover(false);
    }
  }, []);
  const handleChatDragOver = useCallback(
    (event: ReactDragEvent) => {
      // 心跳先记(连内部拖拽/非接管拖拽也记):watchdog 靠「心跳停了」判定拖拽已结束,是 dragend 丢失时
      // 兜底清 internalDragRef 的唯一依据——少了这一步,内部拖拽期间心跳不更新,兜底就永远等不到超时。
      lastDragOverAtRef.current = Date.now();
      if (internalDragRef.current) return; // 面板内部往外拖(把成品图拖出去):不接管
      // ⚠️types 必须归一:某些浏览器给的是 DOMStringList,直接 .includes 会抛在 dragover 里 →
      // 连 preventDefault 都没跑 → 整页被文件替换。这一步是承重的。
      const types = Array.from(event.dataTransfer?.types ?? []);
      if (!shouldInterceptDrop(types)) return; // 非 OS 文件拖拽:放行默认(拖字进输入框等合法行为)
      event.preventDefault();
      const busy = loadingHistory || uploading;
      // 忙时也 preventDefault(页面安全)但给 🚫 光标 + 忙态提示:悬停允诺与松手结果一致,不骗人。
      if (event.dataTransfer) event.dataTransfer.dropEffect = busy ? "none" : "copy";
      markDropHover();
    },
    [loadingHistory, uploading, markDropHover]
  );
  // dragstart/dragend 判「拖拽是否从面板内部发起」:正常靠 dragend 清;dragend 丢失(源节点中途卸载 /
  // 跨应用拖到桌面)时,由 window blur/drop 与 watchdog 心跳超时兜底清,绝不让它永久锁死接管(审查 P1)。
  const handleChatDragStart = useCallback(() => {
    internalDragRef.current = true;
  }, []);
  const handleChatDragEnd = useCallback(() => {
    internalDragRef.current = false;
    extinguishDropHover();
  }, [extinguishDropHover]);
  const handleChatDrop = useCallback(
    (event: ReactDragEvent) => {
      if (internalDragRef.current) return;
      const types = Array.from(event.dataTransfer?.types ?? []);
      if (!shouldInterceptDrop(types)) return; // 让默认:不 preventDefault
      event.preventDefault();
      extinguishDropHover();
      // 文件夹:<input type=file> 永远给不出目录,screenChatUploads 没见过它 → 会误报「不支持的文件」。
      // items/webkitGetAsEntry 只在事件同步期可读,必须此刻判。API 缺失时自然落到既有拒收点名,可接受。
      const items = Array.from(event.dataTransfer?.items ?? []);
      const hasDir = items.some((it) => it.kind === "file" && it.webkitGetAsEntry?.()?.isDirectory);
      if (hasDir) {
        toast.error("文件夹不能直接拖入,请打开文件夹后把里面的文件拖过来");
        return;
      }
      const files = Array.from(event.dataTransfer?.files ?? []);
      if (!files.length) {
        // types 说有 Files 但 files 为空:网页图的 promise 式载荷 / 邮件虚拟附件。已 preventDefault,
        // 页面不会被替换;诚实指路,绝不还给浏览器。
        toast.error("没有读到可上传的文件;网页图片或邮件附件请先保存到本地,再从文件夹拖入");
        return;
      }
      if (loadingHistory || uploading) {
        toast.error(uploading ? "上一批还在上传,请稍候再拖入" : "对话还在加载,请稍候再拖入");
        return;
      }
      // 不改名、不预筛:收货硬闸在 handleFileUploads 内的 screenChatUploads(与按钮/粘贴同一道)。
      void handleFileUploads(files);
    },
    [loadingHistory, uploading, handleFileUploads, extinguishDropHover]
  );
  // 悬停态自愈 + 内部拖拽标记兜底 + 立即熄灭:心跳超时(拖拽已结束)熄灭悬停并清 internalDragRef;
  // window blur/drop 立即两清。tick 常驻(非仅悬停期)是有意的——内部拖拽不亮悬停,只有常驻 tick 能兜底解锁它。
  useEffect(() => {
    const tick = window.setInterval(() => {
      if (Date.now() - lastDragOverAtRef.current > DROP_HOVER_TTL_MS) {
        if (dropHoverRef.current) extinguishDropHover();
        internalDragRef.current = false;
      }
    }, 200);
    const onLeaveWindow = () => {
      internalDragRef.current = false;
      extinguishDropHover();
    };
    window.addEventListener("blur", onLeaveWindow);
    window.addEventListener("drop", onLeaveWindow);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("blur", onLeaveWindow);
      window.removeEventListener("drop", onLeaveWindow);
    };
  }, [extinguishDropHover]);

  // @提及:输入变化时检测,选中画布图后替换文本并设参考图
  const refreshMention = useCallback((value: string, caret: number) => {
    setMentionHit(detectMention(value, caret));
  }, []);

  const mentionCandidates = mentionHit
    ? (listCanvasImages?.() ?? [])
        .filter((item) => !mentionHit.query || item.label.toLowerCase().includes(mentionHit.query.toLowerCase()))
    : [];

  const handleMentionPick = useCallback(
    (item: { label: string; url: string; kind?: string; posterUrl?: string }) => {
      if (!mentionHit) return;
      setInput((current) => applyMentionToInput(current, mentionHit, item.label));
      setAssetContext({
        url: item.url,
        label: item.label,
        ...(item.kind === "image" || item.kind === "video" ? { kind: item.kind } : {}),
        ...(typeof item.posterUrl === "string" && item.posterUrl ? { posterUrl: item.posterUrl } : {}),
      });
      setMentionHit(null);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    },
    [mentionHit]
  );

  // 绘画切换/新建/重命名/删除。发送中禁操作:SSE 还在往旧绘画追加,中途切走会把流式内容渲染进新绘画
  const handleSwitchConversation = useCallback(
    (id: string) => {
      if (!id || id === activeConversationId) return;
      userPickedConvRef.current = true; // 手动选择:迟到的列表刷新不许再顶回「最新一条」
      setActiveConversationId(id);
      // 参考图/已选技能/创意库引用是绘画级上下文,跨绘画保留会把 A 主题的锚点带进 B 主题
      setAssetContext(null);
      setLastUploaded(null); // 同上:上一个绘画里传的图不该继续当新绘画的 i2i 锚点
      setSelectedSkill(null);
      setAudioAsk(null); // 待决的那段录音也是本绘画的上下文,不跟着清就会挂到下一个绘画上
      setAppliedRef(null);
      setAttachedDocs([]); // 附件属"这个对话";跨绘画保留会把 A 的文档带进 B
      setQuestionAnswers({});
      setPendingPlan(null);
      setPendingEcommerce(null);
      setMentionHit(null);
      setError(null);
    },
    [activeConversationId]
  );

  const createConversation = useCallback(async (): Promise<ConversationMeta> => {
    const res = await authFetch(`/api/canvas/${canvasId}/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = (await res.json().catch(() => ({}))) as { conversation?: ConversationMeta; error?: string };
    if (!res.ok || !data.conversation?.id) throw new Error(data.error || "新建对话失败");
    return data.conversation;
  }, [canvasId]);

  const handleNewConversation = useCallback(async () => {
    if (convBusy || sending || loadingConversations || conversationListFailed) return;
    setConvBusy(true);
    setError(null);
    try {
      const created = await createConversation();
      convMutationSeqRef.current += 1; // 名单变了:在飞的列表快照从此作废
      userPickedConvRef.current = true;
      setConversations((current) => [...current, created]);
      setActiveConversationId(created.id);
      // 新绘画服务端无历史,直接标记已加载,防 effect 拉空
      setMessages([]);
      setHistoryKey(`${canvasId}:${created.id}`);
      setHistoryProvenance(`${canvasId}:${created.id}`); // 服务端确认的新绘画,空帧是真的空
      setAssetContext(null);
      setLastUploaded(null); // 同上:上一个绘画里传的图不该继续当新绘画的 i2i 锚点
      setSelectedSkill(null);
      setAudioAsk(null); // 待决的那段录音也是本绘画的上下文,不跟着清就会挂到下一个绘画上
      setAppliedRef(null);
      setAttachedDocs([]); // 附件属"这个对话",新建绘画必清(否则把上一个对话的文档带进来)
      setQuestionAnswers({});
      setPendingPlan(null);
      setPendingEcommerce(null);
      setMentionHit(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "新建对话失败");
    } finally {
      setConvBusy(false);
    }
  }, [canvasId, convBusy, createConversation, loadingConversations, conversationListFailed, sending]);

  // 左侧 dock「新建 AI 对话框」派发事件 → 新建绘画(面板常挂,此监听始终在位,无竞态)
  useEffect(() => {
    const onNew = () => {
      void handleNewConversation();
    };
    window.addEventListener("moyag:canvas-new-conversation", onNew);
    return () => window.removeEventListener("moyag:canvas-new-conversation", onNew);
  }, [handleNewConversation]);

  // dock「② 创意库」应用(脚本/灵感/场景) → 挂成输入框上方的引用卡片,prompt 不再糊进输入框;
  // 输入框留给用户补充话,发送时 prompt+补充一起发(不代发,与确认门哲学一致)。再应用即替换卡片。
  useEffect(() => {
    const onApplyScript = (event: Event) => {
      const detail = (event as CustomEvent<{ prompt?: string; ref?: Omit<CreativeRefMeta, "displayText"> }>).detail;
      const prompt = detail?.prompt;
      const ref = detail?.ref;
      if (typeof prompt !== "string" || !prompt.trim()) return;
      if (!ref || typeof ref.title !== "string" || !ref.title) return;
      setMode("agent");
      setSelectedSkill(null);
      setAppliedRef({
        kind: ref.kind,
        title: ref.title,
        ...(ref.category ? { category: ref.category } : {}),
        ...(ref.thumbUrl ? { thumbUrl: ref.thumbUrl } : {}),
        prompt,
      });
      window.setTimeout(() => inputRef.current?.focus(), 60);
    };
    window.addEventListener("moyag:canvas-apply-script", onApplyScript);
    // hub 灵感库跨导航 seed:面板挂载即消费(取即清),复用同一处理器;无 seed 时 no-op
    const seed = consumePendingCreativeSeed();
    if (seed) window.dispatchEvent(new CustomEvent("moyag:canvas-apply-script", { detail: seed }));
    return () => window.removeEventListener("moyag:canvas-apply-script", onApplyScript);
  }, []);

  // 生成/发送态上抛父级:画布切换/新建据此在生成中禁用(sending=false 发生在流完全消费后,故此门气密)
  useEffect(() => {
    onSendingChange?.(sending);
  }, [sending, onSendingChange]);

  // 方案态与错误同样上抛(形状照抄上面那条)。「带我做一遍」拿这两个信号驱动清单,
  // 就不必去 DOM 里翻提示条和错误条 —— 探针会随重构静默失效,prop 不会。
  useEffect(() => {
    onPendingPlanChange?.(!!pendingPlan);
  }, [pendingPlan, onPendingPlanChange]);

  useEffect(() => {
    onError?.(error);
  }, [error, onError]);

  const startRename = useCallback(() => {
    if (!activeConversationId || sending || convBusy) return;
    const current = conversations.find((item) => item.id === activeConversationId);
    setRenameDraft(current?.title ?? "");
    setRenaming(true);
  }, [activeConversationId, conversations, convBusy, sending]);

  // 只在 Enter 提交;失焦/Esc 一律取消,避免 Enter 后的卸载 blur 重复提交
  const commitRename = useCallback(async () => {
    setRenaming(false);
    const target = activeConversationId;
    const title = renameDraft.trim();
    if (!target || !title) return;
    const current = conversations.find((item) => item.id === target);
    if (current && current.title === title) return;
    setConvBusy(true);
    try {
      const res = await authFetch(`/api/canvas/${canvasId}/conversations/${target}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = (await res.json().catch(() => ({}))) as { title?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "重命名失败");
      convMutationSeqRef.current += 1; // 名单变了:在飞的列表快照从此作废(会把新名字改回去)
      setConversations((current) => current.map((item) => (item.id === target ? { ...item, title: data.title || title } : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "重命名失败");
    } finally {
      setConvBusy(false);
    }
  }, [activeConversationId, canvasId, conversations, renameDraft]);

  const handleDeleteConversation = useCallback(async () => {
    const target = activeConversationId;
    if (!target || convBusy || sending) return;
    const current = conversations.find((item) => item.id === target);
    if (typeof window !== "undefined" && !window.confirm(`删除「${current?.title ?? "该对话"}」？其中的对话记录会一并删除`)) {
      return;
    }
    setConvBusy(true);
    setError(null);
    try {
      const res = await authFetch(`/api/canvas/${canvasId}/conversations/${target}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "删除失败");
      convMutationSeqRef.current += 1; // 名单变了:在飞的列表快照从此作废(会把刚删的复活)
      userPickedConvRef.current = true;
      historyCache.delete(`${canvasId}:${target}`); // 删掉的绘画不许在缓存里诈尸
      const rest = conversations.filter((item) => item.id !== target);
      setConversations(rest);
      // 列表按创建升序,末尾是最新建的一条
      setActiveConversationId(rest.length ? rest[rest.length - 1].id : null);
      if (!rest.length) {
        setMessages([]);
        setHistoryKey(`${canvasId}:empty`);
      }
      setAssetContext(null);
      setLastUploaded(null); // 同上:上一个绘画里传的图不该继续当新绘画的 i2i 锚点
      setSelectedSkill(null);
      setAudioAsk(null); // 待决的那段录音也是本绘画的上下文,不跟着清就会挂到下一个绘画上
      setAppliedRef(null);
      setAttachedDocs([]); // 附件属"这个对话",删掉当前对话后跳到别的对话也必清
      setPendingPlan(null);
      setPendingEcommerce(null);
      setMentionHit(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    } finally {
      setConvBusy(false);
    }
  }, [activeConversationId, canvasId, conversations, convBusy, sending]);

  // 套图确认门:向后端要「只列方案」(planOnly,张数/分项/是否设门,不出图不烧积分),拼成待确认的方案文案。
  const buildEcommercePlanText = useCallback(
    async (
      skill: SelectedCanvasSkill,
      referenceUrl: string | undefined,
      userText: string | undefined,
      detailUrls: string[],
      signal: AbortSignal
    ): Promise<{
      text: string;
      total: number;
      requireConfirm: boolean;
      specTable?: { label: string; value: string }[];
      aiPoints?: string[];
      pointDetails?: string[];
      category?: string;
      pointCandidates?: string[];
      functions?: string[];
      functionCandidates?: string[];
      scene?: string;
      audience?: string[];
      photoRoles?: string[];
      skipTypes?: string[];
      variantType?: string;
      productNoun?: string;
      credits?: number;
    }> => {
      // authFetch 带 Bearer:该端点是付费面登录墙(requireAuth + assertCanvasWrite),裸 fetch 必 401
      const res = await authFetch(`/api/skills/${skill.id}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ canvasId, productImageUrl: referenceUrl, detailImageUrls: detailUrls, userText, planOnly: true }),
        signal,
      });
      const data = (await res.json().catch(() => ({}))) as {
        total?: number;
        labels?: string[];
        requireConfirm?: boolean;
        aiPoints?: string[];
        pointDetails?: string[];
        specTable?: { label: string; value: string }[];
        missingSpecs?: string[];
        rejectedSpecs?: { label: string; value: string; reason: string }[];
        category?: string;
        pointCandidates?: string[];
        functions?: string[];
        functionCandidates?: string[];
        scene?: string;
        audience?: string[];
        photoRoles?: string[];
        skipTypes?: string[];
        variantType?: string;
        productNoun?: string;
        credits?: number;
        photoAllocation?: { state?: number; insets?: number[]; steps?: number[]; classified?: boolean };
        locked?: { label: string; ask: string }[];
        degraded?: { from: string; to: string; ask: string }[];
        fillers?: { label: string }[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "套图方案获取失败");
      const labels = Array.isArray(data.labels) ? data.labels : [];
      const total = typeof data.total === "number" ? data.total : labels.length;
      const text = renderEcommercePlanText({
        skillTitle: skill.title,
        total,
        labels,
        hasReference: Boolean(referenceUrl),
        userText,
        aiPoints: Array.isArray(data.aiPoints) ? data.aiPoints : undefined,
        pointDetails: Array.isArray(data.pointDetails) ? data.pointDetails : undefined,
        specTable: Array.isArray(data.specTable) ? data.specTable : undefined,
        missingSpecs: Array.isArray(data.missingSpecs) ? data.missingSpecs : undefined,
        rejectedSpecs: Array.isArray(data.rejectedSpecs) ? data.rejectedSpecs : undefined,
        pointCandidates: Array.isArray(data.pointCandidates) ? data.pointCandidates : undefined,
        functions: Array.isArray(data.functions) ? data.functions : undefined,
        functionCandidates: Array.isArray(data.functionCandidates) ? data.functionCandidates : undefined,
        audience: Array.isArray(data.audience) ? data.audience : undefined,
        // 真实照片分配:门如实显示 assignPhotoRoles 的分配(缺省时 photoAllocationLine 退回“按上传顺序”)
        photoAllocation: data.photoAllocation,
        lockedSlots: Array.isArray(data.locked) ? data.locked : undefined,
        degradedSlots: Array.isArray(data.degraded) ? data.degraded : undefined,
        fillerSlots: Array.isArray(data.fillers) ? data.fillers : undefined,
        detailCount: detailUrls.length,
      });
      // 后端缺 requireConfirm(老版兜底)时按安全方向一律设门(错设门只多一句确认,错放行直接烧积分)
      const requireConfirm = typeof data.requireConfirm === "boolean" ? data.requireConfirm : true;
      return {
        text,
        total,
        requireConfirm,
        specTable: data.specTable,
        aiPoints: data.aiPoints,
        pointDetails: Array.isArray(data.pointDetails) ? data.pointDetails : undefined,
        category: typeof data.category === "string" ? data.category : undefined,
        pointCandidates: Array.isArray(data.pointCandidates) ? data.pointCandidates : undefined,
        functions: Array.isArray(data.functions) ? data.functions : undefined,
        functionCandidates: Array.isArray(data.functionCandidates) ? data.functionCandidates : undefined,
        scene: typeof data.scene === "string" ? data.scene : undefined,
        audience: Array.isArray(data.audience) ? data.audience : undefined,
        // photoRoles:每张补充照的角色,随 confirmed_print 往返给生成侧;漏解析这一跳=确认8张生成6张的 step/insets 那半
        photoRoles: Array.isArray(data.photoRoles) ? data.photoRoles : undefined,
        // 快出:适用性跳槽/变体选型随方案往返(gate==generation);credits 是服务端权威计费口径
        skipTypes: Array.isArray(data.skipTypes) ? data.skipTypes : undefined,
        variantType: typeof data.variantType === "string" ? data.variantType : undefined,
        // 交付命名品名:漏这一跳=生成侧永远拿不到(pickConfirmed 只挑已有键)
        productNoun: typeof data.productNoun === "string" ? data.productNoun : undefined,
        credits: typeof data.credits === "number" ? data.credits : undefined,
      };
    },
    [canvasId]
  );

  // 真出电商套图(确认后;requireConfirm 现策略一律为真,免门分支仅后端显式放行才走):流式生成 + 逐张落画布 + 收尾落库。抛错交外层 catch。
  const runEcommerceSet = useCallback(
    async (
      skill: SelectedCanvasSkill,
      referenceUrl: string | undefined,
      userText: string | undefined,
      ctx: {
        assistantId: string;
        assistantMessage: CanvasChatPanelMessage;
        conversationId: string;
        signal: AbortSignal;
        /** 确认门回显过的印字数据;门→载荷唯一走 toConfirmedPrint,类型用共享的 ConfirmedGateData
         *  (含 photoRoles,新增门键在这里自动带上,不再各手写一份 optional 表漏了不报错)。 */
        confirmed?: ConfirmedGateData;
        /** P2 门里累计的补充照片,原样提交(分配规则由服务端 planAmazonSet 定) */
        detailUrls?: string[];
      }
      // 返回成功/总张数:调用方据此判「全成才清引用」(部分失败要留产品图补跑);全败仍走 throw。
    ): Promise<{ succeeded: number; total: number }> => {
      const { assistantId, assistantMessage, conversationId, signal, confirmed, detailUrls } = ctx;
      patchMessage(assistantId, { content: `🛍️ 正在生成「${skill.title}」整套图...` });
      // 印字数据随 overrides 回传:用户在方案里核对过的那份原样送回,服务端不再自行推断。
      // ⭐ confirmed_print 这个键**必须无条件带上**(哪怕两个数组都是空的):
      // 服务端靠"键在不在"判断确认门跑没跑过。空数组 = 门里没给用户看任何字 → 一个字都不印;
      // 键缺失才会被当成直连调用。少发这个键正是对抗审查踩出来的编造洞。
      const overrides = {
        // ⭐ 门→载荷**唯一**走 toConfirmedPrint(与 route 预览共用一处):卖点/说明/参数/功能/场景/
        // 适用场合/品类/照片角色全在那一处映射,少接一个键 tsc 当场报(_gateReachesPayload)。
        // confirmed_print 这个外层键无条件带上(哪怕全空):服务端靠它在不在判确认门跑没跑过——
        // 空载荷=门里没回显=一个字不印;键缺失才当直连。这正是对抗审查踩出来的编造洞。
        confirmed_print: toConfirmedPrint(confirmed ?? {}),
      };
      // authFetch 带 Bearer:同上,登录墙 + 画布写归属门,且这一发真扣积分
      const response = await authFetch(`/api/skills/${skill.id}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // 画面风格/品牌跟着这一发走:先前只有 agent 那条路带,技能卡整套图九张一张不带,
        // 而 chip 还在说「本画布出图都按它来」。组装挪进 skill-utils 的纯函数,好让它可测
        // ——这个组件没有 jsdom 渲染不了,不拎出来就没有任何测试拦得住"又把 lookId 漏发"。
        body: JSON.stringify(
          buildEcommerceSetPayload({
            canvasId,
            productImageUrl: referenceUrl,
            detailImageUrls: detailUrls ?? [],
            userText,
            model: pinnedImageModel,
            overrides,
            lookId,
            brandOff,
          })
        ),
        signal,
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "电商套图请求失败");
      }
      let setTotal = 0;
      let setSucceeded = 0;
      let setWarnings: string[] = [];
      let setDelivered: { name: string; width: number; height: number }[] = [];
      // vision 品类判定(garment/product/appliance):UGC 完成消息按它选上身/使用场景话术
      let setMode: string | undefined;
      const pushStep = (step: string, detail: string) => {
        const stepMessage: CanvasChatPanelMessage = {
          id: nextMessageId("step"),
          role: "assistant",
          kind: "step",
          step,
          content: detail,
          createdAt: new Date().toISOString(),
        };
        setMessages((current) => {
          const index = current.findIndex((item) => item.id === assistantId);
          if (index < 0) return [...current, stepMessage];
          return [...current.slice(0, index), stepMessage, ...current.slice(index)];
        });
      };
      await readChatStream(response, (event, data) => {
        if (event === "start" && typeof data.total === "number") {
          setTotal = data.total;
          patchMessage(assistantId, { content: `🛍️ 正在生成「${skill.title}」整套图(共 ${setTotal} 张)...` });
        }
        if (event === "step" && typeof data.step === "string") {
          pushStep(data.step, typeof data.detail === "string" ? data.detail : "");
        }
        if (event === "image") {
          if (data.element && typeof data.element === "object") {
            sawAssetRef.current = true;
            placeElement?.(data.element as Parameters<ChatPlaceElement>[0]);
            setSucceeded += 1;
          }
          const done = typeof data.done === "number" ? data.done : 0;
          const total = typeof data.total === "number" ? data.total : setTotal;
          patchMessage(assistantId, { content: `🛍️ 电商套图生成中 ${done}/${total || "?"},已成功 ${setSucceeded} 张...` });
        }
        if (event === "done") {
          if (typeof data.succeeded === "number") setSucceeded = data.succeeded;
          if (typeof data.total === "number") setTotal = data.total;
          if (Array.isArray(data.warnings)) setWarnings = data.warnings.map(String);
          if (typeof (data as { mode?: unknown }).mode === "string") setMode = (data as { mode: string }).mode;
          if (Array.isArray(data.delivered)) {
            setDelivered = (data.delivered as unknown[])
              .map((d) => d as { name?: unknown; width?: unknown; height?: unknown })
              .filter((d) => typeof d.name === "string")
              .map((d) => ({
                name: String(d.name),
                width: typeof d.width === "number" ? d.width : 0,
                height: typeof d.height === "number" ? d.height : 0,
              }));
          }
        }
        if (event === "error") {
          throw new Error(typeof data.error === "string" ? data.error : "电商套图生成失败");
        }
      });
      if (setSucceeded === 0) {
        // warnings[0] 现在是免责口径句(不是失败原因)——挑真正的失败行,免得把免责句当报错抛(终审 F2)
        const failLine = setWarnings.find((w) => w.includes("生成失败"));
        throw new Error(failLine || "电商套图全部生成失败,请稍后重试");
      }
      // 完成消息=统一交付清单,格式器是纯函数(ecommerce-plan-text)带测试——终审 F1:上一版格式
      // 写在本文件里被批量替换静默漏接,故收敛为单行调用,面板不再自己拼格式
      const finalText = formatEcommerceSetFinalText({
        skillId: skill.id,
        skillTitle: skill.title,
        succeeded: setSucceeded,
        total: setTotal,
        delivered: setDelivered,
        warnings: setWarnings,
        mode: setMode,
        // 「参考图双重锁定」只有本次真挂了参考图才许说(runEcommerceSet 的实参,非全局状态)
        hasReference: Boolean(referenceUrl),
      });
      patchMessage(assistantId, { content: finalText, status: undefined });
      await saveCanvasMessage(canvasId, { ...assistantMessage, content: finalText, status: undefined }, conversationId).catch(() => {});
      return { succeeded: setSucceeded, total: setTotal };
    },
    // brandOff/lookId 必须进依赖:漏了就闭包住首渲染那一刻的值(通常是 null),
    // 表现正好是「选了风格却没生效」—— 与本次要修的 bug 一模一样,只是换了个成因。
    [canvasId, patchMessage, pinnedImageModel, placeElement, brandOff, lookId]
  );

  const sendMessage = useCallback(
    async (
      prompt: string,
      opts?: { skill?: SelectedCanvasSkill | null; displayText?: string; creativeRef?: CreativeRefMeta }
    ) => {
      // 发送互斥用 ref 同步判定:state 闭包在同一帧内连点(如快速双击确认按钮)会读到旧值而穿透。
      // engine 技能允许空输入(指令由技能自带,用户输入只是补充)
      if ((!prompt && !opts?.skill?.engine) || sendingRef.current || loadingHistory || historyFailed) return;

      const activeSkill = opts?.skill ?? null;
      setPendingPlan(null);
      setShowSkills(false);
      setError(null);
      sendingRef.current = true;
      sawAssetRef.current = false;
      setSending(true);
      const abortController = new AbortController();
      abortRef.current = abortController;

      // 编号标记联动:手动挂的参考图优先;否则标记1的图自动作参考图,全部标记以名册块附进真实指令
      const marks = markedImages ?? [];
      // 三级优先级,与 portraitRef / 自动命名共用 resolveReference:手动挂的 > 本轮刚上传的 >
      // 画布上编号最小的;lastUploaded 仅当其标记仍在册才算数(删掉刚传的参考图后不再引用幽灵图,P1)。
      const resolvedRef = resolveReference(assetContext, lastUploaded, markedImages);
      const ref =
        resolvedRef && assetContext?.kind === "video" && resolvedRef.url === assetContext.url
          ? assetContext.posterUrl
            ? { url: assetContext.posterUrl, label: resolvedRef.label }
            : null
          : resolvedRef;
      const referenceUrl = ref?.url;
      // 名册块里那句「标记N 已作为参考图附上」必须指向**真正被附上的那张**:
      // 按 URL 回查,而不是"没有 assetContext 就假定是 markRef"——后者在走 lastUploaded 时会指错图。
      const attachedMark = referenceUrl ? (marks.find((item) => item.url === referenceUrl)?.mark ?? null) : null;
      // 本轮真正要送的参考图集合:主图 + 全部标记,去重后按模型上限封顶。
      // 两档(Agent / 图像直出)共用这一份,口径不许分叉;判据是**去重后的总数**而不是 marks.length
      // (1 张标记 + 1 张 @提及也是两张)。封顶在客户端做:老画布的标记数可能早已超限,
      // 直接发上去会被路由 400——那是整轮对话都发不出去,比少送一张糟得多。
      const referenceUrlList = buildReferenceUrlList(referenceUrl, marks.map((item) => item.url));

      // 引用一次性(2026-09-02 用户定):本轮送出的标记/参考图在这一轮**真正完成**后自动清掉,
      // 不再跟着之后每条消息反复自动引用。「真正完成」有两条本质约束:
      // ① 失败/断流/主动停止/套图部分失败不清——重试/补跑时引用还得在;② 停在确认门
      // (awaitingConfirmation,如镂空重抠的确认轮)不清——确认轮要再发同一 referenceImageUrl。
      // 清除集由各调用点按**该路由实发进模型的 URL 集**传入(对抗审查 F2/F3:referenceUrlList
      // 是超集——视频只发主图、电商只发产品图+细节图,没真送出去的标记要留给下一轮)。
      const marksAtSend = marks.map((item) => ({ id: item.id, url: item.url, mark: item.mark }));
      const clearConsumedReferences = (sentUrls: string[]): number => {
        const sent = new Set(sentUrls);
        let removed = 0;
        for (const item of marksAtSend) {
          if (!sent.has(item.url)) continue;
          // 只摘「现在仍是发送时那枚」的徽标:轮中被用户摘掉、或摘掉又重打新号的不动(对抗审查 F6)
          const live = markedImagesRef.current?.find((m) => m.id === item.id);
          if (live && live.mark === item.mark) {
            onRemoveMarkRef.current?.(item.id);
            removed += 1;
          }
        }
        // 与芯片点 X 同款连清(P1/P2 幽灵图):只摘标记不清同 URL 的参考态,
        // 「参考图 ·」行会回浮出来,之后每次发送仍会引用这张"已消失"的图。
        setAssetContext((cur) => (cur && sent.has(cur.url) ? null : cur));
        setLastUploaded((cur) => (cur && sent.has(cur.url) ? null : cur));
        return removed;
      };

      const userMessage: CanvasChatPanelMessage = {
        id: nextMessageId("user"),
        role: "user",
        content: opts?.displayText || prompt,
        createdAt: new Date().toISOString(),
        status: "sending",
        ...(referenceUrl ? { referenceImageUrl: referenceUrl } : {}),
        // 引用卡片元数据:气泡渲染卡片+补充话;content 仍是完整文本(含 prompt)供大脑/历史
        ...(opts?.creativeRef ? { creativeRef: opts.creativeRef } : {}),
      };
      const assistantId = nextMessageId("assistant");
      const assistantMessage: CanvasChatPanelMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
        status: "streaming",
      };

      setMessages((current) => [...current, userMessage, assistantMessage]);

      let assistantText = "";
      let finalAssistantText = "";
      // user 消息是否已被任何一方(前端或 agent 服务端)落库;失败路径据此补存,防止刷新后提问丢失
      let userPersisted = false;
      // 本轮落库的目标绘画;还没有就先懒建,建失败则本轮不落库(不造游离在列表外的隐式对话)
      let conversationId = activeConversationId ?? undefined;

      try {
        if (!conversationId) {
          const created = await createConversation();
          conversationId = created.id;
          convMutationSeqRef.current += 1; // 名单变了:在飞的列表快照从此作废
          userPickedConvRef.current = true;
          setConversations((current) => [...current, created]);
          setActiveConversationId(created.id);
          // 新绘画服务端只有本轮消息,标记已加载防 effect 拉空清掉乐观气泡
          setHistoryKey(`${canvasId}:${created.id}`);
          setHistoryProvenance(`${canvasId}:${created.id}`); // 服务端确认的新绘画,本轮消息可写穿
        }

        // 自动命名:项目/对话还挂着占位名时,后端用本轮素材起名(幂等、失败静默,不碰发送主流程)。
        // ⭐素材是 brief 不是某一条消息:技能空发时用户一个字没打,身份全在「用了哪个技能 + 挂了哪张图」
        // 里;等他打出第一个字时那个字通常是「确认」——按"第一条消息"取材就会把项目命名成「确认」。
        // 放在懒建绘画之后:对话名要跟着一起起,得先有 conversationId。
        maybeAutoNameProject(projectId, {
          // 创意库引用发送取补充话,不取模板 prompt 墙(那是模板不是用户的需求)
          message: opts?.creativeRef ? (opts.creativeRef.displayText ?? "") : prompt,
          // 创意库引用不带技能,但卡片标题(「夏日清凉场景」)就是这一轮的"操作";
          // 不传它的话"应用一条灵感、不打字直接发"这条路整个没有命名素材
          skillTitle: activeSkill?.title ?? opts?.creativeRef?.title,
          // 与 referenceUrl 同一次 resolveReference 结果,label 与 url 恒指同一张图、不会各自漂移。
          referenceName: ref?.label,
          referenceUrl,
          canvasId,
          conversationId,
        }, {
          onConversationRenamed: ({ conversationId: renamedId, title }) => {
            setConversations((current) =>
              current.map((item) => (item.id === renamedId ? { ...item, title } : item))
            );
          },
        });

        // 分流:电商技能走确定性套图;两步门技能永远走 agent(图像模式也压不过);图像模式其余消息直出图
        const route = resolveComposerRoute(mode, activeSkill, Boolean(generateImage), Boolean(generateVideo));

        // 电商套图确认门:选套图先出方案登记(pendingEcommerce),用户打字回「确认」才真出图,避免默认套图直接烧一整套。
        // 只有"裸消息"(本轮没选新技能)才算在途门的确认/补充;选了新技能一律重开,防在途门里误吞新意图。
        const pendingEc = pendingEcommerce;
        const ecGateActive = Boolean(pendingEc) && !activeSkill;
        const ecommerceConfirm = ecGateActive && isEcommerceConfirm(prompt);

        // ① 在途待确认(裸消息)+ 对话模式 + 非确认 → 当作补充需求,累计并重列方案,继续待确认。
        //    image 直出模式的裸消息不吞:放它落到下面直出图(并由兜底清掉套图门,用户已改主意)。
        // dead-since 快出模式(fastout-20260819):pendingEcommerce 不再置位,本分支(在途门补料)不可达;保留代码待清理
        if (ecGateActive && !ecommerceConfirm && pendingEc && mode === "agent") {
          await saveCanvasMessage(canvasId, { ...userMessage, status: undefined }, conversationId);
          userPersisted = true;
          patchMessage(userMessage.id, { status: undefined });
          // 合并+封顶收在纯函数里:新打的那句必须完整活下来(旧写法保前缀丢后缀,
          // 把用户刚照着话术补的功能/参数整段切掉),且这条能被单测钉住
          const mergedText = mergeGateText(pendingEc.userText, prompt);
          // P2:在途门里再发的图当**补充照片**(细节/状态),不顶掉产品主参考图;
          // 门里还没有产品图时,第一张仍按老规矩当产品图
          const isDetailPhoto = Boolean(referenceUrl && pendingEc.referenceUrl && referenceUrl !== pendingEc.referenceUrl);
          const nextDetail = isDetailPhoto
            // 容量单点 DETAIL_POOL_MAX —— 这一行曾是那个数字的**第三份副本**,卡在 5:
            // 商家发满 6 张,这里默默丢掉第 6 张,步骤图要的位置 3/4/5 永远缺一个,
            // 于是步骤图在真实路径上根本开不了,而全链路零告警(真机实测,用户自己发现的)。
            ? [...(pendingEc.detailUrls ?? []), referenceUrl as string].slice(0, DETAIL_POOL_MAX)
            : (pendingEc.detailUrls ?? []);
          const nextRef = pendingEc.referenceUrl ?? referenceUrl;
          const plan = await buildEcommercePlanText(pendingEc.skill, nextRef, mergedText, nextDetail, abortController.signal);
          // 印字数据以最新一轮回显为准:用户补了参数,门里存的就得跟着换成他刚看到的那份
          setPendingEcommerce({
            ...pendingEc,
            userText: mergedText,
            referenceUrl: nextRef,
            detailUrls: nextDetail,
            specTable: plan.specTable,
            aiPoints: plan.aiPoints,
            pointDetails: plan.pointDetails,
            category: plan.category,
            pointCandidates: plan.pointCandidates,
            functions: plan.functions,
            functionCandidates: plan.functionCandidates,
            scene: plan.scene,
            audience: plan.audience,
            photoRoles: plan.photoRoles,
          });
          patchMessage(assistantId, { content: plan.text, status: undefined });
          await saveCanvasMessage(canvasId, { ...assistantMessage, content: plan.text, status: undefined }, conversationId).catch(() => {});
          setPendingPlan(CONFIRM_PROMPT);
          return;
        }

        // ⓪ Lovart 直通:brief 原话直发,一次调用回文字+图,没有两步门。
        //    ⚠️ 不拼 activeSkill.prompt —— 那段 prompt 正是两步门的来源(它写着
        //    "用 propose_plan 登记方案…请我回复确认"),拼上去等于把门又请回来。
        //    视频与口播到不了这里:resolveSendRoute 对 mode==="video-gen" 不返回本路由。
        if (route === "lovart-direct") {
          await saveCanvasMessage(canvasId, { ...userMessage, status: undefined }, conversationId);
          userPersisted = true;
          patchMessage(userMessage.id, { status: undefined });
          patchMessage(assistantId, { content: "🎨 正在生成…" });

          const response = await authFetch(`/api/canvas/${canvasId}/lovart`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              // 点技能卡时用户常一个字没打(指令在技能自带的 prompt 里)。
              // buildDirectBrief 取 用户原话 > 不带两步门的 skill prompt > title+guide,
              // 三者都空才真的没内容 —— 直接发 prompt 会得到"缺少内容"(2026-08-18 真机踩到)。
              message: buildDirectBrief(activeSkill, prompt),
              ...(referenceUrlList.length ? { referenceImageUrls: referenceUrlList } : {}),
            }),
            signal: abortController.signal,
          });
          const data = (await response.json().catch(() => ({}))) as {
            texts?: string[];
            elements?: unknown[];
            error?: string;
          };

          if (!response.ok) {
            // 失败也把 Lovart 的文字显出来:它常在文字里说缺什么信息,比一句"失败"有用
            const detail = (data.texts ?? []).filter(Boolean).join("\n\n");
            const rawError = data.error || "Lovart 生成失败";
            const shortage = isUserCreditShortage(rawError);
            const shownError = creditShortageText(rawError);
            const content = `${shortage ? "**余额不足**" : "**生成失败**"}\n\n${shownError}${!shortage && detail ? `\n\n${detail}` : ""}`;
            setError(shownError);
            patchMessage(assistantId, { content, status: "error" });
            await saveCanvasMessage(canvasId, { ...assistantMessage, content, status: undefined }, conversationId).catch(() => {});
            return;
          }

          for (const element of data.elements ?? []) {
            placeElement?.(element as Parameters<ChatPlaceElement>[0]);
          }

          finalAssistantText = (data.texts ?? []).filter(Boolean).join("\n\n") || "✅ 已生成并放入画布。";
          // 真落了图才算「生成完成」:elements 为空的纯文字反问轮(如"想要什么风格?")不清,
          // 否则用户答完风格那轮参考图已丢(对抗审查:回答完成≠生成完成)。实发=referenceUrlList 全量。
          if ((data.elements ?? []).length) clearConsumedReferences(referenceUrlList);
          patchMessage(assistantId, { content: finalAssistantText, status: undefined });
          // 图已真实落画布,历史落库失败不能把成功消息翻成错误态
          await saveCanvasMessage(canvasId, { ...assistantMessage, content: finalAssistantText, status: undefined }, conversationId).catch(() => {});
          return;
        }

        // ② 快出模式(2026-08-19 用户拍板,对齐竞品):选套图 → 静默算方案(vision 编造合理数据)
        //    → 一句**非阻塞**提示(张数+积分,心里有数)→ 直接生成。不再设确认门/作业墙;
        //    方案数据(含编造值/适用性/变体)原样走 pickConfirmed → toConfirmedPrint 漏斗,gate==generation。
        if (route === "ecommerce-set" && activeSkill && !ecommerceConfirm) {
          await saveCanvasMessage(canvasId, { ...userMessage, status: undefined }, conversationId);
          userPersisted = true;
          patchMessage(userMessage.id, { status: undefined });
          const plan = await buildEcommercePlanText(activeSkill, referenceUrl, prompt || undefined, [], abortController.signal);
          // credits 是服务端权威计费口径(planItems×单价);前端绝不自己乘单价——单价改了这里会撒谎。
          // 文案用技能名:本分支是全部 ecommerce 技能共用的(UGC/造型师也走这),写死「亚马逊」会指鹿为马。
          patchMessage(assistantId, {
            content: `🛍️ 已收到产品图。正在生成 ${plan.total} 张「${activeSkill.title}」${typeof plan.credits === "number" ? `(约 ${plan.credits} 积分)` : ""}…`,
          });
          const ecSet = await runEcommerceSet(activeSkill, referenceUrl, prompt || undefined, {
            assistantId,
            assistantMessage,
            conversationId,
            signal: abortController.signal,
            confirmed: pickConfirmed(plan),
            detailUrls: [],
          });
          // 全成才清:部分失败(如 9 张成 6 张)用户下一句常是"补上失败的",产品图得留着(对抗审查发现 3)。
          // 实发=产品主图一张(本分支 detailUrls 恒空),其余标记没进模型、留给下一轮(F2)。
          if (ecSet.succeeded >= ecSet.total) clearConsumedReferences(referenceUrl ? [referenceUrl] : []);
          return;
        }

        // ③ 确认 → 用登记的方案真出套图。参考图当前优先(看方案后才挂图也算数),回落到方案登记时的图。
        // dead-since 快出模式(fastout-20260819):pendingEcommerce 不再置位,本分支不可达;保留代码待清理
        if (ecommerceConfirm && pendingEc) {
          setPendingEcommerce(null);
          await saveCanvasMessage(canvasId, { ...userMessage, status: undefined }, conversationId);
          userPersisted = true;
          patchMessage(userMessage.id, { status: undefined });
          const ecSetConfirm = await runEcommerceSet(pendingEc.skill, referenceUrl ?? pendingEc.referenceUrl, pendingEc.userText, {
            assistantId,
            assistantMessage,
            conversationId,
            signal: abortController.signal,
            confirmed: pickConfirmed(pendingEc),
            detailUrls: pendingEc.detailUrls,
          });
          // 同上:全成才清;实发=真送出的产品图(当前优先,回落方案登记那张)+ 门内累计的细节图
          if (ecSetConfirm.succeeded >= ecSetConfirm.total) {
            const ecRef = referenceUrl ?? pendingEc.referenceUrl;
            clearConsumedReferences([...(ecRef ? [ecRef] : []), ...(pendingEc.detailUrls ?? [])]);
          }
          return;
        }

        // 走到这里=普通消息或选了非套图技能;清掉可能残留的套图确认门(用户已改主意)
        if (pendingEc) setPendingEcommerce(null);

        // 视频档位直出:一句话 → 服务端扩写+硬化 → 提交。提交即回执,出片在后台,composer 不被 1-3 分钟卡住
        if (route === "video-gen" && generateVideo) {
          await saveCanvasMessage(canvasId, { ...userMessage, status: undefined }, conversationId).catch(() => {});
          userPersisted = true;
          patchMessage(userMessage.id, { status: undefined });
          patchMessage(assistantId, { content: "🎬 正在提交视频任务..." });
          const outcome = await generateVideo({
            prompt,
            referenceImageUrl: referenceUrl,
            videoModel: pinnedVideoModel,
            // 后台轮询回吐:气泡就地更新终态,不阻塞发送
            onUpdate: ({ text }) => patchMessage(assistantId, { content: text, status: undefined }),
          });

          if (!outcome.ok) {
            const rawMessage = outcome.error || "视频任务提交失败";
            const shortage = isUserCreditShortage(rawMessage);
            const message = creditShortageText(rawMessage);
            const content = `${shortage ? "**余额不足**" : "**提交失败**"}\n\n${message}`;
            setError(message);
            patchMessage(assistantId, { content, status: "error" });
            await saveCanvasMessage(canvasId, { ...assistantMessage, content, status: undefined }, conversationId).catch(() => {});
            return;
          }

          // 扩写结果作 step 气泡:让用户看得见 AI 把那句话理解成了什么,下次能自己照着写。
          // 降级时服务端不回传(那只是用户原话),这里自然不显示
          if (outcome.expandedPrompt) {
            const stepMessage: CanvasChatPanelMessage = {
              id: nextMessageId("step"),
              role: "assistant",
              kind: "step",
              step: "🎬 已补齐镜头脚本",
              content: outcome.expandedPrompt,
              createdAt: new Date().toISOString(),
            };
            setMessages((current) => {
              const index = current.findIndex((item) => item.id === assistantId);
              if (index < 0) return [...current, stepMessage];
              return [...current.slice(0, index), stepMessage, ...current.slice(index)];
            });
          }

          // 花钱参数被自动改过就逐条摊开(人脸改道/族内对齐/时长钳制),不静默
          const noteText = outcome.notes?.length ? `\n\n${outcome.notes.map((n) => `· ${n}`).join("\n")}` : "";
          finalAssistantText = `🎬 视频任务已提交，约 1-3 分钟出片，期间画布照常可用。完成后会自动加入画布。${noteText}`;
          // 参考图在提交时刻已被任务消费(后台出片不再读它);实发只有主图一张作首帧,
          // 其余标记没进任务、留给下一轮(对抗审查 F3)。
          clearConsumedReferences(referenceUrl ? [referenceUrl] : []);
          patchMessage(assistantId, { content: finalAssistantText, status: undefined });
          await saveCanvasMessage(
            canvasId,
            { ...assistantMessage, content: finalAssistantText, status: undefined },
            conversationId
          ).catch(() => {});
          return;
        }

        if (route === "generate-image" && generateImage) {
          await saveCanvasMessage(canvasId, { ...userMessage, status: undefined }, conversationId);
          userPersisted = true;
          patchMessage(userMessage.id, { status: undefined });
          patchMessage(assistantId, { content: "🎨 正在生成图片并放入画布..." });
          const payload = {
            ...buildChatGeneratePayload(prompt, referenceUrl),
            // 多张全带上(融合通道),单张走常规 i2i。与 Agent 档共用同一份 referenceUrlList:
            // 两档送出的图集/张数/顺序必须一致,否则同一界面状态切个档结果就变了。
            ...(referenceUrlList.length > 1 ? { referenceImageUrls: referenceUrlList } : {}),
            imageModel: pinnedImageModel,
          };
          const outcome = await generateImage(payload);

          if (!outcome.ok) {
            const rawMessage = outcome.error || "图片生成失败";
            const shortage = isUserCreditShortage(rawMessage);
            const message = creditShortageText(rawMessage);
            const content = `${shortage ? "**余额不足**" : "**生成失败**"}\n\n${message}`;
            setError(message);
            patchMessage(assistantId, { content, status: "error" });
            await saveCanvasMessage(canvasId, { ...assistantMessage, content, status: undefined }, conversationId).catch(() => {});
            return;
          }

          finalAssistantText = payload.referenceImageUrl
            ? "✅ 已按参考图生成图片并放到画布中央(以图生图)。图已选中,可直接拖动,刷新后仍在。"
            : "✅ 已生成图片并放到画布中央。图已选中,可直接拖动,刷新后仍在。";
          // 直出图无确认门,成功即已落画布;融合通道实发整份 referenceUrlList,单图时列表=主图
          clearConsumedReferences(referenceUrlList);
          patchMessage(assistantId, { content: finalAssistantText, status: undefined });
          // 图已真实落画布,历史落库失败不能把成功消息翻成错误态
          await saveCanvasMessage(canvasId, { ...assistantMessage, content: finalAssistantText, status: undefined }, conversationId).catch(() => {});
          return;
        }

        // 画布 agent:user/step/正文历史由服务端权威落库,前端只消费 SSE 渲染。
        // 两步门技能的指令由技能自带,用户输入拼作补充——用户界面上只看到自己说的话
        // 确认按钮是控制信号:不拼画布标记块,master 规则层才能零成本精确直判(参考图照常走 referenceImageUrl)
        const agentMessage =
          (activeSkill?.engine && activeSkill.prompt
            ? `${activeSkill.prompt}${prompt ? `\n\n用户补充：${prompt}` : ""}`
            : prompt) + (prompt === CONFIRM_PROMPT ? "" : marksPromptBlock(marks, attachedMark));
        // 爆款复刻:标记图按标记号序作为拆解帧随请求带上(仅本技能,封顶张数,服务端一次多图 vision 拆结构)
        const viralFrames = viralFrameUrlsForSend(activeSkill, marks);
        // authFetch 带 Bearer:服务端按请求者租户注入企业资料库(3c);未登录照常裸聊,只是不喂资料
        const response = await authFetch(`/api/canvas/${canvasId}/agent`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: agentMessage,
            referenceImageUrl: referenceUrl,
            // 多参考图:Agent 档此前只发单数,第 2..N 张只以文件名进名册文本、根本没进模型。
            // 与图像直出档共用 referenceUrlList(已含主图、已去重、已封顶),但**不是**从这里选 URL ——
            // 服务端把它当系统注入,大脑无从置喙(见 run-turn 的参考图一致性铁律)。
            ...(referenceUrlList.length > 1 ? { referenceImageUrls: referenceUrlList } : {}),
            ...(viralFrames ? { viralFrameUrls: viralFrames } : {}),
            // 本轮附件:直读这些资料(服务端按租户收窄 + sanitizePinnedIds 钳制,不信 id 自身)
            ...(attachedDocsRef.current.length
              ? { pinnedMaterialIds: attachedDocsRef.current.map((d) => d.id) }
              : {}),
            ...(opts?.creativeRef ? { creativeRef: opts.creativeRef } : {}),
            imageModel: pinnedImageModel,
            videoModel: pinnedVideoModel,
            reasoningEffort,
            conversationId,
            ...(brandOff ? { brandOff: true } : {}),
            // 只在真选了才发:服务端 findLook(null) 本就返回 null,但少发一个字段
            // 也少一条"空串算不算选了"的歧义
            ...(lookId ? { lookId } : {}),
          }),
          signal: abortController.signal,
        });

        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error || "AI 对话请求失败");
        }
        // 路由在建流前已把 user 落库,200 即代表服务端已存
        userPersisted = true;
        patchMessage(userMessage.id, { status: undefined });

        let awaitingConfirmation = false;
        let planRegisteredThisTurn = false;
        let planExecutedThisTurn = false;
        await readChatStream(response, (event, data) => {
          if (event === "step" && typeof data.step === "string") {
            if (data.step === PLAN_REGISTERED_STEP) planRegisteredThisTurn = true;
            if (data.step === PLAN_EXECUTED_STEP) planExecutedThisTurn = true;
            const stepMessage: CanvasChatPanelMessage = {
              id: nextMessageId("step"),
              role: "assistant",
              kind: "step",
              step: data.step,
              content: typeof data.detail === "string" ? data.detail : "",
              createdAt: new Date().toISOString(),
            };
            // 步骤插在正文占位气泡之前,保持"思考在上、回复在下"
            setMessages((current) => {
              const index = current.findIndex((item) => item.id === assistantId);
              if (index < 0) return [...current, stepMessage];
              return [...current.slice(0, index), stepMessage, ...current.slice(index)];
            });
          }
          if (event === "text" && typeof data.content === "string") {
            assistantText += data.content;
            patchMessage(assistantId, { content: assistantText });
          }
          if (event === "asset" && data.element && typeof data.element === "object") {
            sawAssetRef.current = true;
            placeElement?.(data.element as Parameters<ChatPlaceElement>[0]);
          }
          if (event === "done") {
            awaitingConfirmation = Boolean((data as { awaitingConfirmation?: unknown }).awaitingConfirmation);
          }
          if (event === "error") {
            throw new Error(typeof data.error === "string" ? data.error : "AI 对话失败");
          }
        });

        if (shouldOfferPlanConfirmation({
          awaitingConfirmation,
          planRegisteredThisTurn,
          planExecutedThisTurn,
          assistantText,
          confirmationTurn: isPlanConfirmationMessage(prompt),
        })) {
          setPendingPlan(confirmPromptForPlanText(assistantText));
        }
        // 「真正完成」= 没停在确认门 + 本轮真落了图(sawAssetRef)。缺一不清:
        // · 确认轮(用户回「确认」)还要再发同一批引用,提议可连环(如镂空重抠再提议),清除恒等最后一轮;
        // · 工具级失败(积分不足/抠图失败等服务端返回失败对象、SSE 正常 done)和纯文本问答轮都没出图,
        //   清了会让"再试一次/把它改成…"丢参考图退化 t2i(对抗审查发现 1/2)。
        const removedMarks =
          !awaitingConfirmation && sawAssetRef.current
            ? clearConsumedReferences([...referenceUrlList, ...(viralFrames ?? [])])
            : 0;

        finalAssistantText = assistantText.trim() || fallbackAssistantText(prompt);
        if (isUserCreditShortage(finalAssistantText)) {
          setError("余额不足，请充值后再试");
        }
        if (removedMarks > 0) {
          // 一次性语义的代价是「继续修改这张图」要重新指图;摘除当轮就地告知,免得用户找不到 chip 去哪了。
          // 仅本地气泡显示(agent 正文由服务端权威落库,不回写)。
          finalAssistantText += "\n\n引用的标记已自动移除。要继续修改这张图,可在画布上重新点选标记,或输入 @ 引用画布图片。";
        }
        patchMessage(assistantId, { content: finalAssistantText, status: undefined });
      } catch (err) {
        if (abortController.signal.aborted || (err instanceof Error && err.name === "AbortError")) {
          // 用户主动停止:已流式的正文保留 + 停止标记,不当出错处理(不弹 setError、不标红气泡)
          const stopped = (assistantText.trim() ? `${assistantText.trim()}\n\n` : "") + "⏹ 已停止生成";
          patchMessage(userMessage.id, { status: conversationId ? undefined : "error" });
          patchMessage(assistantId, { content: stopped, status: undefined });
          if (conversationId && !userPersisted) {
            await saveCanvasMessage(canvasId, { ...userMessage, status: undefined }, conversationId).catch(() => {});
          }
          return;
        }
        // 流断 ≠ 生成失败:POST 已成(服务端已接单)后传输层断开(公网抖动/部署重启),
        // 服务端会把这轮照常跑完、成品落库,画布收编会自动接回——不能报「对话出错」
        // 误导用户重跑、双花积分(2026-07-20 断流事故)。判别:服务端主动报错走
        // event:error(throw Error);传输层断按 fetch 规范是 TypeError(流中 read 同)。
        const transportBroken =
          userPersisted && (err instanceof TypeError || (err instanceof DOMException && err.name !== "AbortError"));
        if (transportBroken) {
          // 唤醒画布收编宽限期:服务端还在继续生成的批次逐张自动回画布,不用刷新
          window.dispatchEvent(new CustomEvent("moyag:canvas-reconcile"));
          const partial = assistantText.trim();
          // 只有本轮确实在出图(见过 asset/image 事件)才承诺「图片会自动回来」;
          // 纯文本轮次断流用中性文案,不许诺一张不存在的图
          const notice = sawAssetRef.current
            ? "⚠️ **连接中断,生成仍在继续**\n\n刚才与服务器的连接断开了,但已提交的生成会在后台照常完成,做好的图片会自动出现在画布上(稍等片刻,或刷新画布查看)。请不要重发同一请求,以免重复扣积分。"
            : "⚠️ **连接中断**\n\n刚才与服务器的连接断开了,这一轮的回复没有收完。已提交的请求可能仍在后台继续处理;若这一轮在生成图片,完成后会自动回到画布(稍等片刻或刷新画布查看)。请勿立即重发,以免重复扣积分。";
          const content = (partial ? `${partial}\n\n` : "") + notice;
          patchMessage(userMessage.id, { status: conversationId ? undefined : "error" });
          patchMessage(assistantId, { content, status: undefined });
          if (conversationId) {
            await saveCanvasMessage(canvasId, { ...assistantMessage, content, status: undefined }, conversationId).catch(() => {});
          }
          return;
        }
        const rawMessage = err instanceof Error ? err.message : "AI 对话失败";
        const shortage = isUserCreditShortage(rawMessage);
        const message = creditShortageText(rawMessage);
        const content = shortage ? `**余额不足**\n\n${message}` : `**对话出错**\n\n${message}`;
        setError(message);
        // 懒建绘画失败时消息哪都没存,user 气泡要如实标错,别装作已发出
        patchMessage(userMessage.id, { status: conversationId ? undefined : "error" });
        patchMessage(assistantId, { content, status: "error" });
        if (conversationId) {
          if (!userPersisted) {
            await saveCanvasMessage(canvasId, { ...userMessage, status: undefined }, conversationId).catch(() => {});
          }
          await saveCanvasMessage(canvasId, { ...assistantMessage, content, status: undefined }, conversationId).catch(() => {});
        }
      } finally {
        sendingRef.current = false;
        setSending(false);
        abortRef.current = null;
        // 回合收尾(成功/出错/用户停止都算):唤画布视频收编立即扫一轮——本轮若提交了
        // 口播/视频任务,占位块秒级上画布,不用等 20s 复查或回焦。事件无监听者时是空操作。
        window.dispatchEvent(new CustomEvent("moyag:video-reconcile"));
      }
    },
    // ⚠️brandOff/lookId 本函数第 1258/1261 行**读了**,必须进依赖:少了它们,用户挑完风格
    // 直接发,闭包里还是上一次渲染的值(通常是 null)—— 表现就是「选了风格却没生效」。
    // 本仓 eslint 关了 react-hooks/exhaustive-deps,没有工具会提醒,只能自己盯。
    // 别指望 runEcommerceSet 的依赖变化顺带把它带出来:那是**间接**的,谁删一行就断。
    [activeConversationId, assetContext, brandOff, buildEcommercePlanText, canvasId, createConversation, generateImage, generateVideo, historyFailed, lastUploaded, loadingHistory, lookId, markedImages, mode, patchMessage, pendingEcommerce, pinnedImageModel, pinnedVideoModel, placeElement, projectId, reasoningEffort, runEcommerceSet]
  );

  // 档位菜单点外面就关:菜单浮在 composer 上方,不关会挡住输入区
  useEffect(() => {
    if (!modeMenuOpen) return;
    const onDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-chat-mode-menu]") || target?.closest("[data-chat-mode]")) return;
      setModeMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [modeMenuOpen]);

  useEffect(() => {
    if (!reasoningMenuOpen) return;
    const onDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-chat-reasoning-menu]") || target?.closest("[data-chat-reasoning]")) return;
      setReasoningMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [reasoningMenuOpen]);

  const handleStop = useCallback(() => {
    // 中止 SSE fetch → reader 抛错被 sendMessage 的 catch 当"用户停止"处理
    abortRef.current?.abort();
  }, []);

  // 首页对话框直达(2026-07-19 晚起;2026-08-13 改为三选一分流中的画布那一支):
  // 寄存的那句话作为首条消息自动发出,触发方案→确认→出全套。
  // 取即清 + TTL + dest 归属都在 workspace-handoff 里;历史加载落定后才发,
  // sendMessage 自带 sendingRef 互斥防双发。
  // 只在"全新空画布"(首页直建路径的形态)消费;进的是已有绘画的画布则**消费并作废**——
  // 防 TTL 窗口内(如放弃登录后)手动打开旧项目被自动灌入无关 brief。
  useEffect(() => {
    const handoff = nextCanvasSeed({ loadingHistory, conversationCount: conversations.length });
    if (handoff) void sendMessage(handoff);
  }, [conversations.length, loadingHistory, sendMessage]);

  const handleSend = useCallback(() => {
    const note = input.trim();
    const ref = appliedRef;
    // 挂了创意库引用:实发文本 = 完整 prompt + 用户补充(与旧交互"prompt 填入输入框手改后发送"逐字等价,
    // 大脑/确认门/意图分类零语义变化);气泡靠 creativeRef 显示卡片+补充话,不铺 prompt 墙
    const prompt = ref ? (note ? `${ref.prompt}\n\n${note}` : ref.prompt) : note;
    // 守卫要在清空输入框之前:发送中按 Enter 不能把没发出去的输入清掉。
    // engine 技能空输入也可发(指令自带),气泡里显示「使用「技能名」」
    if ((!prompt && !selectedSkill?.engine) || sending || loadingHistory || historyFailed) return;
    setReasoningMenuOpen(false);
    setModeMenuOpen(false);
    setModelPanelOpen(false);
    const activeSkill = selectedSkill;
    setInput("");
    setSelectedSkill(null);
    setAppliedRef(null);
    void sendMessage(prompt, {
      skill: activeSkill,
      displayText: ref ? undefined : prompt || (activeSkill ? `使用「${activeSkill.title}」` : ""),
      creativeRef: ref
        ? {
            kind: ref.kind,
            title: ref.title,
            ...(ref.category ? { category: ref.category } : {}),
            ...(ref.thumbUrl ? { thumbUrl: ref.thumbUrl } : {}),
            ...(note ? { displayText: note } : {}),
          }
        : undefined,
    });
  }, [appliedRef, historyFailed, input, loadingHistory, selectedSkill, sending, sendMessage]);

  return (
    <aside
      ref={asideRef}
      data-canvas-chat-panel
      data-width-customized={panelWidth !== null ? "true" : undefined}
      style={panelInlineStyle}
      // 拖入上传:整个面板是靶区。悬停用 ring(box-shadow,不与 bg-background 抢背景色、零布局位移),
      // 而非绝对定位覆盖层(那要改 aside 的定位上下文、会静默重锚内部弹层)。判据全在 shouldInterceptDrop。
      onDragEnter={handleChatDragOver}
      onDragOver={handleChatDragOver}
      onDrop={handleChatDrop}
      onDragStart={handleChatDragStart}
      onDragEnd={handleChatDragEnd}
      // 不能 overflow-hidden:Skills/@提及弹层要越过面板边界显示;滚动约束已由 messages 区自己承担
      className={`canvas-floating-chrome relative flex h-[320px] min-h-0 w-full shrink-0 flex-col border-t border-border lg:h-full ${CHAT_PANEL_WIDTH_CLASS} lg:border-l lg:border-t-0${dropHover ? " ring-2 ring-inset ring-[#C94E58]" : ""}`}
    >
      {panelWidthBounds.min > 0 ? (
        <div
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
        </div>
      ) : null}
      <div data-conversation-bar className="flex h-10 shrink-0 items-center gap-1.5 border-b border-border px-2">
        <MessagesSquare className="size-3.5 shrink-0 text-muted-foreground" />
        {renaming && activeConversationId ? (
          <input
            data-conversation-rename-input
            autoFocus
            value={renameDraft}
            onChange={(event) => setRenameDraft(event.target.value)}
            onKeyDown={(event) => {
              if (isEnterKey(event)) {
                event.preventDefault();
                void commitRename();
              }
              // Esc 也是输入法关候选词的键,不加守卫会把改了一半的名字丢掉
              if (!isImeCompositionKey(event) && event.key === "Escape") setRenaming(false);
            }}
            onBlur={() => setRenaming(false)}
            maxLength={40}
            placeholder="对话名称,Enter 保存"
            className="h-7 min-w-0 flex-1 rounded-md border border-[#C94E58]/50 bg-background px-1.5 text-xs outline-none placeholder:text-muted-foreground"
          />
        ) : (
          <select
            data-conversation-switcher
            value={activeConversationId ?? ""}
            onChange={(event) => handleSwitchConversation(event.target.value)}
            disabled={sending || loadingConversations || convBusy}
            title="切换对话:一个画布可开多个独立对话,主图/套图各聊各的"
            className="h-7 min-w-0 flex-1 rounded-md border border-border bg-background px-1.5 text-xs text-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            {conversations.length === 0 && <option value="">{loadingConversations ? "正在加载对话…" : conversationListFailed ? "对话列表未加载" : "新对话(发消息自动创建)"}</option>}
            {conversations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        )}
        <button
          data-conversation-new
          type="button"
          onClick={() => void handleNewConversation()}
          disabled={sending || loadingConversations || conversationListFailed || convBusy}
          title="新建对话"
          aria-label="新建对话"
          className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-background text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          {convBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
        </button>
        <button
          data-conversation-rename
          type="button"
          onClick={startRename}
          disabled={!activeConversationId || sending || loadingConversations || convBusy}
          title="重命名当前对话"
          aria-label="重命名当前对话"
          className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-background text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Pencil className="size-3.5" />
        </button>
        <button
          data-conversation-delete
          type="button"
          onClick={() => void handleDeleteConversation()}
          disabled={!activeConversationId || sending || loadingConversations || convBusy}
          title="删除当前对话"
          aria-label="删除当前对话"
          className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-background text-muted-foreground hover:bg-accent hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>

      <div ref={msgsRef} data-canvas-chat-messages className="moyag-scroll-hidden min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {conversationListError && (
          <div role="alert" className="flex flex-col items-center gap-2 py-4 text-xs text-muted-foreground">
            <span>{conversationListError}{!conversationListFailed ? "，当前显示较早加载的记录" : "；尚未确认已有对话，请勿重复新建"}</span>
            <button type="button" onClick={retryConversations} className="rounded-md border border-border px-3 py-1 text-foreground hover:bg-accent">
              重新加载对话列表
            </button>
          </div>
        )}
        {loadingHistory && <ThinkingPill size="sm" label="Loading…" />}
        {!loadingHistory && historyFailed && !conversationListFailed && (
          <div className="flex flex-col items-center gap-2 py-8 text-xs text-muted-foreground">
            <span>对话历史加载失败,可能是网络不稳</span>
            <button
              type="button"
              onClick={retryHistory}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-3 py-1 font-medium text-foreground transition hover:bg-accent"
            >
              <RefreshCw className="size-3.5" /> 重试
            </button>
          </div>
        )}
        {historyStale && (
          <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
            <span>对话历史刷新失败,当前显示的是较早加载的记录</span>
            <button
              type="button"
              onClick={retryHistory}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 font-medium text-foreground transition hover:bg-accent"
            >
              <RefreshCw className="size-3" /> 重新加载
            </button>
          </div>
        )}
        {!loadingHistory && !historyFailed && messages.length === 0 && (
          <SkillsEmptyState
            onPick={handleSkillSelect}
            onShowAll={() => setShowSkills(true)}
            // brandOff 时账本不亮品牌行:开关关着还说"会按品牌来"就是撒谎
            appliedBrandName={!brandOff && appliedBrand ? appliedBrand.name : null}
            canvasImageCount={listCanvasImages?.().length ?? 0}
          />
        )}
        {!historyFailed && groupMessagesIntoRounds(loadingHistory ? (historyPreview ?? []) : messages).map((round, index, rounds) => {
          // 同类等待步(视频生成中)只显示最新一条,不堆流水账
          const steps = collapseWaitSteps(round.steps);
          const processActive = index === rounds.length - 1 && sending;
          return (
          <div key={round.user?.id || `round-${index}`} className="space-y-3">
            {round.user && <MessageRenderer message={round.user} />}
            {steps.length > 0 && <ThinkingProcess
              steps={steps}
              active={processActive}
              footer={processActive &&
                (steps[steps.length - 1]?.step || "").includes("🎬") &&
                (() => {
                  // 实时秒表:从「提交视频生成」步挂载起计时,补足后端 60s 一报的粗粒度。
                  const submit = [...steps].reverse().find((step) => (step.step || "").includes("提交视频生成"));
                  return submit ? (
                    <div className="flex gap-2 px-0.5">
                      <span className="shrink-0 font-medium text-foreground">⏱ 已等待</span>
                      <span className="text-muted-foreground"><LiveElapsed key={submit.id} /></span>
                    </div>
                  ) : null;
                })()}
            />}
            {round.finals.map((message) => {
              const messageIndex = messages.findIndex((item) => item.id === message.id);
              const answeredByHistory =
                messageIndex >= 0 &&
                messages.slice(messageIndex + 1).some((item) => item.role === "user");
              return (
                <MessageRenderer
                  key={message.id}
                  message={message}
                  answered={Boolean(questionAnswers[message.id]) || answeredByHistory}
                  answeredValue={questionAnswers[message.id] ?? null}
                  suppressStreamingPlaceholder={processActive && steps.length > 0}
                  onAnswerSent={(value) => {
                    setQuestionAnswers((current) => (
                      current[message.id] ? current : { ...current, [message.id]: value }
                    ));
                  }}
                  onSend={(t) => sendMessage(t)}
                />
              );
            })}
          </div>
          );
        })}
        {uploading && <ThinkingPill size="sm" label="Uploading…" />}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border px-3 py-2 text-xs text-destructive">
          <span className="min-w-0">{error}</span>
          {isUserCreditShortage(error) && (
            <button
              type="button"
              onClick={openRecharge}
              className="shrink-0 rounded-md border border-destructive/30 bg-background px-2.5 py-1 font-medium text-foreground transition hover:bg-accent"
            >
              去充值
            </button>
          )}
        </div>
      )}

      {dropHover && (
        // 拖入悬停提示:与 error 条同款「shrink-0 普通 flex 子行」,不做绝对定位/覆盖层。忙时切忙态文案,
        // 与松手 toast 同两条常量(悬停允诺 == 松手结果)。
        <div
          data-chat-drop-hint
          className="shrink-0 border-t border-[#C94E58]/40 bg-[#C94E58]/10 px-3 py-2 text-center text-xs font-medium text-[#E87D70]"
        >
          {loadingHistory || uploading
            ? uploading
              ? "上一批还在上传,请稍候再拖入"
              : "对话还在加载,请稍候再拖入"
            : "松开上传:图片作参考图,文档作对话附件"}
        </div>
      )}

      {pendingPlan && !sending && (
        <div
          data-chat-confirm-hint
          className="flex shrink-0 flex-wrap items-center gap-2 border-t border-dashed border-border bg-muted/40 px-3 py-2"
        >
          <span className="min-w-0 flex-1 text-xs text-muted-foreground">方案已就绪</span>
          <button
            data-chat-plan-confirm
            type="button"
            onClick={() => void sendMessage(pendingPlan)}
            disabled={Boolean(input.trim())}
            title={input.trim() ? "输入框有修改内容，请先发送修改" : "按当前方案开始生成"}
            aria-label="按当前方案开始生成"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#C94E58] px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-[#E87D70] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Wand2 className="size-3.5" />
            确认生成
          </button>
        </div>
      )}

      <div className="glass-stage shrink-0 border-t border-border px-1.5 pb-1.5 canvas-floating-chrome">
        {/* 拖柄:上下拖调输入框高度,双击复位;高度记 localStorage(见 handleComposerResizeStart)。 */}
        <div
          data-chat-resize
          role="separator"
          aria-orientation="horizontal"
          aria-label="拖动调整输入框高度,双击复位"
          onPointerDown={handleComposerResizeStart}
          onDoubleClick={resetComposerHeight}
          className="flex h-3 cursor-ns-resize touch-none select-none items-center justify-center"
        >
          <div className="h-1 w-10 rounded-full bg-border transition-colors hover:bg-muted-foreground/40" />
        </div>
        {/* data-chat-composer: the onboarding outline hugs this whole box, not the inner textarea. */}
        <div data-chat-composer className="relative rounded-lg border border-border bg-card shadow-sm">
          {showSkills && (
            <div className="absolute bottom-full left-0 right-0 z-20 mb-2">
              <SkillsPopup onPick={handleSkillSelect} onClose={() => setShowSkills(false)} />
            </div>
          )}
          {lookOpen && (
            // 与 Skills 同一挂点:宽度等于输入框,左右都不可能溢出被裁
            <div className="absolute bottom-full left-0 right-0 z-30 mb-2">
              <LookPanel
                value={lookId}
                onPick={(id) => {
                  pickLook(id);
                  setLookOpen(false);
                }}
                onClose={() => setLookOpen(false)}
              />
            </div>
          )}
          {brandOpen && (
            // 与 Skills / Look 同一挂点:宽度等于输入框,左右都不可能溢出被裁
            <div className="absolute bottom-full left-0 right-0 z-30 mb-2">
              <BrandPanel
                model={brandMenu}
                loading={brands === null && !brandsError}
                error={brandsError}
                disabled={sending}
                onPick={pickBrand}
                onClose={() => setBrandOpen(false)}
              />
            </div>
          )}
          {/* 风格来源行 —— 本轮出图会被什么影响,一行看全。
              **始终渲染**:生产上多数租户没有品牌行,若跟着 appliedBrand 一起藏起来,
              画面风格对他们就等于不存在(Look 目录上线时正是这么白发了一版)。
              品牌注入必须看得见:静默改风格会被当成 bug,而且"能看见"本身就是数据质量的纠错回路。
              双主题恒色用任意值十六进制类绕开 theme-light.css 的翻转表(仓库既有教训)。 */}
          <div className="mx-2 mt-2 flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
              <BrandChip
                applied={appliedBrand ?? null}
                brandOff={brandOff}
                open={brandOpen}
                disabled={sending}
                inactive={!injectionLive}
                onToggle={() => {
                  // 三个浮层互斥:同时开会叠在一起,谁也看不全
                  setShowSkills(false);
                  setLookOpen(false);
                  // 上次拉失败的话,这次展开重来一遍:清掉失败态,上面那个 effect 见 brands 仍为 null 会自动重拉
                  setBrandsError(false);
                  setBrandOpen((v) => !v);
                }}
              />
              <LookChip
                selected={selectedLook}
                open={lookOpen}
                disabled={sending}
                inactive={!injectionLive}
                onToggle={() => {
                  // 三个浮层互斥:同时开会叠在一起,谁也看不全
                  setShowSkills(false);
                  setBrandOpen(false);
                  setLookOpen((v) => !v);
                }}
              />
              {!injectionLive && (
                // 一句话胜过让人去 hover 两个 chip 才发现它们没生效
                <span className="text-[10px] text-[#9ca3af]">本档位不生效 · 切到 Agent</span>
              )}
            </div>
            {mode === "agent" && (
              <div className="relative shrink-0">
                <button
                  data-chat-reasoning={reasoningEffort}
                  type="button"
                  onClick={() => {
                    setReasoningMenuOpen((current) => !current);
                    setModelPanelOpen(false);
                  }}
                  disabled={loadingHistory}
                  title={`Agent 思考强度：${reasoningLabel}`}
                  aria-label="Agent 思考强度"
                  aria-haspopup="menu"
                  aria-expanded={reasoningMenuOpen}
                  className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border bg-background px-2 text-[11px] font-medium text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 ${
                    reasoningEffort !== "none" ? "border-[#C94E58]/50 bg-[#C94E58]/10" : "border-border"
                  }`}
                >
                  <Activity className="size-3" />
                  {reasoningLabel}
                  <ChevronDown className="size-3 opacity-60" />
                </button>
                {reasoningMenuOpen && (
                  <div
                    data-chat-reasoning-menu
                    role="menu"
                    className="absolute bottom-full right-0 z-30 mb-2 w-64 overflow-hidden rounded-lg border border-border bg-background/95 shadow-xl backdrop-blur-xl"
                  >
                    <p className="border-b border-border px-3 py-2 text-[11px] font-medium text-muted-foreground">
                      Agent 思考强度
                    </p>
                    {REASONING_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={reasoningEffort === option.id}
                        data-chat-reasoning-option={option.id}
                        onClick={() => {
                          setReasoningEffort(option.id);
                          setReasoningMenuOpen(false);
                        }}
                        className={`flex w-full items-start gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-accent ${
                          reasoningEffort === option.id ? "bg-[#C94E58]/15" : ""
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-foreground">{option.label}</span>
                          <span className="block text-[11px] text-muted-foreground">{option.hint}</span>
                        </span>
                        {reasoningEffort === option.id && (
                          <span className="mt-0.5 shrink-0 text-[10px] font-medium text-[#C94E58]">当前</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          {markedImages && markedImages.length > 0 && (
            <div data-marked-images className="mx-2 mt-2 flex flex-wrap items-center gap-1">
              {markedImages.map((item) => {
                // 去重后同图不再另起「参考图 ·」行,但仍要让用户看得出**哪张是本轮主参考图**:
                // 用 portraitRef(= resolveReference 的结果,与发送 referenceUrl 同源)命中的那张描蓝环,
                // 三档(手动挂/刚上传/编号最小)都能正确高亮,而不是只认 assetContext 一档。
                const isPrimaryRef = portraitRef?.url === item.url;
                return (
                <span
                  key={item.id}
                  data-marked-chip={item.mark}
                  data-primary-ref={isPrimaryRef ? "1" : undefined}
                  title={isPrimaryRef ? "本轮参考图" : undefined}
                  className={`flex max-w-[150px] items-center gap-1 rounded-full border bg-muted/60 py-0.5 pl-0.5 pr-1 text-[11px] ${isPrimaryRef ? "border-[#C94E58] ring-1 ring-[#C94E58]" : "border-border"}`}
                >
                  <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#C94E58] text-[9px] font-semibold text-white">
                    {item.mark}
                  </span>
                  <img src={item.url} alt="" className="size-5 shrink-0 rounded-full object-cover" />
                  <span className="min-w-0 truncate text-muted-foreground">{item.label}</span>
                  <button
                    type="button"
                    title="移除标记"
                    aria-label={`移除标记${item.mark}`}
                    onClick={() => {
                      // 删标记时把指向同一张图的参考态一并清掉:去重后 assetContext 行可能已隐藏,
                      // 只剩这个标记芯片能删它;不一并清就会"行已去、参考犹在",发送仍引用幽灵图(P1/P2)。
                      if (assetContext?.url === item.url) setAssetContext(null);
                      if (lastUploaded?.url === item.url) setLastUploaded(null);
                      onRemoveMark?.(item.id);
                    }}
                    className="grid size-4 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                </span>
                );
              })}
              <span className="text-[10px] text-muted-foreground">发送时自动引用「标记N」，生成完成后自动移除</span>
            </div>
          )}
          {appliedRef && (
            <div data-chat-creative-ref={appliedRef.kind} className="mx-2 mt-2">
              <CreativeRefCard refMeta={appliedRef} onRemove={() => setAppliedRef(null)} />
            </div>
          )}
          {attachedDocs.length > 0 && (
            <div className="mx-2 mt-2 flex flex-wrap gap-1.5" data-chat-attached-docs={attachedDocs.length}>
              {attachedDocs.map((doc) => (
                <span
                  key={doc.id}
                  data-chat-attached-doc={doc.id}
                  className="inline-flex max-w-full items-center gap-1 rounded-lg border border-border bg-muted/60 px-2 py-1 text-xs text-foreground"
                  title={doc.name}
                >
                  <Paperclip className="size-3 shrink-0 text-muted-foreground" />
                  <span className="truncate">{doc.name}</span>
                  <button
                    type="button"
                    aria-label={`移除附件 ${doc.name}`}
                    className="shrink-0 rounded p-0.5 text-muted-foreground transition hover:bg-background hover:text-foreground"
                    onClick={() => setAttachedDocs((cur) => cur.filter((d) => d.id !== doc.id))}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          {assetContext && !(markedImages ?? []).some((m) => m.url === assetContext.url) && (
            // 同一张图已作为编号标记芯片出现时,不再另起一行「参考图 ·」——两行同图正是客户报的"混乱"(P2)。
            <div
              data-chat-asset-context={assetContext.url}
              className="mx-2 mt-2 flex items-center gap-2 rounded-lg border border-border bg-muted/60 px-2 py-1.5 text-xs text-foreground"
            >
              {assetContext.kind === "video" && !assetContext.posterUrl ? (
                <span className="grid size-6 shrink-0 place-items-center rounded bg-muted text-muted-foreground">
                  <Film className="size-3.5" />
                </span>
              ) : (
                <img
                  src={assetContext.posterUrl || assetContext.url}
                  alt=""
                  className="size-6 shrink-0 rounded object-cover"
                />
              )}
              <span className="min-w-0 flex-1 truncate text-muted-foreground">
                {assetContext.kind === "video" ? "视频素材 · " : "参考图 · "}{assetContext.label}
              </span>
              <button
                type="button"
                onClick={() => setAssetContext(null)}
                title="清除参考图"
                aria-label="清除参考图"
                className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}
          {/* 传进来的是录音 → 问一句再决定。两条路都明确,不给"什么都不选"留静默失败的口子 */}
          {audioAsk && (
            <div
              data-chat-audio-ask={audioAsk.name}
              className="mx-2 mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 text-xs text-foreground"
            >
              <div className="flex items-center gap-2">
                <Mic className="size-3.5 shrink-0 text-amber-600" />
                <span className="min-w-0 flex-1 truncate">检测到录音 · {audioAsk.name}</span>
                <button
                  type="button"
                  onClick={() => setAudioAsk(null)}
                  title="取消"
                  aria-label="取消"
                  className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <p className="mt-1 text-muted-foreground">这是要用作口播音色吗？</p>
              <div className="mt-1.5 flex gap-1.5">
                {/* ⚠️上传没完就不能点:这张卡片是**同步**弹出来的,而同批图片要几秒才传完。
                    抢在图片落画布之前点下去,portraitRef 还是 null → 人像格空着,用户得再传一次那张照片。
                    多选之前两者天然串行(一次只选得了一个文件),所以这条竞态是本车新开的,得自己堵上。 */}
                <button
                  type="button"
                  data-audio-ask-action="voice"
                  disabled={uploading}
                  title={uploading ? "图片还在上传,传完再点就能把人像一起带过去" : undefined}
                  onClick={() => {
                    const file = audioAsk;
                    setAudioAsk(null);
                    onAudioForVoice?.(file, portraitRef);
                  }}
                  className="rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {uploading ? "图片上传中…" : "用作口播音色"}
                </button>
                <button
                  type="button"
                  data-audio-ask-action="material"
                  onClick={() => {
                    const file = audioAsk;
                    setAudioAsk(null);
                    void uploadDocumentToMaterials(file);
                  }}
                  className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium hover:bg-accent"
                >
                  只当素材收着
                </button>
              </div>
            </div>
          )}
          {selectedSkill && (
            <div
              data-selected-skill={selectedSkill.id}
              data-selected-skill-mode={selectedSkill.mode}
              className="mx-2 mt-2 flex items-center gap-2 rounded-lg border border-[#C94E58]/40 bg-[#C94E58]/10 px-2 py-1.5 text-xs text-foreground"
            >
              <span className="min-w-0 flex-1 truncate">{selectedSkill.title}</span>
              <span className="shrink-0 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">
                {selectedSkill.engine === "ecommerce"
                  ? "套图"
                  : selectedSkill.engine
                    ? "Agent"
                    : selectedSkill.mode === "video-gen"
                      ? "Video"
                      : "Image"}
              </span>
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                title="清除 Skill"
                aria-label="清除 Skill"
                className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}
          {pinnedModelLabel && selectedModel && (
            <div
              data-selected-model={selectedModel}
              className="mx-2 mt-2 flex items-center gap-2 rounded-lg border border-[#C94E58]/40 bg-[#C94E58]/10 px-2 py-1.5 text-xs text-foreground"
            >
              <Cpu className="size-3.5 shrink-0 text-[#C94E58]" />
              <span className="min-w-0 flex-1 truncate">{pinnedModelLabel}</span>
              <span className="shrink-0 rounded border border-border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground">
                {pinnedCustomVideo ? "自建" : pinnedEntry?.category === "video" ? "视频" : "图片"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedModel(null);
                  setSelectedModelLabel(null);
                  setAutoModel(true);
                }}
                title="清除模型"
                aria-label="清除模型"
                className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}
          {mentionHit && mentionCandidates.length > 0 && (
            <div
              data-mention-popup
              className="absolute bottom-full left-2 right-2 z-30 mb-2 max-h-[420px] overflow-y-auto rounded-lg border border-border bg-background/95 shadow-lg backdrop-blur-xl"
            >
              <div className="px-2 pt-2 text-[10px] text-muted-foreground">本画布 · 选一张素材</div>
              {mentionCandidates.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-mention-item={item.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleMentionPick(item)}
                  className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs hover:bg-accent"
                >
                  {item.kind === "video" && !item.posterUrl ? (
                    <span className="grid size-6 shrink-0 place-items-center rounded bg-muted text-muted-foreground">
                      <Film className="size-3.5" />
                    </span>
                  ) : (
                    <img src={item.posterUrl || item.url} alt="" className="size-6 shrink-0 rounded object-cover" />
                  )}
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                </button>
              ))}
            </div>
          )}
          {pendingEcommerce && (
            // P2 tick-and-fill 快捷条:点一下把候选**追加**进输入框(不是覆盖),改掉 __ 的数字再发。
            // 文本怎么拼全在 ./chip-input.ts(纯函数+单测):初版图省事写成 setInput(candidate),
            // 结果点第二个候选就把第一条填好的冲掉、点确认更是把整框料换成"确认"——
            // 攒多条卖点这件事被构造性地做不到。组件这里只留 setState + 光标。
            <div className="flex flex-wrap items-center gap-1.5 px-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setInput((prev) => appendConfirm(prev));
                  inputRef.current?.focus();
                }}
                className="rounded-full border border-[#C94E58]/50 bg-[#C94E58]/10 px-2.5 py-1 text-xs font-medium text-[#E87D70] hover:bg-[#C94E58]/20"
              >
                {input.trim() ? "✓ 发送并确认" : "✓ 确认生成"}
              </button>
              {(pendingEcommerce.pointCandidates ?? []).map((candidate) => (
                <button
                  key={candidate}
                  type="button"
                  onClick={() => {
                    const next = appendCandidate(input, candidate);
                    setInput(next);
                    // 光标落到刚追加那条的 __ 上并选中,直接打数字就替换掉
                    const range = firstPlaceholderRange(next);
                    requestAnimationFrame(() => {
                      const el = inputRef.current;
                      if (!el) return;
                      el.focus();
                      if (range) el.setSelectionRange(range[0], range[1]);
                      else el.setSelectionRange(next.length, next.length);
                    });
                  }}
                  className="rounded-full border border-border bg-accent/40 px-2.5 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  {candidate}
                </button>
              ))}
              {/*
                功能候选:点一下即确认这条功能,**零打字**。
                卖点候选带 `__` 数值空、点完还要填数字;功能是有/无的性质,点完就完事,
                所以这里不做光标定位,焦点回输入框即可。

                判据侧的配合:`appendCandidate` 一条一行,而换行是 `matchFunctions` 的小句边界
                ⇒ 每条落进自己的小句,别处的否定句碰不到它;而「点了必须解锁」由
                category-schema.test 的结构断言站岗(label 必须被自己的语素认出来)。
              */}
              {(pendingEcommerce.functionCandidates ?? []).map((candidate) => (
                <button
                  key={`fn-${candidate}`}
                  type="button"
                  onClick={() => {
                    const next = appendCandidate(input, candidate);
                    setInput(next);
                    requestAnimationFrame(() => {
                      const el = inputRef.current;
                      if (!el) return;
                      el.focus();
                      el.setSelectionRange(next.length, next.length);
                    });
                  }}
                  className="rounded-full border border-[#E87D70]/40 bg-[#C94E58]/10 px-2.5 py-1 text-xs text-[#C94E58] hover:bg-[#C94E58]/20 dark:text-[#E87D70]"
                >
                  ✓ {candidate}
                </button>
              ))}
            </div>
          )}
          <textarea
            ref={inputRef}
            data-chat-input
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              refreshMention(event.target.value, event.target.selectionStart ?? event.target.value.length);
            }}
            onKeyDown={(event) => {
              if (!isImeCompositionKey(event) && event.key === "Escape" && mentionHit) {
                setMentionHit(null);
                return;
              }
              // 输入法选词的回车归输入法,不能顺手当发送(见 lib/ime-composition)
              if (isPlainEnterSubmit(event)) {
                event.preventDefault();
                void handleSend();
              }
            }}
            onPaste={(event) => {
              const files = Array.from(event.clipboardData?.files ?? []);
              const types = Array.from(event.clipboardData?.types ?? []);
              // 带 text/html 的粘贴(Excel/Word/Outlook/网页选区)要的是文字,不是浏览器附送的那张位图截图 ——
              // 让给默认粘贴。截图/资源管理器文件/复制图片都不带 text/html,照常接管(判据见 shouldInterceptPaste)。
              if (!shouldInterceptPaste(types, files.length)) return;
              event.preventDefault();
              if (loadingHistory || uploading) {
                toast.error(uploading ? "上一批还在上传,请稍候再粘贴" : "对话还在加载,请稍候再粘贴");
                return;
              }
              const plan = planPasteIntake(files, pasteStamp());
              if (plan.rejectedNote) toast.error(plan.rejectedNote);
              if (!plan.accepted.length) return;
              void handleFileUploads(
                plan.accepted.map(({ index, name }) =>
                  name === files[index].name ? files[index] : new File([files[index]], name, { type: files[index].type })
                )
              );
            }}
            onBlur={() => window.setTimeout(() => setMentionHit(null), 150)}
            rows={3}
            placeholder={
              selectedSkill?.guide ||
              (appliedRef
                ? `已引用「${appliedRef.title}」,可补充需求后发送`
                : mode === "video"
                  ? "一句话描述你想要的视频(会自动补齐运镜、时长、画幅)"
                  : "向 MOYAG 描述你想调整的画面(@ 可引用画布图片)")
            }
            style={{ height: composerH }}
            className="w-full resize-none overflow-y-auto bg-transparent px-3 py-2 text-sm leading-5 outline-none placeholder:text-muted-foreground"
          />
          <div className="flex items-center justify-between gap-2 px-2 pb-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept={CHAT_UPLOAD_ACCEPT}
                multiple
                className="hidden"
                onChange={(event) => {
                  // 先取出再清空:清空 value 会连 files 一起清掉,顺序反了拿到的是空表
                  const files = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  void handleFileUploads(files);
                }}
              />
              <button
                data-chat-upload
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loadingHistory || uploading}
                title="上传参考图或产品资料(可多选,也可直接 Ctrl+V 粘贴;参考图会放上画布并自动编号)"
                aria-label="上传参考图或产品资料,可多选"
                className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-background text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Paperclip className="size-3.5" />}
              </button>
              <button
                data-chat-skills
                type="button"
                onClick={() => setShowSkills((current) => !current)}
                disabled={loadingHistory}
                title="Skills"
                aria-label="Skills"
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles className="size-3.5" />
                Skills
              </button>
              <div className="relative shrink-0">
                <button
                  data-chat-mode={mode}
                  type="button"
                  onClick={() => setModeMenuOpen((current) => !current)}
                  disabled={loadingHistory}
                  title="切换发送档位"
                  aria-label="切换发送档位"
                  aria-haspopup="menu"
                  aria-expanded={modeMenuOpen}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {modeIcon(mode)}
                  {MODE_OPTIONS.find((item) => item.id === mode)?.label ?? "Agent"}
                  <ChevronDown className="size-3 opacity-60" />
                </button>
                {modeMenuOpen && (
                  <div
                    data-chat-mode-menu
                    role="menu"
                    className="absolute bottom-full left-0 z-30 mb-2 w-64 overflow-hidden rounded-lg border border-border bg-background/95 shadow-xl backdrop-blur-xl"
                  >
                    {MODE_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={mode === option.id}
                        data-chat-mode-option={option.id}
                        onClick={() => {
                          setMode(option.id);
                          setModeMenuOpen(false);
                          if (option.id !== "agent") setReasoningMenuOpen(false);
                          // 档位与模型面板页签联动:切到视频就该看视频模型,不必再手动切页签
                          if (option.id !== "agent") setModelKind(option.id === "video" ? "video" : "image");
                        }}
                        className={`flex w-full items-start gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-accent ${
                          mode === option.id ? "bg-[#C94E58]/15" : ""
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">{modeIcon(option.id)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-foreground">{option.label}</span>
                          <span className="block text-[11px] text-muted-foreground">
                            {option.id === "video" && (assetContext?.url || markedImages?.length)
                              ? "图生视频，一句话直出片"
                              : option.hint}
                          </span>
                        </span>
                        {option.cost ? (
                          <span className="mt-0.5 shrink-0 text-[11px] text-muted-foreground">{option.cost}</span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                data-chat-model
                type="button"
                onClick={() => {
                  setModelPanelOpen((current) => !current);
                  setReasoningMenuOpen(false);
                }}
                disabled={loadingHistory}
                title={
                  pinnedImageModel
                    ? `已钉住模型:${pinnedImageModel}`
                    : pinnedVideoModel
                      ? `已钉住视频模型:${pinnedVideoModel}`
                      : "模型偏好(自动)"
                }
                aria-label="模型偏好"
                className={`grid size-8 shrink-0 place-items-center rounded-lg border px-0 text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 ${
                  pinnedImageModel || pinnedVideoModel ? "border-[#C94E58]/50 bg-[#C94E58]/10" : "border-border bg-background"
                }`}
              >
                <Cpu className="size-3.5" />
              </button>
            </div>
            {sending ? (
              <button
                data-chat-stop
                type="button"
                onClick={handleStop}
                title="停止生成"
                aria-label="停止生成"
                className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#20262E]/40 bg-white text-[#141A22] shadow-sm transition-colors hover:bg-[#E7EAEF] disabled:cursor-not-allowed"
              >
                <Square className="size-3.5 fill-current" />
              </button>
            ) : (
              <button
                data-chat-send
                type="button"
                onClick={() => void handleSend()}
                disabled={(!input.trim() && !selectedSkill?.engine && !appliedRef) || loadingHistory || historyFailed}
                title="发送"
                aria-label="发送"
                className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#20262E]/40 bg-white text-[#141A22] shadow-sm transition-colors hover:bg-[#E7EAEF] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="size-4" />
              </button>
            )}
          </div>
          {modelPanelOpen && (
            <div
              data-model-panel-popup
              className="moyag-scroll-hidden absolute bottom-full left-0 right-0 z-20 mb-2 max-h-[440px] overflow-y-auto rounded-lg border border-border bg-background/95 p-2 shadow-xl backdrop-blur-xl"
            >
              <ModelPreferencePanel
                isOpen={modelPanelOpen}
                onToggle={() => setModelPanelOpen((current) => !current)}
                activeKind={modelKind}
                setActiveKind={setModelKind}
                autoModel={autoModel}
                setAutoModel={setAutoModel}
                selectedModel={selectedModel}
                setSelectedModel={(modelKey, modelLabel) => {
                  setSelectedModel(modelKey);
                  setSelectedModelLabel(modelLabel);
                  setAutoModel(false);
                  setModelPanelOpen(false);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
