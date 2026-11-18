/** 参数化 CAD 的建模方案行格式。服务端写入、服务端读取,前端只用它做确认锁与缺项检查。 */

export interface RegisteredDesignPlanParam {
  label: string;
  value: string;
  required?: boolean;
  source?: "user" | "drawing" | "agent" | "inferred";
}

export interface RegisteredDesignPlan {
  summary: string;
  params: RegisteredDesignPlanParam[];
}

const PARAM_MARKER = "\n参数：";
const PARAM_MAX = 20;

/** 方案登记消息的步骤名。服务端写、服务端认,模型挑不了。 */
export const DESIGN_PLAN_STEP = "建模方案";
/** 找方案的回看窗口(条)。太长会让一份很久以前的方案一直给确认门供证据。 */
const PLAN_LOOKBACK = 12;

/** propose_design_plan 的一行思考链文案(与 parseDesignPlanLine 互为逆运算)。 */
export function designPlanLine(args: Record<string, unknown>): string {
  const summary = typeof args.summary === "string" ? args.summary.trim() : "";
  const params = Array.isArray(args.params) ? args.params : [];
  const parts: string[] = [];
  for (const param of params) {
    if (!param || typeof param !== "object") continue;
    const record = param as Record<string, unknown>;
    const label = typeof record.label === "string" ? record.label.trim() : "";
    const value = typeof record.value === "string" ? record.value.trim() : "";
    const source = record.source === "user" || record.source === "drawing" || record.source === "agent" || record.source === "inferred"
      ? record.source
      : "";
    if (!label) continue;
    parts.push(value ? `${label}（${value}${source ? `|source=${source}` : ""}）` : label);
  }
  const table = parts.length ? `${PARAM_MARKER}${parts.join("；")}` : "";
  const text = `${summary}${table}`.trim();
  return text || "已给出建模方案，待你确认。";
}

/**
 * designPlanLine 的逆运算。模型若把同一个标记塞进 summary,最后一次出现才算数
 * (真方案永远拼在最后)。解析不出参数表就退化成 params=[],永不抛。
 */
export function parseDesignPlanLine(detail: unknown): RegisteredDesignPlan {
  if (typeof detail !== "string" || !detail.trim()) return { summary: "", params: [] };
  const idx = detail.lastIndexOf(PARAM_MARKER);
  if (idx < 0) return { summary: detail.trim().slice(0, 300), params: [] };
  const summary = detail.slice(0, idx).trim().slice(0, 300);
  const params: RegisteredDesignPlanParam[] = [];
  for (const part of detail.slice(idx + PARAM_MARKER.length).split("；")) {
    const item = part.trim();
    if (!item) continue;
    const match = item.match(/^([\s\S]*?)（([\s\S]*)）$/);
    const label = (match ? match[1] : item).replace(/\s+/g, " ").trim().slice(0, 40);
    if (!label) continue;
    const rawValue = match ? match[2].replace(/\s+/g, " ").trim() : "";
    const sourceMatch = rawValue.match(/\|source=(user|drawing|agent|inferred)$/);
    const value = rawValue.replace(/\|source=(?:user|drawing|agent|inferred)$/, "").trim().slice(0, 60);
    params.push({
      label,
      value,
      ...(sourceMatch ? { source: sourceMatch[1] as RegisteredDesignPlanParam["source"] } : {}),
    });
    if (params.length >= PARAM_MAX) break;
  }
  return { summary, params };
}

/**
 * 旧后端可能只在正文里列参数、没把 params 写进工具参数。这里只做保守回填:
 * 每项必须是「标签：值」且值里含数字,避免把普通说明句误当尺寸。
 */
