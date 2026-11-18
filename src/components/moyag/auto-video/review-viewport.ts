type Rect = { left: number; top: number; width: number; height: number };

/** Fit world-space sections into the visible (possibly scrolled/clipped) stage. */
export function fitReviewViewport(stage: Rect, visible: Rect, sections: Rect[]) {
  if (!sections.length || visible.width <= 48 || visible.height <= 96) return null;
  if (![stage, visible, ...sections].every(r => Object.values(r).every(Number.isFinite))) return null;
  const left = Math.min(...sections.map(r => r.left));
  const top = Math.min(...sections.map(r => r.top));
  const width = Math.max(...sections.map(r => r.left + r.width)) - left;
  const height = Math.max(...sections.map(r => r.top + r.height)) - top;
  if (width <= 0 || height <= 0) return null;
  const scale = Math.min(1, (visible.width - 48) / width, (visible.height - 96) / height);
  return {
    scale,
    x: visible.left - stage.left + (visible.width - width * scale) / 2 - left * scale,
    y: visible.top - stage.top + 48 - top * scale,
  };
}

export function measureReviewViewport(stage: HTMLElement) {
  const bounds = stage.getBoundingClientRect();
  let left = Math.max(0, bounds.left), top = Math.max(0, bounds.top);
  let right = Math.min(window.innerWidth, bounds.right), bottom = Math.min(window.innerHeight, bounds.bottom);
  // overflow:hidden can still be scrolled by focus/scrollIntoView. Account for
  // every clipping ancestor instead of fitting to the offscreen layout height.
  for (let parent = stage.parentElement; parent; parent = parent.parentElement) {
    const style = getComputedStyle(parent), rect = parent.getBoundingClientRect();
    if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) { left = Math.max(left, rect.left); right = Math.min(right, rect.right); }
    if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) { top = Math.max(top, rect.top); bottom = Math.min(bottom, rect.bottom); }
  }
  const sections = Array.from(stage.querySelectorAll<HTMLElement>(".cut-review-canvas > section"));
  return fitReviewViewport(bounds, { left, top, width: right - left, height: bottom - top }, sections.map(item => ({
    left: item.offsetLeft, top: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight,
  })));
}
