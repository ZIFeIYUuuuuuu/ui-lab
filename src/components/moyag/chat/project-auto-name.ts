"use client";
/**
 * 自动命名的前端触发器 — 发消息时顺手让后端给占位名的项目/对话起名。
 * fire-and-forget:绝不阻塞/影响发送主流程,失败静默;真正的幂等闸在后端
 * (项目只认默认标题、对话只认「AI 对话 N」),这里只挡重复请求。
 *
 * ⭐ 素材是 **brief 而不是某一条消息**。按"第一条非空用户输入"取材是错的:技能流里
 * 用户打的第一个字往往是「确认」,它按构造不含任何项目身份,项目就被命名成了「确认」。
 * 真正标识项目的是技能名(操作)+ 参考图(主体),这些在技能空发那一刻就已经齐了。
 * 失败重试也不换素材,免得瞬断之后被后续的短语顶掉。
 *
 * 一发只烧一次,按**对话**分桶而不是按项目:项目名只该定一次(服务端只认默认标题),
 * 但第二条对话有它自己的主题,也该有自己的名字。
 *
 * 改名成功(或双开页里别的页先改成)后派发 moyag:project-renamed 事件,画布顶栏
 * (views/canvas.tsx)监听后就地刷新项目名;对话标题走 onConversationRenamed 回调
 * 直接交回给调用方(消费者只有 CanvasChatPanel 自己,没必要再上一个全局事件)。
 */
import { authFetch } from "@/store/auth";
import { DEFAULT_PROJECT_TITLE } from "@/lib/projects/default-title";
import { isEcommerceConfirm } from "./skill-utils";

/** 顶栏项目名就地刷新事件(与 moyag:canvas-* 家族同风格) */
export const PROJECT_RENAMED_EVENT = "moyag:project-renamed";

export interface ProjectRenamedDetail {
  projectId: string;
  title: string;
}

export interface ConversationRenamedDetail {
  conversationId: string;
  title: string;
}

/** 命名素材。全字段可选,但至少要有一项文字素材,否则不发。 */
export interface AutoNameBrief {
  /** 用户自己打的字。技能空发时为空——这很正常。 */
  message?: string;
  /** 本轮用的技能名 = 主要操作 */
  skillTitle?: string;
  /** 参考图文件名 = 主体的兜底线索 */
  referenceName?: string;
  /** 参考图 URL:有它后端才看图,主体才说得准 */
  referenceUrl?: string;
  canvasId?: string;
  conversationId?: string;
}

interface AutoNameDeps {
  fetchFn?: typeof authFetch;
  dispatch?: (detail: ProjectRenamedDetail) => void;
  onConversationRenamed?: (detail: ConversationRenamedDetail) => void;
}

const MAX_MESSAGE_CODEPOINTS = 500;

// 每条对话每次页面生命周期至多一发在途/已成(模块级,画布/对话切换不重置)
const attempted = new Set<string>();
// 每条对话的首份素材:命名素材的唯一来源,重试不换
const firstBriefs = new Map<string, AutoNameBrief>();
// 暂态失败(401/429/断网)已经放行过几次重试。必须有上限:限流窗口一旦顶满,
// 「放行重试」会让这条对话之后的**每条消息**都再打一枪,一次性命名退化成轮询。
const retries = new Map<string, number>();
const MAX_RETRIES = 2;

/** 幂等分桶键:同项目的不同对话各起各的名,所以对话号也要进键。 */
function slotKey(projectId: string, brief: AutoNameBrief): string {
  return `${projectId}:${brief.conversationId ?? ""}`;
}

/**
 * 这份 brief 撑得起一个名字吗?
 * 光有一张图说不清要拿它做什么;裸控制词(「确认」「好的」)按构造不含项目身份——
 * 两种都不发,把这一发留给真正说明白需求的那条。夹带了具体要求的「确认,但换成5张」
 * 不算控制词(与套图确认门同口径,isEcommerceConfirm 只认整条纯确认)。
 */
