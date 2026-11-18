/**
 * A requirement's business obligation and its proof modality are different
 * concepts. `must_show` means the obligation is mandatory; this module says
 * whether the obligation is proven by pictures, trusted transcript text, or
 * both. It also compiles a small, auditable set of observable predicates.
 *
 * Important: a predicate is a request for evidence, not a model conclusion.
 * In particular, words such as “轻松” or “缓解尴尬” are never treated as
 * directly proven emotions or intentions. When the current inventory cannot
 * observe the required cue, callers must leave the requirement unmatched.
 */
export type EvidenceMode = "visual" | "audio" | "hybrid";

export function requiresAudioIndexForRequirements(requirements: readonly { kind: string; scriptQuote: string; evidenceMode?: string | null }[]) {
  return requirements.some((requirement) => requiresTranscriptEvidence(normalizeEvidenceMode(requirement.evidenceMode, requirement)));
}

export const REQUIREMENT_EVIDENCE_PLAN_VERSION = "requirement-evidence-plan-v3-direct-interaction-observation" as const;

export type RequirementEvidencePredicate = Readonly<{
  /** A finite predicate name, never a provider-authored semantic claim. */
  kind: "ocr_text" | "transcript_turn" | "facial_cue" | "interaction_turn" | "observable_action" | "interaction_intent";
  /** The evidence surface that is allowed to satisfy this predicate. */
  evidenceSurface: "visible_text" | "transcript" | "facial_cue" | "interaction_cue" | "action";
  /** Exact text is used only for OCR. It is normalized locally before comparison. */
  expectedText?: string;
  /** Finite observable labels. A candidate may satisfy any one listed label. */
  expectedValues?: readonly string[];
  /** Human-readable audit label copied from the script vocabulary. */
  label: string;
}>;

export type RequirementEvidencePlan = Readonly<{
  version: typeof REQUIREMENT_EVIDENCE_PLAN_VERSION;
  kind: string;
  scriptQuote: string;
  evidenceMode: EvidenceMode;
  /**
   * True when the language itself fixes the proof modality. An explicit model
   * value may not weaken this requirement (for example OCR -> audio).
   */
  modeLocked: boolean;
  predicates: readonly RequirementEvidencePredicate[];
}>;

export type InventoryPlanEligibility = Readonly<{
  eligible: boolean;
  reason: string | null;
}>;

/**
 * A candidate may carry the already-joined transcript used by the overview
 * selector, or the segment array used by the deep script matcher.  Keeping
 * this boundary structural lets both callers use the same fail-closed
 * predicate without turning a provider's free-form explanation into audio
 * evidence.
 */
type TranscriptEvidence = string | readonly Readonly<{ text?: unknown }>[] | undefined;
type CurrentInventoryCandidate = Readonly<{
  visibleText: readonly string[];
  actions?: readonly string[];
  description?: string;
  facialCues?: readonly string[];
  interactionCues?: readonly string[];
  transcript?: TranscriptEvidence;
}>;

