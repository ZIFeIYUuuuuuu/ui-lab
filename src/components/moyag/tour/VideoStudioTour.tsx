"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/store/auth";
import { TOUR_SURFACES } from "@/lib/tour/surfaces";
import type { VideoWorkspaceMode } from "@/components/moyag/views/modern/video-workspace-mode";
import { TourOverlay } from "./TourOverlay";

/** Mount only after the workbench has resolved the URL's editing mode. */
export function VideoStudioTour({ mode, onPrepareAutomatic }: {
  mode: VideoWorkspaceMode;
  onPrepareAutomatic: () => void;
}) {
  const loginPromptOpen = useAuth((s) => s.loginPromptOpen);
  const surface = TOUR_SURFACES[mode === "automatic" ? "video-studio-automatic" : "video-studio"];
  const prepareRef = useRef(onPrepareAutomatic);
  useEffect(() => { prepareRef.current = onPrepareAutomatic; }, [onPrepareAutomatic]);

  useEffect(() => {
    const prepare = () => { if (mode === "automatic") prepareRef.current(); };
    // The existing help dialog emits the common editing-centre replay event.
    const replay = () => {
      prepare();
      if (mode === "automatic") window.dispatchEvent(new CustomEvent(surface.restartEvent));
    };
    window.addEventListener(TOUR_SURFACES["video-studio"].restartEvent, replay);
    return () => window.removeEventListener(TOUR_SURFACES["video-studio"].restartEvent, replay);
  }, [mode, surface]);

  return <TourOverlay key={surface.id} steps={surface.steps} storageKey={surface.storageKey}
    version={surface.version} restartEvent={surface.restartEvent} ariaLabel={surface.ariaLabel}
    blocked={loginPromptOpen} waitForFirstAnchor scrollAnchorsIntoView
    replayOnly={mode === "automatic"}
    returnFocusSelector={mode === "automatic" ? '[data-testid="auto-video-empty-upload"] button:not(:disabled), [data-auto-video-tour-composer]' : undefined} />;
}
