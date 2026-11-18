/**
 * 画布对话 agent 的 SSE 协议 — /api/canvas/[id]/agent 与前端面板共用。
 * 事件语义对齐 Python 生产的 chat SSE(思考链步骤/正文流/资产落画布/确认门)。
 */
import type { GeneratedCanvasElement } from "@/lib/canvas/generation";
import type { CreativeRefMeta } from "@/lib/canvas/creative-ref";
import { stripMarksPromptBlock } from "@/lib/canvas/marks";
import type { AgentReasoningEffort } from "./reasoning-effort";

/** 思考链步骤:如 创意策略 / 🔍 分析参考图 / 🎨 生成图片 */
export interface AgentStepEvent {
  step: string;
  detail?: string;
}

/** 正文增量(打字机) */
export interface AgentTextEvent {
  content: string;
}

/** 生成资产已建好,前端走 commit 落画布 */
export interface AgentAssetEvent {
  element: GeneratedCanvasElement;
}

/** 轮次收口 */
export interface AgentDoneEvent {
  awaitingConfirmation: boolean;
  error?: string;
}

export interface AgentRequestBody {
  message: string;
  /** 参考图(「加到对话框」/上传/@提及),作 i2i 视觉锁 */
  referenceImageUrl?: string;
  /** 创意库引用卡片元数据(应用脚本/灵感/场景):只随 user 消息落库供渲染,不改变 message 语义 */
  creativeRef?: CreativeRefMeta;
  /** 用户钉住的图像模型(模型偏好面板),覆盖式注入出图工具 */
  imageModel?: string;
  /** 用户钉住的视频模型(模型偏好面板),覆盖式注入出视频工具 */
  videoModel?: string;
  /** Agent 主循环思考强度;缺省由服务端回落 none。 */
  reasoningEffort?: AgentReasoningEffort;
}

export const AGENT_HISTORY_LIMIT = 12;

/** 规划确认门的确认话术:前端确认按钮发它,master 规则层零成本直判 confirm。两端共用防文案漂移。 */
export const CONFIRM_PROMPT = "确认，按上面的方案开始出图";
export const CONFIRM_VIDEO_PROMPT = "确认，按上面的方案开始生成视频";
export const CONFIRM_GENERIC_PROMPT = "确认，按上面的方案开始生成";

/** 规划确认门的完整句(按钮文案可能按图片/视频变化,统一认,避免走 LLM 分类) */
const PLAN_CONFIRM_RE = /^确认[，,]?\s*按上面的方案开始(?:出图|生成视频|生成图片|生成)[\s。.!！]*$/;

/**
 * 「整条消息只是一句确认」的判据。整条是纯确认词才算;夹带具体要求(如「确认,但换成5张」)
 * 落进补充分支(安全方向)。
 *
 * ⚠️住在这里是因为它有**两个**消费方,且两边必须同判:
 * ① 套图确认门(前端 skill-utils)——判它才真出图;
 * ② 自动命名(前后端)——判它才**不**拿它当项目名。历史上项目被命名成「确认」就是因为
 *    命名侧没有这条判据。各写一份迟早漂移成"一边认一边不认",那时项目又会叫「确认」。
 */
const CONFIRM_ONLY_RE = /^\s*(确认|确定|可以了?|好的?|行了?|开始(吧|生成|出图)?|就这样|ok)[\s，,、。.!！~]*$/i;

/** 这条消息是否"只是一句确认"——不含任何需求信息,不能拿来给项目起名。
 * 判定前剥掉客户端附加的画布标记名册块,与 master.ruleClassify 同步(2026-08-20 事故的
 * 教训:钉着参考图芯片时每条消息都带名册,纯句判据不剥名册就整体失灵)。今天两个消费方
 * 拿的都是拼名册前的原始输入,这里剥是防"喂 wire message"的未来漂移,行为零变化。 */
export function isConfirmOnlyMessage(text: string): boolean {
  const clean = stripMarksPromptBlock(text ?? "").trim();
  return CONFIRM_ONLY_RE.test(clean) || PLAN_CONFIRM_RE.test(clean);
}

/** 是否是「确认，按上面的方案开始…」这条固定协议(不含需求信息,防当命名素材/防漏判 confirm) */
export function isPlanConfirmationMessage(text: string): boolean {
  return PLAN_CONFIRM_RE.test(stripMarksPromptBlock(text ?? "").trim());
}

