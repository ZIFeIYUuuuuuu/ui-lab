/**
 * Anchor selection, kept pure so it is testable in this repo's node-environment vitest.
 * The DOM half (querySelectorAll + getBoundingClientRect) stays in TourOverlay.
 */

import type { Rect, Size } from "@/lib/canvas/tour-place";

/** Selectors to try for one step, in order: the real anchor, then its fallback. */
export function anchorCandidates(anchor: string | null, fallback?: string | null): string[] {
  return [anchor, fallback ?? null].filter((selector): selector is string => !!selector);
}

/**
 * Pick the first match that is actually on screen.
 *
 * Two separate reasons this is not just "the first match":
 *
 * ① A selector can legitimately match several nodes. The editing centre renders its mode
 *   tabs twice — desktop `hidden … md:flex` and mobile `md:hidden` — so exactly one of the
 *   pair has a box at any given width. (The projects page also renders 新建项目 twice, but
 *   differently: the header copy is always there and the empty-state copy is added when the
 *   list is empty, so a first-run user has BOTH laid out at once and document order picks
 *   the header one. That is fine, just not the responsive case.)
 *
 * ② An element can have a box and still be off screen. The top nav hides with
 *   `-translate-y-full`, not `display:none`: width and height stay positive while `top`
 *   goes to minus its own height. Without the viewport test the spotlight gets punched
 *   above the visible area and the card is placed against a negative rect.
 */
export function firstVisibleRect(rects: Rect[], viewport?: Size): Rect | null {
  return (
    rects.find((rect) => {
      if (rect.width <= 0 || rect.height <= 0) return false;
      if (!viewport) return true;
      return (
        rect.top + rect.height > 0 &&
        rect.top < viewport.height &&
        rect.left + rect.width > 0 &&
        rect.left < viewport.width
      );
    }) ?? null
  );
}
