import type { FitViewOptions } from "@xyflow/react";

/** Reserve the actual floating header, dock and (on tall panes) minimap. */
export function canvasFitOptions(paneHeight: number): Omit<FitViewOptions, "nodes"> {
  return {
    padding: { top: "80px", bottom: paneHeight >= 480 ? "190px" : "80px", x: "36px" },
    minZoom: 0.02,
    maxZoom: 1,
    duration: 220,
  };
}
