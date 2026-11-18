/**
 * 画布数据适配器 — DB 的 CanvasElement/Connection ↔ React Flow 的 Node/Edge。
 *
 * 铁律:round-trip 恒等。库里的画布数据来自老系统迁移(原对象照搬,只补新键,
 * 什么字段都可能有:label/hidden/thumbnail_url/asset_ref/freedraw 笔迹…),
 * 适配器不挑字段重建 —— 除几何/层叠外全部透传进 node.data,写回时原样带出。
 * 丢键 = 静默破坏迁移数据,改这里必须过 adapters.test.ts 的往返断言。
 */
import type { Edge, Node, Viewport } from "@xyflow/react";
import type { CanvasElement, Connection, CanvasStateData } from "./types";
import { orderByParent } from "./frame-nesting";

// 元素可能带迁移残留键(hidden/label/thumbnail_url 等),用索引签名如实表达
export type FlowCanvasNodeData = Omit<CanvasElement, "x" | "y" | "width" | "height"> & {
  width: number;
  height: number;
  /** 元素在 DB 里的真实 id;节点运行时 id 可能因重复 id 加了后缀 */
  legacy_id?: string;
  [key: string]: unknown;
};

export type FlowCanvasEdgeData = Omit<Connection, "id" | "sourceElementId" | "targetElementId"> & {
  [key: string]: unknown;
};

export interface FlowCanvasState {
  nodes: Array<Node<FlowCanvasNodeData>>;
  edges: Array<Edge<FlowCanvasEdgeData>>;
  viewport: Viewport;
}

// 工具类元素用专属 React Flow 节点类型渲染;其余(asset/image/group…含迁移来的未知类)
// 沿用 canvasElement(AssetNode)。元素逻辑类型存 data.type,据此选组件,回流时不丢。
export const NODE_TYPE_BY_ELEMENT: Record<string, string> = {
  shape: "shape",
  text: "text",
  mark: "mark",
  freedraw: "freedraw",
  frame: "frame",
  "connection-label": "connection-label",
  // 生成占位块(派生态,正常永不入库;此映射是防御——万一漏进库,按占位块渲染而不是空 AssetNode)
  generating: "generating",
};
function nodeTypeForElement(elementType: string): string {
  return NODE_TYPE_BY_ELEMENT[elementType] || "canvasElement";
}

// 可见性:本库以 visible 为准(迁移器写 visible=!hidden 并保留 hidden,两者一致);
// 只带 hidden 的旧形状也认。两个键都留在 data 里原样回流,这里只算 React Flow 的显示值。
function isHidden(element: CanvasElement): boolean {
  const legacyHidden = (element as unknown as Record<string, unknown>).hidden === true;
  return element.visible === false || legacyHidden;
}

function withoutGeometry(element: CanvasElement) {
  const { x: _x, y: _y, width: _width, height: _height, ...data } = element;
  // parentId/zIndex 是 React Flow 节点的顶层属性,单独承载;从 data 剔除,
  // 免得 un-parent / 置顶置底之后 data 里残留旧值双写不一致。
  const clean: Record<string, unknown> = { ...data };
  delete clean.parentId;
  delete clean.zIndex;
  return clean as Omit<FlowCanvasNodeData, "width" | "height" | "legacy_id">;
}

function withoutEndpoints(connection: Connection) {
  const { id: _id, sourceElementId: _s, targetElementId: _t, ...data } = connection;
  return data as FlowCanvasEdgeData;
}

