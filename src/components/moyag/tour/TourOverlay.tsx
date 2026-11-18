"use client";

/**
 * Generic first-run spotlight overlay: measure an anchor, punch a hole in a dimmed layer,
 * park a card next to it, swallow the keyboard, remember the seen version.
 *
 * Extracted from CanvasTour so every surface gets identical behaviour. Four things here
 * are scar tissue — do not "clean them up":
 * ① The highlight ring and the dimming MUST be one boxShadow. Tailwind's ring-* is itself
 *   a box-shadow, so an inline style.boxShadow wipes it out and the ring never appears.
 * ② That shadow's colour MUST NOT be wrapped in hsl(). This repo's theme vars are oklch,
 *   so hsl(oklch(…)) is invalid, and one invalid value voids the WHOLE declaration —
 *   measured getComputedStyle().boxShadow === "none", i.e. ring AND dimming both gone.
 *   That shipped in canvastour-20260806 and no test could see it.
 * ③ The keyboard is swallowed in the capture phase. CanvasFlow's window keydown puts
 *   Ctrl+Z / Ctrl+Y ahead of every isEditing check and bare letters switch tools, so a
 *   mouse-only overlay lets one stray keypress edit the canvas behind the card. Text-entry
 *   controls are explicitly exempt: the editing-center chat must keep Enter/Shift+Enter.
 * ④ Anchors are measured at runtime, never hardcoded. The bottom toolbar is draggable
 *   (position in localStorage) and the chat panel changes width at lg/xl.
 *
 * z-[80]: above the Dock (z-40) and the toolbar (zIndex 35), below the share dialog
 * (z-[90]) and the compliance dialog (z-[100]). That map is recorded in
 * AiLabelConsentDialog's header comment — keep them in sync.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { TourStep } from "@/lib/canvas/tour-steps";
import { placeCard, type Rect, type Size } from "@/lib/canvas/tour-place";
import { anchorCandidates, firstVisibleRect } from "@/lib/tour/anchor";
import { clearSeen, decideSurfaceGate, readSeen, writeSeen } from "@/lib/tour/tour-storage";
import { TOUR_FINISHED_EVENT, type TourFinishedDetail } from "./tour-overlay-events";
import { setChromePin } from "@/components/moyag/chrome-pin";

const CARD_WIDTH = 320;
/** The ring sits a little outside the anchor so it does not cut into the element's edge. */
const SPOTLIGHT_PAD = 8;
/** Slow re-measure. A CSS transform (the top nav slides out) fires no resize/scroll/RO event. */
const DRIFT_MS = 300;

/**
 * The tour owns a window-level capture listener, but it must never consume keys from an
 * input control that belongs to the page underneath it. In particular, the video editing
 * chat uses Enter to send and Shift+Enter for a newline. Keep this helper structural so it
 * also covers contenteditable controls and does not depend on a particular component tree.
 */
export function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const element = target as HTMLElement;
  return element.tagName === "INPUT"
    || element.tagName === "TEXTAREA"
    || element.tagName === "SELECT"
    || element.isContentEditable === true;
}

export interface TourOverlayProps {
  steps: TourStep[];
  /** localStorage key holding the seen version for this surface. */
  storageKey: string;
  /** Bump when the content materially changes; existing users then see it once more. */
  version: string;
  /** Window event that replays this surface's tour (dispatched by the help modal). */
  restartEvent: string;
  ariaLabel: string;
  /** Host-known blocking conditions (compliance dialog on screen, login prompt open). */
  blocked?: boolean;
  /**
   * Hold the tour back until the first step's anchor exists.
   *
   * Off by default so lifting this code out of CanvasTour is a line-for-line no-op for the
   * canvas, which has always appeared as soon as its gate opened. SiteTour turns it on:
   * its views are lazy (dynamic ssr:false) and render a loading placeholder first, so
   * without it the opening card would point at a region that has not mounted.
   */
  waitForFirstAnchor?: boolean;
  /** Bring offscreen anchors into view on vertically stacked workbenches. */
  scrollAnchorsIntoView?: boolean;
  /**
   * Extra control rendered in the last step's button row, after the default button.
   *
   * Receives `finish` because such a control is almost always a call to action that ends
   * the tour: without it the card just sits there after the user acts on it, and they have
   * to dismiss it separately (observed on the real machine — clicking 带我做一遍 started the
   * flow behind a tour card that would not go away).
   */
  finalExtra?: (finish: () => void) => ReactNode;
  /** Overrides the last step's default button label (default 开始使用). */
  finalLabel?: string;
  /** Leave the workspace usable on first entry; open only from the replay action. */
  replayOnly?: boolean;
  returnFocusSelector?: string;
}

