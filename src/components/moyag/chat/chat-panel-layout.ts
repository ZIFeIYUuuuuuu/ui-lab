/**
 * Desktop chat-rail geometry shared by the infinite canvas and automatic
 * editing workspace.
 *
 * Keep the responsive breakpoints in one place: both surfaces must reserve
 * the same border-box width or their canvas boundaries drift by viewport.
 * Mobile layouts intentionally stay full-width and are not part of this
 * desktop parity contract.
 */
export const CHAT_PANEL_WIDTH_CLASS = "workspace-chat-panel box-border lg:flex-[0_0_360px] lg:w-[360px] xl:flex-[0_0_392px] xl:w-[392px]" as const;

export function autoVideoChatPanelWidthBounds(viewportWidth: number) {
  if (!Number.isFinite(viewportWidth) || viewportWidth < 1024) return { min: 0, max: 0 };
  const min = viewportWidth >= 1280 ? 392 : Math.round(Math.min(360, Math.max(300, viewportWidth * 0.28)));
  const max = Math.max(min, Math.floor(viewportWidth / 2));
  return { min, max };
}

export function clampAutoVideoChatPanelWidth(width: number, viewportWidth: number) {
  const bounds = autoVideoChatPanelWidthBounds(viewportWidth);
  if (!bounds.min) return 0;
  const normalized = Number.isFinite(width) ? Math.round(width) : bounds.min;
  return Math.min(bounds.max, Math.max(bounds.min, normalized));
}

/** Infinite-canvas Agent rail: desktop minimum stays exactly at the current responsive width. */
export function canvasChatPanelWidthBounds(viewportWidth: number) {
  if (!Number.isFinite(viewportWidth) || viewportWidth < 1024) return { min: 0, max: 0 };
  const min = viewportWidth >= 1280 ? 392 : 360;
  const max = Math.max(min, Math.floor(viewportWidth / 2));
  return { min, max };
}

export function clampCanvasChatPanelWidth(width: number, viewportWidth: number) {
  const bounds = canvasChatPanelWidthBounds(viewportWidth);
  if (!bounds.min) return 0;
  const normalized = Number.isFinite(width) ? Math.round(width) : bounds.min;
  return Math.min(bounds.max, Math.max(bounds.min, normalized));
}

/** 3D entry Agent rail: desktop starts at xl and keeps the current 360px width as its minimum. */
export function model3dChatPanelWidthBounds(viewportWidth: number) {
  if (!Number.isFinite(viewportWidth) || viewportWidth < 1280) return { min: 0, max: 0 };
  const min = 360;
  const max = Math.max(min, Math.floor(viewportWidth / 2));
  return { min, max };
}

export function clampModel3dChatPanelWidth(width: number, viewportWidth: number) {
  const bounds = model3dChatPanelWidthBounds(viewportWidth);
  if (!bounds.min) return 0;
  const normalized = Number.isFinite(width) ? Math.round(width) : bounds.min;
  return Math.min(bounds.max, Math.max(bounds.min, normalized));
}
