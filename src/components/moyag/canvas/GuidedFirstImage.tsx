"use client";

/**
 * The guided "make your first image" checklist.
 *
 * Non-blocking on purpose: a small card pinned to the canvas side plus a pulsing outline on
 * the current target, both transparent to the mouse. The user has to stay free to type —
 * describing the image and clicking「确认生成」are the very actions being taught — and a second
 * blocking layer next to the compliance dialog would give document.body
 * pointer-events:none and freeze the page (see AiLabelConsentDialog's header note ①).
 *
 * Every transition comes from a signal the host already had. views/canvas.tsx owns all four
 * and passes them down as props; this component never reaches into the DOM to discover
 * them and never polls. That matters for correctness, not just tidiness: an earlier design
 * counted things instead of observing events, so opening the flow on a canvas that already
 * had work on it ticked the whole checklist off within half a second.
 */

import { useEffect, useReducer, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, X } from "@/components/moyag/icons";
import { useAuth } from "@/store/auth";
import {
  GUIDED_SLOW_MS,
  GUIDED_START_EVENT,
  GUIDED_STORAGE_KEY,
  GUIDED_VERSION,
  guidedInviteAvailable,
  guidedReducer,
  initialGuidedState,
  type GuidedStep,
} from "@/lib/canvas/guided-first-image";
import { readSeen, writeSeen } from "@/lib/tour/tour-storage";
import { firstVisibleRect } from "@/lib/tour/anchor";
import type { Rect } from "@/lib/canvas/tour-place";

/**
 * The composer the first two steps point at — the whole bordered, rounded box that reads as
 * "the input", not the inner <textarea>. The textarea is only the middle slice of that box:
 * optional rows (brand chip / selected skill / reference / @-mention popup) stack above it and
 * the send/skills toolbar sits below, so tracing the textarea leaves the ring short of the box
 * and its top gap drifting with whichever rows happen to be rendered — "snug sometimes, not
 * others". The container owns a stable box, so the ring hugs it regardless of what's inside.
 */
const COMPOSER_SELECTOR = "[data-chat-composer]";
/** Outline follow-up interval. The composer moves when the panel reflows at lg/xl. */
const OUTLINE_MS = 300;

export interface GuidedFirstImageProps {
  /** True while a request is in flight. Its false→true edge is "the user just sent something". */
  chatSending: boolean;
  /** True while a plan is waiting for the user to type 确认. */
  pendingPlan: boolean;
  /** Latest chat error, null when clear. */
  chatError: string | null;
  /** Bumped every time placeElement puts an AI-produced element on the canvas. */
  placementNonce: number;
}

interface ChecklistItem {
  step: GuidedStep;
  label: string;
  hint: string;
  /** Element to outline while this step is current; null = no outline. */
  target: string | null;
}

const ITEMS: ChecklistItem[] = [
  {
    step: "describe",
    label: "在右边说出你想要的图",
    // 输入框下面那个下拉决定后面走哪条路,不说清楚的话第 2 步会显得莫名其妙
    hint: "照抄也行：帮我做一张白色背景的保温杯主图，右上角留出放价格的位置。发之前看一眼下拉：Agent 会先给方案，图像是发送即出图",
    target: COMPOSER_SELECTOR,
  },
  {
    step: "confirm",
    label: "AI 先给方案，点「确认生成」开始画",
    hint: "方案不满意就直接说改哪里，发送后新方案出来再点「确认生成」",
    target: COMPOSER_SELECTOR,
  },
  {
    step: "wait",
    label: "等图落到画布上",
    hint: "生成中可以先去看别的，图好了会自己出现在画布里",
    target: null,
  },
  {
    step: "done",
    label: "第一张图完成了",
    hint: "点图片试试上方的下载 / 放大 / 二次修改；积分余额在顶部导航；项目都存在项目库里",
    target: null,
  },
];

