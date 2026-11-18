// 图层顺序(z-order)的纯逻辑:置顶/置底/上移一层/下移一层。不碰 React/DOM,好单测。
//
// 思路:
//  - 图层顺序本质是同一组节点上的全序,用整数 zIndex 表达(没设的当 0,并列按数组序兜底)。
//  - 同组 = 同一 parentId:顶层节点一组,某个画板(frame)的子节点各自一组。跨组不比 z,
//    跟 Figma「在所属容器内前后移动」一个语义,也避免子节点的 z 压到别的组头上。
//  - 整数并列/有空洞会让「上移一层」看起来没反应,所以每次操作都对该组做稠密重排:
//    按 (zIndex??0, 原数组序) 排出当前底→顶,移动目标后重新赋 0..k-1。
//  - 已经在边界(顶上还置顶/底下还置底/组里就一个/目标不存在)返回空 Map,
//    调用方看到空 Map 就不 commit、不进撤销栈。

export type LayerOp = "front" | "back" | "forward" | "backward";

interface LayerNode {
  id: string;
  parentId?: string;
  zIndex?: number;
}

// 返回「需要写入的新 zIndex」映射(该组全部节点 → 稠密秩 0..k-1);无变化返回空 Map。
export function reorderLayer<T extends LayerNode>(
  nodes: T[],
  targetId: string,
  op: LayerOp
): Map<string, number> {
  const target = nodes.find((n) => n.id === targetId);
  if (!target) return new Map();

  const targetParent = target.parentId ?? undefined;
  // 同组(含目标),带上原数组下标,并列时兜底
  const group = nodes
    .map((n, i) => ({ id: n.id, z: n.zIndex, i, parentId: n.parentId ?? undefined }))
    .filter((x) => x.parentId === targetParent);
  if (group.length <= 1) return new Map();

  // 当前底→顶:先 zIndex 升序,并列按原数组序
  const order = [...group].sort((a, b) => (a.z ?? 0) - (b.z ?? 0) || a.i - b.i).map((x) => x.id);
  const pos = order.indexOf(targetId);
  const last = order.length - 1;
  const to =
    op === "front" ? last :
    op === "back" ? 0 :
    op === "forward" ? pos + 1 :
    /* backward */ pos - 1;

  if (to === pos || to < 0 || to > last) return new Map(); // 已在边界,不动

  order.splice(pos, 1);
  order.splice(to, 0, targetId);

  const result = new Map<string, number>();
  order.forEach((id, rank) => result.set(id, rank));
  return result;
}
