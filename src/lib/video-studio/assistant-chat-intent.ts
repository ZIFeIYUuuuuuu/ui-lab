const PROJECT_REFERENCE = /当前|这个|这批|这些|刚才|上次|项目|任务|素材|脚本|剧本|视频|成片|时间线|镜头|片段|开头|结尾|字幕|转场|特效|音频|对白|画面/u;
const PROJECT_ACTION = /开始|启动|继续|停止|取消|生成|制作|创建|剪辑|剪片|剪成|渲染|导入|上传|添加|删除|删光|替换|修改|改成|恢复|调整|缩短|延长|分割|裁剪|静音|确认|应用|接受|输出|导出|分析|检查|查看|总结|评价|审核|修复|重试|解析|编译/u;
const ACTIVE_TASK_FOLLOW_UP = /^(?:继续|可以|确认|好的|好|是的|同意|批准|开始|停止|取消|重试|再试一次)[。！!,.，\s]*$/u;
const TASK_STATUS = /进度|到哪|完成了吗|做好了吗|结果|为什么|报错|失败|卡住|还要多久|费用|扣费/u;
const EDITING_TARGET = /第[一二三四五六七八九十百千万零〇\d]+段|这里|这段|这个镜头|前半段|后半段|开头|结尾|镜头|画面|字幕|声音|音频|对白|节奏/u;
const EDITING_FEEDBACK = /不太行|不行|不好看|不满意|不对|太慢|太快|太长|太短|突兀|重复|删掉|去掉|换(?:一个|一下|掉|成)?/u;
const DIRECT_EDIT_COMMAND = /开始|启动|继续|停止|取消|生成|制作|创建|剪成|剪一下|重新剪|重剪|从头剪|帮我.{0,8}剪(?:辑|视频)?|请.{0,8}剪(?:辑|视频)?|解析|编译|渲染|导入|上传|添加|删除|删光|删掉|去掉|替换|修改|改成|恢复|调整|缩短|延长|分割|裁剪|静音|确认|应用|接受|输出|导出|修复|重试|换(?:一个|一下|掉|成)?/u;
const EXPLICIT_READ_ONLY = /只读|只(?:解释|回答|分析|总结|给建议)|(?:不要|别|不许|禁止|无需|不用|先不要|现在不要).{0,16}(?:删除|删光|删掉|去掉|替换|修改|改成|恢复|调整|缩短|延长|分割|裁剪|静音|渲染|导出|生成|触发|操作)/u;
const LEADING_READ_ONLY = /^(?:为什么|为何|怎么|如何|是否|有没有|如果|假如|比如|告诉我|说说|解释)/u;
const DETACHED_PROJECT_CHAT = /(?:不要|别|无需|不用).{0,4}(?:查看|访问|读取|操作|碰).{0,4}(?:当前)?项目/u;
const PROJECT_ARTIFACT = /素材|脚本|剧本|成片|时间线|镜头|片段|版本|RenderJob|Execution|渲染|输出|时长|哈希|分辨率|帧率|音频|字幕|播放|下载/u;
const CONTEXT_MARKER = /当前|现在|这个|这批|这些|刚才|上次|上一个|历史|前半段|后半段/u;
const PROJECT_QUESTION = /多少|多长|什么|哪些|是否|有没有|如何|怎么|能否|会不会|从哪|来自|保留|具备|失败|恢复|比较|区别|风险|代价/u;
const GENERIC_CONCEPT = /常见|一般来说|通常|概念|是什么|有哪些|有什么区别/u;
const EDITING_HYPOTHETICAL = /^(?:如果|假如|比如).{0,80}(?:渲染|输出|删除|删掉|改成|恢复|修改|调整|静音)/u;
const IMPLICIT_EDIT_REQUEST = /^(?:(?:请|帮我)\s*)*(?:剪成|剪到|剪短|剪一下|重剪|从头剪|开始剪辑|剪[。！!\s]*$)/u;
const EDITING_CLARIFICATION = /^(?:(?:每条|每段|就|大概)\s*)?(?:(?:\d+(?:\.\d+)?|[一二两三四五六七八九十]+)\s*(?:秒|分钟|条|版)|横屏|竖屏|保留原声|静音)/u;
const FINAL_RENDER_ACTION = /生成|制作|渲染|导出|输出|剪成|做成/u;
const FINAL_RENDER_OUTPUT = /视频|成片|影片|片子|版本/u;
const FINAL_RENDER_NEGATION = /(?:不要|不用|无需|别|先不|暂不).{0,12}(?:生成|制作|渲染|导出|输出)/u;
const BARE_CONFIRMATION = /^(?:确认|确认继续|继续|可以|好的|好|没问题|按这个来)[。！!,.，\s]*$/u;

export type AssistantMessageRoute = "ephemeral_chat" | "active_editing" | "new_editing";
export type EditingEffectScope = "none" | "read_only" | "edit";
export type EditingRevisionScope = "none" | "full" | "targeted";

/**
 * Detect a user instruction that authorizes the remaining generation chain.
 * This is intentionally narrower than generic edit intent: it must name a
 * final video-like output and either request rendering directly or explicitly
 * say that no further changes are needed.
 */