export function canvasToFlow(state: CanvasStateData): FlowCanvasState {
  const seenIds = new Map<string, number>();

  return {
    // 父在子前排序:React Flow 要求父节点在数组中排在子节点之前。
    nodes: orderByParent(state.elements).map((element) => {
      const seen = seenIds.get(element.id) || 0;
      seenIds.set(element.id, seen + 1);
      const runtimeId = seen === 0 ? element.id : `${element.id}__rf_${seen}`;

      return {
        id: runtimeId,
        type: nodeTypeForElement(String(element.type)),
        position: { x: element.x, y: element.y },
        width: element.width,
        height: element.height,
        hidden: isHidden(element),
        draggable: !element.locked,
        selectable: !element.locked,
        ...(element.parentId ? { parentId: element.parentId } : {}),
        // zIndex 是 React Flow 层叠所认的「顶层属性」:回流时写顶层(而非 data),否则刷新后 z 序丢。
        // 用 !== undefined 判定 —— z 可为 0/负数,不能用真值判断。
        ...(element.zIndex !== undefined ? { zIndex: element.zIndex } : {}),
        data: {
          ...withoutGeometry(element),
          legacy_id: element.id,
          width: element.width,
          height: element.height,
        },
      } as Node<FlowCanvasNodeData>;
    }),
    edges: state.connections.map((connection) => ({
      id: connection.id,
      source: connection.sourceElementId,
      target: connection.targetElementId,
      type: "editableRelation",
      label: connection.label,
      data: withoutEndpoints(connection),
    })),
    viewport: {
      x: state.viewport.x,
      y: state.viewport.y,
      zoom: state.viewport.scale,
    },
  };
}

export function flowToCanvas(state: FlowCanvasState): CanvasStateData {
  return {
    // 「生成节点」(type==='generator')是临时输入卡片;「生成占位块」(type==='generating')是
    // 在飞视频任务的派生视图(真相在 VideoTask 行)。两者都不持久化(否则回流会变成空的 AssetNode,
    // 占位块还会在任务终态后变成僵尸)。
    elements: state.nodes
      .filter((node) => node.type !== "generator" && node.type !== "generating")
      .map((node) => {
        // zIndex 从 data 剔除:它以「顶层 node.zIndex」为唯一真相持久化(见下),避免 data 里残留旧值双写。
        const { legacy_id: legacyId, zIndex: _dataZIndex, ...data } = node.data;
        return {
          ...data,
          id: legacyId || node.id,
          x: node.position.x,
          y: node.position.y,
          width: node.data.width,
          height: node.data.height,
          ...(node.parentId ? { parentId: node.parentId } : {}),
          // 持久化顶层 zIndex(置顶/置底/上下移改的就是它);未设则不落该键。
          ...(node.zIndex !== undefined ? { zIndex: node.zIndex } : {}),
        } as CanvasElement;
      }),
    connections: state.edges.map((edge) => {
      const { onLabelCommit: _onLabelCommit, ...data } = (edge.data || {}) as FlowCanvasEdgeData;
      return {
        id: edge.id,
        sourceElementId: edge.source,
        targetElementId: edge.target,
        // label 写在 ...data 之后:UI 改的是顶层 edge.label,若 data 里残留旧 label,
        // 让新值赢,否则用户改的标签会被静默打回旧值。
        ...data,
        label: typeof edge.label === "string" ? edge.label : (data.label as string | undefined),
      } as Connection;
    }),
    viewport: {
      x: state.viewport.x,
      y: state.viewport.y,
      scale: state.viewport.zoom,
    },
  };
}

// element 必须是完整元素(含 parentId/zIndex 等全部键),不是字段补丁 ——
// 更新分支整体以 element 重建节点,只保住运行时 id 和选中态。
export function upsertFlowCanvasNode(
  nodes: FlowCanvasState["nodes"],
  element: CanvasElement
): FlowCanvasState["nodes"] {
  const flow = canvasToFlow({ elements: [element], connections: [], viewport: { x: 0, y: 0, scale: 1 } });
  const nextNode = flow.nodes[0];
  const targetId = element.id;
  const existingIndex = nodes.findIndex((node) => (node.data.legacy_id || node.id) === targetId);

  if (existingIndex < 0) return [...nodes, nextNode];

  return nodes.map((node, index) => {
    if (index !== existingIndex) return node;
    return {
      ...nextNode,
      id: node.id,
      selected: node.selected,
    };
  });
}
