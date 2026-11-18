"use client";

/**
 * 「3D入口」右栏上半:参数化 CAD 线的对话面板。
 *
 * 拆成 `CadChatPanelView`(纯展示)+ `CadChatPanel`(接 `useCadChat`)两层,不是洁癖:
 * 本仓库 vitest 跑在 `environment:"node"`,没有 jsdom / @testing-library,**带状态的组件
 * 根本进不了测试**。摊成一个纯函数组件之后,`renderToStaticMarkup` 就能把每一种状态真渲染
 * 一遍 —— 确认门这种「点错一次就花钱」的东西必须有真断言兜着,而不是靠源码 grep。
 *
 * 正常流程不展示参数核对表单。用户输入过的参数一律视为已确认,方案就绪后只显示一个「确认出件」。
 * 只有服务端明确报告“缺少参数”时,才展示缺失字段表单让用户补齐并继续。
 *
 * ⚠️同一份方案只允许确认一次。按钮点击后立刻记住方案指纹并隐藏;只有方案参数清单真的变化
 * (例如服务端又补齐了缺失参数)时,新指纹才会再次弹出核对门,杜绝确认后无限循环。
 */
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import MessageRenderer from "@/components/moyag/chat/MessageRenderer";
import { ThinkingProcess } from "@/components/moyag/chat/ThinkingProcess";
import { Loader2 } from "@/components/moyag/icons";
import { nextCadSeed } from "@/components/moyag/workspace-handoff";
import { useCadChat, type CadChatMessage } from "@/lib/cad-agent/use-cad-chat";
import { hasExplicitNoGearMention } from "@/lib/model3d/drawing-analysis";
import {
  asksForTextConfirmation,
  isPureCadConfirmation,
  normalizeCadConfirmAsk,
  shouldShowCadConfirmGate,
} from "@/lib/cad-agent/confirm-copy";
import {
  buildFailureRepairMessage,
  buildPlanReviewMessage,
  cadParameterChoiceOptions,
  DESIGN_PLAN_STEP,
  buildMissingParameterMessage,
  isConfirmedPlanCompletion,
  latestRegisteredDesignPlan,
  parseMissingParameterLabels,
} from "@/lib/cad-agent/plan-format";

/**
 * ⚠️这里**故意没有**一个写死的单价常量。
 *
 * 单价的真相只有一处:服务端 `CREDIT_COST.cad`(env `CREDIT_COST_CAD` 可改)。客户端 import
 * 不到它(`credits.ts` 直接 import 了 Prisma),于是最省事的做法是在这里抄一个 `= 10` —— 那
 * 正是要防的东西:运营在 env 里调成 25,按钮仍然写「扣 10 积分」,而**这行字是用户按下去之前
 * 唯一的依据**。镜像不会报错,只会安静地撒谎。
 *
 * 所以单价一律由服务端随 `/api/cad/models` 下发;拿不到就传 `null`,文案退成不含数字的说法。
 * 实收以出件后的账本为准。
 */

/** 用户点了确认门里的哪一边 —— 两边都只是替他说一句话,真判据在服务端(见 run-turn 确认门)。 */
export const CAD_CONFIRM_TEXT = "确认出件";

/** 会话级一次性锁:按项目+用户本次生成请求锁定,右栏重挂载也不会再次弹确认。 */
const CONFIRMED_REQUEST_BY_PROJECT = new Map<string, string>();
const SUBMITTED_MISSING_KEYS = new Set<string>();
const SUBMITTED_REVIEW_KEYS = new Set<string>();
const SUBMITTED_FAILURE_KEYS = new Set<string>();

export interface CadChatPanelViewProps {
  projectId: string;
  messages: CadChatMessage[];
  busy: boolean;
  awaitingConfirmation: boolean;
  error: string | null;
  /** 出件单价(积分),由服务端下发。`null` = 还没拿到,此时**不许编一个数字**(见头注)。 */
  buildCostTicks: number | null;
  onSend: (text: string) => void;
}

