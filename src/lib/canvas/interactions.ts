import { absolutePosition } from "./frame-nesting";
import { getHelperLines, getSnapGuides, type Guide, type SnapRect } from "./helper-lines";
import { reorderLayer, type LayerOp } from "./layer-order";

// 转出去:候选集与参考线是本模块对外契约的一部分,调用方不必再去 helper-lines 拿。
export type { Guide, SnapRect };

export interface InteractionNode {
  id: string;
  type?: string;
  parentId?: string;
  position: { x: number; y: number };
  width?: number;
  height?: number;
  zIndex?: number;
  data?: {
    width?: unknown;
    height?: unknown;
    [key: string]: unknown;
  };
}

// **store 优先,data 兜底。** 两者平时恒等(adapters 建节点双写,reconcileNodeHeight 也双写),
// 但缩放进行中会分岔:node.width/height 由 dimensions change 实时写入,而 data.* 是持久化
// 镜像、要到松手才更新。读反了的话,缩放期间一切依赖尺寸的东西都停在旧尺寸上。
function nodeSize(node: InteractionNode): { width: number; height: number } {
  const width = Number(node.width ?? node.data?.width ?? 0);
  const height = Number(node.height ?? node.data?.height ?? 0);
  return {
    width: Number.isFinite(width) ? width : 0,
    height: Number.isFinite(height) ? height : 0,
  };
}

/** flow 坐标系下的可视区 */
export interface SnapViewport {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 视口外这么多 flow 单位内的元素仍参与:边缘处稍微留一点,免得线在视口边界忽隐忽现 */
export const SNAP_VIEWPORT_PAD_PX = 64;

// 收集所有子孙。排除一个画板时,它里面的元素也跟着一起动,拿它们当吸附目标
// 等于自己跟自己对齐,画布会在手底下黏住。
function withDescendants(nodes: InteractionNode[], seeds: Set<string>): Set<string> {
  const out = new Set(seeds);
  let grew = true;
  while (grew) {
    grew = false;
    for (const node of nodes) {
      if (node.parentId && out.has(node.parentId) && !out.has(node.id)) {
        out.add(node.id);
        grew = true;
      }
    }
  }
  return out;
}

// 手势期间其它元素不动 → 候选只需在手势开始算一次。这里就是那次「一次」。
export function buildSnapCandidates(nodes: InteractionNode[], excludeIds: Set<string>): SnapRect[] {
  const excluded = withDescendants(nodes, excludeIds);
  return nodes
    .filter((node) => !excluded.has(node.id))
    .map((node) => {
      const abs = absolutePosition(node, nodes);
      const size = nodeSize(node);
      return { x: abs.x, y: abs.y, width: size.width, height: size.height };
    })
    .filter((rect) => rect.width > 0 && rect.height > 0);
}

// 裁剪必须每帧对缓存结果做,不能在建缓存时做:xyflow 拖到边缘会自动平移视口,
// 拿手势开始那一刻的视口去裁会裁错。对已算好的数组过一遍 filter 是廉价的。
//
// 这同时是正确性改进而不只是性能:吸到一个屏幕外看不见的元素上,用户只会看到
// 自己的图莫名其妙卡住,而那条解释性的参考线画在视口之外根本看不到。
export function cullToViewport(rects: SnapRect[], viewport: SnapViewport, padPx: number): SnapRect[] {
  const left = viewport.x - padPx;
  const top = viewport.y - padPx;
  const right = viewport.x + viewport.width + padPx;
  const bottom = viewport.y + viewport.height + padPx;
  return rects.filter(
    (rect) => rect.x <= right && rect.x + rect.width >= left && rect.y <= bottom && rect.y + rect.height >= top
  );
}

export interface SnapOptions {
  /** 手势开始时算好的候选(绝对坐标)。不传就现算。 */
  candidates?: SnapRect[];
  /** 传了就按它裁掉视口外的候选 */
  viewport?: SnapViewport;
}

export interface SnapOutcome {
  position?: { x: number; y: number };
  vertical?: number;
  horizontal?: number;
  /** 恒为数组(无对齐时为空),调用方不必判空 */
  guides: Guide[];
}

// 被拖节点输入/输出都用它所属父画板下的相对坐标;吸附几何内部统一换成绝对坐标。
export function computeSnap(
  nodes: InteractionNode[],
  id: string,
  relPos: { x: number; y: number },
  distance: number,
  options?: SnapOptions
): SnapOutcome {
  const moving = nodes.find((node) => node.id === id);
  if (!moving) return { guides: [] };

  const parent = moving.parentId ? nodes.find((node) => node.id === moving.parentId) : undefined;
  const parentPos = parent ? parent.position : { x: 0, y: 0 };
  const movingSize = nodeSize(moving);
  if (movingSize.width <= 0 || movingSize.height <= 0) return { guides: [] };

  const dragged: SnapRect = {
    x: parentPos.x + relPos.x,
    y: parentPos.y + relPos.y,
    width: movingSize.width,
    height: movingSize.height,
  };
  const base = options?.candidates ?? buildSnapCandidates(nodes, new Set([id]));
  const others = options?.viewport ? cullToViewport(base, options.viewport, SNAP_VIEWPORT_PAD_PX) : base;

  const { snapX, snapY, vertical, horizontal } = getHelperLines(dragged, others, distance);
  const position =
    snapX !== undefined || snapY !== undefined
      ? { x: (snapX ?? dragged.x) - parentPos.x, y: (snapY ?? dragged.y) - parentPos.y }
      : undefined;

  // 趟 2 必须拿【吸附之后】的矩形去扫:画的是吸完之后真的成立的关系。
  // 用 dragged 去扫会画出「差一两像素就对齐」的线,那种线比不画更误导。
  const settled: SnapRect = { ...dragged, x: snapX ?? dragged.x, y: snapY ?? dragged.y };
  return { position, vertical, horizontal, guides: getSnapGuides(settled, others) };
}

// 多选整体拖动。刚体平移 ⇒ 只能有一个 delta ⇒ 只能拿选区外接框算一次吸附;
// 每个元素各算各的会把选区撕开(它们的相对位置必须保持不变)。
//
// 父子同选不必在这里去重:xyflow 的 getDragItems 里有
// `(!node.parentId || !isParentSelected(node, nodeLookup))`,已经排除了
// 「父节点也被选中」的子节点,批次里不会同时出现两者、也就不会双倍位移。
export function computeSelectionSnap(
  nodes: InteractionNode[],
  proposed: Array<{ id: string; position: { x: number; y: number } }>,
  distance: number,
  options?: SnapOptions
): { delta: { x: number; y: number }; vertical?: number; horizontal?: number; guides: Guide[] } {
  const none = { delta: { x: 0, y: 0 }, guides: [] as Guide[] };
  if (!proposed.length) return none;

  const byId = new Map(nodes.map((node) => [node.id, node]));
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const item of proposed) {
    const node = byId.get(item.id);
    if (!node) continue;
    const size = nodeSize(node);
    if (size.width <= 0 || size.height <= 0) continue;
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    const parentPos = parent ? parent.position : { x: 0, y: 0 };
    const x = parentPos.x + item.position.x;
    const y = parentPos.y + item.position.y;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x + size.width > maxX) maxX = x + size.width;
    if (y + size.height > maxY) maxY = y + size.height;
  }
  if (!Number.isFinite(minX) || !Number.isFinite(minY)) return none;

  const box: SnapRect = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  const movingIds = new Set(proposed.map((item) => item.id));
  const base = options?.candidates ?? buildSnapCandidates(nodes, movingIds);
  const others = options?.viewport ? cullToViewport(base, options.viewport, SNAP_VIEWPORT_PAD_PX) : base;

  const { snapX, snapY, vertical, horizontal } = getHelperLines(box, others, distance);
  const delta = { x: (snapX ?? box.x) - box.x, y: (snapY ?? box.y) - box.y };
  const settled: SnapRect = { ...box, x: box.x + delta.x, y: box.y + delta.y };
  return { delta, vertical, horizontal, guides: getSnapGuides(settled, others) };
}

