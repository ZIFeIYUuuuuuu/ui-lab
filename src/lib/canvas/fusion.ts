/**
 * 连线互动(融合节点) — 画布最小数据流层:输入图 × N + 文字指令 → 出图。
 *
 * 手势约定:两张图片间直接拉线不落普通边,改为在两图中点插入一个
 * connection-label 指令节点,两图各以一条入边汇入;再往节点拖图 = 追加输入。
 * 运行时按入边顺序收集图片喂多图 i2i,结果图从节点引一条出边落回画布。
 * 本文件只做纯计算(判定/插入结构/输入收集/结果落位),不碰 React 与网络。
 */
import type { CanvasElement, Connection } from "./types";
import { MAX_REFERENCE_IMAGES } from "./reference-limits";

export const FUSION_ELEMENT_TYPE = "connection-label";
export const FUSION_NODE_WIDTH = 280;
export const FUSION_NODE_HEIGHT = 148;
export const FUSION_RESULT_GAP = 80;
/**
 * 单次融合最多输入图数。**从 reference-limits 再导出,不许抄字面量**——那份文件头明令
 * 「两侧永远同一个数」,服务端 collectReferenceUrls 也是同一常量截断;抄一份就等着某天各说各话。
 */
export const MAX_FUSION_INPUTS = MAX_REFERENCE_IMAGES;

/** 取材段表头(与 fusion-roles.test.ts 逐字同步;末句防取材文字被模型当画面文案烤进图)。 */
const FUSION_ROLE_HEADER = "参考图取材说明(编号即喂图顺序,说明文字不要画进图里):";

/** 判定/落位所需的最小节点形状(绝对坐标)。 */
export interface FusionBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FusionInsertion {
  element: CanvasElement;
  connections: Connection[];
}

type DataRecord = Record<string, unknown>;

function firstNonEmptyString(...values: unknown[]): string | undefined {
  return values.find((value): value is string => typeof value === "string" && value.length > 0);
}

/** 图片地址优先级,与动作条(下载/加到对话框)取址同源。 */
export function assetUrlFromData(data: DataRecord | undefined): string | undefined {
  if (!data) return undefined;
  const meta = (data.metadata || {}) as DataRecord;
  const ref = (data.asset_ref || {}) as DataRecord;
  return firstNonEmptyString(data.thumbnail_url, data.url, data.preview_url, ref.url, meta.url);
}

/**
 * 媒体种类优先级与 AssetNode 展示判定同源(meta.kind 优先)。
 * 注意不能只看 data.type:工具栏导入的视频元素 type 也是 "image",
 * 真实种类在 metadata.kind / asset_ref.type 里。
 */
export function mediaKindFromData(data: DataRecord | undefined): string {
  if (!data) return "";
  const meta = (data.metadata || {}) as DataRecord;
  const ref = (data.asset_ref || {}) as DataRecord;
  return firstNonEmptyString(meta.kind, meta.legacyType, ref.type, ref.asset_type, data.type) || "";
}

/** 可作融合输入 = 有图片地址且不是视频。 */
export function isImageInputData(data: DataRecord | undefined): boolean {
  return !!assetUrlFromData(data) && mediaKindFromData(data) !== "video";
}

export function fusionEdgeId(nodeId: string, otherId: string): string {
  return `conn_${nodeId}_${otherId}`;
}

/** 图↔图连线替换成的插入结构:中点指令节点 + 两条入边。坐标须为绝对坐标。 */
export function buildFusionInsertion(a: FusionBox, b: FusionBox, nodeId: string): FusionInsertion {
  const midX = (a.x + a.width / 2 + (b.x + b.width / 2)) / 2;
  const midY = (a.y + a.height / 2 + (b.y + b.height / 2)) / 2;
  return {
    element: {
      id: nodeId,
      type: FUSION_ELEMENT_TYPE,
      x: Math.round(midX - FUSION_NODE_WIDTH / 2),
      y: Math.round(midY - FUSION_NODE_HEIGHT / 2),
      width: FUSION_NODE_WIDTH,
      height: FUSION_NODE_HEIGHT,
      metadata: { label: "连线互动", prompt: "", source: "fusion-connect" },
    },
    connections: [
      { id: fusionEdgeId(nodeId, a.id), sourceElementId: a.id, targetElementId: nodeId },
      { id: fusionEdgeId(nodeId, b.id), sourceElementId: b.id, targetElementId: nodeId },
    ],
  };
}

// ---- 逐图取材语义(编号=喂图顺序) ----

/** 融合边/节点的最小运行时形状(与 React Flow 的 Edge/Node 结构兼容)。 */
type FusionEdgeLike = { id?: string; source: string; target: string; label?: unknown; data?: DataRecord };
type FusionNodeLike = { id: string; type?: string; data?: DataRecord };