function CadParameterInput({
  label,
  value,
  disabled,
  numeric = false,
  onChange,
}: {
  label: string;
  value: string;
  disabled: boolean;
  numeric?: boolean;
  onChange: (value: string) => void;
}) {
  const choices = cadParameterChoiceOptions(label);
  const className = "min-w-0 flex-1 rounded border border-border bg-background px-2 py-1 text-[11px] text-foreground outline-none disabled:opacity-50";
  if (choices) {
    return (
      <select
        data-cad-choice-field={label}
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={className}
      >
        <option value="">请选择</option>
        {choices.map((choice) => (
          <option key={choice.value} value={choice.value}>{choice.label}</option>
        ))}
      </select>
    );
  }
  return (
    <input
      type={numeric ? "number" : "text"}
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      className={className}
    />
  );
}

export function CadChatPanelView({
  projectId,
  messages,
  busy,
  awaitingConfirmation,
  error,
  buildCostTicks,
  onSend,
}: CadChatPanelViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [draft, setDraft] = useState("");
  const [missingEdit, setMissingEdit] = useState<{ key: string; values: string[] } | null>(null);
  const [reviewEdit, setReviewEdit] = useState<{ key: string; values: string[] } | null>(null);
  const [failureEdit, setFailureEdit] = useState<{ key: string; values: string[] } | null>(null);
  const [confirmedRequestToken, setConfirmedRequestToken] = useState(
    () => CONFIRMED_REQUEST_BY_PROJECT.get(projectId) ?? "",
  );
  const [buildWaitSeconds, setBuildWaitSeconds] = useState(0);
  const [submittedMissingKeys, setSubmittedMissingKeys] = useState<string[]>(() => Array.from(SUBMITTED_MISSING_KEYS));
  const [submittedReviewKeys, setSubmittedReviewKeys] = useState<string[]>(() => Array.from(SUBMITTED_REVIEW_KEYS));
  const [submittedFailureKeys, setSubmittedFailureKeys] = useState<string[]>(() => Array.from(SUBMITTED_FAILURE_KEYS));

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    onSend(text);
  };

  // ⚠️中文输入法组字期间的回车是**上屏**不是发送(见 imeguard 那车:Safari/macOS 上
  // compositionend 先于 keydown,只剩 keyCode===229 认得出来)。
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
    event.preventDefault();
    submit();
  };

  const lastAssistantText = messages.findLast(
    (message) => message.role === "assistant" && message.kind === "text" && message.content.trim(),
  );
  const requestMessage = messages.findLast(
    (message) =>
      message.role === "user" &&
      message.kind === "text" &&
      !isPureCadConfirmation(message.content) &&
      !isConfirmedPlanCompletion(message.content),
  );
  const requestToken = requestMessage?.id ?? "";
  const confirmationLocked = Boolean(requestToken) && confirmedRequestToken === requestToken;

  const lastStepIndex = messages.findLastIndex((message) => message.kind === "step");
  const transcript: ReactNode[] = [];
  for (let index = 0; index < messages.length;) {
    const message = messages[index]!;
    if (message.kind === "step") {
      const steps: CadChatMessage[] = [];
      const start = index;
      while (index < messages.length && messages[index]!.kind === "step") {
        steps.push(messages[index]!);
        index += 1;
      }
      transcript.push(<ThinkingProcess
        key={`thinking-${start}-${steps[0]!.id}`}
        steps={steps}
        active={busy && index - 1 === lastStepIndex}
      />);
      continue;
    }
    if (
      confirmationLocked &&
      (asksForTextConfirmation(message.content) || parseMissingParameterLabels(message.content).length > 0)
    ) {
      index += 1;
      continue;
    }
    transcript.push(<MessageRenderer
      key={message.id}
      message={{
        id: message.id,
        role: message.role,
        content: normalizeCadConfirmAsk(message.content),
        createdAt: message.createdAt,
        ...(message.status ? { status: message.status } : {}),
      }}
    />);
    index += 1;
  }

  // 兼容已经部署的旧后端:它偶尔只写“请回复确认”却没登记方案。只要最后一条助手正文
  // 明确叫用户打字确认,前端仍把确认门按钮显示出来;真正能否出件继续由服务端硬闸判断。
  const asksForConfirmation =
    !confirmationLocked &&
    (awaitingConfirmation || Boolean(lastAssistantText && asksForTextConfirmation(lastAssistantText.content)));
  const recognitionSeed = messages.find(
    (message) =>
      message.role === "user" &&
      message.kind === "text" &&
      message.content.trimStart().startsWith("CAD 图纸识别结果"),
  );
  const recognitionFeatures = recognitionSeed?.content.match(/结构特征：([^\n]+)/)?.[1] ?? "";
  const recognitionHasGear = recognitionFeatures
    ? /齿轮|齿圈|花键/.test(recognitionFeatures) && !hasExplicitNoGearMention(recognitionFeatures)
    : null;
  const conversationHasNoGear = recognitionHasGear === false || messages.some(
    (message) =>
      message.role === "user" &&
      message.kind === "text" &&
      hasExplicitNoGearMention(message.content),
  );
  const missingLabels = (lastAssistantText ? parseMissingParameterLabels(lastAssistantText.content) : [])
    .filter((label) => !(conversationHasNoGear && /齿形位置|齿轮位置|齿圈位置/.test(label)));
  const missingKey = `${requestToken}|${missingLabels.join("|")}`;
  const missingValues =
    missingLabels.map((_, index) =>
      missingEdit?.key === missingKey ? missingEdit.values[index] ?? "" : "",
    );
  const registeredPlan = latestRegisteredDesignPlan(messages);
  const lastMissingTextIndex = messages.findLastIndex(
    (message) => message.kind === "text" && parseMissingParameterLabels(message.content).length > 0,
  );
  const lastPlanStepIndex = messages.findLastIndex(
    (message) => message.kind === "step" && message.step === DESIGN_PLAN_STEP,
  );
  const missingIsLatest = lastMissingTextIndex >= 0 && lastMissingTextIndex >= lastPlanStepIndex;
  const showMissingGate =
    !confirmationLocked &&
    Boolean(missingLabels.length) &&
    (!awaitingConfirmation || missingIsLatest) &&
    !submittedMissingKeys.includes(missingKey);
  const lastFailureIndex = messages.findLastIndex((message) => message.kind === "step" && Boolean(message.failure));
  const lastSuccessIndex = messages.findLastIndex(
    (message) => message.kind === "step" && (message.step === "建模完成" || message.step === "重建完成"),
  );
  const failureMessage = lastFailureIndex > lastSuccessIndex ? messages[lastFailureIndex] : undefined;
  const failure = failureMessage?.failure;
  const failureParameters = failure
    ? Object.entries(failure.parameters).map(([name, definition]) => ({
        name,
        label: definition.label || name,
        value: String(definition.value),
      }))
    : [];
  const failureKey = failure ? `${failure.cadModelId}|${failure.errorMessage}` : "";
  const planHasAgentFill = registeredPlan?.params.some(
    (param) => param.source === "agent" || param.source === "inferred",
  ) ?? false;
  // 一旦本方案里有 Agent 补全值，就整份关键参数一起核对。只显示 agent 参数会把同一轮
  // 由图纸读取、但用户尚未最终过目的外径/孔径/齿数等跳过去，制造“缺了三个只确认一个”的错觉。
  const planReviewParams = planHasAgentFill ? registeredPlan?.params ?? [] : [];
  const planReviewKey = `${requestToken}|${planReviewParams.map((param) => `${param.label}=${param.value}`).join("|")}`;
  const planReviewValues = planReviewParams.map((param, index) =>
    reviewEdit?.key === planReviewKey ? reviewEdit.values[index] ?? param.value : param.value,
  );
  const showPlanReviewGate =
    !confirmationLocked &&
    awaitingConfirmation &&
    Boolean(planReviewParams.length) &&
    !submittedReviewKeys.includes(planReviewKey);
  const failureValues = failureParameters.map((param, index) =>
    failureEdit?.key === failureKey ? failureEdit.values[index] ?? param.value : param.value,
  );
  const showFailureGate = Boolean(failure) && !submittedFailureKeys.includes(failureKey);
  const showConfirmGate = !showFailureGate && !showMissingGate && !showPlanReviewGate && shouldShowCadConfirmGate({
    awaitingConfirmation,
    asksForTextConfirmation: asksForConfirmation,
    confirmationLocked,
  });

  // 流式正文、思考步骤和底部操作区都会改变消息区的可用高度。等这一帧 DOM 落定后再把
  // scrollTop 推到底,否则 scrollHeight 还是旧值,滚动条会停在生成前的位置。
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const frame = window.requestAnimationFrame(() => {
      element.scrollTop = element.scrollHeight;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [
    messages,
    busy,
    error,
    awaitingConfirmation,
    showMissingGate,
    showPlanReviewGate,
    showFailureGate,
    showConfirmGate,
  ]);

  useEffect(() => {
    if (!busy || !confirmationLocked) return;
    const startedAt = Date.now();
    const tick = () => setBuildWaitSeconds(Math.floor((Date.now() - startedAt) / 1000));
    tick();
    const timer = window.setInterval(tick, 1_000);
    return () => window.clearInterval(timer);
  }, [busy, confirmationLocked]);

  const updateMissingValue = (index: number, value: string) => {
    const values = missingLabels.map((_, valueIndex) =>
      valueIndex === index ? value : missingValues[valueIndex] ?? "",
    );
    setMissingEdit({ key: missingKey, values });
  };

  const confirmAndSubmit = () => {
    if (busy) return;
    if (requestToken) {
      CONFIRMED_REQUEST_BY_PROJECT.set(projectId, requestToken);
      setConfirmedRequestToken(requestToken);
    }
    onSend(CAD_CONFIRM_TEXT);
  };

  const submitMissingParameters = () => {
    if (busy || !missingLabels.length) return;
    const values = missingLabels.map((label, index) => missingValues[index]?.trim() || `待补充：${label}`);
    onSend(buildMissingParameterMessage(missingLabels, values));
    SUBMITTED_MISSING_KEYS.add(missingKey);
    setSubmittedMissingKeys((current) =>
      current.includes(missingKey) ? current : [...current, missingKey].slice(-20),
    );
    setMissingEdit(null);
  };

  const requestAgentFill = () => {
    if (busy || !missingLabels.length) return;
    onSend(
      `请帮我补全这些缺少的必要参数：${missingLabels.join("、")}。补全后先登记方案让我确认，不要直接出件。`,
    );
    SUBMITTED_MISSING_KEYS.add(missingKey);
    setSubmittedMissingKeys((current) =>
      current.includes(missingKey) ? current : [...current, missingKey].slice(-20),
    );
    setMissingEdit(null);
  };

  const updateFailureValue = (index: number, value: string) => {
    const values = failureParameters.map((param, valueIndex) =>
      valueIndex === index ? value : failureValues[valueIndex] ?? param.value,
    );
    setFailureEdit({ key: failureKey, values });
  };

  const updatePlanReviewValue = (index: number, value: string) => {
    const values = planReviewParams.map((param, valueIndex) =>
      valueIndex === index ? value : planReviewValues[valueIndex] ?? param.value,
    );
    setReviewEdit({ key: planReviewKey, values });
  };

  const submitPlanReview = () => {
    if (busy || !planReviewParams.length) return;
    onSend(buildPlanReviewMessage(
      planReviewParams.map((param, index) => ({
        ...param,
        value: planReviewValues[index]?.trim() || param.value,
      })),
    ));
    SUBMITTED_REVIEW_KEYS.add(planReviewKey);
    setSubmittedReviewKeys((current) =>
      current.includes(planReviewKey) ? current : [...current, planReviewKey].slice(-20),
    );
    setReviewEdit(null);
  };

  const submitFailureRepair = () => {
    if (busy || !failure || !failureParameters.length) return;
    onSend(
      buildFailureRepairMessage({
        cadModelId: failure.cadModelId,
        parameters: failureParameters.map((param, index) => ({
          name: param.name,
          label: param.label,
          value: failureValues[index]?.trim() || param.value,
        })),
      }),
    );
    SUBMITTED_FAILURE_KEYS.add(failureKey);
    setSubmittedFailureKeys((current) =>
      current.includes(failureKey) ? current : [...current, failureKey].slice(-20),
    );
    setFailureEdit(null);
  };

  return (
    <div data-cad-chat-panel className="flex h-full min-h-0 flex-col">
      <div ref={scrollRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-3">
        {messages.length === 0 && (
          <div data-cad-chat-empty className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs leading-5 text-muted-foreground">
            说清主体几何与关键尺寸,我先出一份方案。
            <br />
            例:设计一个桌面空气净化器,高 250mm,圆角,顶部 OLED 屏。
          </div>
        )}

        {transcript}

        {error && (
          <div
            data-cad-chat-error
            className="rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-2 text-[12px] leading-5 text-foreground"
          >
            {error}
          </div>
        )}
      </div>

      {showFailureGate && failure ? (
        <div data-cad-build-failure className="border-t border-destructive/30 bg-destructive/5 px-3 py-2.5">
          <p className="text-[12px] font-medium text-destructive">
            建模失败{failure.featureId ? `：特征「${failure.featureId}」有问题` : ""}
          </p>
          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{failure.errorMessage}</p>
          {failureParameters.length ? (
            <div className="mt-2 space-y-1.5">
              {failureParameters.map((param, index) => (
                <label key={param.name} className="flex items-center gap-2 text-[11px]">
                  <span className="w-24 shrink-0 truncate text-muted-foreground" title={param.label}>
                    {param.label}
                  </span>
                  <CadParameterInput
                    label={param.label}
                    value={failureValues[index] ?? param.value}
                    disabled={busy}
                    numeric
                    onChange={(value) => updateFailureValue(index, value)}
                  />
                </label>
              ))}
            </div>
          ) : null}
          <button
            type="button"
            data-cad-failure-retry
            disabled={busy || !failureParameters.length}
            onClick={submitFailureRepair}
            className="mt-2 w-full rounded-md bg-primary px-3 py-2 text-[13px] font-medium text-primary-foreground disabled:opacity-50"
          >
            修改参数并重试
          </button>
        </div>
      ) : null}

      {showMissingGate && (
        <div data-cad-missing-fields className="border-t border-border bg-amber-500/10 px-3 py-2.5">
          <p className="mb-2 text-[12px] leading-5 text-foreground">
            系统检查到还有必要参数没有数值,请补充后重新核对方案。
          </p>
          <div className="mb-2 space-y-1.5">
            {missingLabels.map((label, index) => (
              <label key={`${label}-${index}`} className="flex items-center gap-2 text-[11px]">
                <span className="w-24 shrink-0 truncate text-muted-foreground" title={label}>
                  {label}
                </span>
                <CadParameterInput
                  label={label}
                  value={missingValues[index] ?? ""}
                  disabled={busy}
                  onChange={(value) => updateMissingValue(index, value)}
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            data-cad-missing-submit
            disabled={busy || missingValues.some((value) => !value.trim())}
            onClick={submitMissingParameters}
            className="w-full rounded-md bg-primary px-3 py-2 text-[13px] font-medium text-primary-foreground disabled:opacity-50"
          >
            提交缺失参数并重新核对
          </button>
          <button
            type="button"
            data-cad-missing-agent-fill
            disabled={busy}
            onClick={requestAgentFill}
            className="mt-1.5 w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] font-medium text-foreground hover:bg-accent disabled:opacity-50"
          >
            让 Agent 补全
          </button>
        </div>
      )}

      {showPlanReviewGate && (
        <div data-cad-plan-review className="border-t border-border bg-primary/5 px-3 py-2.5">
          <p className="mb-2 text-[12px] leading-5 text-foreground">
            以下参数包含 Agent 补全值，请整体确认或修改后再生成确认出件按钮。
          </p>
          {registeredPlan?.summary ? (
            <p className="mb-2 whitespace-pre-wrap text-[10px] leading-4 text-muted-foreground">
              {registeredPlan.summary}
            </p>
          ) : null}
          <div className="mb-2 space-y-1.5">
            {planReviewParams.map((param, index) => (
              <label key={`${param.label}-${index}`} className="flex items-center gap-2 text-[11px]">
                <span className="w-24 shrink-0 truncate text-muted-foreground" title={param.label}>
                  {param.label}
                </span>
                <CadParameterInput
                  label={param.label}
                  value={planReviewValues[index] ?? ""}
                  disabled={busy}
                  onChange={(value) => updatePlanReviewValue(index, value)}
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            data-cad-plan-review-submit
            disabled={busy || planReviewValues.some((value) => !value.trim())}
            onClick={submitPlanReview}
            className="w-full rounded-md bg-primary px-3 py-2 text-[13px] font-medium text-primary-foreground disabled:opacity-50"
          >
            确认这些参数
          </button>
        </div>
      )}

      {showConfirmGate && (
        <div data-cad-confirm-gate className="border-t border-border bg-muted/40 px-3 py-2.5">
          <p className="mb-2 text-[12px] leading-5 text-muted-foreground">
            方案已就绪。
            {typeof buildCostTicks === "number" ? `确认后将直接出件并扣 ${buildCostTicks} 积分。` : "确认后将直接出件并扣积分。"}
          </p>

          <button
            type="button"
            data-cad-confirm="build"
            disabled={busy}
            onClick={confirmAndSubmit}
            className="w-full rounded-md bg-primary px-3 py-2 text-[13px] font-medium text-primary-foreground disabled:opacity-50"
          >
            确认出件
          </button>
        </div>
      )}

      {busy && (
        <div
          data-cad-agent-busy
          className="flex items-center gap-2 border-t border-border bg-muted/30 px-3 py-2 text-[12px] text-muted-foreground"
        >
          <Loader2 className="size-3.5 shrink-0 animate-spin text-primary" />
          <span>
            {confirmationLocked
              ? `已确认出件,正在执行几何运算并导出文件… 已等待 ${Math.floor(buildWaitSeconds / 60)} 分 ${buildWaitSeconds % 60} 秒`
              : "正在处理这一步,请稍候…"}
          </span>
        </div>
      )}

      <form onSubmit={submit} className="border-t border-border p-2.5">
        <textarea
          data-cad-chat-input
          value={draft}
          disabled={busy}
          rows={2}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={busy ? "正在建模,请稍候…" : "描述你要的零件与尺寸(Enter 发送,Shift+Enter 换行)"}
          className="w-full resize-none rounded-md border border-border bg-background px-2.5 py-2 text-[13px] leading-5 text-foreground outline-none disabled:opacity-60"
        />
      </form>
    </div>
  );
}

export interface CadChatPanelProps {
  projectId: string;
  /** 出件单价(积分)。工作台从 `/api/cad/models` 拿到真值后传进来;没拿到就是 `null`。 */
  buildCostTicks?: number | null;
  /**
   * 本轮出件的 **CadModel id**(asset 事件带的是 `cadModelId`,不是 Asset id)。
   * ⚠️名字里写死 `CadModel` 不是啰嗦:清单是按 **Asset id** 索引的,两者混用的结果是
   * 「查不到、也不报错」—— 静默失效比报错难查得多(本会话就先踩了一次)。
   * 工作台据此刷新参数行,再用 `CadModel.assetId` 换出资产 id 去选中。
   */
  onBuiltCadModelIds?: (cadModelIds: string[]) => void;
  /**
   * 这一栏**当前是不是真的看得见**。默认 `true`(挂载即可见是常态)。
   * 只有首页交接的自动发送用它 —— 窄屏下这一栏是 `hidden xl:flex`,挂载 ≠ 可见,
   * 在看不见的时候自动发出去等于把那句话喂进虚空。调用方负责算这个事实。
   */
  visible?: boolean;
  /** 左栏统一识别移交来的首条文字;只在右栏可见时发送,不可见就继续寄存。 */
  seedMessage?: string;
  /** seed 的身份,保证同一句话再次移交也能触发。 */
  seedKey?: number;
  onSeedConsumed?: (key: number) => void;
  /** 每轮结束后通知工作台重拉模型列表,补上漏掉的 asset 事件或异步落库间隙。 */
  onTurnSettled?: () => void;
}

/** 接线层:把 `useCadChat` 的状态原样喂给上面那个纯组件。这里**不做任何判断**。 */
export default function CadChatPanel({
  projectId,
  buildCostTicks = null, // 默认「不知道」而不是默认 10:不知道就别说数字
  onBuiltCadModelIds,
  visible = true,
  seedMessage,
  seedKey,
  onSeedConsumed,
  onTurnSettled,
}: CadChatPanelProps) {
  const chat = useCadChat({ projectId });
  const built = chat.builtModelIds;

  // 首页对话框直达 3D 入口:寄存的那句话作为**首条**消息自动发出。规则住在 nextCadSeed 里。
  //
  // ⚠️`visible` 不是摆设:这一栏在 xl 以下是 `hidden xl:flex` —— DOM 挂着、人看不见。
  // 在那儿自动发出去,用户屏幕上什么都没有,而他一开浮层这一栏就被卸载、在飞的 SSE 被 dispose 掐断,
  // 那句话再也拿不回来(useCadChat 从不拉历史)。所以不可见时**不取**,留着等浮层打开。
  //
  // 不扣费由**服务端**保证:确认门的证据是「上一轮由服务端写进历史的 建模方案 step」,
  // 首条消息的 history 必然为空 → 任何建模工具都会被拒
  // (run-turn.ts 头注第 1 条;run-turn.test.ts「历史里没有方案 → 拒绝建模,service 未被调用」)。
  const send = chat.send;
  const messageCount = chat.messages.length;
  useEffect(() => {
    const handoff = nextCadSeed({ visible, messageCount });
    if (handoff) void send(handoff);
  }, [visible, messageCount, send]);

  // 统一识别入口的 seed 不等同于首页交接:它有明确的一次性身份,发送完成后由父层清除。
  useEffect(() => {
    const message = seedMessage?.trim();
    if (!visible || !message) return;
    let cancelled = false;
    void send(message).then(() => {
      if (!cancelled && seedKey !== undefined) onSeedConsumed?.(seedKey);
    });
    return () => {
      cancelled = true;
    };
  }, [visible, seedMessage, seedKey, send, onSeedConsumed]);

  // useEffectEvent 让回调永远读到最新实现,又不需要把它塞进依赖数组触发重复通知。
  const notifyBuilt = useEffectEvent((ids: string[]) => onBuiltCadModelIds?.(ids));
  const turnSettled = useEffectEvent(() => onTurnSettled?.());
  const wasBusyRef = useRef(false);
  // 出件是稀疏事件;控制器保证同一个 id 不会重复追加,所以数组引用只在真出件时才换。
  useEffect(() => {
    if (built.length > 0) notifyBuilt(built);
  }, [built]);

  useEffect(() => {
    if (wasBusyRef.current && !chat.busy) turnSettled();
    wasBusyRef.current = chat.busy;
  }, [chat.busy]);

  return (
    <CadChatPanelView
      projectId={projectId}
      messages={chat.messages}
      busy={chat.busy}
      awaitingConfirmation={chat.awaitingConfirmation}
      error={chat.error}
      buildCostTicks={buildCostTicks}
      onSend={(text) => {
        void chat.send(text);
      }}
    />
  );
}
