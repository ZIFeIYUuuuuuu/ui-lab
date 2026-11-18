"use client";

/**
 * 无限画布「新手首次引导」:几张卡片把新人猜不到的几个区域指一遍,读完即走。
 * 认路型引导——不拦生成、不等用户动手,洞里的元素刻意不可点(此刻还没有要点的东西)。
 *
 * The overlay mechanics live in tour/TourOverlay. What stays here is the one thing that is
 * canvas-only: this tour must yield to the AI-label compliance dialog. That dialog blocks
 * (no close button, Esc and overlay clicks do nothing) and is the real first screen for a
 * new user. Two blocking layers at once give document.body pointer-events:none and the
 * whole page stops responding — see AiLabelConsentDialog's header note ①.
 *
 * The probe is "is [data-ai-label-consent] in the DOM", not a new event protocol, because
 * its failure direction is safe: if the dialog breaks and announces nothing, the tour still
 * appears; as long as it is on screen, the tour waits.
 */

import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth";
import { TOUR_STEPS } from "@/lib/canvas/tour-steps";
import {
  TOUR_RESTART_EVENT,
  TOUR_STORAGE_KEY,
  TOUR_VERSION,
  readSeenVersion,
} from "@/lib/canvas/tour-state";
import { TourOverlay } from "@/components/moyag/tour/TourOverlay";
import { GuidedInvite } from "@/components/moyag/canvas/GuidedFirstImage";

const CONSENT_SELECTOR = "[data-ai-label-consent]";

function readConsentBlocking(): boolean {
  return typeof document !== "undefined" && !!document.querySelector(CONSENT_SELECTOR);
}

export function CanvasTour({ listCanvasImages }: { listCanvasImages: () => unknown[] }) {
  // The login prompt is a Radix modal and also zeroes body pointer-events — same reason to yield.
  const loginPromptOpen = useAuth((s) => s.loginPromptOpen);
  const [consentBlocking, setConsentBlocking] = useState(readConsentBlocking);
  /**
   * Whether this browser could still see the tour at all. Gating the observer on it is
   * load-bearing, not an optimisation: without it every returning user pays for a
   * body-wide {subtree:true} MutationObserver plus a querySelector per mutation batch, for
   * the entire canvas session — including generation streaming, when the message list and
   * the canvas churn hardest. Before the overlay was extracted this was the `observing`
   * flag derived from the gate; the gate now lives inside TourOverlay, so the shell has to
   * recompute it. Replay clears the flag and remounts, so a stale `true` cannot suppress
   * the restart path.
   */
  const [everShows] = useState(() => readSeenVersion() !== TOUR_VERSION);

  useEffect(() => {
    if (!everShows || typeof document === "undefined" || typeof MutationObserver === "undefined") return;
    const sync = () => setConsentBlocking(readConsentBlocking());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [everShows]);

  return (
    <TourOverlay
      steps={TOUR_STEPS}
      storageKey={TOUR_STORAGE_KEY}
      version={TOUR_VERSION}
      restartEvent={TOUR_RESTART_EVENT}
      ariaLabel="无限画布新手引导"
      blocked={consentBlocking || loginPromptOpen}
      // 末卡的主邀约。GuidedInvite 自己判断还该不该出现(空画布 + 没做过),
      // 而且它只在最后一步才渲染 —— 那时 CanvasFlow 早已注册好图片清单。
      // 若在 CanvasTour 挂载时判,任何画布都会读到 0 张图,满画布的人也会被邀请。
      // onStart 收下 finish:点了「带我做一遍」就该把引导卡片收掉,否则清单在一张不肯消失的
      // 卡片后面开着(真机实测就是这样,用户得再点一次「自己探索」才走得掉)。
      finalExtra={(finish) => (
        <GuidedInvite canvasImageCount={listCanvasImages().length} onStart={finish} />
      )}
      // 跳过整个引导的人根本走不到末卡,所以「跳过」天然等于不接受邀约。
      finalLabel="自己探索"
    />
  );
}
