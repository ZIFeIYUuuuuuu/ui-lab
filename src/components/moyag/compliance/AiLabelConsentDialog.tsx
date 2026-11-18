"use client";

/**
 * 首次进入无限画布的「AI 生成内容标识须知」弹窗。
 *
 * 阻断式:没有关闭键、Esc 与点遮罩都不关,只能点「保存设置」——这是一次告知与取得承诺,
 * 允许随手绕过就等于没告知。手搓 portal 而不用 shadcn Dialog:后者遮罩写死 z-50,
 * 会被画布 Dock(z-[70])盖在上面,按钮从遮罩里露出来可点,阻断就是假的。
 *
 * 三处是踩过的坑,别顺手改掉:
 * ①遮罩必须带 `pointer-events-auto`。Radix modal(LoginModal 就是)打开时会给
 *   `document.body` 置 `pointer-events:none`,本弹窗是 body 直接子节点会跟着继承,
 *   于是「保存设置」和开关全点不动、而 LoginModal 又被本遮罩糊住看不见——
 *   满屏没有一个能点的东西,只能刷新页面。同理 loginPromptOpen 时直接不渲染:
 *   两个阻断层不该同时在场。
 * ②键盘要单独挡。CanvasFlow 的 window keydown 里 Ctrl+Z / Ctrl+Y 排在所有 isEditing
 *   判断**之前**(那儿注释写明「Undo/Redo 任何时候放行」),遮罩只挡鼠标:弹窗开着、
 *   焦点就在弹窗里,一个 Ctrl+Z 照样把背后画布改了。所以 capture 阶段吃掉除
 *   Tab/Enter/Space 之外的一切(本弹窗没有任何文本输入,吃干净没有副作用)。
 * ③z-[100] 只保证盖住画布层(Dock z-[70]、分享弹窗 z-[90]),**不是栈顶**:
 *   VersionWatcher 是 z-[200]、sonner toast 更高。那些是通知层不是可绕过面,但别以为 100 封顶。
 *
 * 只在 phase=needed 时出现:查询中不弹(免得闪一下又消失),读不到状态也不弹更不锁死画布
 * (一次抖动不该让画布不可用)。⚠️注意这是**唯一一层**告知:服务端生成端点并不查同意状态,
 * 绕过它(删 DOM、直接打 API、走别的视图生成)不会被拦,只是留不下告知与承诺的证据。
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/store/auth";
import { attemptGuardedReload } from "@/lib/app/self-heal-client";
import { AiLabelTerms } from "./AiLabelTerms";
import { fetchAiLabelState, saveAiLabelPreference } from "./ai-label-client";
import {
  decideConsentGate,
  readLocalConsent,
  shouldRetryRead,
  writeLocalConsent,
  type RemoteAiLabelState,
  type RemoteReadOutcome,
} from "./ai-label-consent-state";

/** 可恢复故障的重试:够扛住一次部署切换/网络抖动,又不至于把失败的接口捶个没完 */
const MAX_READ_ATTEMPTS = 3;
const RETRY_BASE_MS = 1500;

