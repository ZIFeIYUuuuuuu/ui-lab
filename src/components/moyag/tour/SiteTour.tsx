"use client";

/**
 * Mounts the right tour for the current view.
 *
 * Mounted once in app-shell rather than inside each view, so the pages themselves only ever
 * gain a data-* attribute. Views are lazy (dynamic ssr:false) and render a loading
 * placeholder first, so a tour would otherwise try to point at a region that has not
 * rendered — waitForFirstAnchor handles that by holding the tour until its opening anchor
 * exists. That same wait is what keeps the editing centre and 3D tours off the project
 * picker: their anchors only exist on the workbench, so the tour simply stays asleep until
 * a project is chosen. No special-casing needed.
 */

import { useSyncExternalStore } from "react";
import { useAuth } from "@/store/auth";
import { useMoyag } from "@/store/moyag";
import { getTourSurface, homeSteps } from "@/lib/tour/surfaces";
import { TourOverlay } from "./TourOverlay";

function subscribeToOpening(onEnd: () => void) {
  window.addEventListener("moyag-opening-ended", onEnd);
  return () => window.removeEventListener("moyag-opening-ended", onEnd);
}

const isOpening = () => document.documentElement.hasAttribute("data-home-opening-active");
const isServerOpening = () => false;

export function SiteTour({ autoHideNav }: { autoHideNav: boolean }) {
  const view = useMoyag((s) => s.view);
  const loginPromptOpen = useAuth((s) => s.loginPromptOpen);
  const opening = useSyncExternalStore(subscribeToOpening, isOpening, isServerOpening);
  const surface = getTourSurface(view);
  if (!surface || view === "video-studio") return null; // 剪辑引导由工作台按实际模式挂载。

  // The home nav card claims the nav hides itself, which is only true on pointer:fine.
  const steps = surface.id === "home" ? homeSteps(autoHideNav) : surface.steps;

  return (
    <TourOverlay
      // Remount on surface change: index and measurements must not carry across pages.
      key={surface.id}
      steps={steps}
      storageKey={surface.storageKey}
      version={surface.version}
      restartEvent={surface.restartEvent}
      ariaLabel={surface.ariaLabel}
      blocked={loginPromptOpen || opening}
      replayOnly={surface.id === "home"}
      waitForFirstAnchor
    />
  );
}
