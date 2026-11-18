/**
 * 画布落位几何 — 纯函数,前后端共用,零依赖(node 环境可直接测)。
 *
 * 背景:落位原本是「逐元素贪心搜索最近空位」,而环形扫描的平局规则恒选左上对角
 * (dx=-r, dy=-r 是每环第一个候选),叠加「视口追着新图跑」,一批图会拉成一条
 * 45° 的无限阶梯(7 张横跨 2016px,一屏装不下)。修法不是调偏移量,而是把落位
 * 从「逐元素」抬到「按批」:一次请求预留一块矩形,第 i 个确定性落进第 i 格。
 */

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  w: number;
  h: number;
}

export interface Box extends Point, Size {}

/** 格子边长:沿用 layoutSlot 既有的 320 步距,图片(280²)与视频(300×225)共用同一阵。 */
export const BATCH_CELL = 320;
/** 卡片之间的最小留白(= 现 320-280,竖版卡沿用同一留白)。 */
export const BATCH_GAP = 40;

/** 按卡片真实尺寸推该批的格子:宽/高各取 max(BATCH_CELL, 边 + GAP)。
 * 竖版套图卡真高 ~382-405,方格 320 装不下 → 行行相压;按真高定 cellH 才不叠。
 * 缺尺寸(收编/异常回包)退回方格,与旧行为一致。 */
export function batchCellFor(el: { width?: number; height?: number }): { cell: number; cellH: number } {
  const w = Number(el?.width);
  const h = Number(el?.height);
  return {
    cell: Number.isFinite(w) && w > 0 ? Math.max(BATCH_CELL, Math.round(w) + BATCH_GAP) : BATCH_CELL,
    cellH: Number.isFinite(h) && h > 0 ? Math.max(BATCH_CELL, Math.round(h) + BATCH_GAP) : BATCH_CELL,
  };
}

function safeTotal(total: number): number {
  return Number.isInteger(total) && total > 0 ? total : 1;
}

/** 批次列数:就近取方阵 ceil(sqrt(n))。
 * n=3 特例走一整行——纯公式给 2 列会摆出 L 形,比一行三个难看,且 3 列本就是「井」字列数。 */
export function gridCols(total: number): number {
  const n = safeTotal(total);
  if (n === 3) return 3;
  return Math.ceil(Math.sqrt(n));
}

/** 批次内第 index 格的**局部坐标**:(0,0) = 整块左上角,不含画布绝对位移。
 * 序号是预分配的,某个生成失败就空一格,后面的不前移(位置在重试之间保持稳定)。
 * cellH 缺省 = cell:既有传数值 cell 的调用方(上传/addRef)行为逐字不变;
 * 竖版卡片批传真高 cellH 才不上下相压。 */
export function batchSlot(
  index: number,
  total: number,
  cell: number = BATCH_CELL,
  cellH: number = cell
): Point {
  const safeIndex = Number.isInteger(index) && index >= 0 ? index : 0;
  const cols = gridCols(total);
  return {
    x: (safeIndex % cols) * cell,
    y: Math.floor(safeIndex / cols) * cellH,
  };
}

/** 整批要预留的矩形尺寸。cellH 缺省 = cell(向后兼容,见 batchSlot)。 */
export function batchBlockSize(total: number, cell: number = BATCH_CELL, cellH: number = cell): Size {
  const n = safeTotal(total);
  const cols = gridCols(n);
  return { w: cols * cell, h: Math.ceil(n / cols) * cellH };
}

export interface FindFreeRectOptions {
  /** 元素之间的最小留白。 */
  gap?: number;
  /** 每环外扩的像素步距。默认按元素尺寸推,与既有实现同式。 */
  step?: number;
  /** 最多外扩多少环。 */
  maxRings?: number;
}

/** 同一 (|dx|,|dy|) 下的四个符号变体,按「右先于左、下先于上」定序并去重。 */
export function signVariants(adx: number, ady: number): Array<{ dx: number; dy: number }> {
  const xs = adx === 0 ? [0] : [adx, -adx];
  const ys = ady === 0 ? [0] : [ady, -ady];
  const out: Array<{ dx: number; dy: number }> = [];
  for (const dy of ys) for (const dx of xs) out.push({ dx, dy });
  return out;
}

