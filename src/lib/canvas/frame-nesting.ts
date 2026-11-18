// 画板容器(frame)父子嵌套的纯逻辑:拓扑排序 + 空间归属(「框住=属于」不变式) + 绝对坐标。
// CanvasFlow 只负责把 React Flow 节点适配成这里的轻量形状再编排。

export interface NestBox {
  id: string;
  type?: string;
  parentId?: string;
  position: { x: number; y: number };
  width: number;
  height: number;
}

// 父在子前的稳定排序(React Flow 要求父节点在数组中排在子节点之前,否则报 "parent not found")。
// 任意嵌套深度都正确;父缺失按根处理;有环用 visiting 集兜底防死循环。
export function orderByParent<T extends { id: string; parentId?: string }>(items: T[]): T[] {
  // 按数组下标追踪(而非 id):保留重复 id 的多个元素;父解析取首个同 id 的下标。
  const firstIndexById = new Map<string, number>();
  items.forEach((it, i) => { if (!firstIndexById.has(it.id)) firstIndexById.set(it.id, i); });
  const emitted = items.map(() => false);
  const visiting = items.map(() => false);
  const out: T[] = [];
  const visit = (i: number) => {
    if (emitted[i] || visiting[i]) return;
    visiting[i] = true;
    const parentId = items[i].parentId;
    const parentIndex = parentId !== undefined ? firstIndexById.get(parentId) : undefined;
    if (parentIndex !== undefined && parentIndex !== i) visit(parentIndex);
    visiting[i] = false;
    if (!emitted[i]) {
      emitted[i] = true;
      out.push(items[i]);
    }
  };
  items.forEach((_, i) => visit(i));
  return out;
}

// 节点的绝对坐标。当前画板恒为顶层,子坐标 = 父绝对坐标 + 子相对坐标。
export function absolutePosition(
  node: { parentId?: string; position: { x: number; y: number } },
  nodes: Array<{ id: string; position: { x: number; y: number } }>
): { x: number; y: number } {
  if (!node.parentId) return node.position;
  const parent = nodes.find((n) => n.id === node.parentId);
  return parent ? { x: parent.position.x + node.position.x, y: parent.position.y + node.position.y } : node.position;
}

function insideBox(cx: number, cy: number, box: NestBox): boolean {
  return (
    cx >= box.position.x &&
    cx <= box.position.x + box.width &&
    cy >= box.position.y &&
    cy <= box.position.y + box.height
  );
}

// 给定绝对点,返回中心落入的最内层(面积最小)画板 id。excludeId 排除自身。
export function frameUnderPoint(cx: number, cy: number, boxes: NestBox[], excludeId?: string): string | null {
  let target: NestBox | null = null;
  for (const box of boxes) {
    if (box.type !== "frame" || box.id === excludeId) continue;
    if (insideBox(cx, cy, box) && (!target || box.width * box.height < target.width * target.height)) target = box;
  }
  return target?.id ?? null;
}

// 归属判定(拖拽中的高亮预告与落定 reconcile 共用,保证预告=结果):
// 有父且中心仍在父画板内 → 粘住不换(小画板叠上来也不抢);否则按中心落入的最小画板重找。
// 悬空父(父已删)按无父处理。cx/cy 传绝对中心,box 只取 id/parentId(拖拽中位置以实参为准)。
export function stickyParentFor(
  box: { id: string; parentId?: string },
  cx: number,
  cy: number,
  boxes: NestBox[]
): string | null {
  const parent = box.parentId ? boxes.find((b) => b.id === box.parentId) : undefined;
  if (parent && parent.type === "frame" && insideBox(cx, cy, parent)) return parent.id;
  return frameUnderPoint(cx, cy, boxes, box.id);
}

// 恢复「框住=属于」不变式:非画板元素的父 = 中心点所在画板(粘性版,见 stickyParentFor)。
// 返回需改动的元素 {id, parentId(null=脱离), position(归属=相对父坐标/脱离=绝对坐标)};
// 空数组=已满足。幂等,供唯一写入口(commit)每次调用:生成/上传/粘贴/多选拖拽/画板缩放
// 任何路径把元素放进画板都自动归属、拿出自动脱离,旧数据在下一次提交自愈。
// 画板恒为顶层、临时生成卡(generator)与生成占位块(generating)不落库,三者都不参与;悬空 parentId 一并清理。
export function reconcileContainment(
  boxes: NestBox[]
): Array<{ id: string; parentId: string | null; position: { x: number; y: number } }> {
  const byId = new Map(boxes.map((box) => [box.id, box]));
  const changes: Array<{ id: string; parentId: string | null; position: { x: number; y: number } }> = [];
  for (const box of boxes) {
    if (box.type === "frame" || box.type === "generator" || box.type === "generating") continue;
    const parent = box.parentId ? byId.get(box.parentId) : undefined;
    const abs = parent
      ? { x: parent.position.x + box.position.x, y: parent.position.y + box.position.y }
      : box.position;
    const nextId = stickyParentFor(box, abs.x + box.width / 2, abs.y + box.height / 2, boxes);
    if (nextId === (box.parentId ?? null)) continue;
    const target = nextId ? byId.get(nextId) : undefined;
    changes.push(
      target
        ? { id: box.id, parentId: target.id, position: { x: abs.x - target.position.x, y: abs.y - target.position.y } }
        : { id: box.id, parentId: null, position: abs }
    );
  }
  return changes;
}

// 适应内容:按子节点包围盒 shrink-wrap 画板,并补偿子节点相对坐标使其视觉不动。
export function fitFrameToChildren(
  frameId: string,
  boxes: NestBox[],
  padding = 24
): {
  position: { x: number; y: number };
  width: number;
  height: number;
  children: Array<{ id: string; position: { x: number; y: number } }>;
} | null {
  const frame = boxes.find((box) => box.id === frameId);
  if (!frame) return null;
  const children = boxes.filter((box) => box.parentId === frameId);
  if (!children.length) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const child of children) {
    minX = Math.min(minX, child.position.x);
    minY = Math.min(minY, child.position.y);
    maxX = Math.max(maxX, child.position.x + child.width);
    maxY = Math.max(maxY, child.position.y + child.height);
  }

  const newX = frame.position.x + minX - padding;
  const newY = frame.position.y + minY - padding;
  const width = maxX - minX + padding * 2;
  const height = maxY - minY + padding * 2;
  const dx = frame.position.x - newX;
  const dy = frame.position.y - newY;

  return {
    position: { x: newX, y: newY },
    width,
    height,
    children: children.map((child) => ({ id: child.id, position: { x: child.position.x + dx, y: child.position.y + dy } })),
  };
}
