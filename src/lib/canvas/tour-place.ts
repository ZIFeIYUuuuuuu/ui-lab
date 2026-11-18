/**
 * 引导卡片相对锚点的摆放计算(纯函数,不碰 DOM——测得动)。
 *
 * 为什么不写死坐标:底部工具条是**可拖动**的,位置存 localStorage 并在 resize 时重夹
 * (见 toolbar-position.ts / CanvasToolbarDock),右侧对话面板还会在 lg/xl 断点变宽。
 * 任何硬编码位置对「拖过工具条的回头客」必然是错的,所以锚点矩形一律运行时测量后喂进来。
 */

export interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export type Placement = "left" | "right" | "top" | "bottom" | "center";

/** 卡片与锚点之间的间隙 */
export const CARD_GAP = 16;
/** 卡片与视口边缘至少留这么多,免得贴边割手 */
export const VIEWPORT_MARGIN = 12;

/** 夹进 [margin, limit - size - margin];容器比卡片还小时钉在 margin,绝不出负数 */
function clamp(value: number, size: number, limit: number): number {
  const max = limit - size - VIEWPORT_MARGIN;
  if (max <= VIEWPORT_MARGIN) return VIEWPORT_MARGIN;
  return Math.max(VIEWPORT_MARGIN, Math.min(value, max));
}

function centered(card: Size, viewport: Size): { top: number; left: number } {
  return {
    left: (viewport.width - card.width) / 2,
    top: (viewport.height - card.height) / 2,
  };
}

type Side = Exclude<Placement, "center">;

const OPPOSITE: Record<Side, Side> = { left: "right", right: "left", top: "bottom", bottom: "top" };
/** 首选方向与其反向都放不下时,再试与之垂直的那一对 */
const PERPENDICULAR: Record<Side, [Side, Side]> = {
  left: ["top", "bottom"],
  right: ["top", "bottom"],
  top: ["left", "right"],
  bottom: ["left", "right"],
};

/** 这一侧的空当装不装得下整张卡片(含与锚点的间隙和视口留白) */
function fits(side: Side, anchor: Rect, card: Size, viewport: Size): boolean {
  switch (side) {
    case "left":
      return anchor.left - CARD_GAP - card.width >= VIEWPORT_MARGIN;
    case "right":
      return anchor.left + anchor.width + CARD_GAP + card.width <= viewport.width - VIEWPORT_MARGIN;
    case "top":
      return anchor.top - CARD_GAP - card.height >= VIEWPORT_MARGIN;
    case "bottom":
      return anchor.top + anchor.height + CARD_GAP + card.height <= viewport.height - VIEWPORT_MARGIN;
  }
}

/**
 * 挑一个真装得下的方向:首选 → 反向 → 垂直的那一对 → 都不行返回 null(改居中)。
 *
 * 为什么需要翻面而不是只靠夹取:窄于 lg(1024px)时右侧对话面板会变成**贴底的整条**,
 * 首选的「摆它左边」会被夹回来正好压在它自己身上——把要高亮的东西盖住了。
 */
function pickSide(preferred: Side, anchor: Rect, card: Size, viewport: Size): Side | null {
  const candidates: Side[] = [preferred, OPPOSITE[preferred], ...PERPENDICULAR[preferred]];
  return candidates.find((side) => fits(side, anchor, card, viewport)) ?? null;
}

/**
 * 算出卡片左上角坐标(视口坐标系,配 position:fixed 用)。
 * 锚点为 null(选择器没命中,例如用户把 Dock 收起来了)一律居中——
 * **绝不**退化成 (0,0),那会让卡片贴到屏幕左上角看起来像坏了。
 */
export function placeCard(
  anchor: Rect | null,
  card: Size,
  viewport: Size,
  placement: Placement
): { top: number; left: number } {
  if (!anchor || placement === "center") return centered(card, viewport);

  // 四面都塞不下(锚点几乎占满视口)就别硬塞了,居中显示、不挖洞旁的卡片压住高亮区
  const side = pickSide(placement, anchor, card, viewport);
  if (!side) return centered(card, viewport);

  let left: number;
  let top: number;

  if (side === "left" || side === "right") {
    left = side === "right" ? anchor.left + anchor.width + CARD_GAP : anchor.left - card.width - CARD_GAP;
    top = anchor.top + anchor.height / 2 - card.height / 2;
  } else {
    top = side === "bottom" ? anchor.top + anchor.height + CARD_GAP : anchor.top - card.height - CARD_GAP;
    left = anchor.left + anchor.width / 2 - card.width / 2;
  }

  return {
    left: clamp(left, card.width, viewport.width),
    top: clamp(top, card.height, viewport.height),
  };
}
