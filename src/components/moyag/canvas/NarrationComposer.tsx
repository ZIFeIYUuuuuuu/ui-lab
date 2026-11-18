"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Images, Loader2, LogIn, Mic, Play, Plus, RefreshCw, Square, User, X } from "@/components/moyag/icons";
import { authFetch } from "@/store/auth";
import { RECORDING_SILENCE_MAX_ABS, blobToWavDataUrl, describeMicFailure, wavDataUrlToFile } from "./narration-audio";
import { clearLastEnrollError, formatLastEnrollError, readLastEnrollError, writeLastEnrollError } from "./narration-last-error";
import {
  HEAD_MOVE_DEFAULT,
  PORTRAIT_SLOT_HINT,
  headMoveLabel,
  narrationButtonState,
  portraitLikenessNote,
  silenceWarnNext,
  voiceStateAfterFailure,
  type PortraitSlotState,
  type VoiceSlotState,
} from "./narration-composer-state";

// 口播「材料窗」— 无限画布上的悬浮窗,把录音 + 人像照两样硬前置收齐后交给聊天出片。
// 录音:上传文件 或 麦克风现场录(webm→wav 前端转码,走同 enroll 链);建好可试听。
// 人像:上传文件 或 从画布已有图选;两条都走 face-check 即传即检。
// 两样齐 → onReady 交给聊天(音色 id + 人像挂参考图),聊天接管写稿→确认→出片。

interface NarrationComposerProps {
  onClose: () => void;
  onReady: (payload: { voiceId: string; portraitUrl: string; portraitLabel: string }) => void;
  /** 回头客已有音色(GET /api/voice-profile 结果):左格自动绿勾,只需补人像。
   *  headMoveStrength=用户上次选的头部幅度;null/缺省=没选过,滑块落在默认档 */
  existingVoice?: { voiceId: string; headMoveStrength?: number | null } | null;
  /**
   * 音色状态**没查成**,区别于"查到了、没建过"——后者才该让用户去录音。
   * 再分两种,因为用户的下一步动作不同:
   *   "auth"  = 登录掉了(authFetch 撞 401 会顺手登出) → 该去登录,重试多少次都还是 401
   *   "error" = 网络/500 之类 → 该重试
   */
  lookupFailed?: "auth" | "error" | null;
  /** 重新查音色状态(lookupFailed==="error" 时给用户一个再试的把手) */
  onRetryLookup?: () => void;
  /** 唤起登录弹窗并在登录成功后自动重查(lookupFailed==="auth" 时的正解) */
  onRelogin?: () => void;
  /** 用户在对话框里传的录音,选了"用作口播音色"直接接进来:落进音色槽等勾授权,不用再传一遍 */
  pendingAudio?: File | null;
  /** 对话框当前挂着的参考图:开窗即预填人像格,省掉"明明刚传过图还要再传一次" */
  existingPortrait?: { url: string; label: string } | null;
  /** 画布已有图片清单(B3 从画布选人像);缺省=只能上传 */
  canvasImages?: () => { url: string; label: string }[];
}

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const MAX_RECORD_SEC = 30;
// 低于这个秒数就不往上游送。百炼建音色要 10~20 秒清晰人声,一两秒的样本必然被打回,
// 只是把"刚点开就点停"这种误触换成一句用户看不懂的上游错误,还白跑一趟网络。
const MIN_RECORD_SEC = 3;

/**
 * 本站的响应头是不是把麦克风关死了(Permissions-Policy: microphone=())。
 * 只有 Chromium 提供 featurePolicy/permissionsPolicy 探针——而那个响应头也只有 Chromium 认,
 * 两者适用范围重合,所以"探不到"等价于"不会被它拦",返回 false 是安全的默认。
 * 存在的意义:策略拦截与用户拒绝抛的都是 NotAllowedError,不在调用前探一次,事后就永远分不出来。
 */
function micPolicyBlocked(): boolean {
  if (typeof document === "undefined") return false;
  const doc = document as unknown as {
    featurePolicy?: { allowsFeature?: (f: string) => boolean };
    permissionsPolicy?: { allowsFeature?: (f: string) => boolean };
  };
  const policy = doc.permissionsPolicy ?? doc.featurePolicy;
  if (typeof policy?.allowsFeature !== "function") return false;
  try {
    return policy.allowsFeature("microphone") === false;
  } catch {
    return false;
  }
}