export function parsePlanParametersFromText(text: string): RegisteredDesignPlanParam[] {
  const params: RegisteredDesignPlanParam[] = [];
  const seen = new Set<string>();
  const genericLabel = /^(?:参数|关键参数|尺寸|关键尺寸)$/;

  const pushParam = (rawLabel: string, rawValue: string) => {
    const label = rawLabel.replace(/[*_`]/g, "").trim();
    const value = rawValue.replace(/[*_`]/g, "").trim();
    if (!label || !value || !/\d/.test(value) || genericLabel.test(label) || seen.has(label)) return;
    seen.add(label);
    params.push({ label, value });
  };

  // 先处理旧后端的整段参数表:“参数：长（100mm）；宽（60mm）；...”。这一段必须先于
  // 通用回填,否则“参数”会被误当成字段名,并制造一个每次都变的新方案指纹。
  const marker = Math.max(text.lastIndexOf("参数："), text.lastIndexOf("参数:"));
  if (marker >= 0) {
    for (const part of text.slice(marker + 3).split(/[；;\n·]/)) {
      const item = part.trim();
      if (!item) continue;
      const parenthesized = item.match(/^([\s\S]*?)（([\s\S]*)）$/);
      const colon = item.match(/^([^：:]{1,30})[：:]\s*(.+)$/);
      const label = parenthesized?.[1] ?? colon?.[1] ?? "";
      const value = parenthesized?.[2] ?? colon?.[2] ?? "";
      pushParam(label, value);
      if (params.length >= PARAM_MAX) break;
    }
    if (params.length) return params;
  }

  const pattern = /(?:^|[·\n;；])\s*(?:[-*]\s*)?([^：:\n·;；]{1,30})\s*[：:]\s*([^·\n;；]{1,40})/g;
  for (const match of text.matchAll(pattern)) {
    const label = match[1]!;
    if (/^(?:走线|模型|说明|方案)$/.test(label.trim())) continue;
    pushParam(label, match[2]!);
    if (params.length >= PARAM_MAX) break;
  }
  return params;
}

/** 历史里最近一次登记的方案(回看窗口内倒着找,第一条命中即返回)。 */
export function latestRegisteredDesignPlan(history: unknown): RegisteredDesignPlan | null {
  if (!Array.isArray(history)) return null;
  const window = history.slice(-PLAN_LOOKBACK);
  for (let i = window.length - 1; i >= 0; i--) {
    const item = window[i];
    if (!item || typeof item !== "object") continue;
    const { kind, step, content } = item as { kind?: unknown; step?: unknown; content?: unknown };
    if (kind !== "step" || step !== DESIGN_PLAN_STEP) continue;
    const plan = parseDesignPlanLine(content);
    if (!plan.params.length && typeof content === "string") {
      plan.params = parsePlanParametersFromText(content);
    }
    return plan.summary || plan.params.length ? plan : null;
  }
  return null;
}

export const PLAN_COMPLETION_PREFIX = "【参数补齐并继续出件】";
export const PLAN_REVIEW_PREFIX = "【确认Agent补全参数】";

export interface CadParameterChoice {
  value: string;
  label: string;
}

/**
 * 有限取值的参数直接给选择项，不能落成自由文本输入。
 * 未来新增枚举时在这里登记，前端就自动用带说明的下拉。
 */
export function cadParameterChoiceOptions(label: string): readonly CadParameterChoice[] | null {
  const compact = label.replace(/\s+/g, "");
  if (/齿形位置|齿轮位置|齿圈位置/.test(compact)) {
    return [
      { value: "内齿圈", label: "内齿圈（齿在内孔/内环边界）" },
      { value: "外齿圈", label: "外齿圈（齿在最外缘）" },
    ];
  }
  if (/第三维形状|三维形状|成形方式|主体类型/.test(compact)) {
    return [
      { value: "平板", label: "平板（主视图轮廓沿厚度方向拉伸）" },
      { value: "回转体", label: "回转体（剖视图轮廓绕中心线旋转）" },
    ];
  }
  if (/D的基准值|基准值.*D|D-?1\.5|台阶.*含义/i.test(compact)) {
    return [
      { value: "台阶高度差1.5mm", label: "0-1.5（不是 D-1.5）表示台阶高度差 1.5mm" },
      { value: "D另有基准值", label: "D 另有基准直径，图中其他位置标注" },
      { value: "未确定", label: "仍无法确定，需要查看原图或重新标注" },
    ];
  }
  return null;
}

export function cadParameterChoices(label: string): readonly string[] | null {
  return cadParameterChoiceOptions(label)?.map((choice) => choice.value) ?? null;
}

/**
 * 缺失参数列表只按顶层分隔符拆分。括号里的 `/` 是取值枚举（内齿圈/外齿圈），
 * 不是两个字段；之前按斜杠硬拆，正好把一项齿形位置拆成两行输入框。
 */
