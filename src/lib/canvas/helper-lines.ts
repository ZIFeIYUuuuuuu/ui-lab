// 对齐吸附的纯几何:给定「被拖拽矩形」和「其他矩形」(都是绝对坐标),在阈值内找最近的
// 对齐线,返回吸附后的绝对左上角 + 参考线坐标。不碰 React/DOM,好单测。
//
// 几个约定:
//  - 坐标全是绝对的。画板里子元素的 x/y 是相对父的,调用方(渲染层)自己转换,这里只管几何。
//  - 每个轴 5 条候选线:左-左 / 中-中 / 右-右,加上 左贴右 / 右贴左(相邻贴合)。
//    再多(9 组合)就开始出现噪声吸附了,5 条够用。
//  - X、Y 两轴各自独立:一次拖拽可能只吸一个轴,另一个轴自由。
//  - 阈值内取最近的一条(gap 严格更小才替换),多个目标时吸最近的。

export interface SnapRect {
  x: number; // 左
  y: number; // 上
  width: number;
  height: number;
}

export interface HelperLinesResult {
  snapX?: number;      // 吸附后矩形的绝对左(x);没命中就 undefined
  snapY?: number;      // 吸附后矩形的绝对上(y)
  vertical?: number;   // 竖直参考线的绝对 X
  horizontal?: number; // 水平参考线的绝对 Y
}

// 候选三元组:[被拖拽矩形的参考点, 目标参考点(=参考线坐标), 吸附后矩形的新左上角坐标]
type Candidate = [number, number, number];

export function getHelperLines(
  dragged: SnapRect,
  others: SnapRect[],
  distance: number
): HelperLinesResult {
  const result: HelperLinesResult = {};

  const aL = dragged.x;
  const aR = dragged.x + dragged.width;
  const aCx = dragged.x + dragged.width / 2;
  const aT = dragged.y;
  const aB = dragged.y + dragged.height;
  const aCy = dragged.y + dragged.height / 2;

  let bestX = distance; // 等于阈值也算命中(<=);记录已命中的最小 gap,越近越优
  let bestY = distance;
  let hitX = false;
  let hitY = false;

  for (const o of others) {
    const bL = o.x;
    const bR = o.x + o.width;
    const bCx = o.x + o.width / 2;
    const bT = o.y;
    const bB = o.y + o.height;
    const bCy = o.y + o.height / 2;

    // X 轴(竖直参考线)候选
    const xCands: Candidate[] = [
      [aL, bL, bL],                          // 左-左
      [aR, bR, bR - dragged.width],          // 右-右
      [aCx, bCx, bCx - dragged.width / 2],   // 中-中
      [aL, bR, bR],                          // 左贴右
      [aR, bL, bL - dragged.width],          // 右贴左
    ];
    for (const [d, lineX, newX] of xCands) {
      const gap = Math.abs(d - lineX);
      if (gap <= distance && (!hitX || gap < bestX)) {
        bestX = gap;
        hitX = true;
        result.snapX = newX;
        result.vertical = lineX;
      }
    }

    // Y 轴(水平参考线)候选
    const yCands: Candidate[] = [
      [aT, bT, bT],                           // 上-上
      [aB, bB, bB - dragged.height],          // 下-下
      [aCy, bCy, bCy - dragged.height / 2],   // 中-中
      [aT, bB, bB],                           // 上贴下
      [aB, bT, bT - dragged.height],          // 下贴上
    ];
    for (const [d, lineY, newY] of yCands) {
      const gap = Math.abs(d - lineY);
      if (gap <= distance && (!hitY || gap < bestY)) {
        bestY = gap;
        hitY = true;
        result.snapY = newY;
        result.horizontal = lineY;
      }
    }
  }

  return result;
}

// ── 趟 2:取证 ────────────────────────────────────────────────────────────────
// 趟 1(getHelperLines)负责「吸到哪」,趟 2 负责「画哪些线」。必须分两趟:线要画的是
// 吸附【之后】真的成立的关系,而趟 1 执行时最终位置还没定下来,一趟做不到。
//
// 另一个不能合并的理由:位置是标量(每轴只能吸一个结果),视觉是集合(可以同时成立多条
// 关系)。把两者塞进同一个返回结构,正是「只能画一条通屏细线」的根源。
//
// 约定:axis="x" 是竖直线(钉住一个 x),axis="y" 是水平线。参与者的 from/to 与 marks
// 都在【垂直于该轴】的方向上——竖直线量 y,水平线量 x。

export const GUIDE_EPS = 1e-6;

export interface GuideParticipant {
  from: number;    // 投影区间起
  to: number;      // 投影区间止
  marks: number[]; // × 的位置
}

export interface Guide {
  axis: "x" | "y";
  coord: number;
  participants: GuideParticipant[]; // [0] 恒为被拖矩形
}

function dedupeNumbers(values: number[], eps: number): number[] {
  const out: number[] = [];
  for (const v of values) if (!out.some((o) => Math.abs(o - v) <= eps)) out.push(v);
  return out;
}

// 矩形 r 以何种方式接触「axis 轴上坐标为 c 的那条线」。不接触返回 null。
function touchOn(r: SnapRect, axis: "x" | "y", c: number, eps: number): GuideParticipant | null {
  const lo = axis === "x" ? r.x : r.y;
  const size = axis === "x" ? r.width : r.height;
  const onEdge = Math.abs(lo - c) <= eps || Math.abs(lo + size - c) <= eps;
  const onCenter = Math.abs(lo + size / 2 - c) <= eps;
  if (!onEdge && !onCenter) return null;

  const from = axis === "x" ? r.y : r.x;
  const to = from + (axis === "x" ? r.height : r.width);
  const marks: number[] = [];
  // 以「边」接触 → × 打在那条边的两个端点;以「中心」接触 → × 打在中心点。
  // 一条规则给出两种 × 分布,不是两套规则:× 标的始终是【参与这条关系的锚点】。
  if (onEdge) marks.push(from, to);
  if (onCenter) marks.push((from + to) / 2);
  return { from, to, marks: dedupeNumbers(marks, eps) };
}

export function getSnapGuides(rect: SnapRect, others: SnapRect[], eps: number = GUIDE_EPS): Guide[] {
  const guides: Guide[] = [];
  for (const axis of ["x", "y"] as const) {
    const lo = axis === "x" ? rect.x : rect.y;
    const size = axis === "x" ? rect.width : rect.height;
    // 候选线只有三条:被拖矩形自己的 左/中/右(或 上/中/下)。线必须穿过被拖矩形,
    // 否则它跟这次拖拽没关系,画出来只是噪声。
    const coords = dedupeNumbers([lo, lo + size / 2, lo + size], eps);
    for (const coord of coords) {
      const self = touchOn(rect, axis, coord, eps);
      if (!self) continue;
      const participants: GuideParticipant[] = [self];
      for (const o of others) {
        const t = touchOn(o, axis, coord, eps);
        if (t) participants.push(t);
      }
      // 只有自己 = 没有对齐关系,不成线。
      if (participants.length > 1) guides.push({ axis, coord, participants });
    }
  }
  return guides.sort((a, b) => (a.axis === b.axis ? a.coord - b.coord : a.axis === "x" ? -1 : 1));
}