function readDataUrl(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export function NarrationComposer({
  onClose,
  onReady,
  existingVoice,
  lookupFailed,
  onRetryLookup,
  onRelogin,
  pendingAudio,
  existingPortrait,
  canvasImages,
}: NarrationComposerProps) {
  const [voiceState, setVoiceState] = useState<VoiceSlotState>(existingVoice ? "ready" : "empty");
  const [voiceId, setVoiceId] = useState(existingVoice?.voiceId ?? "");
  const [voiceError, setVoiceError] = useState("");
  // 上次建音色失败的留痕(localStorage):关窗再开还记得为什么没成,不让失败悄无声息
  const [lastErrorText, setLastErrorText] = useState("");
  const [pendingAudioName, setPendingAudioName] = useState("");
  const [portraitState, setPortraitState] = useState<PortraitSlotState>("empty");
  const [portrait, setPortrait] = useState<{ url: string; label: string } | null>(null);
  const [portraitError, setPortraitError] = useState("");
  const [consent, setConsent] = useState(!!existingVoice);
  // consent 的"此刻值":录音的 onstop 闭包捕获的是**开录那一刻**那次 render 的 enrollFromDataUrl,
  // 它直接读 state 只能拿到过期值——而开录前有 consent 硬闸,所以过期值恒为 true,录音中途
  // 取消勾选会被无视、enroll 照发(审查 P1)。这个勾选是生物识别的合规硬门(殷某案:同意录音
  // ≠同意 AI 合成),所有异步路径必须读 ref 里的"此刻"授权,不能读闭包里的"当时"。
  const consentRef = useRef(consent);
  useEffect(() => {
    consentRef.current = consent;
  }, [consent]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  // 电平条刻意**不走 state**:rAF 每秒 60 次 setState 会把整个组件重渲染 60 次,
  // 连带每帧重跑一遍 canvasImages()(那是遍历画布全部节点的回调)。直接写 DOM 的 style.width,
  // 顺带把"卸载后 setState"那条路一起消灭。
  const [previewing, setPreviewing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  // 头部摆动幅度:没选过就落默认档。⚠️用 ?? 不用 ||,0 是"完全不动头"这个正当选择
  const [headMove, setHeadMove] = useState(existingVoice?.headMoveStrength ?? HEAD_MOVE_DEFAULT);
  const [headMoveSaved, setHeadMoveSaved] = useState(true);
  // dirty=用户真拖/按过(onChange 触发过)。落库只认它——审查抓到的坑:onKeyUp 连"聚焦滑块的那下
  // Tab"都会触发,不加闸就把默认值 0.35 当成用户选择写进库,null(没选过)从此再也回不来,
  // env 兜底档与未来的默认值调优对这个用户全部失效。
  const headMoveDirtyRef = useRef(false);
  const headMoveRef = useRef(headMove); // 供卸载收尾读最新值(state 在 cleanup 闭包里是旧的)

  const rootRef = useRef<HTMLDivElement>(null);
  const headMoveSeededRef = useRef(false); // 已从档案灌过/用户已动过,别再被异步查询覆盖
  const voiceInputRef = useRef<HTMLInputElement>(null);
  const portraitInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startingRef = useRef(false); // getUserMedia 异步期间的重入守卫(防双开流)
  const cancelledRef = useRef(false); // 卸载中止标记:onstop 据此丢弃废弃录音,不 enroll
  const discardRecordingRef = useRef(false); // 录得太短:onstop 据此丢弃并说明,不 enroll
  const recordStartedAtRef = useRef(0); // 录音起点墙钟。时长判定必须用它,不能用 recordSec(见 stopRecording)
  const levelCtxRef = useRef<AudioContext | null>(null); // 电平条用的 AudioContext(与转码那条各开各的)
  const levelSrcRef = useRef<MediaStreamAudioSourceNode | null>(null); // 必须持住:整条图不接 destination,不持会被 GC 掉、条子跑一会儿就死
  const levelRafRef = useRef<number | null>(null);
  const levelBarRef = useRef<HTMLSpanElement | null>(null);
  const rippleRef = useRef<HTMLSpanElement | null>(null); // 声纹涟漪:同电平条一样 rAF 直写 style,不走 state
  // 「没听到声音」实时告警:2026-07-29 生产实锤,两次现场录制全程数字静音(-91dB)照样录满
  // 上传,烧一次 enroll 换回英文 422。电平条太含蓄没拦住,这里升级成文字点名。
  // setState 只在状态翻转时发生(micWarnRef 挡重复),不进 rAF 每帧路径。
  const [micSilentWarn, setMicSilentWarn] = useState(false);
  const micWarnRef = useRef(false);
  const silentSinceRef = useRef<number | null>(null);
  const pendingAudioRef = useRef<File | null>(null); // 对话框转进来的录音,等勾授权后才 enroll
  const portraitSeededRef = useRef(""); // 已用哪张参考图预填过人像格(防同一张反复 face-check)

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // 回头客音色异步到达(父级先开窗、后 await 查音色):初始化器只挂载跑一次、彼时 existingVoice 恒 null,
  // 必须用 effect 把已建音色同步进槽态,否则老用户音色格永远空、按钮永远点不动(审查 A P1)。
  //
  // 只在槽还空着时灌。其余任何本地态都比这次查询结果新:pending=用户刚点了「用这段录音建音色」、
  // enrolling/ready=已经在用新样本重建。覆盖回旧音色 = 把用户刚交的录音悄悄丢掉,
  // 正是本轮在根治的那类沉默失败(而且会把 voiceId 倒回旧值)。
  useEffect(() => {
    if (!existingVoice || voiceState !== "empty") return;
    setVoiceState("ready");
    setVoiceId(existingVoice.voiceId);
    setConsent(true);
  }, [existingVoice, voiceState]);

  // 同上一条的道理,幅度偏好也得等异步到达再灌:useState 初始化器只在挂载跑一次,那时 existingVoice
  // 恒为 null,老用户上次调好的档位会永远显示成默认值(改完还以为没保存)。
  // 已被用户拖动过就不再覆盖——那是比查询结果更新的意图。
  useEffect(() => {
    if (headMoveSeededRef.current) return;
    const saved = existingVoice?.headMoveStrength;
    if (saved === undefined || saved === null) return; // 没选过:保持默认档
    headMoveSeededRef.current = true;
    headMoveRef.current = saved;
    setHeadMove(saved);
  }, [existingVoice]);

  // 卸载收尾:手里还攥着没落库的改动就补一发(Esc/点外关窗不触发 blur,不补就静默丢改动——
  // 用户改了档、关窗、下次出片还是老幅度,而他最后看到的界面显示的是新值)。
  // 只闭包 refs 与稳定函数,卸载后 setState 是 no-op,安全。
  useEffect(
    () => () => {
      if (!headMoveDirtyRef.current) return;
      headMoveDirtyRef.current = false;
      void saveHeadMove(headMoveRef.current);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // 卸载清理:停录音器/轨/计时器/试听播放,防泄漏。cancelledRef=true 让被 stop() 触发的 onstop
  // 短路——否则关窗中止(Esc/点外)后 onstop 仍会把半截废弃录音 enroll,白烧一次配额(审查 P2)。
  useEffect(() => {
    // 进场先复位:cancelledRef 是 ref,React 模拟卸载/重挂载(StrictMode)时它会原样留着 true,
    // 于是重挂载后每一次录音都被 onstop 静默丢弃。今天靠 next.config 的 reactStrictMode:false
    // 压着没发作,但这颗雷不该埋在这儿——一行复位即可拆掉。
    cancelledRef.current = false;
    return () => {
      cancelledRef.current = true;
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      const rec = mediaRecorderRef.current;
      if (rec && rec.state !== "inactive") {
        try {
          rec.stop();
        } catch {
          // 忽略
        }
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioRef.current?.pause();
      // 电平条的 rAF 与 AudioContext 也归这里收:rAF 不撤会在卸载后继续 setState,
      // AudioContext 不 close 会把音频设备一直攥着(浏览器每页有开启数上限,反复开窗会开不出来)。
      // 直接动 ref 而不调 stopLevelMeter,是为了让这个 effect 保持零依赖。
      if (levelRafRef.current !== null) window.cancelAnimationFrame(levelRafRef.current);
      void levelCtxRef.current?.close().catch(() => {});
      levelCtxRef.current = null;
    };
  }, []);

  // 开窗时把上次失败的留痕捞出来:老板 07-25 那次连传两回都失败(422/401),窗口一关一开却什么都不剩,
  // 于是"我传过了"和系统的"你没建过"各说各话。已就绪就不必再提旧账。
  useEffect(() => {
    if (existingVoice) return;
    const entry = readLastEnrollError(Date.now());
    if (entry) setLastErrorText(formatLastEnrollError(entry, Date.now()));
  }, [existingVoice]);

  // message = 当场显示的详情(可能带上游原话,信息量大,只活在这次会话的内存里)
  // persisted = 落进 localStorage 的那句,一律我们自己写死的分类话术。
  // 两者分开的理由:留痕是设备级的,跨会话、跨账号,共用电脑上下一个人打开也读得到;
  // 上游响应体既不受我们控制,也可能带样本细节。留痕只需回答"上次为什么没成",不需要原文(审查 P3)。
  //
  // 落到哪个槽态取决于手里还有没有那份样本(规则见 voiceStateAfterFailure,那里有纯逻辑单测)。
  // persisted 是**裸病因**,不带"上次建音色没成"前缀——formatLastEnrollError 渲染时会自己拼
  // "N 分钟前那次建音色没成:",带前缀就双重了(审查;narration-last-error 的测试钉的就是裸病因)。
  const failVoice = (message: string, persisted = "换一段清晰录音再试") => {
    setVoiceState(voiceStateAfterFailure(Boolean(pendingAudioRef.current)));
    setVoiceError(message);
    writeLastEnrollError(persisted, Date.now());
    setLastErrorText("");
  };

  const enrollFromDataUrl = async (dataUrl: string) => {
    if (!consentRef.current) {
      setVoiceError("请先勾选下方授权声明,再建音色");
      return;
    }
    setVoiceState("enrolling");
    setVoiceError("");
    try {
      const res = await authFetch("/api/voice-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sampleDataUrl: dataUrl, consent: consentRef.current }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        voiceId?: string;
        error?: string;
        kind?: string;
      };
      if (res.ok && data.ok && data.voiceId) {
        setVoiceId(data.voiceId);
        setVoiceState("ready");
        // 事办成了,旧账就该销掉:留痕清掉,攥着的重试样本也松手
        // (不松手的话,以后哪次不相干的失败会退回 pending,拿这份陈年样本冒充"你刚交的录音")
        pendingAudioRef.current = null;
        setPendingAudioName("");
        clearLastEnrollError();
        setLastErrorText("");
      } else if (res.status === 401) {
        // 401 会被 authFetch 顺手登出:不说清楚的话用户只会看到"又白传了一次"(老板 16:04 那次就是它)
        failVoice("登录已过期,请重新登录后再建音色", "登录已过期");
      } else if (res.status === 429) {
        // 限流是"次数",不是"录音质量"——留痕落默认那句"换一段录音"就是错误归因(审查)
        failVoice(data.error || "建音色太频繁,请明天再试", "建得太频繁,当天次数用完了");
      } else if (data.kind === "silent") {
        // 服务端静音门(上传路的唯一收口;现场录制通常在本地就拦下了)。留痕带上病因,
        // 默认那句"换一段清晰录音再试"动作对但把"是静音"这条诊断丢了(审查 P3)。
        // 静音样本不值得留在重试槽:重试它必然还是静音。
        pendingAudioRef.current = null;
        setPendingAudioName("");
        failVoice(data.error || "样本里没有声音,请换一段能听到人声的录音", "样本是静音的,换一段有声音的录音");
      } else if (data.kind === "vendor" || res.status === 502 || res.status === 503 || res.status === 504) {
        // kind:"vendor" = 我们自己的路由已把服务商账户侧故障翻译成中文归因。
        // 裸 502/503/504 兜的是基础设施层(蓝绿切换间隙的反代、网关超时):它们的响应体是 HTML,
        // res.json() 失败后 data 是 {},没有 kind——但"平台侧的问题,与录音无关"这个归因同样成立,
        // 不能掉进兜底分支被说成"换一段清晰录音"(审查 P2:这是发车窗口里最常见的 5xx 形态)。
        failVoice(data.error || "建音色暂时不可用:平台侧服务出了问题,与你的录音无关,请稍后再试", "平台侧服务故障,与录音无关");
      } else {
        failVoice(data.error || "建音色失败,请换一段清晰录音");
      }
    } catch {
      failVoice("网络异常,请重试", "网络异常");
    }
  };

  const handleVoiceFile = async (file?: File) => {
    if (!file) return;
    if (!consentRef.current) {
      setVoiceError("请先勾选下方授权声明,再上传录音");
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setVoiceError("录音超 10MB,10~20 秒足够");
      return;
    }
    // 这里**不按 MIME 判格式**:file.type 是浏览器按扩展名查表猜的一句话,Windows 上
    // .flac/.opus 常报空字符串,好文件会被当场误拒;而 .m4a 报了 audio/* 里面却可能是
    // 上游不认的 ALAC。真正的格式判定在服务端由 ffmpeg 按字节做(voice-sample.ts),
    // 这里只兜住「文件没读出来」。
    const dataUrl = await readDataUrl(file);
    if (!dataUrl?.startsWith("data:")) {
      setVoiceError("录音读取失败,请重新选择文件");
      return;
    }
    // 攥住这份样本再去建。攥的时机刻意放在"读成功之后":ref 里只该躺着已知可读、体积合规的文件,
    // 这样 failVoice 退回 pending 时展示的一定是真能重试的那一份。
    // 窗内自己选的文件同样攥——建音色失败后不必让用户再翻一次文件选择器。
    pendingAudioRef.current = file;
    setPendingAudioName(file.name);
    await enrollFromDataUrl(dataUrl);
  };

  // 对话框转进来的那段录音,由用户显式点一下才建。
  //
  // 早前这里是个 effect:一见 consent 为真就自动 enroll。三位审查 Agent 各自独立指出它是 P1——
  // 回头客的 consent 初值就是 true,窗口一开录音一落,零点击就把上游旧音色删掉重建了
  // (enrollUserVoice 是删旧+upsert,不是新增)。克隆声音是生物识别,这一步的因果必须是人的手势,
  // 不能是状态组合碰巧成立。改成显式按钮后,授权勾选回归它本来的语义:一个前置条件,而不是扳机。
  // 失败时不清 pendingAudioRef,原地可重试。
  const enrollPendingAudio = () => {
    const file = pendingAudioRef.current;
    if (!file) return;
    void handleVoiceFile(file); // 授权/体积/读取三道闸都在里面,不另起一套
  };

  // 电平条:把"麦克风到底有没有在收音"变成当场可见的事实。
  // 系统静音、选错了输入设备、耳机麦没被识别——这些都不会报错,只会安安静静录出一段空白,
  // 等到录满 20 秒送上去才换回一句"这段录音识别不了"。有这根条,用户第一秒就能发现。
  const stopLevelMeter = () => {
    if (levelRafRef.current !== null) {
      window.cancelAnimationFrame(levelRafRef.current);
      levelRafRef.current = null;
    }
    levelSrcRef.current?.disconnect();
    levelSrcRef.current = null;
    const ctx = levelCtxRef.current;
    levelCtxRef.current = null;
    if (ctx) void ctx.close().catch(() => {});
    if (levelBarRef.current) levelBarRef.current.style.width = "0%";
    // 静音告警随录音会话走:停表就归零,别把上一场的告警带进下一场
    silentSinceRef.current = null;
    if (micWarnRef.current) {
      micWarnRef.current = false;
      setMicSilentWarn(false);
    }
  };

  const startLevelMeter = (stream: MediaStream) => {
    try {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctor();
      levelCtxRef.current = ctx;
      // 新建的 ctx 可能是 suspended(没拿到手势时)。不 resume 的话取样恒为静音基线,
      // 条子一动不动——比没有这根条更误导(它会指认一个不存在的"麦克风没在收音")。
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      const src = ctx.createMediaStreamSource(stream);
      src.connect(analyser); // 只接 analyser,不接 destination——接了会自己听到自己啸叫
      levelSrcRef.current = src;
      const buf = new Uint8Array(analyser.fftSize); // 时域缓冲长度就是 fftSize(frequencyBinCount 是频域用的)
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let peak = 0;
        for (let i = 0; i < buf.length; i++) {
          const d = Math.abs(buf[i] - 128); // 128 = 静音基线
          if (d > peak) peak = d;
        }
        // 满幅是 128,但正常说话的峰值远到不了;按 72 封顶,让平常音量就能把条推到高位,
        // 否则条永远贴着底、和"没收到音"长得一样,反而误导。
        const level = Math.min(1, peak / 72);
        const bar = levelBarRef.current;
        if (bar) bar.style.width = `${Math.round(level * 100)}%`;
        // 涟漪跟真实电平走:说话时呼吸放大,静音时**完全消失**(底噪不给保底透明度——
        // 静音时残留一圈淡红会伪装成"在收音",正是要证伪的信号)。绝不能做成按时间循环的装饰动画。
        const ripple = rippleRef.current;
        if (ripple) {
          ripple.style.transform = `scale(${(0.5 + level * 1.1).toFixed(3)})`;
          ripple.style.opacity = (level * 0.55).toFixed(3);
        }
        // 「没听到声音」状态机是纯函数(narration-composer-state.ts,有单测):suspended ctx
        // 没资格指控、自然停顿不误伤。状态翻转才 setState,不进每帧路径。
        const warn = silenceWarnNext(
          { since: silentSinceRef.current, warned: micWarnRef.current },
          { running: ctx.state === "running", peak, now: performance.now() }
        );
        silentSinceRef.current = warn.since;
        if (warn.warned !== micWarnRef.current) {
          micWarnRef.current = warn.warned;
          setMicSilentWarn(warn.warned);
        }
        levelRafRef.current = window.requestAnimationFrame(tick);
      };
      levelRafRef.current = window.requestAnimationFrame(tick);
    } catch {
      // 电平条是锦上添花。拿不到 AudioContext(旧浏览器/被策略拦)不该把录音本身一起挡下。
      stopLevelMeter();
    }
  };

  const stopRecording = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    // 时长判定用**墙钟**,不用 recordSec。recordSec 是每秒一跳的计数器:一来它等于 floor(实际秒数)
    // (录了 2.9 秒读作 2),二来后台标签页会把 interval 节流到分钟级,真录满 30 秒回来它可能才 2——
    // 拿它当尺子会把合格录音判成"太短"丢掉。
    const elapsedSec = (Date.now() - recordStartedAtRef.current) / 1000;
    // 停的这一刻就定性:够长才走 enroll,过短的原地丢弃并说清楚(旧音色不受影响——
    // enrollUserVoice 是先建成新的再删旧的,失败不会把已有音色带走)。
    discardRecordingRef.current = elapsedSec < MIN_RECORD_SEC;
    setIsRecording(false);
    // 电平条在这里同步收掉,**不放在 onstop 里**:onstop 要等 MediaRecorder 冲刷完最后一片才触发,
    // 期间用户完全可能已经点了「再录一次」,迟到的 onstop 会把刚建好的新 ctx/rAF 一起杀掉,
    // 恰好伪造出"麦克风没在收音"——正是这根条要证伪的那个信号。
    stopLevelMeter();
    try {
      mediaRecorderRef.current?.stop(); // 触发 onstop → 转 wav → enroll
    } catch {
      // 设备中途被拔/被抢时 recorder 会自行转 inactive,此时再 stop() 同步抛 InvalidStateError
    }
  };

  const startRecording = async () => {
    // 重入守卫:getUserMedia 是异步,按钮显隐只看 isRecording(resolve 后才置),
    // await 期间快速双击会开两条流(第一条成孤儿麦克风常亮)+双计时器(审查 P2)。
    if (isRecording || startingRef.current) return;
    if (!consentRef.current) {
      setVoiceError("请先勾选下方授权声明,再录音");
      return;
    }
    // 安全上下文先判:http 下 mediaDevices 干脆不存在,笼统说一句"不支持录音"会让用户
    // 去换浏览器、去翻权限,而真正该换的是打开本站的那个地址(https)。
    if (typeof window !== "undefined" && window.isSecureContext === false) {
      setVoiceError(describeMicFailure(null, { secureContext: false }));
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceError("当前浏览器不支持录音,请改用上传文件");
      return;
    }
    // 站点策略先探:被 Permissions-Policy 挡下时 getUserMedia 抛的是 NotAllowedError,
    // 和"用户点了拒绝"同名,事后从 err 里分不出来。这个探针只有 Chromium 有——而那个响应头
    // 也只有 Chromium 认,两者的适用范围恰好重合,探不到就说明不会被它拦。
    if (micPolicyBlocked()) {
      setVoiceError(describeMicFailure(null, { policyBlocked: true }));
      return;
    }
    startingRef.current = true;
    setVoiceError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      let rec: MediaRecorder;
      try {
        rec = new MediaRecorder(stream);
      } catch {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setVoiceError("当前浏览器不支持录音,请改用上传文件");
        return;
      }
      recordChunksRef.current = [];
      discardRecordingRef.current = false;
      startLevelMeter(stream);
      // 设备中途丢失(拔掉耳麦、被别的程序抢走):track 触发 ended、MediaRecorder 自行转 inactive。
      // 不接这一下的话界面会永远卡在"录音中 Ns"、计时器空转,而半截录音还会被 onstop 直接 enroll。
      // 交给 stopRecording 统一收尾:UI 归位、电平条停、够长才送,不够长按过短处理。
      stream.getTracks().forEach((t) => {
        t.onended = () => {
          if (mediaRecorderRef.current === rec) stopRecording();
        };
        // track.muted 是**假设性**的辅助信号(浏览器可以在 OS 层拿不到声音时标 muted;07-29 那
        // 两段 -91dB 静音录音并没有留下 muted 观测,别当已证事实读)。开场瞬间 muted=true 在
        // Chrome 上可能只是"首帧数据还没到",所以初始只给静音计时开个头,不越过 2.5s 防抖直接
        // 指控;录音中途真触发 onmute(明确的状态转移)才即时点名。
        if (t.muted && silentSinceRef.current === null) {
          silentSinceRef.current = performance.now();
        }
        t.onmute = () => {
          micWarnRef.current = true;
          setMicSilentWarn(true);
        };
        t.onunmute = () => {
          silentSinceRef.current = null;
          micWarnRef.current = false;
          setMicSilentWarn(false);
        };
      });
      rec.ondataavailable = (e) => {
        if (e.data.size) recordChunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (cancelledRef.current) return; // 关窗中止:丢弃半截录音,绝不 enroll
        if (discardRecordingRef.current) {
          discardRecordingRef.current = false;
          setVoiceError(`录音不足 ${MIN_RECORD_SEC} 秒,建不出音色。对着麦克风连续说 10~20 秒再点停止。`);
          return;
        }
        const blob = new Blob(recordChunksRef.current, { type: rec.mimeType || "audio/webm" });
        // 时长在转码 await **之前**取:等 await 回来那 ~半秒里用户可能已点了「再录一次」,
        // recordStartedAtRef 被新录音覆盖,30 秒的样本会被命名成「现场录音-1秒」(审查)。
        const recordedSec = Math.min(MAX_RECORD_SEC, Math.max(1, Math.round((Date.now() - recordStartedAtRef.current) / 1000)));
        try {
          const { dataUrl: wavDataUrl, maxAbs } = await blobToWavDataUrl(blob);
          // 静音判定在录完这一刻本地做(07-29 生产实锤:静音样本送上游只换回英文 422 还烧 enroll)。
          // 静音样本**不进重试槽**,连早前攥着的旧样本也一并松手——否则槽位显示旧文件名+
          // 「用这段建音色」,和"这段录音是静音的,请重录"同屏自相矛盾(审查 P3)。
          if (maxAbs < RECORDING_SILENCE_MAX_ABS) {
            pendingAudioRef.current = null;
            setPendingAudioName("");
            failVoice(
              "这段录音全程是静音的——麦克风没在收音。检查系统是否把麦克风静音、是否选对了输入设备、是否被会议软件占用,然后重录一段",
              "录音是静音的,检查麦克风后重录"
            );
            return;
          }
          // 转档成功即攥住,与"窗内选文件"同一条纪律(见 handleVoiceFile):ref 里只躺已知可读的样本。
          // 早前这条路只有一次性 dataUrl,enroll 一失败(哪怕是平台侧欠费这类与录音毫无关系的失败),
          // 槽位退 error,刚录的声音连同重试按钮一起消失——用户只能重录。File 化后失败退 pending,
          // 走「用这段建音色」原地重试。先置 pending 再 enroll:consent 若恰在录音期间被取消,
          // enrollFromDataUrl 读 consentRef 会原地返回,槽位得如实显示"录音已就位"而不是装没收到。
          try {
            const wavName = `现场录音-${recordedSec}秒.wav`;
            pendingAudioRef.current = wavDataUrlToFile(wavDataUrl, wavName);
            setPendingAudioName(wavName);
            setVoiceState("pending");
          } catch {
            // 攥样本只是锦上添花:File 构造万一失败,退化成"不可重试"的旧行为即可,
            // 绝不能把一次**已经成功**的转码劫持进"转码失败"的归因里(审查 P3)
          }
          await enrollFromDataUrl(wavDataUrl);
        } catch {
          failVoice("录音转码失败,请改用上传文件", "录音转码失败");
        }
      };
      rec.start();
      recordStartedAtRef.current = Date.now();
      mediaRecorderRef.current = rec;
      setIsRecording(true);
      setRecordSec(0);
      recordTimerRef.current = window.setInterval(() => setRecordSec((s) => s + 1), 1000);
    } catch (err) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      stopLevelMeter();
      // 四种病因四种解法,不再糊成一句"权限被拒或不可用"(分类与文案见 describeMicFailure,有单测)
      setVoiceError(describeMicFailure(err));
    } finally {
      startingRef.current = false;
    }
  };

  // 录满 30 秒自动停(建音色 10~20 秒足够,不让越录越长)
  useEffect(() => {
    if (isRecording && recordSec >= MAX_RECORD_SEC) stopRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording, recordSec]);

  // 对话框里传进来的录音:只落进音色槽显示"录音已就位",**到此为止**,不顺手 enroll。
  // 文件到手了不等于用户要克隆他的声音——克隆是删旧建新、不可撤销的一步,得由他自己点
  // 「用这段建音色」。这里只负责把文件接住并让他看见"系统收到了",省掉他再传一遍。
  useEffect(() => {
    if (!pendingAudio) return;
    if (pendingAudio.size > MAX_AUDIO_BYTES) {
      // 刻意不动 voiceState:回头客的槽稍后会被 existingVoice 置成 ready。绿勾("旧音色还在")与这句
      // 红字("刚发的这段没收下")两句都成立,但必须点名是哪一段没收,否则同屏读起来像自相矛盾(审查 P3)。
      setVoiceError(`录音「${pendingAudio.name}」超 10MB,没能收作音色样本(10~20 秒足够)`);
      return;
    }
    pendingAudioRef.current = pendingAudio;
    setPendingAudioName(pendingAudio.name);
    setVoiceState("pending");
    setVoiceError("");
  }, [pendingAudio]);

  const handlePreview = async () => {
    setPreviewing(true);
    setVoiceError("");
    try {
      const res = await authFetch("/api/voice-profile/preview", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { audioUrl?: string; error?: string };
      if (res.ok && data.audioUrl) {
        if (!audioRef.current) audioRef.current = new Audio();
        audioRef.current.src = data.audioUrl;
        // play() 在网络 await 之后已脱离用户手势,严格浏览器(iOS Safari)会拒;别静默吞,给提示(审查 P3)
        await audioRef.current.play().catch(() => {
          setVoiceError("浏览器拦了自动播放,请再点一次试听");
        });
      } else {
        setVoiceError(data.error || "试听失败,请稍后再试");
      }
    } catch {
      setVoiceError("试听失败,请稍后再试");
    } finally {
      setPreviewing(false);
    }
  };

  const checkPortraitUrl = async (url: string, label: string) => {
    setPortraitState("checking");
    setPortraitError("");
    try {
      const chk = await authFetch("/api/narration/face-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: url }),
      });
      const chkData = (await chk.json().catch(() => ({}))) as {
        ok?: boolean;
        reason?: string;
        error?: string;
        kind?: string;
      };
      if (chk.ok && chkData.ok) {
        setPortrait({ url, label });
        setPortraitState("ok");
      } else if (chkData.kind === "vendor" || chk.status === 502 || chk.status === 503 || chk.status === 504) {
        // 与音色槽同一条纪律(见 enrollFromDataUrl):kind:"vendor" = 路由已把服务商账户侧故障
        // 翻译成中文归因;裸 502/503/504 兜基础设施层(蓝绿切换间隙的反代/网关超时,响应体是 HTML,
        // json() 失败后 data 是 {} 没有 kind)。两者都不是"这张照片不合格",绝不能落进 rejected——
        // 那个态的格子写着「换一张照片」,会把平台的锅指到用户的照片上(2026-08-06 欠费实测)。
        setPortrait({ url, label });
        setPortraitState("vendor");
        setPortraitError(chkData.error || "人像预检暂时不可用:平台侧服务出了问题,与你的照片无关,请稍后再试");
      } else {
        setPortrait({ url, label });
        setPortraitState("rejected");
        setPortraitError(chkData.reason || chkData.error || "人像未过检,请换一张正脸、单人、面部清晰的照片");
      }
    } catch {
      setPortraitState("empty");
      setPortraitError("网络异常,请重试");
    }
  };

  // 对话框已挂的参考图 → 直接预填人像格走 face-check。只认私有资产门的图:face-check 的归属门
  // 只放行 /api/asset-files/,外链/老平铺图送进去必被 400 拒,不如不填(与 canvasPics 同一条规矩)。
  // 必须写在 checkPortraitUrl 之后:const 声明有 TDZ,effect 回调虽在体外执行,但顺序反了 lint 直接判错。
  const portraitLabel = existingPortrait?.label ?? "";
  const portraitUrl = existingPortrait?.url ?? "";
  useEffect(() => {
    if (!portraitUrl || portraitSeededRef.current === portraitUrl) return;
    if (!portraitUrl.includes("/api/asset-files/")) return;
    portraitSeededRef.current = portraitUrl;
    void checkPortraitUrl(portraitUrl, portraitLabel);
  }, [portraitUrl, portraitLabel]);

  const handlePortraitFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPortraitError("请传图片(jpg / png)");
      return;
    }
    setPortraitState("checking");
    setPortraitError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const up = await authFetch("/api/upload", { method: "POST", body: form });
      const upData = (await up.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!up.ok || !upData.url) {
        setPortraitState("empty");
        setPortraitError(upData.error || "上传失败,请重试");
        return;
      }
      await checkPortraitUrl(upData.url, file.name);
    } catch {
      setPortraitState("empty");
      setPortraitError("网络异常,请重试");
    }
  };

  // 只挑本人私有资产库的图(/api/asset-files/):face-check 归属门只认这类,老平铺/外链/data 图会被
  // 门 400 拒——先过滤掉,免得用户选了张画布上明明有、却被拒的图(审查 P1)。
  const canvasPics = (canvasImages?.() ?? []).filter((img) => img.url.includes("/api/asset-files/"));
  // 落库失败必须让用户看见:静默失败的话他改了档、关窗、下次出片还是老幅度,
  // 而界面上刚刚显示的是新值——又是一次"说话不算数"。失败还要把 dirty 挂回去,
  // 下一个提交点(再松手/失焦/关窗)自动重试,不用用户专门再拖一下。
  const saveHeadMove = async (value: number) => {
    try {
      const res = await authFetch("/api/voice-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headMoveStrength: value }),
      });
      if (!res.ok) headMoveDirtyRef.current = true;
      setHeadMoveSaved(res.ok);
    } catch {
      headMoveDirtyRef.current = true;
      setHeadMoveSaved(false);
    }
  };

  // 提交点=松手/焦点离开/关窗收尾,三处共用一道 dirty 闸:没真改过就一个请求都不发。
  const commitHeadMove = () => {
    if (!headMoveDirtyRef.current) return;
    headMoveDirtyRef.current = false;
    void saveHeadMove(headMoveRef.current);
  };

  const btn = narrationButtonState(voiceState, portraitState);
  const submit = () => {
    if (!btn.enabled || !portrait) return;
    onReady({ voiceId, portraitUrl: portrait.url, portraitLabel: portrait.label });
  };

  return (
    <div
      ref={rootRef}
      data-narration-composer
      className="pointer-events-auto absolute bottom-28 left-1/2 z-50 w-[340px] max-w-[92vw] -translate-x-1/2 overflow-hidden rounded-lg border border-border bg-card text-foreground shadow-xl"
    >
      <div className="flex h-11 items-center justify-between border-b border-border px-3">
        <div className="flex min-w-0 items-center gap-2 text-[13px] font-semibold">
                    <span>口播：你的声音</span>
        </div>
        <button
          type="button"
          title="关闭"
          aria-label="关闭"
          onClick={onClose}
          className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="space-y-3 p-3">
        {/* 「没查成」≠「没建过」:查询挂了就直说查询挂了,并给个再查的把手。
            默认按"没建过"渲染=在对用户撒谎,他会白白再录一遍(这次 bug 的第 4 条)。 */}
        {lookupFailed && voiceState !== "ready" && (
          <div
            data-voice-lookup-failed={lookupFailed}
            className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-[12px]"
          >
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
            <div className="min-w-0 flex-1">
              {lookupFailed === "auth" ? (
                <>
                  <p className="leading-snug">登录已过期，所以查不到你的音色状态——这不是「你没建过」。重新登录后已建的音色会自动认出来，别急着重录。</p>
                  {onRelogin && (
                    <button
                      type="button"
                      data-voice-relogin
                      onClick={onRelogin}
                      className="mt-1 inline-flex items-center gap-1 rounded text-[12px] font-medium text-amber-700 hover:underline dark:text-amber-400"
                    >
                      <LogIn className="size-3" />
                      去登录
                    </button>
                  )}
                </>
              ) : (
                <>
                  <p className="leading-snug">音色状态没查到（不是没建过）。若你此前建过，别急着重录。</p>
                  {onRetryLookup && (
                    <button
                      type="button"
                      data-voice-retry-lookup
                      onClick={onRetryLookup}
                      className="mt-1 inline-flex items-center gap-1 rounded text-[12px] font-medium text-amber-700 hover:underline dark:text-amber-400"
                    >
                      <RefreshCw className="size-3" />
                      重新查一次
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* 上次建音色为什么没成(F4 留痕):关窗再开也记得,免得用户以为"传了但系统当没发生过" */}
        {lastErrorText && voiceState !== "ready" && (
          <div className="flex items-start gap-2 rounded-md border border-border bg-muted/50 px-2.5 py-2 text-[12px] text-muted-foreground">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            <p className="min-w-0 flex-1 leading-snug">{lastErrorText}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <input
            ref={voiceInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(event) => {
              void handleVoiceFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          {isRecording ? (
            <button
              type="button"
              data-voice-slot="recording"
              onClick={stopRecording}
              className="flex flex-col items-center justify-center gap-1 rounded-md border border-red-500/40 bg-red-500/10 px-2 py-4 text-center"
            >
              {/* 刻意不写 aria-label:它会顶掉整个可访问名,读屏用户就听不到下面那句"还要再说几秒 /
                  点击停止并建音色"。让按钮的文字内容自己说话,信息更全。 */}
              {/* 外层不占额外布局(-inset 让涟漪画出去):套个 size-9 会把录音态按钮撑高 ~16px,
                  连带右侧人像槽跟着跳(审查 P3) */}
              <span className="relative flex items-center justify-center">
                {/* 声纹涟漪:幅度跟真实电平走(startLevelMeter 的 rAF 直写 style,同电平条不走 state)。
                    静音时完全消失——"没了"正是它要传递的信息,别改成按时间循环的装饰动画。 */}
                <span
                  ref={rippleRef}
                  aria-hidden
                  className="absolute -inset-2 rounded-full bg-red-500/30 transition-[transform,opacity] duration-100 ease-out"
                  style={{ transform: "scale(0.5)", opacity: 0 }}
                />
                <Square className="relative size-5 text-red-600" />
              </span>
              <span className="text-[13px] font-medium tabular-nums">录音中 {recordSec}s</span>
              {/* 实时电平条:条在动 = 麦克风确实在收音。静音/选错设备时它纹丝不动,当场就能看出来。
                  宽度由 rAF 直接写 style(见 startLevelMeter),不走 React state。 */}
              <span aria-hidden className="mt-0.5 h-1 w-full max-w-[96px] overflow-hidden rounded-full bg-red-500/20">
                <span
                  ref={levelBarRef}
                  data-voice-level
                  className="block h-full w-0 rounded-full bg-red-500 transition-[width] duration-75 ease-out"
                />
              </span>
              {micSilentWarn ? (
                // 「没听到声音」压过常规提示:此刻录下去只会得到一段静音样本,提示秒数毫无意义。
                // role=status 让读屏用户也听到这次换词(按钮可访问名靠内容,换词就是换名)。
                <span data-mic-silent-warn role="status" className="text-[11px] font-medium text-red-600">
                  没听到声音——检查麦克风是否被静音/选对了输入设备
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground">
                  {recordSec < MIN_RECORD_SEC
                    ? `至少再说 ${MIN_RECORD_SEC - recordSec} 秒`
                    : recordSec < 10
                      ? `建议说满 10 秒（已 ${recordSec}s）`
                      : "点击停止并建音色"}
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              data-voice-slot={voiceState}
              onClick={() => voiceInputRef.current?.click()}
              disabled={voiceState === "enrolling"}
              className={`flex flex-col items-center justify-center gap-1 rounded-md px-2 py-4 text-center transition-colors ${
                voiceState === "ready"
                  ? "border border-emerald-500/40 bg-emerald-500/10"
                  : voiceState === "pending"
                    ? "border border-amber-500/40 bg-amber-500/10"
                    : "border border-dashed border-border-strong hover:bg-accent"
              }`}
            >
              {voiceState === "enrolling" ? (
                <Loader2 className="size-5 animate-spin text-[#E87D70]" />
              ) : voiceState === "ready" ? (
                <Check className="size-5 text-emerald-600" />
              ) : voiceState === "pending" ? (
                <Mic className="size-5 text-amber-600" />
              ) : (
                <Plus className="size-5 text-muted-foreground" />
              )}
              <span className="text-[13px] font-medium">
                {voiceState === "ready"
                  ? "音色已就绪"
                  : voiceState === "enrolling"
                    ? "正在建音色…"
                    : voiceState === "pending"
                      ? "录音已就位"
                      : "上传录音"}
              </span>
              <span className="max-w-full truncate text-[11px] text-muted-foreground">
                {voiceState === "ready"
                  ? "点此换一段重建"
                  : voiceState === "pending"
                    ? pendingAudioName || "点下方「用这段建音色」"
                    : "10~20 秒清晰人声"}
              </span>
            </button>
          )}

          <input
            ref={portraitInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              void handlePortraitFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <button
            type="button"
            data-portrait-slot={portraitState}
            onClick={() => portraitInputRef.current?.click()}
            disabled={portraitState === "checking"}
            className={`flex flex-col items-center justify-center gap-1 rounded-md px-2 py-4 text-center transition-colors ${
              portraitState === "ok"
                ? "border border-emerald-500/40 bg-emerald-500/10"
                : portraitState === "rejected"
                  ? "border border-red-500/40 bg-red-500/10"
                  : portraitState === "vendor"
                    ? // 琥珀而非红:红="你的照片有问题",这里恰恰不是
                      "border border-amber-500/40 bg-amber-500/10"
                    : "border border-dashed border-border-strong hover:bg-accent"
            }`}
          >
            {portraitState === "checking" ? (
              <Loader2 className="size-5 animate-spin text-[#E87D70]" />
            ) : portrait ? (
              <img src={portrait.url} alt="" className="size-8 rounded-full object-cover" />
            ) : (
              <Plus className="size-5 text-muted-foreground" />
            )}
            <span className="text-[13px] font-medium">
              {portraitState === "ok"
                ? "人像过检 ✓"
                : portraitState === "rejected"
                  ? "换一张照片"
                  : portraitState === "vendor"
                    ? // 绝不能是「换一张照片」:换了也没用,说了就是骗他白忙
                      "预检暂时不可用"
                    : portraitState === "checking"
                      ? "正在检测…"
                      : "上传人像"}
            </span>
            <span className="text-[11px] text-muted-foreground">{portrait ? portrait.label : PORTRAIT_SLOT_HINT}</span>
          </button>
        </div>

        {portraitLikenessNote(portraitState) && (
          <p data-portrait-likeness-note className="text-[11px] leading-relaxed text-muted-foreground">
            {portraitLikenessNote(portraitState)}
          </p>
        )}

        {/* 头部摆动幅度:偏好依附于音色档案,没建过音色时不给(存不进去,给了就是个假旋钮) */}
        {voiceState === "ready" && (
          <div className="flex flex-col gap-1 rounded-md border border-border-strong/60 px-3 py-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium">头部摆动幅度</span>
              <span className="tabular-nums text-muted-foreground">{headMove.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={headMove}
              data-head-move-slider
              aria-label="头部摆动幅度"
              onChange={(event) => {
                headMoveSeededRef.current = true; // 用户的意图优先于任何后到的查询结果
                headMoveDirtyRef.current = true; // 只有这里能点亮 dirty=只有真改过才可能落库
                headMoveRef.current = Number(event.target.value);
                setHeadMove(headMoveRef.current);
                setHeadMoveSaved(false);
              }}
              // 提交点=松手/焦点离开(键盘用户 Tab 走时),都过 dirty 闸;刻意没有 onKeyUp——
              // 它连"聚焦滑块的那下 Tab"都触发,且方向键逐格调也会一步一个请求
              onPointerUp={commitHeadMove}
              onBlur={commitHeadMove}
              className="w-full accent-primary"
            />
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{headMoveLabel(headMove)}</span>
              {!headMoveSaved && <span className="text-amber-500">未保存</span>}
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              幅度越小越像本人,越大越生动——两者几乎是一换一,按你的用途选。改完下次出片生效;短稿可能走可灵表情引擎,届时此项不参与,表情由语气自动带出。
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2">
            {!isRecording && voiceState !== "enrolling" && (
              <button
                type="button"
                data-voice-record
                onClick={startRecording}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                <Mic className="size-3" />
                现场录制
              </button>
            )}
            {voiceState === "pending" && !isRecording && (
              <button
                type="button"
                data-voice-enroll-pending
                onClick={enrollPendingAudio}
                className="inline-flex items-center gap-1 font-medium text-[#E87D70] hover:opacity-80"
              >
                <Check className="size-3" />
                用这段建音色
              </button>
            )}
            {voiceState === "ready" && !isRecording && (
              <button
                type="button"
                data-voice-preview
                onClick={handlePreview}
                disabled={previewing}
                className="inline-flex items-center gap-1 text-[#E87D70] hover:opacity-80 disabled:opacity-50"
              >
                {previewing ? <Loader2 className="size-3 animate-spin" /> : <Play className="size-3" />}
                试听音色
              </button>
            )}
          </div>
          {canvasPics.length > 0 && (
            <button
              type="button"
              data-portrait-pick
              onClick={() => setPickerOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              <Images className="size-3" />
              从画布选图
            </button>
          )}
        </div>

        {pickerOpen && canvasPics.length > 0 && (
          <div data-portrait-picker className="grid max-h-32 grid-cols-4 gap-1.5 overflow-y-auto rounded-md border border-border p-1.5">
            {canvasPics.map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                type="button"
                title={img.label}
                onClick={() => {
                  setPickerOpen(false);
                  void checkPortraitUrl(img.url, img.label);
                }}
                className="aspect-square overflow-hidden rounded border border-border hover:border-primary"
              >
                <img src={img.url} alt={img.label} className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {voiceError && (
          <p data-voice-error className="text-[11px] text-red-600">
            {voiceError}
          </p>
        )}
        {portraitError && (
          <p data-portrait-error className="text-[11px] text-red-600">
            {portraitError}
          </p>
        )}

        <label className="flex cursor-pointer items-start gap-2 text-[12px] text-muted-foreground">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 size-3.5 accent-primary"
          />
          <span>我确认录音与出镜人像为本人或已获授权，同意用于 AI 合成</span>
        </label>

        <button
          type="button"
          onClick={submit}
          disabled={!btn.enabled}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-opacity disabled:opacity-50"
        >
          {btn.enabled && <User className="size-4" />}
          {btn.label}
        </button>
      </div>
    </div>
  );
}