/** 从 start 起找一块与 boxes 都不相交的矩形落点。
 * 找不到就退回 start——落位永远要给出一个坐标,宁可叠一次也不能不落。 */
export function findFreeRect(boxes: Box[], start: Point, size: Size, options?: FindFreeRectOptions): Point {
  const gap = options?.gap ?? 24;
  const step = options?.step ?? Math.max(72, Math.round((size.w + size.h) / 5));
  const maxRings = options?.maxRings ?? 32;
  const hits = (x: number, y: number) =>
    boxes.some((b) => x < b.x + b.w + gap && x + size.w + gap > b.x && y < b.y + b.h + gap && y + size.h + gap > b.y);

  if (!hits(start.x, start.y)) return { x: start.x, y: start.y };
  // 全局按 (|dy|, |dx|) 定序:先把同一行向左右找穿,再退让一行。
  // 早期版本是「环在外、环内排序」,横向让开所需的环数比纵向大时(w>h,比如 300×225 的视频)
  // 纵向候选会先被扫到,连续落位排成竖柱——横向优先必须是全局序,不能是环内序。
  for (let ady = 0; ady <= maxRings; ady += 1) {
    for (let adx = 0; adx <= maxRings; adx += 1) {
      if (adx === 0 && ady === 0) continue; // 起点已试过
      for (const { dx, dy } of signVariants(adx, ady)) {
        const x = start.x + dx * step;
        const y = start.y + dy * step;
        if (!hits(x, y)) return { x, y };
      }
    }
  }
  return { x: start.x, y: start.y };
}

/** 批次标记:服务端打在元素上,客户端落位后剥掉。
 * 走 metadata 而不是给 SSE 事件加字段——加字段要同时动路由、onElement 签名、
 * 面板解析,还有 views/canvas.tsx 那个会把 opts 吞掉的转发函数,四层签名换一个
 * 本来就传得过去的值。 */
export interface BatchTag {
  /** 同一批共享的 id,客户端据此复用已预留的原点。 */
  id: string;
  /** 批次内槽位序号,从 0 起,预分配(失败留空位)。 */
  index: number;
  /** 本批总数。<2 视为不成批。 */
  total: number;
}

export function tagBatch<T extends { metadata?: Record<string, unknown> }>(element: T, tag: BatchTag): T {
  // 空值直返:上游给 null/undefined 时,展开会凭空造出 {metadata:{batch}} 空壳,
  // 让「没有元素」伪装成「有个带标记的元素」。类型上到不了,运行期(mock/异常回包)到得了。
  if (!element) return element;
  return { ...element, metadata: { ...(element.metadata ?? {}), batch: tag } };
}

/** 读批次标记。任何一项不合规就整体判无——落位宁可退回单张,也不吃脏坐标。 */
export function readBatchTag(element: { metadata?: Record<string, unknown> } | null | undefined): BatchTag | null {
  const raw = element?.metadata?.batch as Partial<BatchTag> | undefined;
  if (!raw || typeof raw !== "object") return null;
  if (typeof raw.id !== "string" || !raw.id) return null;
  if (!Number.isInteger(raw.index) || (raw.index as number) < 0) return null;
  if (!Number.isInteger(raw.total) || (raw.total as number) < 2) return null;
  // total 上界:真实上游帽是每轮 20,64 是留足余量的安全阀。
  // 不设阀的话 total: 1e9 会被放行,预留出上千万像素的块。
  if ((raw.total as number) > 64) return null;
  // 上界:index 越界会让元素落在预留矩形之外、压到无关内容,而「脏值读成 null」拦不住它。
  // 两个真实调用方的 index 恒在 [0, total-1],拦掉零误伤;退回单张落位那条路自带碰撞避让。
  if ((raw.index as number) >= (raw.total as number)) return null;
  return { id: raw.id, index: raw.index as number, total: raw.total as number };
}

/** 剥标记:传输专用字段不许进 elementsJson。 */
export function stripBatchTag<T extends { metadata?: Record<string, unknown> }>(element: T): T {
  if (!element.metadata || !("batch" in element.metadata)) return element;
  const { batch: _batch, ...rest } = element.metadata;
  return { ...element, metadata: rest };
}