const AUDIO_KINDS = new Set(["audio", "narration", "dialogue", "speech", "must_hear"]);
const OCR_LABEL_PATTERN = /(?:字幕|屏幕(?:上)?文字|画面文字|片头(?:文字)?|文字提示|title\s*card|on[-\s]?screen\s*text)\s*(?:提示|显示|写着|为|是|[:：])?\s*[“”"'「」]?([^“”"'「」。；;！!？?]+)[“”"'「」]?/iu;
const OCR_KEYWORD_PATTERN = /(?:字幕|屏幕(?:上)?文字|画面文字|片头(?:文字)?|文字提示|title\s*card|on[-\s]?screen\s*text)/iu;
const FACIAL_CUE_PATTERN = /(?:笑着?|微笑(?:着)?|笑容|表情|皱眉|流泪|哭着?)/u;
const INTERACTION_RESPONSE_PATTERN = /(?:(?:笑着?|微笑(?:着)?|笑容|表情).{0,12}(?:回应|回答|回复)|(?:回应|回答|回复).{0,12}(?:对方|她|他|大家))/u;
const INTERACTION_OBSERVATION_PATTERN = /(?:观察|盯着|注视|看着|看向|望向|回头|回望|转头|转向)/u;
const SUBJECTIVE_INTERACTION_PATTERN = /(?:轻松(?:的话|地|语气)?|缓解尴尬|化解尴尬|打破僵局|安慰(?:对方)?|安抚(?:对方)?|活跃气氛|缓和气氛|让.{0,12}(?:放松|不尴尬))/u;
const TRANSCRIPT_TURN_PATTERN = /(?:旁白|配音|台词|对白|说(?:道)?|告诉|表示|询问|问道|回答|解释|承认|听到|听见|用.{0,12}(?:话|语气))/u;
// A single trailing/leading quotation mark is common when ScriptCompiler
// splits a longer visual direction into individual requirement fragments
// (for example `抗摔”`).  It is not enough to prove spoken dialogue.  Require
// a matched quote pair before treating a bare fragment as audio evidence.
const QUOTED_SPEECH_PATTERN = /“[^”]{1,160}”|「[^」]{1,160}」|"[^"]{1,160}"/u;
// Product scripts frequently put the exact on-screen copy in quotation marks:
// “出现 ‘B&O’”、 “给出 ‘防泼’”、 “只出现 ‘重新设计聆听体验’”。 Those
// are picture/editing directions, not a claim that the words were spoken.  It
// must be classified before the generic quoted-speech fallback below.
const VISUAL_PRESENTATION_PATTERN = /(?:出现|呈现|显示|闪出|给出|对应|重点表现|只出现|转入|画面(?:为|是|中)|片头).{0,96}[“”"「」]/u;
const CROSS_MODAL_SEQUENCE_PATTERN = /(?:(?:听到|听见).{0,24}(?:后|之后)|(?:对白|台词|回答|解释).{0,24}(?:后|之后).{0,24}(?:表情|动作|反应|变化))/u;

/** Physical actions are observable inventory facts, unlike social intent. */
const OBSERVABLE_ACTION_PATTERNS: readonly Readonly<{
  pattern: RegExp;
  expectedValues: readonly string[];
  label: string;
}>[] = [
  { pattern: /抱起|抱住|拥抱|环抱|搂住/u, expectedValues: ["holding", "hugging", "embracing", "carrying"], label: "可观察的抱持/拥抱动作" },
  { pattern: /扶住|扶着|搀扶/u, expectedValues: ["supporting", "holding", "扶住"], label: "可观察的搀扶动作" },
  { pattern: /抚摸|触摸|摸着?|碰到/u, expectedValues: ["touching", "caressing", "touch"], label: "可观察的触摸动作" },
  { pattern: /递给|递出|交给|接过|拿给/u, expectedValues: ["gesture_exchange", "handing", "receiving", "holding"], label: "可观察的物品交接动作" },
  { pattern: /跑到|跑进|跑入|走向|走到|走进|走入|靠近|来到|移动|进入(?:树林|森林|林地)/u, expectedValues: ["walking", "approaching", "moving", "running"], label: "可观察的移动/进入动作" },
  { pattern: /跪/u, expectedValues: ["kneeling"], label: "可观察的跪姿动作" },
  { pattern: /鞠躬/u, expectedValues: ["bowing"], label: "可观察的鞠躬动作" },
  { pattern: /停住|停下|停止|表现出反应|作出反应|出现反应|反应/u, expectedValues: ["stopping", "reaction", "reacting", "responding"], label: "可观察的停住/反应动作" },
  { pattern: /清洗|刷锅|刷洗|焯水|熬卤|搅拌|搅动/u, expectedValues: ["washing", "scrubbing", "boiling", "stirring"], label: "可观察的处理/烹饪动作" },
];

export function compileRequirementEvidencePlan(input: Readonly<{ kind: string; scriptQuote: string }>): RequirementEvidencePlan {
  const kind = input.kind.trim().toLocaleLowerCase();
  const scriptQuote = input.scriptQuote.trim();
  const predicates: RequirementEvidencePredicate[] = [];

  if (AUDIO_KINDS.has(kind)) {
    predicates.push({ kind: "transcript_turn", evidenceSurface: "transcript", label: "脚本标注的语音/旁白" });
    return plan(kind, scriptQuote, "audio", true, predicates);
  }
  if (kind !== "must_show") return plan(kind, scriptQuote, "visual", false, predicates);

  const ocrText = expectedOcrText(scriptQuote);
  if (ocrText) {
    predicates.push({ kind: "ocr_text", evidenceSurface: "visible_text", expectedText: ocrText, label: `画面文字“${ocrText}”` });
    // A title card/subtitle is a pixel/OCR claim. It must never silently be
    // downgraded to ASR just because a model supplied evidenceMode=audio.
    return plan(kind, scriptQuote, "visual", true, predicates);
  }

  if (VISUAL_PRESENTATION_PATTERN.test(scriptQuote)) {
    // Do not manufacture a single OCR predicate for a montage containing
    // several successive labels: the inventory window is intentionally one
    // immutable shot, while those labels can legitimately span the beat. The
    // visual provider remains responsible for judging the described display.
    return plan(kind, scriptQuote, "visual", true, predicates);
  }

  const hasFacialCue = FACIAL_CUE_PATTERN.test(scriptQuote);
  const hasInteractionResponse = INTERACTION_RESPONSE_PATTERN.test(scriptQuote);
  const hasInteractionTurn = hasInteractionResponse || INTERACTION_OBSERVATION_PATTERN.test(scriptQuote);
  const hasSubjectiveInteraction = SUBJECTIVE_INTERACTION_PATTERN.test(scriptQuote);
  const hasTranscriptTurn = TRANSCRIPT_TURN_PATTERN.test(scriptQuote) || QUOTED_SPEECH_PATTERN.test(scriptQuote);
  const observableActions = observableActionPredicates(scriptQuote);
  const hasObservableAction = observableActions.length > 0;

  if (hasFacialCue) predicates.push({ kind: "facial_cue", evidenceSurface: "facial_cue", expectedValues: facialCueValues(scriptQuote), label: "可见表情/面部动作" });
  if (hasInteractionTurn) predicates.push({ kind: "interaction_turn", evidenceSurface: "interaction_cue", expectedValues: interactionCueValues(scriptQuote), label: "可见的互动轮次动作" });
  predicates.push(...observableActions);
  if (hasSubjectiveInteraction && !hasObservableAction && !hasTranscriptTurn) {
    // This deliberately names the missing observation surface rather than
    // asking a model to infer mood, causality, or social intent from a frame.
    predicates.push({ kind: "interaction_intent", evidenceSurface: "interaction_cue", label: "可观察的互动转变（不能用主观情绪推断替代）" });
  }
  if (hasTranscriptTurn || hasInteractionResponse) predicates.push({ kind: "transcript_turn", evidenceSurface: "transcript", label: "可信同窗口台词/旁白" });

  if (hasSubjectiveInteraction && hasTranscriptTurn && !hasFacialCue && !hasInteractionTurn && !hasObservableAction) {
    // When the script explicitly says the social effect is achieved through
    // spoken words, the direct evidence is the trusted same-window wording.
    // The final semantic matcher still decides whether those words satisfy
    // the quote; inventory merely proves that real transcript exists.
    return plan(kind, scriptQuote, "audio", true, predicates);
  }

  if (hasFacialCue || hasInteractionTurn || hasSubjectiveInteraction || hasObservableAction) {
    // A facial/interaction requirement must include visual proof. When it
    // also refers to speech, preserve both halves instead of allowing ASR to
    // prove a smile or a response relationship by itself.
    return plan(kind, scriptQuote, hasTranscriptTurn || hasInteractionResponse ? "hybrid" : "visual", true, predicates);
  }
  if (CROSS_MODAL_SEQUENCE_PATTERN.test(scriptQuote)) return plan(kind, scriptQuote, "hybrid", true, predicates);
  if (hasTranscriptTurn) return plan(kind, scriptQuote, "audio", true, predicates);
  return plan(kind, scriptQuote, "visual", false, predicates);
}

export function inferEvidenceMode(input: Readonly<{ kind: string; scriptQuote: string }>): EvidenceMode {
  return compileRequirementEvidencePlan(input).evidenceMode;
}

/**
 * Explicit output from the ScriptCompiler is useful for ambiguous prose, but
 * it is not allowed to weaken a deterministic modality embedded in the
 * script. This also repairs legacy rows whose model output said `audio` for
 * an OCR or facial-expression requirement.
 */
export function normalizeEvidenceMode(value: unknown, fallback: Readonly<{ kind: string; scriptQuote: string }>): EvidenceMode {
  const compiled = compileRequirementEvidencePlan(fallback);
  if (compiled.modeLocked) return compiled.evidenceMode;
  if (value === "visual" || value === "audio" || value === "hybrid") return value;
  return compiled.evidenceMode;
}

/**
 * Build the canonical plan used at every provider boundary. Explicit model
 * modes are honoured only when the script language did not lock a modality;
 * an audio/hybrid override also gets an explicit transcript predicate so the
 * plan cannot disagree with its mode. Persisted/provider-supplied predicates
 * are never accepted as an authority here.
 */
export function canonicalizeRequirementEvidencePlan(input: Readonly<{ kind: string; scriptQuote: string; evidenceMode?: unknown }>): RequirementEvidencePlan {
  const requirement = { kind: input.kind, scriptQuote: input.scriptQuote } as const;
  const compiled = compileRequirementEvidencePlan(requirement);
  const evidenceMode = normalizeEvidenceMode(input.evidenceMode, requirement);
  if (evidenceMode === compiled.evidenceMode) return compiled;
  const predicates = [...compiled.predicates];
  if (requiresTranscriptEvidence(evidenceMode) && !predicates.some((predicate) => predicate.kind === "transcript_turn")) {
    predicates.push({ kind: "transcript_turn", evidenceSurface: "transcript", label: "可信同窗口台词/旁白" });
  }
  return { ...compiled, evidenceMode, predicates };
}

export function requiresVisualEvidence(mode: EvidenceMode) {
  return mode === "visual" || mode === "hybrid";
}

export function requiresTranscriptEvidence(mode: EvidenceMode) {
  return mode === "audio" || mode === "hybrid";
}

/**
 * The neutral overview inventory currently persists visibleText but not
 * canonical facial-cue or interaction-cue fields. This gate makes that gap
 * explicit: no second-pass selector may substitute an inferred emotion or
 * intention for the missing observable field.
 */
export function currentInventoryEligibility(plan: RequirementEvidencePlan): InventoryPlanEligibility {
  // facialCue / interactionCue are finite direct labels in the current v3
  // inventory contract. `interaction_intent` intentionally remains
  // unsupported: a turn, nod, or smile does not prove that somebody relieved
  // awkwardness or had a particular emotional intention.
  const unsupported = plan.predicates.find((predicate) => predicate.kind === "interaction_intent");
  if (!unsupported) return { eligible: true, reason: null };
  return {
    eligible: false,
    reason: `脚本要求需要${unsupported.label}，但该条件属于互动意图而非可观察事实；系统不会用情绪、意图或台词猜测替代。`,
  };
}

/** Applies only deterministic predicates that the current inventory exposes. */
export function candidateSatisfiesCurrentInventoryPlan(plan: RequirementEvidencePlan, input: CurrentInventoryCandidate): boolean {
  return plan.predicates.every((predicate) => {
    if (predicate.kind === "ocr_text") return input.visibleText.some((value) => normalizedEvidenceText(value).includes(normalizedEvidenceText(predicate.expectedText || "")));
    if (predicate.kind === "observable_action") return hasExpectedAction(input.actions || [], input.description, predicate.expectedValues);
    if (predicate.kind === "facial_cue") return hasExpectedCue(input.facialCues || [], predicate.expectedValues);
    if (predicate.kind === "interaction_turn") return hasExpectedCue(input.interactionCues || [], predicate.expectedValues);
    if (predicate.kind === "transcript_turn") return hasTranscriptEvidence(input.transcript);
    // Intention predicates are denied by currentInventoryEligibility before
    // this function is called. Keep the default conservative if a caller
    // invokes this helper directly with a hand-built plan.
    return false;
  });
}

export function missingDeterministicPlanReason(plan: RequirementEvidencePlan, candidates: readonly CurrentInventoryCandidate[]): string | null {
  const ocr = plan.predicates.find((predicate) => predicate.kind === "ocr_text");
  if (ocr && !candidates.some((candidate) => candidate.visibleText.some((value) => normalizedEvidenceText(value).includes(normalizedEvidenceText(ocr.expectedText || ""))))) {
    return `初次 VisualInventory 未识别到要求的 OCR 文字“${ocr.expectedText}”；系统不会把近似台词或时间跨度推断成画面字幕。`;
  }
  const action = plan.predicates.find((predicate) => predicate.kind === "observable_action");
  if (action && !candidates.some((candidate) => hasExpectedAction(candidate.actions || [], candidate.description, action.expectedValues))) {
    return `初次 VisualInventory 未识别到要求的可观察动作（${(action.expectedValues || []).join("/")}）；系统不会把人物同框或主观意图当作动作证据。`;
  }
  const facial = plan.predicates.find((predicate) => predicate.kind === "facial_cue");
  if (facial && !candidates.some((candidate) => hasExpectedCue(candidate.facialCues || [], facial.expectedValues))) {
    return `初次 VisualInventory 未识别到要求的可见面部动作（${(facial.expectedValues || []).join("/")}）；系统不会把情绪文字或台词当作表情证据。`;
  }
  const interaction = plan.predicates.find((predicate) => predicate.kind === "interaction_turn");
  if (interaction && !candidates.some((candidate) => hasExpectedCue(candidate.interactionCues || [], interaction.expectedValues))) {
    return `初次 VisualInventory 未识别到要求的可见互动轮次动作；系统不会把单独的台词或人物同框推断成回应。`;
  }
  const transcript = plan.predicates.find((predicate) => predicate.kind === "transcript_turn");
  if (transcript && !candidates.some((candidate) => hasTranscriptEvidence(candidate.transcript))) {
    return "候选窗口没有同窗口可信转写（ASR）；音频或混合要求不能靠视觉描述、口部运动或模型猜测放行。";
  }
  // Hybrid/direct-cue obligations must be proven by one immutable analysis
  // window. Do not combine a smile from one shot with a transcript from
  // another shot merely because each predicate exists somewhere in the pool.
  if (plan.predicates.length && !candidates.some((candidate) => candidateSatisfiesCurrentInventoryPlan(plan, candidate))) {
    return "没有同一分析窗口同时满足该要求的全部可观察证据；系统不会拼接不同窗口的表情、互动或转写来放行。";
  }
  return null;
}

export function serializeRequirementEvidencePlan(plan: RequirementEvidencePlan) {
  return {
    version: plan.version,
    kind: plan.kind,
    scriptQuote: plan.scriptQuote,
    evidenceMode: plan.evidenceMode,
    modeLocked: plan.modeLocked,
    predicates: plan.predicates.map((predicate) => ({ ...predicate })),
  };
}

/**
 * Reads only a plan that exactly belongs to this requirement. Any missing or
 * malformed persisted value is rebuilt deterministically from script text.
 */
export function requirementEvidencePlanFromQueryPack(value: unknown, requirement: Readonly<{ kind: string; scriptQuote: string; evidenceMode?: unknown }>): RequirementEvidencePlan {
  const fallback = canonicalizeRequirementEvidencePlan(requirement);
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback;
  const plans = (value as Record<string, unknown>).requirementPlans;
  if (!Array.isArray(plans)) return fallback;
  const matching = plans.find((entry) => entry && typeof entry === "object" && !Array.isArray(entry)
    && (entry as Record<string, unknown>).kind === fallback.kind
    && (entry as Record<string, unknown>).scriptQuote === fallback.scriptQuote);
  if (!matching) return fallback;
  const parsed = parsePersistedPlan(matching);
  if (!parsed) return fallback;
  // QueryPack is durable input, not an authority. Rebuild when a restored or
  // hand-edited plan differs from today's deterministic compiler, especially
  // when it would weaken a locked modality or drop a predicate.
  return JSON.stringify(serializeRequirementEvidencePlan(parsed)) === JSON.stringify(serializeRequirementEvidencePlan(fallback)) ? parsed : fallback;
}

function plan(kind: string, scriptQuote: string, evidenceMode: EvidenceMode, modeLocked: boolean, predicates: readonly RequirementEvidencePredicate[]): RequirementEvidencePlan {
  return { version: REQUIREMENT_EVIDENCE_PLAN_VERSION, kind, scriptQuote, evidenceMode, modeLocked, predicates };
}

function observableActionPredicates(scriptQuote: string): readonly RequirementEvidencePredicate[] {
  return OBSERVABLE_ACTION_PATTERNS
    .filter(({ pattern }) => pattern.test(scriptQuote))
    .map(({ expectedValues, label }) => ({
      kind: "observable_action" as const,
      evidenceSurface: "action" as const,
      expectedValues,
      label,
    }));
}

function interactionCueValues(scriptQuote: string): readonly string[] {
  if (INTERACTION_RESPONSE_PATTERN.test(scriptQuote)) return ["turn_toward_other", "alternating_mouth_movement", "head_nod", "gesture_exchange"];
  return ["turn_toward_other", "head_nod"];
}

function expectedOcrText(quote: string): string | null {
  const match = quote.match(OCR_LABEL_PATTERN);
  if (!match || !OCR_KEYWORD_PATTERN.test(quote)) return null;
  const candidate = match[1]?.trim().replace(/^[“”"'「」]+|[“”"'「」]+$/gu, "").trim();
  // Avoid treating a bare phrase such as “字幕” as an OCR assertion.
  return candidate && candidate.length <= 160 ? candidate : null;
}

function normalizedEvidenceText(value: string) {
  return value.toLocaleLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
}

function parsePersistedPlan(value: unknown): RequirementEvidencePlan | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  if (item.version !== REQUIREMENT_EVIDENCE_PLAN_VERSION || typeof item.kind !== "string" || typeof item.scriptQuote !== "string" || !["visual", "audio", "hybrid"].includes(String(item.evidenceMode)) || typeof item.modeLocked !== "boolean" || !Array.isArray(item.predicates)) return null;
  const predicates: RequirementEvidencePredicate[] = [];
  for (const raw of item.predicates) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const predicate = raw as Record<string, unknown>;
    const validKinds = ["ocr_text", "transcript_turn", "facial_cue", "interaction_turn", "observable_action", "interaction_intent"] as const;
    const validSurfaces = ["visible_text", "transcript", "facial_cue", "interaction_cue", "action"] as const;
    if (!validKinds.includes(predicate.kind as RequirementEvidencePredicate["kind"]) || !validSurfaces.includes(predicate.evidenceSurface as RequirementEvidencePredicate["evidenceSurface"]) || typeof predicate.label !== "string") return null;
    if (predicate.expectedText !== undefined && typeof predicate.expectedText !== "string") return null;
    if (predicate.expectedValues !== undefined && (!Array.isArray(predicate.expectedValues) || predicate.expectedValues.some((entry) => typeof entry !== "string" || !entry.trim()))) return null;
    predicates.push({
      kind: predicate.kind as RequirementEvidencePredicate["kind"],
      evidenceSurface: predicate.evidenceSurface as RequirementEvidencePredicate["evidenceSurface"],
      ...(typeof predicate.expectedText === "string" ? { expectedText: predicate.expectedText } : {}),
      ...(Array.isArray(predicate.expectedValues) ? { expectedValues: predicate.expectedValues as string[] } : {}),
      label: predicate.label,
    });
  }
  return {
    version: REQUIREMENT_EVIDENCE_PLAN_VERSION,
    kind: item.kind,
    scriptQuote: item.scriptQuote,
    evidenceMode: item.evidenceMode as EvidenceMode,
    modeLocked: item.modeLocked,
    predicates,
  };
}

function facialCueValues(quote: string): readonly string[] {
  if (/(?:笑着?|微笑(?:着)?|笑容)/u.test(quote)) return ["smile"];
  if (/皱眉/u.test(quote)) return ["frown"];
  if (/(?:流泪|哭着?)/u.test(quote)) return ["tears_visible"];
  return ["smile", "frown", "tears_visible"];
}

function hasExpectedCue(values: readonly string[], expected: readonly string[] | undefined) {
  if (!expected?.length) return values.length > 0;
  const available = new Set(values.map((value) => value.trim().toLocaleLowerCase()));
  return expected.some((value) => available.has(value.trim().toLocaleLowerCase()));
}

const ACTION_TEXT_ALIASES: Readonly<Record<string, readonly string[]>> = {
  holding: ["hold", "holding", "carry", "carrying", "抱"],
  hugging: ["hug", "hugging", "embrac", "拥抱"],
  embracing: ["embrac", "hug", "拥抱"],
  carrying: ["carry", "carrying", "hold", "抱起"],
  supporting: ["support", "assist", "扶", "搀扶"],
  touching: ["touch", "caress", "摸", "触摸"],
  caressing: ["caress", "touch", "抚摸"],
  touch: ["touch", "摸", "触摸"],
  gesture_exchange: ["exchange", "hand", "give", "receive", "递", "交接"],
  handing: ["hand", "give", "递", "交给"],
  receiving: ["receive", "take", "接过"],
  walking: ["walk", "approach", "move", "run", "走", "跑", "靠近"],
  approaching: ["approach", "move toward", "walk toward", "靠近", "走向"],
  moving: ["move", "approach", "walk", "run", "移动"],
  stopping: ["stop", "stopping", "stops", "停住", "停下", "停止"],
  reaction: ["reaction", "react", "reacting", "respond", "responding", "反应"],
  reacting: ["reaction", "react", "reacting", "respond", "responding", "反应"],
  responding: ["reaction", "react", "reacting", "respond", "responding", "反应"],
  kneeling: ["kneel", "跪"],
  bowing: ["bow", "鞠躬"],
  washing: ["wash", "clean", "清洗"],
  scrubbing: ["scrub", "刷"],
  boiling: ["boil", "焯", "熬"],
  stirring: ["stir", "搅拌", "搅动"],
};

function hasExpectedAction(actions: readonly string[], description: string | undefined, expected: readonly string[] | undefined) {
  if (hasExpectedCue(actions, expected)) return true;
  if (!description?.trim() || !expected?.length) return false;
  const facts = description.toLocaleLowerCase();
  return expected.some((value) => (ACTION_TEXT_ALIASES[value.toLocaleLowerCase()] || [value.toLocaleLowerCase()]).some((alias) => facts.includes(alias)));
}

function hasTranscriptEvidence(value: TranscriptEvidence): boolean {
  if (typeof value === "string") return Boolean(value.trim());
  if (!Array.isArray(value)) return false;
  return value.some((segment) => typeof segment?.text === "string" && segment.text.trim().length > 0);
}