function hasNamingMaterial(brief: AutoNameBrief): boolean {
  const message = (brief.message || "").trim();
  const skillTitle = (brief.skillTitle || "").trim();
  const referenceName = (brief.referenceName || "").trim();
  if (skillTitle || referenceName) return true;
  return Boolean(message) && !isEcommerceConfirm(message);
}

/** 按码点裁剪,不在半个代理对上切断。 */
function clip(text: string | undefined, limit: number): string | undefined {
  const trimmed = (text || "").trim();
  if (!trimmed) return undefined;
  return Array.from(trimmed).slice(0, limit).join("");
}

/** 项目/对话还挂着占位名时用本轮素材起名;素材撑不起名字就跳过(不占用这一发)。 */
export function maybeAutoNameProject(
  projectId: string | null | undefined,
  brief: AutoNameBrief,
  deps?: AutoNameDeps
): void {
  if (!projectId) return;
  const key = slotKey(projectId, brief);
  if (attempted.has(key)) return;
  // 素材看的是**真正会被送上去的那份**:已经存过首份 brief 的,进来的这条只是重试的扳机
  // (瞬断之后的下一条消息常常正是「确认」),不该让它的内容把重试挡掉。
  const source = firstBriefs.get(key) ?? brief;
  if (!hasNamingMaterial(source)) return;
  firstBriefs.set(key, source);
  attempted.add(key);

  const fetchFn = deps?.fetchFn ?? authFetch;
  const dispatch =
    deps?.dispatch ??
    ((detail: ProjectRenamedDetail) => {
      window.dispatchEvent(new CustomEvent(PROJECT_RENAMED_EVENT, { detail }));
    });

  const payload: AutoNameBrief = {
    ...(clip(source.message, MAX_MESSAGE_CODEPOINTS) ? { message: clip(source.message, MAX_MESSAGE_CODEPOINTS) } : {}),
    ...(source.skillTitle ? { skillTitle: source.skillTitle } : {}),
    ...(source.referenceName ? { referenceName: source.referenceName } : {}),
    ...(source.referenceUrl ? { referenceUrl: source.referenceUrl } : {}),
    ...(source.canvasId ? { canvasId: source.canvasId } : {}),
    ...(source.conversationId ? { conversationId: source.conversationId } : {}),
  };

  // 暂态失败才放行下一条消息重试,且总次数封顶(见 retries 注释)
  const allowRetry = () => {
    const used = retries.get(key) ?? 0;
    if (used >= MAX_RETRIES) return;
    retries.set(key, used + 1);
    attempted.delete(key);
  };

  void fetchFn(`/api/projects/${projectId}/auto-name`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then(async (res) => {
      if (!res.ok) {
        // 401(重登录后还有机会)/429(限流窗口会过)是暂态 → 放行后续消息再试;
        // 403/404 等明确拒绝才算终局,不再每条消息白打一枪
        if (res.status === 401 || res.status === 429) allowRetry();
        return;
      }
      const data = (await res.json().catch(() => null)) as {
        renamed?: boolean;
        title?: string;
        conversationRenamed?: boolean;
        conversationTitle?: string;
      } | null;
      // 只要服务端带回一个非默认的权威标题就同步顶栏——含双开页竞速中败方拿到的
      // 「别的页已改好的名」(renamed:false),否则败方顶栏要挂着占位名到刷新为止
      const title = data?.title;
      if (title && title !== DEFAULT_PROJECT_TITLE) dispatch({ projectId, title });
      // 同理,服务端带回的权威对话标题一律采信——含双开页败方拿到的「别的页已起好的名」
      // (conversationRenamed:false),否则败方的对话下拉要挂着「AI 对话 N」到刷新为止
      const conversationTitle = data?.conversationTitle;
      if (conversationTitle && source.conversationId) {
        deps?.onConversationRenamed?.({ conversationId: source.conversationId, title: conversationTitle });
      }
    })
    .catch(() => {
      // 网络层失败(断网/超时):放行下一条消息重试(素材仍是首份 brief)
      allowRetry();
    });
}

/** 测试用:清空尝试与首份素材记录 */
export function resetAutoNameAttempts(): void {
  attempted.clear();
  firstBriefs.clear();
  retries.clear();
}