function splitMissingParameterList(text: string): string[] {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  for (const char of text) {
    if (char === "（" || char === "(") depth += 1;
    else if (char === "）" || char === ")") depth = Math.max(0, depth - 1);
    const separator = depth === 0 && /[、,，/；;·]/.test(char);
    if (separator) {
      if (current.trim()) parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim()) parts.push(current);
  return parts;
}

function normalizeMissingParameterLabel(raw: string): string {
  let cleaned = raw
    .replace(/^(?:参数|尺寸)[：:]?/, "")
    .replace(/^\s*(?:\d+[.、)]|[-*·•])\s*/, "")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  // 模型有时把整句解释塞进字段：“1. 第三维深度：图纸未标注…”。
  // 冒号前是参数名，冒号后是说明，不能整句当成新字段。
  const beforeColon = cleaned.split(/[：:]/, 1)[0]?.trim();
  if (beforeColon && beforeColon.length <= 30) cleaned = beforeColon;
  const parenthesized = cleaned.match(/^([^（(]+)[（(]([^）)]*)[）)]$/);
  if (parenthesized && cadParameterChoices(parenthesized[1]!)) {
    return parenthesized[1]!.trim().slice(0, 30);
  }
  cleaned = cleaned.replace(/[（(][^）)]*[）)]/g, "").replace(/\s+/g, "").trim();
  return cleaned.slice(0, 30);
}

export function isConfirmedPlanCompletion(text: string): boolean {
  return text.trim().startsWith(PLAN_COMPLETION_PREFIX);
}

export function isPlanReviewMessage(text: string): boolean {
  return text.trim().startsWith(PLAN_REVIEW_PREFIX);
}

/** 只识别系统明确报告缺失的字段;正常方案永远不会触发缺失参数弹窗。 */
export function parseMissingParameterLabels(text: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  // 缺参提示必须有冒号。少了这个限制，「请补充这些尺寸后再登记方案」这种普通说明
  // 会被整句误当成一个字段名，从而在方案已经登记后继续压住确认按钮。
  const block = /(?:缺少参数|缺少尺寸|还差参数|还缺参数|需要补充|请补充|请提供|需要人工填写)[：:]\s*([^\n。]+)/g;
  for (const match of text.matchAll(block)) {
    const labels = splitMissingParameterList(match[1]!)
      .map(normalizeMissingParameterLabel)
      .filter((label) => label && label.length <= 30);
    for (const label of labels) {
      if (!seen.has(label)) {
        seen.add(label);
        out.push(label);
      }
      if (out.length >= 8) return out;
    }
  }
  return out;
}

export function buildMissingParameterMessage(labels: readonly string[], values: readonly string[]): string {
  const parts = labels.map((label, index) => `${label}（${String(values[index] ?? "").trim()}）`);
  return `${PLAN_COMPLETION_PREFIX}缺少的参数已由我填写：${parts.join("；")}。请重新核对并登记完整方案；如果仍有必要参数缺失，继续列出缺项，不要出件。`;
}

export function buildPlanReviewMessage(params: readonly RegisteredDesignPlanParam[]): string {
  const parts = params.map((param) => `${param.label}（${param.value.trim()}）`);
  return `${PLAN_REVIEW_PREFIX}我已经确认或修改以下由 Agent 补全的参数：${parts.join("；")}。请把这些值作为已确认参数重新调用 propose_design_plan 登记方案；不要出件，登记后让我再次确认出件。`;
}

export const FAILURE_REPAIR_PREFIX = "【失败参数修复】";

export function isFailureRepairMessage(text: string): boolean {
  return text.trim().startsWith(FAILURE_REPAIR_PREFIX);
}

export function buildFailureRepairMessage(input: {
  cadModelId: string;
  parameters: readonly { name: string; label: string; value: string }[];
}): string {
  const patch = input.parameters.map((param) => `${param.name}=${param.value}`).join("；");
  return `${FAILURE_REPAIR_PREFIX}模型 id=${input.cadModelId}；修改参数：${patch}；请立即调用 update_parameters 重建，不要再次询问。`;
}