function sameRect(a: Rect | null, b: Rect | null): boolean {
  if (!a || !b) return a === b;
  return a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height;
}

function viewportSize(): Size {
  return { width: window.innerWidth, height: window.innerHeight };
}

/** Resolve one step's anchor to an on-screen rect, trying the fallback selector second. */
function measureStep(step: TourStep | undefined, viewport: Size): Rect | null {
  if (!step || typeof document === "undefined") return null;
  for (const selector of anchorCandidates(step.anchor, step.fallbackAnchor)) {
    const rects = Array.from(document.querySelectorAll(selector)).map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, left: r.left, width: r.width, height: r.height };
    });
    const hit = firstVisibleRect(rects, viewport);
    if (hit) return hit;
  }
  return null;
}

export function TourOverlay({
  steps,
  storageKey,
  version,
  restartEvent,
  ariaLabel,
  blocked = false,
  waitForFirstAnchor = false,
  scrollAnchorsIntoView = false,
  finalExtra,
  finalLabel,
  replayOnly = false,
  returnFocusSelector,
}: TourOverlayProps) {
  // Every mount point is behind ssr:false, so reading localStorage on the first frame is
  // hydration-safe (same reasoning as CanvasToolbarDock).
  const [seenVersion, setSeenVersion] = useState<string | null>(() => replayOnly ? version : readSeen(storageKey));
  const [index, setIndex] = useState(0);
  const [anchorRect, setAnchorRect] = useState<Rect | null>(null);
  const [cardHeight, setCardHeight] = useState(0);
  const [firstAnchorReady, setFirstAnchorReady] = useState(false);
  // Viewport size has to live in state: the anchorless step has no element to observe, so
  // reading window.innerWidth during render would leave the card frozen when resized.
  const [viewport, setViewport] = useState<Size>(() =>
    typeof window === "undefined" ? { width: 0, height: 0 } : viewportSize()
  );
  const cardRef = useRef<HTMLDivElement>(null);

  const firstStep = steps[0];
  const needsFirstAnchor = waitForFirstAnchor && !!firstStep?.anchor;
  const gate = decideSurfaceGate({
    seenVersion,
    currentVersion: version,
    blocked: blocked || (needsFirstAnchor && !firstAnchorReady),
  });
  const active = gate === "show";
  // hidden = done forever, stop observing; wait = keep watching for the blocker to lift.
  const observing = gate !== "hidden";

  const step = steps[index];
  const isLast = index >= steps.length - 1;

  const finish = useCallback(() => {
    writeSeen(storageKey, version);
    setSeenVersion(version);
    window.dispatchEvent(
      new CustomEvent<TourFinishedDetail>(TOUR_FINISHED_EVENT, { detail: { surface: storageKey } })
    );
    if (returnFocusSelector) window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(returnFocusSelector)?.focus({ preventScroll: true });
    });
  }, [returnFocusSelector, storageKey, version]);

  const next = useCallback(() => {
    if (isLast) finish();
    else setIndex((i) => i + 1);
  }, [isLast, finish]);

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  // 引导活跃期间钉住会自己收起的浮动栏(左栏的边缘唤出、顶栏的隐现)。
  // 少了这条:栏在 1.6s 初亮后平移出屏 → anchor.ts 的 firstVisibleRect 明确拒绝视口外的矩形
  // → 聚光当场落空,只剩一张居中卡片指着一片空白。不报错、不红任何门。
  // 按 storageKey 记账,所以两个 surface 的引导同时在场时互不拆台(见 chrome-pin.ts)。
  useEffect(() => {
    setChromePin(storageKey, active);
    return () => setChromePin(storageKey, false);
  }, [active, storageKey]);

  // Replay must be audible even once hidden, so this effect carries no condition.
  useEffect(() => {
    const onRestart = () => {
      clearSeen(storageKey);
      setIndex(0);
      setSeenVersion(null);
    };
    window.addEventListener(restartEvent, onRestart);
    return () => window.removeEventListener(restartEvent, onRestart);
  }, [restartEvent, storageKey]);

  // Watch for the first anchor appearing. subtree:true looks heavy but costs almost
  // nothing: observing only runs while the tour has not been seen, and during that window
  // the page is idle (the user is reading a card).
  useEffect(() => {
    if (!observing || !needsFirstAnchor || typeof document === "undefined") return;
    const sync = () => setFirstAnchorReady(!!measureStep(firstStep, viewportSize()));
    sync();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [observing, needsFirstAnchor, firstStep]);

  // Re-measure on resize, on scroll (capture), when the anchor resizes itself, and on a
  // slow interval for movement that fires none of those (see DRIFT_MS).
  useLayoutEffect(() => {
    if (!active) return;
    const measure = () =>
      setAnchorRect((current) => {
        const nextRect = measureStep(step, viewportSize());
        return sameRect(current, nextRect) ? current : nextRect;
      });
    if (scrollAnchorsIntoView) {
      for (const selector of anchorCandidates(step?.anchor ?? null, step?.fallbackAnchor)) {
        const target = Array.from(document.querySelectorAll<HTMLElement>(selector)).find((element) => element.getClientRects().length > 0);
        if (target) {
          const rect = target.getBoundingClientRect();
          if (rect.top < 16 || rect.bottom > window.innerHeight - 16) target.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
          break;
        }
      }
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    for (const selector of anchorCandidates(step?.anchor ?? null, step?.fallbackAnchor)) {
      for (const el of Array.from(document.querySelectorAll(selector))) observer?.observe(el);
    }
    const drift = window.setInterval(measure, DRIFT_MS);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      window.clearInterval(drift);
      observer?.disconnect();
    };
  }, [active, step, scrollAnchorsIntoView]);

  useEffect(() => {
    if (!active) return;
    const sync = () =>
      setViewport((v) =>
        v.width === window.innerWidth && v.height === window.innerHeight ? v : viewportSize()
      );
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [active]);

  // Card height feeds placement. A layout effect runs before paint, so the reflow is invisible.
  useLayoutEffect(() => {
    if (!active) return;
    const el = cardRef.current;
    if (!el) return;
    const measure = () => setCardHeight((h) => (h === el.offsetHeight ? h : el.offsetHeight));
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(el);
    return () => observer?.disconnect();
  }, [active, index]);

  // Capture-phase keyboard, see header note ③. Text-entry controls belong to the host page,
  // so leave their keys alone; all other keys are owned by the tour while it is active.
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") return;
      const target = e.target as HTMLElement | null;
      if (isTextEntryTarget(target)) return;
      // Once focus is on a button, let Enter/Space reach it, or 跳过 would act as 下一步.
      if (target?.tagName === "BUTTON" && (e.key === "Enter" || e.key === " ")) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") next();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active, finish, next, prev]);

  useEffect(() => {
    if (active) cardRef.current?.focus();
  }, [active]);

  if (!active || !step || typeof document === "undefined") return null;

  const pos = placeCard(anchorRect, { width: CARD_WIDTH, height: cardHeight }, viewport, step.placement);

  return createPortal(
    <div data-editing-replay-tour={replayOnly ? "" : undefined} className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={ariaLabel}>
      {anchorRect ? (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-xl transition-[top,left,width,height] duration-200 ease-out motion-reduce:transition-none"
          style={{
            top: anchorRect.top - SPOTLIGHT_PAD,
            left: anchorRect.left - SPOTLIGHT_PAD,
            width: anchorRect.width + SPOTLIGHT_PAD * 2,
            height: anchorRect.height + SPOTLIGHT_PAD * 2,
            // One shadow does both jobs, see header notes ① and ②. The first layer paints
            // on top, so the 2px ring sits above the dimming. Never wrap the variable in
            // hsl() — this theme is oklch and that voids the entire declaration.
            boxShadow: "0 0 0 2px #E87D70, 0 0 0 9999px rgba(0,0,0,0.55)",
          }}
        />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-black/55" />
      )}

      <div
        ref={cardRef}
        tabIndex={-1}
        data-canvas-tour-card
        style={{ position: "fixed", top: pos.top, left: pos.left, width: CARD_WIDTH }}
        // bg-background (opaque): bg-card is globally glassed and reads as grey mud on the dim layer.
        className="rounded-2xl border border-border bg-background p-5 text-foreground shadow-2xl outline-none transition-[top,left] duration-200 ease-out motion-reduce:transition-none"
      >
        <h2 className="mb-2.5 text-[15px] font-bold">{step.title}</h2>
        <ul className="ml-4 list-disc space-y-1.5 text-[13px] leading-relaxed text-muted-foreground marker:text-violet-400">
          {step.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-hidden>
            {steps.map((s, i) => (
              <span
                key={s.id}
                className={`size-1.5 rounded-full transition-colors ${i === index ? "bg-foreground" : "bg-foreground/25"}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={prev}
                className="rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                上一步
              </button>
            )}
            <button
              type="button"
              onClick={finish}
              className="rounded-lg px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              跳过
            </button>
            {/* On the last step the default button steps aside when the host supplies a
                finalExtra: that extra IS the call to action and takes the filled styling. */}
            <button
              type="button"
              onClick={next}
              className={
                isLast && finalExtra
                  ? "rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                  : "rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
              }
            >
              {isLast ? (finalLabel ?? "开始使用") : "下一步"}
            </button>
            {isLast && finalExtra?.(finish)}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