/**
 * 地址闸:与服务端 normalizeReferenceUrl 同判据——只放行 http(s):/data:/协议相对 `//`/站内 `/`。
 * 不过闸的源既不占号也不下发,否则客户端编号会比服务端实喂多一位、导致「图N」整体错位。
 */
function isDispatchableRef(url: string): boolean {
  return /^(https?:|data:)/i.test(url) || url.startsWith("//") || url.startsWith("/");
}

/**
 * 去重键:origin 存在时把站内相对地址补成绝对(与服务端「归一后去重」对齐),否则用原串。
 * 只用于比对,FusionInputDetail.url 仍保留原始串。
 */
function referenceKey(url: string, origin?: string): string {
  if (!origin) return url;
  if (/^(https?:|data:)/i.test(url)) return url;
  if (url.startsWith("//")) {
    const proto = /^(https?:)/i.exec(origin)?.[1] ?? "http:";
    return `${proto}${url}`;
  }
  if (url.startsWith("/")) return `${origin}${url}`;
  return url;
}

/**
 * role 取值与 adapters.flowToCanvas 逐字同构:顶层 label 是字符串才认,否则回落 data.label
 * (仍须是字符串);trim 后非空才算有标签。同一条取值链避免「气泡有字、prompt 没有」。
 */
function edgeRole(edge: FusionEdgeLike): string | undefined {
  const raw = typeof edge.label === "string" ? edge.label : (edge.data?.label as unknown);
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/** 融合节点识别:RF 顶层 type 或 data.type 任一标记都认(适配器加载后两者皆有)。 */
function isFusionNode(node: FusionNodeLike | undefined): boolean {
  if (!node) return false;
  return node.type === FUSION_ELEMENT_TYPE || (node.data as DataRecord | undefined)?.type === FUSION_ELEMENT_TYPE;
}

/** role 说明行必须单行:内部连续空白(含换行/制表符)折叠成单空格,两端剪掉。 */
function collapseWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 一条融合输入图:原始地址 + 承载它的入边 id + 该边的取材说明(可空)。 */
export interface FusionInputDetail {
  url: string;
  edgeId: string;
  role?: string;
}

/**
 * 唯一 walker:目标===nodeId 的入边按数组序,源须存在、是图片、地址过闸;按归一键去重(首条赢)。
 * 徽章编号、提示词「图N」、实发 referenceImageUrls 三者都从这里派生,杜绝多套下标漂移。
 */
export function collectFusionInputDetails(
  nodeId: string,
  edges: FusionEdgeLike[],
  nodes: FusionNodeLike[],
  opts: { origin?: string } = {}
): FusionInputDetail[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const out: FusionInputDetail[] = [];
  const seen = new Set<string>();
  for (const edge of edges) {
    if (edge.target !== nodeId) continue;
    const source = byId.get(edge.source);
    if (!source || !isImageInputData(source.data)) continue;
    const url = assetUrlFromData(source.data);
    if (!url || !isDispatchableRef(url)) continue;
    const key = referenceKey(url, opts.origin);
    if (seen.has(key)) continue;
    seen.add(key);
    const role = edgeRole(edge);
    out.push(role === undefined ? { url, edgeId: edge.id ?? "" } : { url, edgeId: edge.id ?? "", role });
  }
  return out;
}

/** 按入边顺序收集节点的输入图片地址——details 的薄封装,保留旧签名与旧调用方。 */
export function collectFusionInputs(
  nodeId: string,
  edges: Array<{ source: string; target: string }>,
  nodes: Array<{ id: string; data?: DataRecord }>
): string[] {
  return collectFusionInputDetails(nodeId, edges as FusionEdgeLike[], nodes).map((detail) => detail.url);
}

/**
 * 主指令 + 逐图取材说明 → 结构化提示词。roles 为空时原样返回 instruction.trim()(零回归分支)。
 * 只列传入的 roles(调用方已按上限截断并对位编号),不在此再截断。
 */
export function buildFusionPrompt(instruction: string, roles: Array<{ ordinal: number; role: string }>): string {
  const base = instruction.trim();
  if (roles.length === 0) return base;
  const lines = roles.map((item) => `图${item.ordinal}:${collapseWhitespace(item.role)}`);
  return `${base}\n\n${FUSION_ROLE_HEADER}\n${lines.join("\n")}`;
}

export interface FusionRunPayload {
  urls: string[];
  prompt: string;
  totalInputs: number;
}

/**
 * 一轮融合的完整装配:收集 → 按上限截断 urls → 只给「截断后仍在」的图配编号说明 → 拼提示词。
 * totalInputs = 截断前有效喂图总数(供「超过 N 张」提示);被截掉的图绝不进取材说明。
 */
export function buildFusionRunPayload(
  nodeId: string,
  edges: FusionEdgeLike[],
  nodes: FusionNodeLike[],
  instruction: string,
  opts: { origin?: string } = {}
): FusionRunPayload {
  const details = collectFusionInputDetails(nodeId, edges, nodes, opts);
  const sliced = details.slice(0, MAX_FUSION_INPUTS);
  const roles = sliced
    .map((detail, index) => (detail.role === undefined ? null : { ordinal: index + 1, role: detail.role }))
    .filter((item): item is { ordinal: number; role: string } => item !== null);
  return {
    urls: sliced.map((detail) => detail.url),
    prompt: buildFusionPrompt(instruction, roles),
    totalInputs: details.length,
  };
}

export interface FusionEdgeContextResult {
  /** 在有效喂图序列里的 1-based 编号;重复边为 null。 */
  ordinal: number | null;
  /** 源图已被更早的入边占用(不占号,如实标示)。 */
  duplicate: boolean;
  /** 该边的取材说明(供徽章直显,重复边也带)。 */
  role?: string;
}

/**
 * 显示层:某条边在其融合节点里的编号/重复态。非融合输入边(边不存在/目标非融合节点/
 * 源缺失或非图或地址不过闸/出边)一律返回 null → 渲染走普通边老路。
 * 与 collectFusionInputDetails 同一套走法,保证编号与实喂顺序相干。
 */
export function fusionEdgeContext(
  edgeId: string,
  edges: FusionEdgeLike[],
  nodes: FusionNodeLike[],
  opts: { origin?: string } = {}
): FusionEdgeContextResult | null {
  const target = edges.find((edge) => edge.id === edgeId);
  if (!target) return null;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  if (!isFusionNode(byId.get(target.target))) return null;
  const targetSource = byId.get(target.source);
  if (!targetSource || !isImageInputData(targetSource.data)) return null;
  const targetUrl = assetUrlFromData(targetSource.data);
  if (!targetUrl || !isDispatchableRef(targetUrl)) return null;

  const nodeId = target.target;
  const seen = new Set<string>();
  let ordinal = 0;
  for (const edge of edges) {
    if (edge.target !== nodeId) continue;
    const source = byId.get(edge.source);
    if (!source || !isImageInputData(source.data)) continue;
    const url = assetUrlFromData(source.data);
    if (!url || !isDispatchableRef(url)) continue;
    const key = referenceKey(url, opts.origin);
    const role = edgeRole(edge);
    if (seen.has(key)) {
      if (edge.id === edgeId) return role === undefined ? { ordinal: null, duplicate: true } : { ordinal: null, duplicate: true, role };
      continue;
    }
    seen.add(key);
    ordinal += 1;
    if (edge.id === edgeId) return role === undefined ? { ordinal, duplicate: false } : { ordinal, duplicate: false, role };
  }
  return null;
}

/**
 * 追加连线判重:按 (源图, 目标节点) **方向对**判,不按边 id——id 判会把「结果图回连回
 * 同一融合节点做迭代」误杀(出边 id 与新入边 id 同构撞车)。
 */
export function fusionEdgeExists(
  edges: Array<{ source: string; target: string }>,
  nodeId: string,
  imageId: string
): boolean {
  return edges.some((edge) => edge.source === imageId && edge.target === nodeId);
}

/**
 * 边徽章渲染闸(从 EditableRelationEdge 的 `resolved !== null &&` JSX 外层闸提成纯函数):
 * 融合入边(ctx 非 null)恒渲染——没标签也要出编号;普通边退回旧判定(有 label 才渲染)。
 */
export function shouldRenderEdgeBadge(args: { resolvedLabel: string | null; ctx: FusionEdgeContextResult | null }): boolean {
  if (args.ctx !== null) return true;
  return args.resolvedLabel !== null;
}

/**
 * 拖线高亮判定:有进行中的连线且起点是图片,则「图片节点」与「融合节点」是合法落点。
 * 拖到自己、目标是视频/文本、起点非图,都不亮。
 */
export function shouldHighlightAsFusionTarget(args: {
  fromNodeId?: string | null;
  fromData?: DataRecord;
  selfId: string;
  selfType?: string;
  selfData?: DataRecord;
}): boolean {
  if (!args.fromNodeId || args.fromNodeId === args.selfId) return false;
  if (!isImageInputData(args.fromData)) return false;
  const selfIsImage = isImageInputData(args.selfData);
  const selfIsFusion = args.selfType === FUSION_ELEMENT_TYPE || (args.selfData as DataRecord | undefined)?.type === FUSION_ELEMENT_TYPE;
  return selfIsImage || selfIsFusion;
}

/** 结果图落位:节点右侧留缝、垂直居中,延续 输入→节点→输出 的左右流向。 */
export function fusionResultPlacement(node: FusionBox, width: number, height: number): { x: number; y: number } {
  return {
    x: Math.round(node.x + node.width + FUSION_RESULT_GAP),
    y: Math.round(node.y + node.height / 2 - height / 2),
  };
}