export function messageAuthorizesFinalRender(message: string): boolean {
  const normalized = message.replace(/\s+/gu, "").trim();
  const withoutNoChangeDirective = normalized.replace(/无需(?:修改|调整|改动)|不用(?:修改|调整|改动)/gu, "");
  if (!normalized || FINAL_RENDER_NEGATION.test(withoutNoChangeDirective)) return false;
  if (/(?:^|[，,。.!！])(?:请|帮我)?(?:直接|立即|马上|现在|开始|继续|确认)?(?:生成|制作|渲染|导出|输出)(?:视频|成片|影片|片子|版本)?(?:吧|就行|即可)?[。！!]*$/u.test(withoutNoChangeDirective)) {
    return true;
  }
  if (!FINAL_RENDER_ACTION.test(normalized) || !FINAL_RENDER_OUTPUT.test(normalized)) return false;
  if (/^.*(?:怎么|如何|能否|是否|为什么|什么步骤).{0,12}(?:生成|渲染|导出)/u.test(normalized)
    && !/(?:请|帮我|直接|现在|立即|开始|确认|无需|不用)/u.test(normalized)) {
    return false;
  }
  return true;
}

/**
 * A confirmation turn can be a bare "确认继续" after the user already asked
 * for a finished video. Only the most recent user instruction is considered,
 * so an older generation request cannot silently authorize a later preview-
 * only action.
 */
export function conversationAuthorizesFinalRender(
  messages: readonly Readonly<{ role: string; content: string }>[],
): boolean {
  const userMessages = messages.filter((message) => message.role === "user" && message.content.trim());
  const latest = userMessages.at(-1);
  if (!latest) return false;
  if (messageAuthorizesFinalRender(latest.content)) return true;
  if (!BARE_CONFIRMATION.test(latest.content.replace(/\s+/gu, ""))) return false;
  return messageAuthorizesFinalRender(userMessages.at(-2)?.content || "");
}

export function isRequirementClarificationResponse(value: string): boolean {
  const normalized = value.replace(/\s+/gu, "").trim();
  if (!normalized) return false;
  return /(?:请|需要|希望|麻烦).{0,12}(?:说明|提供|补充|确认|告诉我).{0,16}(?:需求|要求|目标|主体|结构|风格|时长|用途|偏好)|(?:需求|要求|目标|主体|结构|风格|时长|用途|偏好).{0,10}(?:是什么|有哪些|请说明|确认)/u.test(normalized);
}

const FULL_REVISION_REQUEST = /全部|所有|全片|整个|整条|完整|重新剪|重剪|从头|推倒重来/u;
const STRUCTURAL_AUDIO_EDIT = /(?:前半段|后半段).{0,20}(?:静音|原音)|(?:静音|原音).{0,20}(?:前半段|后半段)/u;

export function editingRevisionScopeForMessage(input: Readonly<{
  message: string;
  route: AssistantMessageRoute;
}>): EditingRevisionScope {
  if (editingEffectScopeForMessage(input) !== "edit") return "none";
  const message = input.message.trim();
  if (FULL_REVISION_REQUEST.test(message) || STRUCTURAL_AUDIO_EDIT.test(message)) return "full";
  return EDITING_TARGET.test(message) || /换(?:一个|一下|掉|成)?(?:镜头|画面)?/u.test(message)
    ? "targeted"
    : "full";
}

export function editingEffectScopeForMessage(input: Readonly<{
  message: string;
  route: AssistantMessageRoute;
}>): EditingEffectScope {
  if (input.route === "ephemeral_chat") return "none";
  const message = input.message.trim();
  // "无需修改，生成视频" contains a no-change phrase but is unambiguously an
  // edit command. Explicit generation intent wins over the read-only matcher.
  if (messageAuthorizesFinalRender(message)) return "edit";
  if (EXPLICIT_READ_ONLY.test(message) || LEADING_READ_ONLY.test(message)) return "read_only";
  return DIRECT_EDIT_COMMAND.test(message) ? "edit" : "read_only";
}

/**
 * Routes tool-free conversation separately from project work that needs
 * the editing Session's tools, previews and renders.
 */
export function routeAssistantMessage(input: Readonly<{
  message: string;
  hasActiveEditingExecution: boolean;
}>): AssistantMessageRoute {
  const message = input.message.trim();
  if (!message) return "ephemeral_chat";
  if (DETACHED_PROJECT_CHAT.test(message)) return "ephemeral_chat";

  const explicitProjectRequest = PROJECT_REFERENCE.test(message)
    && (PROJECT_ACTION.test(message) || TASK_STATUS.test(message));
  const explicitTargetedEdit = EDITING_TARGET.test(message) && DIRECT_EDIT_COMMAND.test(message);
  const directProjectCommand = IMPLICIT_EDIT_REQUEST.test(message)
    || (/视频|素材|脚本|文档|成片|项目/u.test(message) && DIRECT_EDIT_COMMAND.test(message));
  const contextualEditingFeedback = EDITING_TARGET.test(message) && EDITING_FEEDBACK.test(message);
  const questionAboutCurrentProject = PROJECT_ARTIFACT.test(message) && CONTEXT_MARKER.test(message) && PROJECT_QUESTION.test(message);
  const contextualProjectQuestion = questionAboutCurrentProject
    || (PROJECT_ARTIFACT.test(message) && PROJECT_QUESTION.test(message) && !GENERIC_CONCEPT.test(message));
  const editingHypothetical = EDITING_HYPOTHETICAL.test(message);
  if (input.hasActiveEditingExecution) {
    return explicitProjectRequest || explicitTargetedEdit || directProjectCommand || contextualEditingFeedback || contextualProjectQuestion || editingHypothetical || ACTIVE_TASK_FOLLOW_UP.test(message) || EDITING_CLARIFICATION.test(message)
      ? "active_editing"
      : "ephemeral_chat";
  }
  return explicitProjectRequest || explicitTargetedEdit || directProjectCommand || questionAboutCurrentProject ? "new_editing" : "ephemeral_chat";
}