export function AiLabelConsentDialog() {
  const token = useAuth((s) => s.token);
  // 登录弹窗在场时让位:它是 Radix modal,会把 body 的 pointer-events 关掉(见头注释①)
  const loginPromptOpen = useAuth((s) => s.loginPromptOpen);
  const [remote, setRemote] = useState<RemoteAiLabelState | null>(null);
  const [read, setRead] = useState<RemoteReadOutcome>("pending");
  const [attempt, setAttempt] = useState(0);
  // 保存成功后本地落定:不再依赖重新拉取,也不让弹窗因为一次重渲染又冒出来
  const [settled, setSettled] = useState(false);
  const [optOut, setOptOut] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  // 本机记录只读一次(匿名兜底用);画布页是 ssr:false,首帧读 localStorage 无水合风险
  const [local] = useState(readLocalConsent);
  const cardRef = useRef<HTMLDivElement | null>(null);

  // 登录态一变就把判定推倒重来(渲染期随 prop 变化重置,同 canvas.tsx 的写法):
  // 匿名时在本机点过同意,登录后仍要按库里问一次——库里那条才是可回溯的承诺留痕
  const [trackedToken, setTrackedToken] = useState(token);
  if (token !== trackedToken) {
    setTrackedToken(token);
    setSettled(false);
    setRemote(null);
    setRead("pending");
    setAttempt(0);
    setError(null);
    setStale(false);
  }

  useEffect(() => {
    if (!token) return; // 匿名不查库:demo 身份共享,记到它头上没有留证意义
    let alive = true;
    let timer = 0;
    (async () => {
      const result = await fetchAiLabelState();
      if (!alive) return;
      if (result.ok) {
        setRemote(result.state);
        return;
      }
      setRead(result.read);
      // 401 不重试(重一百次还是 401,得等 token 变化);可恢复故障退避重试,
      // 否则一次抖动就等于这整个会话零告知零留痕,而用户毫无感知
      if (shouldRetryRead(result.read) && attempt + 1 < MAX_READ_ATTEMPTS) {
        timer = window.setTimeout(() => {
          if (alive) setAttempt((a) => a + 1);
        }, RETRY_BASE_MS * 2 ** attempt);
      }
    })();
    return () => {
      alive = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [token, attempt]);

  const phase = settled ? "settled" : decideConsentGate({ hasToken: Boolean(token), remote, read, local: token ? null : local });
  const open = phase === "needed" && !loginPromptOpen;

  // 键盘阻断 + Tab 环内循环(见头注释②)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const card = cardRef.current;
      const inside = card && event.target instanceof Node && card.contains(event.target);
      if (event.key === "Tab") {
        if (!card) return;
        const items = card.querySelectorAll<HTMLElement>('button:not([disabled]),[role="switch"]:not([disabled])');
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (!inside) {
          event.preventDefault();
          first.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
        return;
      }
      // 弹窗内只需要 Enter/Space 激活按钮与开关;其余一律吃掉(本弹窗无文本输入)
      if (inside && (event.key === "Enter" || event.key === " ")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open]);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    setStale(false);
    if (!token) {
      // 匿名:只记本机,止住重复弹窗;真正的承诺留痕在登录后写库
      writeLocalConsent(optOut, Date.now());
      setSettled(true);
      setSaving(false);
      return;
    }
    const result = await saveAiLabelPreference(optOut);
    if (result.ok) {
      setSettled(true);
    } else {
      // 失败不关窗、不假装成功:合规同意没落库就是没同意
      setError(result.reason);
      setStale(result.stale);
    }
    setSaving(false);
  };

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      // 新手引导(CanvasTour)的在场探针:它靠「DOM 里有没有这个属性」判断要不要让位。
      // 本弹窗是阻断式的,两层阻断同时在场会让 body 拿到 pointer-events:none(见头注释①),
      // 所以这个属性属于契约的一部分,别当装饰删掉——改名要同步 tour-steps 那侧的守卫测试。
      data-ai-label-consent
      // pointer-events-auto 是刚需,不是装饰:见头注释①
      className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-label-consent-title"
    >
      {/* 玻璃面板,但不靠"透明"换玻璃感——玻璃感来自**强模糊 + 边缘高光 + 饱和度提升**,
          透明度只要低到能看见背后色彩晕开就够。所以底色取 background/85 而不是
          --card 令牌(亮 62%/暗 65%),后者太透,法律文本透着画布就是一片灰。
          inset 顶部高光那道 1px 是"玻璃"的关键笔触,比再透 20% 有效得多。
          max-h/overflow 是**兜底**不是常态:内容已按 700px 宽排到不需要滚动,
          但小屏(如 13 寸分屏)仍需有滚动出口,否则「保存设置」会被推出屏幕够不着。 */}
      <div
        ref={cardRef}
        // 圆角写死像素不用 rounded-2xl/xl:本项目把 --radius 覆盖成 14px,于是 lg=14、xl=18,
        // 而 2xl 没被覆盖仍是 Tailwind 默认 16px —— 2xl 比 xl 还小。混用必然出现内圆角大于
        // 外圆角。这里外 20 / 内 14(= --radius 本值,与全站同调),层级不靠猜。
        className="max-h-[90vh] w-[700px] max-w-full overflow-y-auto rounded-[20px] bg-background/85 p-6 shadow-2xl ring-1 ring-black/10 backdrop-blur-2xl backdrop-saturate-150 [box-shadow:inset_0_1px_0_0_rgba(255,255,255,0.25),0_24px_60px_-12px_rgba(0,0,0,0.45)] dark:ring-white/15 dark:[box-shadow:inset_0_1px_0_0_rgba(255,255,255,0.12),0_24px_60px_-12px_rgba(0,0,0,0.7)]"
      >
        <h2 id="ai-label-consent-title" className="mb-4 flex items-center gap-2 text-[17px] font-semibold text-foreground">
          <ShieldCheck className="size-5 text-primary" />
          AI 生成内容标识设置
        </h2>

        <AiLabelTerms />

        {/* 开关与按钮并排收进同一条圆角面板:①圆角与卡片、条款块成同一套 ②省掉单独一行
            按钮的垂直高度,这是让四条条款在一屏内排完、不出滚动条最划算的一刀。 */}
        <div className="mt-5 flex items-center gap-5 rounded-[14px] bg-foreground/[0.055] p-4 ring-1 ring-foreground/[0.07]">
          <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3.5">
            <Switch
              checked={optOut}
              onCheckedChange={setOptOut}
              disabled={saving}
              aria-label="去除水印"
              className="mt-1 shrink-0"
            />
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold text-foreground">去除水印</span>
              <span className="mt-1 block text-[13px] leading-[22px] text-foreground/75">
                点击「保存设置」代表你已阅读并同意上述内容；开启本开关另表示你接受上述承诺条款。
                后续可在 个人中心 → AI 标识设置 中修改。
              </span>
            </span>
          </label>
          <button
            type="button"
            autoFocus
            disabled={saving}
            onClick={() => void save()}
            className="flex shrink-0 items-center gap-2 rounded-[14px] bg-foreground px-6 py-2.5 text-[15px] font-semibold text-background transition-opacity disabled:opacity-50"
          >
            {saving && <Loader2 className="size-4 animate-spin" />}
            保存设置
          </button>
        </div>

        {error && (
          <p className="mt-3 text-[13px] leading-6 text-destructive">
            {error}
            {stale && (
              <button
                type="button"
                className="ml-2 underline hover:no-underline"
                // 走护栏 reload(同 VersionWatcher/StaleDeploymentGuard):陈旧 HTML 缓存下
                // 硬刷会刷回同一个旧 bundle、撞同一个 422,护栏拒绝时改提示手动刷新
                onClick={() => {
                  if (!attemptGuardedReload()) setError("请手动刷新页面(F5)后重新确认须知");
                }}
              >
                刷新页面
              </button>
            )}
          </p>
        )}
      </div>
    </div>,
    document.body
  );
}
