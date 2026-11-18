/**
 * 口播材料窗的纯状态逻辑(与 React 解耦,可单测):两个材料槽的状态 → 底部按钮的可用性与文案。
 * 音色槽:empty(未传)/pending(录音已收到,等用户勾授权)/enrolling(建音色中)/ready(已就绪)/error(失败)。
 * 人像槽:empty/checking(预检中)/ok(过检)/rejected(未过检)。
 *
 * pending 是 07-25 加的:对话框里传进来的录音先落进音色槽,但**克隆声音要用户自己点这一下**,
 * 不能因为"文件已经到手了"就顺势建了 —— 所以停在 pending,等用户点「用这段建音色」。
 * (授权勾选是前置条件而非扳机:勾了也仍要点一下。早前让勾选直接触发 enroll,
 * 回头客的勾选初值恒真,等于零点击就把旧音色删了重建,已改掉。)
 */
export type VoiceSlotState = "empty" | "pending" | "enrolling" | "ready" | "error";
/**
 * 人像槽。`vendor` 与 `rejected` 必须分开,因为用户的下一步动作正相反:
 * rejected=照片不合格,换一张就好;vendor=平台侧预检服务不可用(百炼账号欠费/未开通),
 * 换多少张都没用,只能等。2026-08-06 欠费实测:两者曾共用 rejected,于是话术说"与你的照片无关"
 * 而同一个格子标红写着「换一张照片」、下面还在教他怎么挑照片——三个信号指向换照片,
 * 一行小字说别换,用户只会照做。
 */
export type PortraitSlotState = "empty" | "checking" | "ok" | "rejected" | "vendor";

export interface NarrationButtonState {
  enabled: boolean;
  label: string;
}

/**
 * 建音色失败后,音色槽该落到哪个态。
 *
 * 「上次失败了」和「样本还在手上」是两件正交的事,早前被挤进同一个枚举:一失败就退 error,
 * 而 error 态渲染得和 empty 一模一样(虚线框+加号+"上传录音"),于是用户刚交的那段录音
 * 连同「用这段建音色」的把手一起从界面上消失——他只能回对话框再传一遍,正是本批在根治的体验。
 *
 * 手里还攥着可读、合规的样本 → pending:录音仍显示、重试按钮仍在,失败详情另由 voiceError 说。
 * 手里没样本(现场录制那条路只有一次性的 dataUrl,重录一次即可)→ 才是真的 error。
 */
export function voiceStateAfterFailure(hasRetryableSample: boolean): VoiceSlotState {
  return hasRetryableSample ? "pending" : "error";
}

/** 「没听到声音」的连续静音保持窗:短于它的静默当说话的自然停顿,不告警 */
export const SILENCE_WARN_HOLD_MS = 2500;

export interface SilenceWarnState {
  /** 本段连续静音的起点(performance.now() 口径);null=当前有声/没资格计时 */
  since: number | null;
  /** 告警是否点亮 */
  warned: boolean;
}

/**
 * 录音中「没听到声音」告警的一步状态转移(纯函数,rAF 每帧调)。
 *
 * 2026-07-29 生产实锤:两次现场录制全程 -91dB 数字静音照样录满、上传、烧一次 enroll 换回
 * 英文 422。电平条太含蓄没拦住,升级成文字告警。两条纪律:
 * ① **指控要有资格**:采样腿(AudioContext)不在 running 时 peak 恒 0,那是我们自己听不见,
 *    不是用户的麦克风坏了——此时永不发起指控、计时清零(审查:suspended ctx 否则造成永久冤案);
 *    但已点亮的告警不在这里硬灭,它可能来自 track muted 事件这条独立证据。
 * ② **自然停顿不误伤**:连续静音要攒满保持窗才告警,一有声音立即撤。
 */
export function silenceWarnNext(
  prev: SilenceWarnState,
  input: { running: boolean; peak: number; now: number },
  holdMs: number = SILENCE_WARN_HOLD_MS
): SilenceWarnState {
  if (!input.running) return { since: null, warned: prev.warned };
  if (input.peak >= 2) return { since: null, warned: false }; // 8bit 时域 |x-128|≥2 ≈ 有真实输入
  const since = prev.since ?? input.now;
  return { since, warned: prev.warned || input.now - since > holdMs };
}

/**
 * 头部摆动幅度:用户自己拍板的那颗旋钮。
 *
 * 为什么交给用户:2026-07-28 同图同音频 A/B 实测,幅度 0.7→0.35 时对原图的形变降 36%,
 * 而画面的帧间运动量同时降 38%——**相似度和生动度几乎 1:1 互换**,不存在一个对所有人都对的值。
 * 想要"看起来就是我本人"和想要"有精神、像在讲话"是两种都正当的诉求,只能由用户选。
 *
 * ⚠️数值口径与出片端 `DEFAULT_HEAD_MOVE_STRENGTH`(narration/provider.ts)必须一致,
 * 改一处就要改另一处——两边都有测试钉着字面量,任一处漂了都会见红。
 */
export const HEAD_MOVE_DEFAULT = 0.35;

/** 说人话:用户不该被要求理解 `head_move_strength` 是什么,只需知道自己在拿什么换什么。 */
export function headMoveLabel(value: number): string {
  const v = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : HEAD_MOVE_DEFAULT;
  if (v < 0.15) return "几乎不动头 · 最像本人";
  if (v < 0.45) return "轻微摆动 · 偏向像本人";
  if (v < 0.75) return "自然摆动 · 兼顾神态";
  return "幅度较大 · 最生动,但会不太像本人";
}

/**
 * 人像槽的选片提示。
 *
 * 这里为什么必须由 UI 来说:face-check 只回答"有没有一张能用的脸",不回答"这张脸出片像不像本人"。
 * 2026-07-23 实测侧目非正脸照三家 detect 全过;2026-07-28 A/B 实测(同图同音频只变 head_move_strength)
 * 显示,源图是 3/4 侧脸时 lp 必须凭空补出它没见过的正面几何,而"补出来的几何"正是不像本人的来源——
 * 把幅度从 0.7 砍到 0.35 只把头部形变降了三分之一,砍不掉侧脸这个根。
 * 所以"正脸"是整条链上唯一只能在选片这一刻拦、事后无法补救的一条。
 */
export const PORTRAIT_SLOT_HINT = "正脸 · 单人 · 面部清晰";

/**
 * 只在"还没拿到合格照片、且换照片确实有用"的态出现。
 * 过检后再唠叨是噪音;平台侧不可用(vendor)时唠叨更糟——照片根本不是问题,
 * 教他挑照片等于把平台的锅指向他的照片(2026-08-06 欠费实测)。
 */
export function portraitLikenessNote(state: PortraitSlotState): string {
  if (state === "ok" || state === "checking" || state === "vendor") return "";
  // 说清"会过检但不像",否则用户被打回后只会再换一张同样的侧脸照
  return "侧脸、低头、戴墨镜的照片也能过检,但出片会不像本人——尽量用正对镜头的照片";
}

export function narrationButtonState(voice: VoiceSlotState, portrait: PortraitSlotState): NarrationButtonState {
  if (voice === "ready" && portrait === "ok") {
    return { enabled: true, label: "材料就绪，去聊产品卖点" };
  }
  if (voice === "enrolling" || portrait === "checking") {
    return { enabled: false, label: "处理中…" };
  }
  if (voice === "pending") {
    // 不写"勾选授权后建音色":勾了也不会自动建,照着做完仍然点不动,又是一次说话不算数。
    return { enabled: false, label: "先建音色再开始" };
  }
  return { enabled: false, label: "材料备齐后开始" };
}