/**
 * 正文是否明确把用户引向「确认生成」按钮。
 * 模型会在引号和 Markdown 强调上漂移(「确认生成」、粗体确认生成、“确认生成”),
 * UI 判断不能依赖某一种排版;先归一化装饰符,再要求同时出现动作语义。
 */
export function mentionsPlanConfirmation(text: string): boolean {
  const normalized = (text ?? "")
    .replace(/\*\*|__|`|~~/g, "")
    .replace(/[「『“‘"']/g, "")
    .replace(/[」』”’"']/g, "")
    .replace(/\s+/g, "");
  if (normalized.includes("按上面的方案") || normalized.includes("按以上方案")) return true;
  if (!normalized.includes("确认生成")) return false;
  return normalized.includes("点击") || normalized.includes("按钮");
}

/**
 * 本轮是否在向用户补问缺口，而不是在交付可确认的方案。
 * 这类轮次必须与「确认生成」按钮互斥：信息没齐就只给选项/输入，
 * 不能一边要用户发料、一边承诺页面会出现确认按钮。
 */
export function isClarificationReply(text: string): boolean {
  const normalized = (text ?? "")
    .replace(/\*\*|__|`|~~/g, "")
    .replace(/\s+/g, "");
  if (!normalized) return false;
  if (/(?:请二选一|二选一|请上传|请提供|请补充|请告诉我|请描述|你把[^。！!？?]{0,40}(?:发我|发给我)|需要你(?:补充|提供|上传|确认)|麻烦你)/.test(normalized)) {
    return true;
  }
  if (/(?:信息(?:不足|不全|缺失|还缺)|还缺|缺少|没有可确认的方案|无法确定|无法执行|未能识别|识别不(?:到|出)|先停一下|必须先)/.test(normalized)) {
    return true;
  }
  return /[？?]/.test(normalized) && /(?:请上传|请提供|请补充|请选择|请告诉我|请描述|你把|告诉我|上传|选择|缺少|还缺)/.test(normalized);
}

/**
 * 追问轮里模型仍可能顺手承诺「页面会出确认生成按钮」。
 * 这里只做局部删句：保留用户要补什么，删掉按钮/点击承诺，避免整个追问句被误伤。
 */
export function stripPrematurePlanConfirmation(text: string): string {
  let out = text ?? "";
  const patterns = [
    /[，,；;]?\s*页面(?:会|将)?(?:出现|显示|出)?\s*[「『“‘"']?确认生成[」』”’"']?\s*按钮(?:[，,；;]?\s*(?:点|点击)(?:一下|击|它)?(?:即|就)?(?:可以)?(?:开始|出图|生成|出片)[^。！!\n]*)?[。！!]?/g,
    /[，,；;]?\s*(?:点|点击)(?:一下|击)?\s*[「『“‘"']?确认生成[」』”’"']?(?:[，,；;]?\s*(?:即|就)?(?:可以)?(?:开始|出图|生成|出片)[^。！!\n]*)?[。！!]?/g,
    /[，,；;]?\s*请(?:在(?:下方)?输入框)?(?:回复|回|打)\s*[「『“‘"']?确认[」』”’"']?[^。！!\n]*[。！!]?/g,
    /[，,；;]?\s*按(?:上面|以上)(?:的)?方案(?:开始|来|执行)[^。！!\n]*[。！!]?/g,
  ];
  for (const pattern of patterns) out = out.replace(pattern, "");
  const cleaned = out
    .replace(/[，,；;]\s*([。！!])/g, "$1")
    .replace(/([。！!]){2,}/g, "$1")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const originalTail = (text ?? "").trim().slice(-1);
  if (/[。！!?？]/.test(originalTail) && cleaned && !/[。！!?？]$/.test(cleaned)) {
    return `${cleaned}${originalTail}`;
  }
  return cleaned;
}

/** 从方案正文推断本轮确认类型:视频方案显示「生成视频」,图片方案显示「出图」,混排/未知用中性文案。 */
export function confirmPromptForPlanText(planText: string): string {
  const text = planText || "";
  const looksVideo = /(视频|分镜|镜头|运镜|景别|口播|出片|逐帧|旁白)/.test(text);
  const looksImage = /(图片|图像|主图|场景图|海报|封面|KV|白底图|套图|出图|素材图)/.test(text);
  if (looksVideo && !looksImage) return CONFIRM_VIDEO_PROMPT;
  if (looksVideo) return CONFIRM_GENERIC_PROMPT;
  if (looksImage) return CONFIRM_PROMPT;
  return CONFIRM_GENERIC_PROMPT;
}
