/**
 * 底部工具栏(CanvasToolbarDock)自由拖拽位置的解析与夹取。
 * 存储坐标只是「过去某个视口下的提示」,当前容器尺寸才是权威——
 * 陈旧坐标(大窗口/全屏时代拖出来的)不经夹取直接用,会把工具栏定位到
 * overflow-hidden 容器之外,表现为整条工具栏凭空消失且刷新不自愈。
 */

export interface ToolbarPosition {
  x: number;
  y: number;
}

export interface ToolbarBounds {
  maxX: number;
  maxY: number;
}

/** 解析 localStorage 里的位置:坏 JSON/缺字段/非有限数一律 null(退回默认底部居中)。 */
export function parseStoredPosition(raw: string | null): ToolbarPosition | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as { x?: unknown; y?: unknown } | null;
    if (typeof value?.x === "number" && Number.isFinite(value.x) && typeof value?.y === "number" && Number.isFinite(value.y)) {
      return { x: value.x, y: value.y };
    }
  } catch {
    return null;
  }
  return null;
}

/** 夹回容器内 [0,maxX]×[0,maxY];容器比工具栏还小(max 为负)时钉在 0。 */
export function clampPosition(pos: ToolbarPosition, bounds: ToolbarBounds): ToolbarPosition {
  return {
    x: Math.max(0, Math.min(pos.x, Math.max(0, bounds.maxX))),
    y: Math.max(0, Math.min(pos.y, Math.max(0, bounds.maxY))),
  };
}