function measure(selector: string | null): Rect | null {
  if (!selector || typeof document === "undefined") return null;
  const rects = Array.from(document.querySelectorAll(selector)).map((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top, left: r.left, width: r.width, height: r.height };
  });
  return firstVisibleRect(rects, { width: window.innerWidth, height: window.innerHeight });
}

export function GuidedFirstImage({
  chatSending,
  pendingPlan,
  chatError,
  placementNonce,
}: GuidedFirstImageProps) {
  const loginPromptOpen = useAuth((s) => s.loginPromptOpen);
  const [running, setRunning] = useState(false);
  const [state, dispatch] = useReducer(guidedReducer, undefined, initialGuidedState);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const startedNonceRef = useRef(placementNonce);
  const wasSendingRef = useRef(chatSending);

  const item = ITEMS.find((i) => i.step === state.step) ?? ITEMS[0];

  // Explicit entry points only: the tour's last card, the manual row, the skills chip.
  // restart resets the machine — without it a replay mounts a card frozen in its closed
  // state whose ✕ does nothing, because dismiss is swallowed and nothing re-renders.
  useEffect(() => {
    const onStart = () => {
      dispatch({ type: "restart" });
      setRunning(true);
    };
    window.addEventListener(GUIDED_START_EVENT, onStart);
    return () => window.removeEventListener(GUIDED_START_EVENT, onStart);
  }, []);

  // Baseline every edge-triggered signal at start, so opening the flow on a canvas that
  // already has history does not instantly tick everything off. Declared before the signal
  // effects below so it wins the same render pass.
  useEffect(() => {
    if (!running) return;
    startedNonceRef.current = placementNonce;
    wasSendingRef.current = chatSending;
    // Deliberately keyed on `running` alone: baselines are captured once per run, and later
    // prop changes belong to the signal effects below, not here.
  }, [running]);

  // Only a real completion spends the invitation. ✕ means "not now" — the manual entry must
  // still work next time (design doc §6, 容错 case 4). Kept as one visible line rather than
  // behind a helper: this is the whole difference between the two exits.
  //
  // Note there is no setRunning(false) here: once `closed` is set the render below bails
  // out on its own, so hiding the card needs no second piece of state (and no setState
  // inside an effect). A replay dispatches restart, which clears `closed` again.
  useEffect(() => {
    if (state.closed === "completed") writeSeen(GUIDED_STORAGE_KEY, GUIDED_VERSION);
  }, [state.closed]);

  useEffect(() => {
    dispatch({ type: "login-prompt", open: loginPromptOpen });
  }, [loginPromptOpen]);

  // A false→true edge on chatSending is "the user just sent something". Dispatch both
  // meanings: the reducer only lets user-message advance from describe and generating
  // advance from confirm, so one edge cannot skip a step.
  useEffect(() => {
    if (!running) return;
    const started = chatSending && !wasSendingRef.current;
    wasSendingRef.current = chatSending;
    if (!started) return;
    dispatch({ type: "user-message" });
    dispatch({ type: "generating", active: true });
  }, [running, chatSending]);

  useEffect(() => {
    if (running) dispatch({ type: "confirm-gate", present: pendingPlan });
  }, [running, pendingPlan]);

  useEffect(() => {
    if (running && chatError) dispatch({ type: "failed" });
  }, [running, chatError]);

  useEffect(() => {
    if (running && placementNonce > startedNonceRef.current) dispatch({ type: "image-added" });
  }, [running, placementNonce]);

  // Say something once the wait gets long, so it does not read as stuck.
  useEffect(() => {
    if (!running || (state.step !== "wait" && state.step !== "confirm")) return;
    const timer = window.setTimeout(() => dispatch({ type: "slow" }), GUIDED_SLOW_MS);
    return () => window.clearTimeout(timer);
  }, [running, state.step]);

  // The outline is the only thing that still needs the DOM, and only for one element.
  useEffect(() => {
    if (!running) return;
    const sync = () => setTargetRect(measure(item.target));
    sync();
    const timer = window.setInterval(sync, OUTLINE_MS);
    window.addEventListener("resize", sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("resize", sync);
    };
  }, [running, item.target]);

  if (!running || state.closed || typeof document === "undefined") return null;

  const showOutline = !state.paused && !!targetRect;

  return createPortal(
    <>
      {showOutline && targetRect && (
        <div
          aria-hidden
          className="pointer-events-none fixed z-[60] rounded-xl ring-2 ring-[#E87D70]/70 transition-all duration-200"
          style={{
            top: targetRect.top - 6,
            left: targetRect.left - 6,
            width: targetRect.width + 12,
            height: targetRect.height + 12,
          }}
        />
      )}
      <div
        data-guided-first-image
        // Pinned to the canvas side. The AI chat panel owns the right edge and its composer
        // sits at the bottom of it, so a card in the opposite corner would cover the very
        // input these steps are telling the user to type into. Mouse events are enabled on
        // the card itself only; the rest of the screen stays live.
        className="pointer-events-auto fixed bottom-4 left-4 z-[60] w-[300px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-background p-4 text-foreground shadow-2xl"
        role="status"
        aria-live="polite"
      >
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="text-[13px] font-bold">带你出第一张图</h3>
          <button
            type="button"
            onClick={() => dispatch({ type: "dismiss" })}
            aria-label="关闭引导"
            className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>

        <ol className="space-y-1.5 text-[12.5px]">
          {ITEMS.map((entry) => {
            const passed = ITEMS.indexOf(entry) < ITEMS.indexOf(item);
            const current = entry.step === item.step;
            // 确认门是条件步:「图像」/「视频」两档发送即出,压根不会出现方案。
            // 那种情况下给它打勾等于撒谎 —— 显示成「没用到」。
            const skipped = passed && entry.step === "confirm" && !state.sawConfirmGate;
            const reached = passed && !skipped;
            return (
              <li key={entry.step} className="flex items-start gap-2">
                <span
                  className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full text-[10px] ${
                    reached
                      ? "bg-[#C94E58]/20 text-[#E87D70]"
                      : current
                        ? "bg-foreground text-background"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {reached ? <Check className="size-2.5" /> : skipped ? "–" : ITEMS.indexOf(entry) + 1}
                </span>
                <span className={current ? "font-medium text-foreground" : "text-muted-foreground"}>
                  {entry.label}
                  {skipped && <span className="text-[11px]">（本次没用到，这一档是发送即出图）</span>}
                </span>
              </li>
            );
          })}
        </ol>

        <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted-foreground">{item.hint}</p>
        {state.notice && <p className="mt-1.5 text-[11.5px] text-amber-600 dark:text-amber-400">{state.notice}</p>}

        {state.step === "done" && (
          <button
            type="button"
            onClick={() => dispatch({ type: "complete" })}
            className="mt-3 w-full rounded-lg bg-foreground py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            知道了
          </button>
        )}
      </div>
    </>,
    document.body
  );
}

/**
 * The invitation button on the tour's last card. A component rather than a boolean so the
 * decision is made when it actually renders — which only happens on the last step, by which
 * time CanvasFlow has registered its image list. Evaluating it when CanvasTour mounts would
 * read zero images on every canvas, including full ones.
 */
export function GuidedInvite({
  canvasImageCount,
  onStart,
}: {
  canvasImageCount: number;
  /** Host hook fired alongside the event — the tour uses it to close its own card. */
  onStart?: () => void;
}) {
  const [available] = useState(() =>
    guidedInviteAvailable(canvasImageCount, readSeen(GUIDED_STORAGE_KEY))
  );
  if (!available) return null;
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(new CustomEvent(GUIDED_START_EVENT));
        onStart?.();

      }}
      className="rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
    >
      带我做一遍
    </button>
  );
}