export interface ResizeEdges {
  left: boolean;
  right: boolean;
  top: boolean;
  bottom: boolean;
}

// 缩放:只有正在动的边参与吸附,没动的边必须钉死。
// 「拉右边」把左边也吸走的话,元素会在手底下整体跳位——那比不吸附更糟。
// 所以这里不复用 getHelperLines:它的语义是「整块平移」,会同时改两条边。
export function computeResizeSnap(
  rect: SnapRect,
  edges: ResizeEdges,
  others: SnapRect[],
  distance: number,
  bounds?: { minWidth?: number; minHeight?: number }
): { rect: SnapRect; guides: Guide[] } {
  if (!edges.left && !edges.right && !edges.top && !edges.bottom) return { rect, guides: [] };

  // 某条边能吸到的最近坐标。候选 = 每个目标矩形的 左/中/右(或 上/中/下)。
  const nearest = (value: number, axis: "x" | "y"): number | undefined => {
    let best: number | undefined;
    let bestGap = distance;
    for (const other of others) {
      const lo = axis === "x" ? other.x : other.y;
      const size = axis === "x" ? other.width : other.height;
      for (const candidate of [lo, lo + size / 2, lo + size]) {
        const gap = Math.abs(value - candidate);
        if (gap <= distance && (best === undefined || gap < bestGap)) {
          best = candidate;
          bestGap = gap;
        }
      }
    }
    return best;
  };

  const minW = bounds?.minWidth ?? 1;
  const minH = bounds?.minHeight ?? 1;
  let { x, y, width, height } = rect;

  // 吸附是【可选的精修】。它要是会撞破 minWidth/minHeight 这种硬约束,正确做法是
  // **整条放弃、退回用户拖出来的原值**,不是夹取。
  //
  // 为什么不夹取(对抗审查实证过):夹取会把被拖的那条边停在「对边 ∓ min」上——一个不与
  // 任何东西对齐的坐标。于是在整个阈值宽度里,用户怎么拖元素都纹丝不动,而且没有任何
  // 参考线解释为什么。「吸附」变成了「卡住」。夹取还会顺手推走【没在动】的那条边。
  if (edges.left) {
    const hit = nearest(x, "x");
    if (hit !== undefined && width + x - hit >= minW) {
      width += x - hit;
      x = hit;
    }
  }
  if (edges.right) {
    const hit = nearest(x + width, "x");
    if (hit !== undefined && hit - x >= minW) width = hit - x;
  }
  if (edges.top) {
    const hit = nearest(y, "y");
    if (hit !== undefined && height + y - hit >= minH) {
      height += y - hit;
      y = hit;
    }
  }
  if (edges.bottom) {
    const hit = nearest(y + height, "y");
    if (hit !== undefined && hit - y >= minH) height = hit - y;
  }

  const settled: SnapRect = { x, y, width, height };
  return { rect: settled, guides: getSnapGuides(settled, others) };
}

