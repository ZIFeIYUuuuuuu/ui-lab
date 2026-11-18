export interface SelectionRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SelectableBounds {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  selectable?: boolean;
  hidden?: boolean;
}

export interface SelectionGroupBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function unionSelectionBounds(nodes: SelectableBounds[]): SelectionGroupBounds | null {
  if (!nodes.length) return null;
  const left = Math.min(...nodes.map((node) => node.x));
  const top = Math.min(...nodes.map((node) => node.y));
  const right = Math.max(...nodes.map((node) => node.x + node.width));
  const bottom = Math.max(...nodes.map((node) => node.y + node.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** 框选采用完整包含语义:只有完整落在最新矩形内的节点才属于本次选择。 */
export function selectIdsInRect(nodes: SelectableBounds[], rect: SelectionRect): Set<string> {
  const left = Math.min(rect.left, rect.right);
  const top = Math.min(rect.top, rect.bottom);
  const right = Math.max(rect.left, rect.right);
  const bottom = Math.max(rect.top, rect.bottom);
  const selected = new Set<string>();

  for (const node of nodes) {
    if (node.selectable === false || node.hidden) continue;
    if (
      node.x >= left &&
      node.y >= top &&
      node.x + node.width <= right &&
      node.y + node.height <= bottom
    ) {
      selected.add(node.id);
    }
  }

  return selected;
}