/**
 * xyflow NodeChange 里本函数关心的那几个字段。写成结构性最小集,好脱离 React 单测。
 * `id` 是可选的:NodeChange 是判别联合,`add` 那一支带的是 `item` 而没有 `id`,
 * 写成必填的话整个联合都塞不进来。
 */
export interface PlainNodeChange {
  id?: string;
  type: string;
  position?: { x: number; y: number };
  dimensions?: { width: number; height: number };
}

export interface ResizeSnapRewrite {
  targetId: string;
  /** 被缩放节点的父画板绝对坐标(顶层则为 0,0) */
  parentOffset: { x: number; y: number };
  /** 吸附【前】的绝对左上角(XYResizer 算出来的那个) */
  before: { x: number; y: number };
  /** 吸附【后】的绝对矩形 */
  after: SnapRect;
  /** 被缩放节点的直接子节点 */
  childIds: Set<string>;
}

// 把吸附结果写回 change 批次。
//
// 拎成纯函数是因为这里藏着一个只在真机才现形的缺陷,而它原本住在 React 组件里测不动:
// 缩放画板的【左】或【上】边时,XYResizer 会在同一批次里给每个子节点发补偿位移,让子元素
// 的绝对位置不动——但那份补偿是按【未吸附】的新原点算的。我们把原点又挪了 shift,子节点
// 必须反向减掉同样的量,否则画板一吸附,里面的东西整体跟着跳,而且会被 commit 落库。
export function applyResizeSnapToChanges<T extends PlainNodeChange>(changes: T[], opts: ResizeSnapRewrite): T[] {
  const shiftX = opts.after.x - opts.before.x;
  const shiftY = opts.after.y - opts.before.y;

  // 展开后的对象 TS 证不出仍是 T(判别联合被拆散了),这里显式回转;
  // 字段名与形状都由上面的 map 分支保证,不是在掩盖类型错误。
  return changes.map((change) => {
    if (change.type === "dimensions" && change.id === opts.targetId && change.dimensions) {
      return { ...change, dimensions: { width: opts.after.width, height: opts.after.height } } as T;
    }
    if (change.type === "position" && change.position) {
      // 被缩放节点自己:换回相对父的坐标(guides 用绝对,change 用相对)
      if (change.id === opts.targetId) {
        return {
          ...change,
          position: { x: opts.after.x - opts.parentOffset.x, y: opts.after.y - opts.parentOffset.y },
        } as T;
      }
      if (change.id !== undefined && opts.childIds.has(change.id) && (shiftX !== 0 || shiftY !== 0)) {
        return { ...change, position: { x: change.position.x - shiftX, y: change.position.y - shiftY } } as T;
      }
    }
    return change;
  });
}

export function applyLayerOp<T extends InteractionNode>(nodes: T[], targetIds: string[], op: LayerOp): T[] | null {
  let current = nodes;
  const wanted = new Set(targetIds);
  const targets = current.filter((node) => wanted.has(node.id) && node.type !== "generator");
  if (!targets.length) return null;

  const byZ = [...targets].sort((a, b) => Number(a.zIndex ?? 0) - Number(b.zIndex ?? 0));
  const sequence = op === "front" || op === "backward" ? byZ : [...byZ].reverse();
  let changed = false;

  for (const target of sequence) {
    const zmap = reorderLayer(current, target.id, op);
    if (!zmap.size) continue;
    current = current.map((node) => (zmap.has(node.id) ? { ...node, zIndex: zmap.get(node.id)! } : node));
    changed = true;
  }

  return changed ? current : null;
}
