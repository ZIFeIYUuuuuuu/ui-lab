"use client";

/**
 * 无限画布(React Flow)— 编辑器地基。
 *
 * 结构:统一提交层 commit(更新 state + 入撤销栈 + 防抖持久化),所有「语义操作完成」点
 * (拖拽落定/删除/连线,后续的工具创建/吸附/图层操作都一样)只走 commit;
 * Undo/Redo 直接还原快照(绕过 commit,撤销动作本身不再进历史)。
 * 历史与持久化的快照 = DB 形状 CanvasStateData(经 adapters 无损互转),
 * 所以历史里的每一帧都是可直接落库的合法状态。视口移动只存库、不进历史。
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  addEdge,
  Background,
  ControlButton,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useKeyPress,
  useNodesState,
  useReactFlow,
  useStore,
  type Connection as FlowConnection,
  type Edge,
  type Node,
  type NodeProps,
  type Viewport,
} from "@xyflow/react";
import { Maximize, Minus, Plus, Redo2, Square, Undo2 } from "lucide-react";
import EditableRelationEdge from "./EditableRelationEdge";
import { canvasFitOptions } from "@/lib/canvas/fit-options";
import { useTheme } from "next-themes";
import {
  canvasToFlow,
  flowToCanvas,
  upsertFlowCanvasNode,
  type FlowCanvasEdgeData,
  type FlowCanvasNodeData,
} from "@/lib/canvas/adapters";
import {
  FUSION_ELEMENT_TYPE,
  MAX_FUSION_INPUTS,
  assetUrlFromData,
  buildFusionInsertion,
  buildFusionRunPayload,
  fusionEdgeExists,
  fusionEdgeId,
  fusionResultPlacement,
  isImageInputData,
  mediaKindFromData,
} from "@/lib/canvas/fusion";
import { absolutePosition, fitFrameToChildren, orderByParent, reconcileContainment, stickyParentFor, type NestBox } from "@/lib/canvas/frame-nesting";
import { getStroke, getSvgPathFromStroke, strokeOptions } from "@/lib/canvas/freehand";
import { assetIdFromNodeId, assetNodeId, generatedAssetToCanvasElement } from "@/lib/canvas/generation";
import { InfoImageTextEditor } from "./InfoImageTextEditor";
import type { ComposeData } from "@/lib/ecommerce/compose/svg-templates";
import { planImageReconcile, PLACEMENT_TOMBSTONE, type ReconcilableAsset } from "@/lib/canvas/image-reconcile";
import {
  applyLayerOp as applyLayerOpToNodes,
  applyResizeSnapToChanges,
  buildSnapCandidates,
  computeResizeSnap,
  computeSelectionSnap,
  computeSnap,
  cullToViewport,
  SNAP_VIEWPORT_PAD_PX,
  type InteractionNode,
  type SnapOutcome,
  type SnapRect,
  type SnapViewport,
} from "@/lib/canvas/interactions";
import type { Guide } from "@/lib/canvas/helper-lines";
import type { LayerOp } from "@/lib/canvas/layer-order";
import { selectIdsInRect, unionSelectionBounds } from "@/lib/canvas/selection";
import { actionBarAnchor } from "@/lib/canvas/actionBarAnchor";
import { mentionAssetKindFromData } from "@/lib/canvas/mention-candidates";
import {
  buildLibraryElement,
  LIBRARY_ASSET_MIME,
  LIBRARY_NODE_HEIGHT,
  LIBRARY_NODE_WIDTH,
  parseLibraryDragPayload,
  type LibraryCanvasItem,
} from "@/lib/canvas/library";
import {
  BATCH_CELL,
  batchBlockSize,
  batchCellFor,
  batchSlot,
  findFreeRect,
  readBatchTag,
  stripBatchTag,
  type BatchTag,
  type Box,
  type Point,
  type Size,
} from "@/lib/canvas/placement";
import { planBatchPositions, planReferenceIntake, selectWithinBudget } from "@/lib/canvas/upload-intake";
import { RECONCILE_FAIL_LIMIT, shouldContinueReconcile } from "@/lib/canvas/reconcile-loop";
import type { CanvasElement, CanvasStateData } from "@/lib/canvas/types";
import { useCanvasHistory } from "@/lib/canvas/useCanvasHistory";
import { useCanvasPersistence } from "@/lib/canvas/useCanvasPersistence";
import {
  failedGhostText,
  ghostEtaMinutes,
  isNarrationVendor,
  normalizeVideoUrl,
  planVideoReconcile,
  videoTaskNodeId,
  videoTaskToCanvasElement,
  type ReconcilableVideoTask,
} from "@/lib/canvas/video-reconcile";
import { authFetch } from "@/store/auth";
import { useMoyag } from "@/store/moyag";
import { normalizeRemoteMediaUrl } from "@/lib/client/media-url";
import { uploadSourceMedia } from "@/lib/script-driven-editing/client";
import { adoptAccountGeneratedVideo } from "@/lib/auto-video/client";
import { createBlankProject } from "@/components/moyag/blank-project";
import { SOURCE_MEDIA_UPLOAD_SURFACES } from "@/lib/media-index/source-media-surface";
import { CanvasPropertyPanel, type PropertyPanelKind } from "./CanvasPropertyPanel";
import { CanvasToolbarDock } from "./CanvasToolbarDock";
import { DropTargetContext } from "./dropTargetContext";
import { FusionStatusContext, IDLE_FUSION_STATUS, type FusionStatus } from "./fusionStatusContext";
import { DragCreateLayer } from "./DragCreateLayer";
import { FreedrawLayer } from "./FreedrawLayer";
import { HelperLinesOverlay } from "./HelperLinesOverlay";
import { ImageActionBar } from "./ImageActionBar";
import { SelectionActionBar } from "./SelectionActionBar";
import { CanvasTooltip } from "./CanvasTooltip";
import { MultiSelectionProvider } from "./selection-context";
import { GeneratorComposer, type GenerateParams } from "./GeneratorComposer";
import { FontComposer, type FontGenerateParams } from "./FontComposer";
import { VideoComposer, type VideoGenerateParams } from "./VideoComposer";
import { Model3dViewerModal } from "@/components/moyag/model3d/Model3dViewer";
import { markNumberFrom, nextMarkNumber, planMarkToggle, type MarkedCanvasImage } from "@/lib/canvas/marks";
import { buildFontPrompt, FONT_DISPLAY_SIZE, FONT_OUTPUT_SIZE } from "@/lib/font/prompt";
import { AssetNode } from "./nodes/AssetNode";
import { ConnectionPromptNode } from "./nodes/ConnectionPromptNode";
import { TextNode } from "./nodes/TextNode";
import { ShapeNode } from "./nodes/ShapeNode";
import { FrameNode } from "./nodes/FrameNode";
import { MarkNode } from "./nodes/MarkNode";
import { FreedrawNode } from "./nodes/FreedrawNode";
import { GeneratingNode, type GeneratingNodeData } from "./nodes/GeneratingNode";

/** useKeyPress 的监听目标。取 window(与 xyflow 内部驱动 panActivationKeyCode 的取法一致),
 *  模块级常量而非 render 里现算:SSR 下没有 window,每帧新值也会白白重挂监听。 */
const KEY_TARGET = typeof window !== "undefined" ? window : undefined;

/** 对话面板触发的画布生成:请求生成一张图并走 commit 落到视口中心。 */
export type ChatCanvasGenerate = (params: {
  prompt: string;
  referenceImageUrl?: string;
  /** 多参考图(画布编号标记全带上时用,走融合通道直连 dataeyes) */
  referenceImageUrls?: string[];
  imageModel?: string;
}) => Promise<{ ok: boolean; error?: string }>;

/** agent 后端已建好的元素直接落画布(走 commit)。quiet=收编补放:不抢选中/不平移视口/不弹逐张通知。 */
export type ChatPlaceElement = (
  element: CanvasElement & Record<string, unknown>,
  opts?: { quiet?: boolean; batch?: BatchTag }
) => void;

/** 视频直出通道:对话面板在「视频」档位发一句话时调用(走 /api/video/generate 的 expand 导演模式)。
 * 提交成功即 resolve(带扩写后的脚本供气泡展示),出片(约 1-3 分钟)在后台轮询,落画布由本函数自管;
 * 进度与终态经 onUpdate 回吐给气泡。fire-and-forget 取舍:
 * 超时不丢任务(DB 有记录,画布收编会补放)。 */
export type VideoDirectGenerate = (params: {
  prompt: string;
  referenceImageUrl?: string;
  videoModel?: string;
  onUpdate?: (update: { phase: "polling" | "succeeded" | "failed" | "timeout"; text: string }) => void;
}) => Promise<{ ok: boolean; error?: string; expandedPrompt?: string; notes?: string[] }>;

/** 置入即确认:带 assetId 的生成元素真正上了画布才打落位标记(服务端创建期不抢打——
 * 断流时它感知不到客户端没收到,抢打会把孤儿伪装成「已落位」、收编永远跳过)。
 * fire-and-forget:失败不重试,节点已在画布,下次收编 mark 通道兜底补标。 */
function confirmAssetPlacement(element: { id?: unknown; assetId?: unknown }): void {
  const assetId = element.assetId;
  if (typeof assetId !== "string" || !assetId) return;
  void authFetch(`/api/assets/${assetId}/placement`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ canvasNodeId: String(element.id) }),
  }).catch(() => {});
}

/** 用户在画布**删除**资产节点:打墓碑(canvasNodeId=PLACEMENT_TOMBSTONE)。fire-and-forget 同上。
 * 没有墓碑,「用户删的」与「竞态丢的」在收编眼里长得一样——要么删了诈尸,要么丢了永吞
 * (2026-08-19 真机第 5 张事故正是后者)。撤销删除不撤墓碑:罕见叠加且只影响将来竞态复活,接受。 */
function tombstoneAssetPlacement(assetId: string): void {
  void authFetch(`/api/assets/${assetId}/placement`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ canvasNodeId: PLACEMENT_TOMBSTONE }),
  }).catch(() => {});
}

/** 视频成片真正落到画布后回写任务，收编与删除语义才有可靠锚点。 */
function markVideoTaskPlacement(taskId: string, nodeId: string): void {
  void authFetch(`/api/video/tasks/${taskId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ canvasNodeId: nodeId }),
  }).catch(() => {});
}

/** 替换旧视频后给原任务写墓碑，防止它因节点 URL 已变化而被收编重新放回。 */
function tombstoneVideoTaskPlacement(taskId: string): void {
  void authFetch(`/api/video/tasks/${taskId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ canvasNodeId: PLACEMENT_TOMBSTONE }),
  }).catch(() => {});
}

/**
 * 图片修改必须复用原画布节点。
 * 当前后端支持 replaceAssetId 时，生成的 Asset id 与目标一致；连接旧后端时它会另建
 * 一条 Asset，这里把内容写回原素材并删掉临时记录，避免素材库凭空多一份。
 */
async function replaceGeneratedImageElement(
  nodeId: string,
  targetAssetId: string | null,
  generated: CanvasElement & Record<string, unknown>
): Promise<CanvasElement & Record<string, unknown>> {
  const generatedAssetId = typeof generated.assetId === "string" && generated.assetId ? generated.assetId : null;
  const url = assetUrlFromData(generated);
  if (
    !targetAssetId ||
    !generatedAssetId ||
    generatedAssetId === targetAssetId ||
    !url
  ) {
    return {
      ...generated,
      id: nodeId,
      ...(targetAssetId
        ? {
            assetId: targetAssetId,
            asset_ref: {
              ...((generated.asset_ref || {}) as Record<string, unknown>),
              asset_id: targetAssetId,
            },
          }
        : {}),
    };
  }

  const width = Number(generated.width) || 280;
  const height = Number(generated.height) || 280;
  const metadata = (generated.metadata || {}) as Record<string, unknown>;
  const patchRes = await authFetch(`/api/assets/${targetAssetId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      imageUrl: url,
      thumbnailUrl: url,
      prompt: typeof metadata.prompt === "string" ? metadata.prompt : undefined,
      width,
      height,
      size: `${Math.round(width)}x${Math.round(height)}`,
      status: "done",
      posX: generated.x,
      posY: generated.y,
    }),
  });
  if (!patchRes.ok) {
    const data = (await patchRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "替换原素材失败");
  }

  // 旧后端把这次生成另建成 Asset；内容已写回原素材后，清掉这条临时记录。
  const removeRes = await authFetch(`/api/assets/${generatedAssetId}`, { method: "DELETE" });
  if (!removeRes.ok) {
    console.warn(`[canvas-reedit] 临时素材清理失败 asset=${generatedAssetId}`);
  }

  return {
    ...generated,
    id: nodeId,
    assetId: targetAssetId,
    asset_ref: {
      ...((generated.asset_ref || {}) as Record<string, unknown>),
      asset_id: targetAssetId,
    },
  };
}

/** 批次预留区:原点 + 整块尺寸 + 已落位个数。落满即释放,不给画布留死区。
 * cell/cellH:SSE 批次按首元素真尺寸定的格距(竖版卡才不上下相压);上传/addRef 批不用槽位、可缺省。 */
type BatchReservation = { origin: Point; block: Size; placed: number; cell?: number; cellH?: number };

/** 收编批次 id 的单调序号。原先拼 Date.now():effect 重跑而旧的 await 恰在同一毫秒
 * resolve 时,两次同类 sweep 会拿到同一个 id,两批共用一个原点、元素精确重叠堆在同一格。 */
let reclaimBatchSeq = 0;
function nextBatchSeq(): number {
  reclaimBatchSeq += 1;
  return reclaimBatchSeq;
}

/** 显式传入的 `opts.batch` 走不到 readBatchTag 的校验,total 上界必须单独补(同源 64)。
 * 收编一次能捞回多少无上界(`/api/assets?canvasId=` 没有 take: 帽),真让 total=200 进来
 * 会在视口中心预留一块上千万像素的矩形。超阀就不成批,退回逐张落位。 */
const MAX_OPT_BATCH_TOTAL = 64;

/** 一次本地导入(工具条多选 / 拖入 / 粘贴)最多收几个文件。
 * 卡这里不是怕画布装不下,是每个文件都以 dataURL 进 elementsJson 随画布存档 ——
 * 把整个相册拖进来会把存档撑爆。超出的**必须告诉用户**,不许静默丢。 */
const MAX_LOCAL_IMPORT = 12;

/** 一次本地导入的**字节**预算(原始文件合计)。图片仍以内嵌 dataURL 保存,需要防止
 * `elementsJson` 请求体过大；视频已改走 SourceMedia 分片上传,不再占用这条 dataURL 预算。
 * 4MB 原始图片 ≈ 4×1.34×3 ≈ 16MB 请求体,留足余量给画布上原有的元素。 */
const MAX_LOCAL_IMPORT_BYTES = 4 * 1024 * 1024;

/** 对话面板多选上传的图片(已在服务端存好,是真实 URL 不是 dataURL)落画布 + 按额度打编号标记。
 *
 * `placed` 是**只有画布知道的事实**:真落上去了几个。它必须单独回报,不能靠 markedCount 推断 ——
 * 额度占满时 markedCount 合法地等于 0,与"画布压根没接住"长得一模一样。少了这个字段,
 * 注册竞态下的整批丢图会安静得像没发生过(父级恒传转发函数,面板那句 `if (!addReferenceImages)`
 * 兜底永远不触发)。 */
export type AddReferenceImages = (
  items: ReadonlyArray<{ url: string; label: string; assetId?: string }>
) => { placed: number; markedCount: number; notice: string | null };

/** 列当前画布上可作素材的图片/视频节点(@提及数据源,同步快照零请求)。 */
export type ListCanvasImages = () => Array<{
  id: string;
  label: string;
  url: string;
  kind?: string;
  posterUrl?: string;
  mark?: number | null;
}>;

/** 设置/移除画布图片的编号标记(mark=null 移除),对话面板芯片的反向联动通道。 */
export type SetImageMark = (nodeId: string, mark: number | null) => void;
export type { MarkedCanvasImage };

/** 资料库条目落画布:不传坐标时落视口中心(「+ 画布」按钮),拖拽时传落点。 */
export type AddLibraryItem = (item: LibraryCanvasItem, pos?: { x: number; y: number }) => void;

interface CanvasFlowProps {
  canvasId: string;
  /** 当前项目归属。工具栏上传的视频进入项目级 SourceMedia，但与剪辑中心素材库按上传入口隔离。 */
  projectId: string;
  /** 外层加载完成后的画布状态。历史基线从这里起算,组件内不再拉取。 */
  initial: CanvasStateData;
  /** 挂载后把生成函数注册给父级(供对话面板调用),卸载时注册 null。 */
  onRegisterChatGenerate?: (generate: ChatCanvasGenerate | null) => void;
  /** 挂载后把视频直出通道注册给父级(对话面板视频档位用),卸载时注册 null。 */
  onRegisterVideoDirect?: (generate: VideoDirectGenerate | null) => void;
  /** 挂载后把落图函数注册给父级(agent SSE 的 asset 事件用),卸载时注册 null。 */
  onRegisterPlaceElement?: (place: ChatPlaceElement | null) => void;
  /** 挂载后把图片清单函数注册给父级(@提及数据源),卸载时注册 null。 */
  onRegisterListImages?: (list: ListCanvasImages | null) => void;
  /** 挂载后把资料库落布函数注册给父级(资料库面板用),卸载时注册 null。 */
  onRegisterAddLibraryItem?: (add: AddLibraryItem | null) => void;
  /** 挂载后把「设置图片标记」函数注册给父级(对话面板芯片移除标记用),卸载时注册 null。 */
  onRegisterSetImageMark?: (set: SetImageMark | null) => void;
  /** 挂载后把「多张参考图落画布」函数注册给父级(对话面板多选上传用),卸载时注册 null。 */
  onRegisterAddReferenceImages?: (add: AddReferenceImages | null) => void;
  /** 编号标记集变化时上抛(对话面板芯片数据源,按内容去重不重复触发)。 */
  onMarksChange?: (marks: MarkedCanvasImage[]) => void;
  /** 第一次真正发生画布持久化修改时通知外层，用于把懒创建草稿转成正式项目。 */
  onFirstMutation?: () => void;
}

type CanvasNode = Node<FlowCanvasNodeData>;
type CanvasEdge = Edge<FlowCanvasEdgeData>;

const ZERO_VIEWPORT: Viewport = { x: 0, y: 0, zoom: 1 };
const SNAP_PX = 8;
const NODE_PANEL_KINDS = new Set<string>(["text", "shape", "freedraw"]);
const SHAPE_MAP: Record<string, string> = {
  "shape-rect": "rect",
  "shape-ellipse": "ellipse",
  "shape-diamond": "diamond",
  "shape-line": "line",
  "shape-arrow": "arrow",
  "shape-polygon": "polygon",
  "shape-star": "star",
};
const FRAME_PRESETS: Record<string, { width: number; height: number; label: string }> = {
  "frame-1-1": { width: 1080, height: 1080, label: "方形画板" },
  "frame-9-16": { width: 1080, height: 1920, label: "竖屏画板" },
  "frame-16-9": { width: 1920, height: 1080, label: "横屏画板" },
  "frame-a4": { width: 794, height: 1123, label: "A4 画板" },
  "frame-web": { width: 1440, height: 1024, label: "网页画板" },
};

function nextId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}

function focusContentEditable(nodeId: string) {
  const host = document.querySelector(`.react-flow__node[data-id="${nodeId}"] [contenteditable]`) as HTMLElement | null;
  if (!host) return;
  host.focus();
  const range = document.createRange();
  range.selectNodeContents(host);
  range.collapse(false);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// 历史/去重快照统一抹平视口:只关心元素与连线,镜头移动不产生历史步。
function toSnapshot(nodes: CanvasNode[], edges: CanvasEdge[]): CanvasStateData {
  return flowToCanvas({ nodes, edges, viewport: ZERO_VIEWPORT });
}

/** 复制粘贴得到的是新节点，不能继续共享原 Asset/VideoTask 身份。 */
function detachClipboardAssetIdentity(element: CanvasElement): CanvasElement {
  const { assetId: _assetId, asset_ref: rawRef, metadata: rawMeta, ...rest } = element as CanvasElement & {
    asset_ref?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
  };
  const ref = { ...(rawRef || {}) };
  const metadata = { ...(rawMeta || {}) };
  delete ref.asset_id;
  delete metadata.videoTaskId;
  return {
    ...rest,
    ...(Object.keys(ref).length ? { asset_ref: ref } : {}),
    ...(Object.keys(metadata).length ? { metadata } : {}),
  } as CanvasElement;
}

function normalizeInitial(initial: CanvasStateData): CanvasStateData {
  return {
    ...initial,
    // reeditLoading 是运行时态:旧版本曾误写进 metadata,加载时剥掉,
    // 否则刷新后所有带该标记的素材会被加载遮罩永久盖住。
    elements: initial.elements.map((element) => {
      const metadata = element.metadata;
      if (!metadata || !("reeditLoading" in metadata)) return element;
      const { reeditLoading: _reeditLoading, ...rest } = metadata;
      return { ...element, metadata: rest };
    }),
    viewport: { x: 0, y: 0, scale: 1 },
  };
}

// **store 优先,data 兜底。** 缩放进行中 node.width/height 由 dimensions change 实时写入,
// 而 data.* 是持久化镜像、松手才更新。读反了的话浮动操作条锚点(selectedActionAnchor)和
// 画板归属预告会整段缩放都停在旧尺寸上。平时两者恒等,所以这个顺序只在缩放那一刻有意义。
function canvasNodeSize(node: CanvasNode): { width: number; height: number } {
  const width = Number(node.width ?? node.data?.width ?? 0);
  const height = Number(node.height ?? node.data?.height ?? 0);
  return {
    width: Number.isFinite(width) ? width : 0,
    height: Number.isFinite(height) ? height : 0,
  };
}

function toInteractionNode(node: CanvasNode): InteractionNode {
  const size = canvasNodeSize(node);
  return {
    id: node.id,
    type: node.type,
    parentId: node.parentId,
    position: node.position,
    width: size.width,
    height: size.height,
    zIndex: node.zIndex,
    data: node.data,
  };
}

function toNestBox(node: CanvasNode): NestBox {
  const size = canvasNodeSize(node);
  return {
    id: node.id,
    type: String(node.type ?? ""),
    parentId: node.parentId,
    position: node.position,
    width: size.width,
    height: size.height,
  };
}

// 取址/种类判定与融合输入判定同源(fusion.ts)。种类以 meta.kind 优先:
// 工具栏导入的视频元素 type 也是 "image",按 data.type 优先会把视频误判成图片。
function nodeAssetUrl(node: CanvasNode): string | undefined {
  return normalizeRemoteMediaUrl(assetUrlFromData(node.data));
}

function nodeAssetKind(node: CanvasNode): string {
  return mediaKindFromData(node.data);
}

function assetIdFromNodeData(node: CanvasNode): string | null {
  const data = node.data as Record<string, unknown> | undefined;
  const ref = (data?.asset_ref || {}) as Record<string, unknown>;
  const explicit = typeof data?.assetId === "string" && data.assetId
    ? data.assetId
    : typeof ref.asset_id === "string" && ref.asset_id
      ? ref.asset_id
      : null;
  return explicit || assetIdFromNodeId(node.id);
}

/** 生成视频对应的 VideoTask id:新节点从 metadata 读,服务端收编补放的节点从确定性 id 读。 */
function videoTaskIdFromNode(node: CanvasNode): string | null {
  const meta = (node.data?.metadata || {}) as Record<string, unknown>;
  if (typeof meta.videoTaskId === "string" && meta.videoTaskId.trim()) return meta.videoTaskId.trim();
  const raw = String(node.id || node.data?.legacy_id || "");
  const match = /^videotask-(.+)$/.exec(raw);
  return match?.[1] || null;
}

/** 直接上传的画布视频已是 SourceMedia,不走「生成视频入库」动作。 */
function isGeneratedVideoNode(node: CanvasNode): boolean {
  if (nodeAssetKind(node) !== "video") return false;
  const meta = (node.data?.metadata || {}) as Record<string, unknown>;
  return String(meta.source || "") !== "source-media-upload";
}

/** 旧节点可能没存任务 id:按成片 URL 在画布任务里反查一次。 */
async function findCanvasVideoTaskId(canvasId: string, url: string): Promise<string | null> {
  try {
    const res = await authFetch(`/api/video/tasks?canvasId=${encodeURIComponent(canvasId)}`);
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { tasks?: Array<{ id?: string; status?: string; videoUrl?: string | null }> } | null;
    const target = normalizeVideoUrl(url);
    const match = (data?.tasks ?? []).find(
      (task) => task.status === "succeeded" && normalizeVideoUrl(task.videoUrl) === target
    );
    return match?.id || null;
  } catch {
    return null;
  }
}

function focusFusionPrompt(nodeId: string) {
  const host = document.querySelector(`.react-flow__node[data-id="${nodeId}"] textarea`) as HTMLTextAreaElement | null;
  host?.focus();
}

function CanvasFlowInner({
  canvasId,
  projectId,
  initial,
  onRegisterChatGenerate,
  onRegisterVideoDirect,
  onRegisterPlaceElement,
  onRegisterListImages,
  onRegisterAddLibraryItem,
  onRegisterSetImageMark,
  onRegisterAddReferenceImages,
  onMarksChange,
  onFirstMutation,
}: CanvasFlowProps) {
  const { resolvedTheme } = useTheme();
  const go = useMoyag((state) => state.go);
  const initialFlow = useMemo(() => canvasToFlow(initial), [initial]);
  const [nodes, setNodes, onNodesChange] = useNodesState<CanvasNode>(initialFlow.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<CanvasEdge>(initialFlow.edges);
  const { getNodes, getEdges, getViewport, fitView, setCenter, screenToFlowPosition, zoomIn, zoomOut } = useReactFlow<CanvasNode, CanvasEdge>();
  // 可视区尺寸走 xyflow 的 store 而不是自己量 DOM:它自己就靠这两个值决定渲染哪些节点,
  // 跟着它走能保证「我认为看得见的」和「它真的渲染了的」是同一批。
  const paneWidth = useStore((state) => state.width);
  const paneHeight = useStore((state) => state.height);
  const fitCanvas = useCallback(() => fitView(canvasFitOptions(paneHeight)), [fitView, paneHeight]);
  const tx = useStore((state) => state.transform[0]);
  const ty = useStore((state) => state.transform[1]);
  const zoom = useStore((state) => state.transform[2]);
  const { push, undo, redo, canUndo, canRedo } = useCanvasHistory(normalizeInitial(initial));
  // 默认进入选择模式:左键拖空白是框选,点节点是选择,修饰键可追加选择。
  // 需要平移时点工具栏在手/箭头间切换,或按住空格临时平移。
  const [toolMode, setToolMode] = useState<"select" | "move">("select");
  // Space 临时平移。平移与「拖空白不框选」这两件 xyflow 自己就做了(panActivationKeyCode
  // 默认 'Space':按住时它内部把 panOnDrag 顶成 true 并关掉 selectionOnDrag),所以这里
  // **不重写那套逻辑**,只复用它同一个 useKeyPress 拿住键态去补它没管的两件事:
  // 光标反馈、以及按住空格时禁掉节点拖拽(否则拖到图上是挪图不是平移)。
  // 复用而不自己监听 keydown,是为了不让「空格算不算按下」出现两套判断——它这套已经
  // 处理了输入框/contenteditable 里不触发(isInputDOMNode)、以及 window blur / 右键菜单复位。
  const spacePanning = useKeyPress("Space", { target: KEY_TARGET });
  const [pendingTool, setPendingTool] = useState<string | null>(null);
  const [guides, setGuides] = useState<Guide[]>([]);
  // 手势期间其它元素不动 → 候选在手势开始算一次就够。每帧对全部节点走父链重算是纯浪费。
  const snapCandidatesRef = useRef<SnapRect[] | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [selectionBox, setSelectionBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const selectionGestureRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startFlow: { x: number; y: number };
  } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [selectedActionNode, setSelectedActionNode] = useState<CanvasNode | null>(null);
  const [imgActionBusy, setImgActionBusy] = useState<string | null>(null);
  // 改字面板:选中一张图时先问服务端「这张能不能改字」,拿到 data 才把按钮放出来。
  // 画布节点数据里没有 textContent,不问就只能猜——而猜错的代价是给用户一个按不动的按钮。
  const [textEdit, setTextEdit] = useState<{ assetId: string; data: ComposeData } | null>(null);
  const [textEditOpen, setTextEditOpen] = useState(false);
  // 模型直出张:没底图不能就地改字,但存了转换配方 → 出「转可编辑」(付费转成可改字版)
  const [convertibleAssetId, setConvertibleAssetId] = useState<string | null>(null);
  const [genComposerOpen, setGenComposerOpen] = useState(false);
  const [genBusy, setGenBusy] = useState(false);
  // 生成互斥的同步判定:工具栏与对话面板两条生成路共用,state 只管 UI 展示
  const genBusyRef = useRef(false);
  // AI 字体/AI 视频撰写浮窗(迁移自生产:点工具栏打开,不点「生成」零落地)
  const [fontComposerOpen, setFontComposerOpen] = useState(false);
  const [videoComposerOpen, setVideoComposerOpen] = useState(false);
  // 视频是分钟级异步任务,busy 与图片通道解耦(生成期间画布/出图照常可用)
  const [videoBusy, setVideoBusy] = useState(false);
  const videoBusyRef = useRef(false);
  const videoAbortRef = useRef(false);
  const videoTaskIdRef = useRef<string | null>(null);
  const [canvasNotice, setCanvasNotice] = useState<{ kind: "info" | "warn"; text: string } | null>(null);
  const { save, isDirty, saving, lastSaved, getRevision } = useCanvasPersistence(
    canvasId,
    undefined,
    initial.revision,
    () => setCanvasNotice({
      kind: "warn",
      text: "其他窗口有新的画布修改，自动保存已暂停；请刷新页面后继续。",
    })
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [reeditNodeId, setReeditNodeId] = useState<string | null>(null);
  const [reeditText, setReeditText] = useState("");
  const [reeditBusy, setReeditBusy] = useState(false);
  const [fusionStatus, setFusionStatus] = useState<FusionStatus>(IDLE_FUSION_STATUS);
  const [penColor, setPenColor] = useState("#111827");
  const [penSize, setPenSize] = useState(6);
  const toolFileRef = useRef<HTMLInputElement>(null);
  // 用 number 而非 ReturnType<typeof window.setTimeout>:后者会被解析成 Node 的 Timeout,
  // 与浏览器 window.setTimeout 实际返回的 number 打架(既有 tsc 报错,本车顺手修)
  const metaCommitTimerRef = useRef<number | null>(null);

  // 关页/切视图兜底直发要用的最新快照与脏标记。脏标记在发起保存的同一同步帧置位
  // (不等 isDirty 状态经 effect 回流,那有一拍时差,防抖窗口内关页会漏掉兜底)。
  const latestRef = useRef<CanvasStateData>(normalizeInitial(initial));
  const dirtyRef = useRef(false);
  useEffect(() => {
    // 只同步「变干净」;变脏由 doSave 同步置位
    if (!isDirty && !saving) dirtyRef.current = false;
  }, [isDirty, saving]);

  // 程序化连续落图的防丢 overlay(Phase B 并行出图激活的竞态):setNodes 要等 re-render 才回流
  // zustand store,同一 tick/背靠背 chunk 里第二次 getNodes() 读到旧快照,会把上一张静默覆盖掉。
  // 自愈式:addCanvasElement 记住"已提交但可能未回流"的元素,取数时把剩余 overlay 併回 live 数组。
  const pendingUpsertsRef = useRef<Map<string, CanvasElement & Record<string, unknown>>>(new Map());

  // overlay 条目一经 store 观察到立即摘除(不等下一次落图才清理):
  // 否则"元素已回流→用户删除→再次落图"会把被删元素从 overlay 复活。
  useEffect(() => {
    const pending = pendingUpsertsRef.current;
    if (!pending.size) return;
    for (const id of [...pending.keys()]) {
      if (nodes.some((node) => node.id === id)) pending.delete(id);
    }
  }, [nodes]);

  useEffect(() => {
    if (!canvasNotice || genBusy || videoBusy || reeditBusy) return;
    const timer = window.setTimeout(() => setCanvasNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [canvasNotice, genBusy, videoBusy, reeditBusy]);

  const doSave = useCallback(
    (patch: Partial<CanvasStateData>) => {
      onFirstMutation?.();
      dirtyRef.current = true;
      save(patch);
    },
    [onFirstMutation, save]
  );

  // 与上次快照逐字节相同就不入历史不落库(拖回原位/无效操作不产生噪音)
  const lastSnapJsonRef = useRef(JSON.stringify(normalizeInitial(initial)));

  // 画板容器不变式在唯一写入口(commit)强制:非画板元素的父 = 中心点所在画板(粘性)。
  // 生成/上传/粘贴/多选拖拽/画板缩放…任何路径落进画板都自动归属、拿出自动脱离;
  // 存量画布(画板下压着无归属元素)在下一次提交自愈。无变更时原引用返回,零开销。
  const withContainment = useCallback((list: CanvasNode[]): CanvasNode[] => {
    const changes = reconcileContainment(list.map(toNestBox));
    if (!changes.length) return list;
    const byId = new Map(changes.map((change) => [change.id, change]));
    return orderByParent(
      list.map((node) => {
        const change = byId.get(node.id);
        return change
          ? ({ ...node, parentId: change.parentId ?? undefined, position: change.position } as CanvasNode)
          : node;
      })
    );
  }, []);

  // 数组形式 setNodes 的占位块护栏:占位块(generating)只由收编 sweep 用 updater 增删,
  // 而数组形式写入(commit/撤销/高度校正…)的数组来自 getNodes() 快照——store 回流慢一拍,
  // 快照可能缺刚出现的占位块(整体替换=静默删除)或带着刚移除的(=复活成无人清理的僵尸)。
  // 统一规矩:数组形式只对真元素有话语权,占位块一律以 prev 为准——快照里的剔掉、prev 里
  // 幸存的并回来;同 id 已是真元素(morph 刚发生)则不并,避免重 id。
  const setNodesKeepGhosts = useCallback(
    (next: CanvasNode[]) => {
      setNodes((prev) => {
        const real = next.filter((node) => node.type !== "generating");
        const ids = new Set(real.map((node) => node.id));
        const ghosts = prev.filter((node) => node.type === "generating" && !ids.has(node.id));
        if (!ghosts.length && real.length === next.length) return next;
        return [...real, ...ghosts];
      });
    },
    [setNodes]
  );

  const commit = useCallback(
    (next?: { nodes?: CanvasNode[]; edges?: CanvasEdge[] }) => {
      const rawNodes = next?.nodes ?? getNodes();
      const nextNodes = withContainment(rawNodes);
      const nextEdges = next?.edges ?? getEdges();
      if (next?.nodes || nextNodes !== rawNodes) setNodesKeepGhosts(nextNodes);
      if (next?.edges) setEdges(nextEdges);

      const snap = toSnapshot(nextNodes, nextEdges);
      const json = JSON.stringify(snap);
      if (json === lastSnapJsonRef.current) return;
      lastSnapJsonRef.current = json;
      latestRef.current = snap;
      push(snap);
      doSave({ elements: snap.elements, connections: snap.connections });
    },
    [getNodes, getEdges, setNodesKeepGhosts, setEdges, push, doSave, withContainment]
  );

  const applySnapshot = useCallback(
    (snap: CanvasStateData) => {
      // undo/redo 是权威全量替换:清空落图 overlay,防止未回流窗口里的元素把撤销掉的状态又併回来。
      // 占位块除外(历史快照永远不含它们,整体替换会把在飞占位一并抹掉):经 KeepGhosts 并回。
      pendingUpsertsRef.current.clear();
      const flow = canvasToFlow(snap);
      setNodesKeepGhosts(flow.nodes);
      setEdges(flow.edges);
      // 撤销/重做把节点带回来时，同步清除服务端墓碑，恢复项目素材可见性。
      for (const node of flow.nodes as CanvasNode[]) {
        const dataAssetId = (node.data as Record<string, unknown> | undefined)?.assetId;
        const aid = typeof dataAssetId === "string" && dataAssetId ? dataAssetId : assetIdFromNodeId(node.id);
        if (aid) confirmAssetPlacement({ id: node.id, assetId: aid });
        const videoTaskId = videoTaskIdFromNode(node);
        if (videoTaskId) markVideoTaskPlacement(videoTaskId, node.id);
      }
      lastSnapJsonRef.current = JSON.stringify(snap);
      latestRef.current = snap;
      doSave({ elements: snap.elements, connections: snap.connections });
    },
    [setNodesKeepGhosts, setEdges, doSave]
  );

  const handleUndo = useCallback(() => {
    const snap = undo();
    if (snap) applySnapshot(snap);
  }, [undo, applySnapshot]);

  const handleRedo = useCallback(() => {
    const snap = redo();
    if (snap) applySnapshot(snap);
  }, [redo, applySnapshot]);

  const updateNodeData = useCallback(
    (nodeId: string, patch: Partial<FlowCanvasNodeData>, options?: { commit?: boolean }) => {
      const nextNodes = getNodes().map((node) =>
        node.id === nodeId ? ({ ...node, data: { ...node.data, ...patch } } as CanvasNode) : node
      );
      if (options?.commit === false) setNodesKeepGhosts(nextNodes);
      else commit({ nodes: nextNodes });
    },
    [commit, getNodes, setNodesKeepGhosts]
  );

  // AssetNode 媒体加载后上报真实比例高度:同步改「顶层 height(React Flow 锚点几何的事实源,
  // 变化触发 ResizeObserver 重测连线锚点)+ data.height(持久化事实源)」。不单独 commit,
  // 与画板收编同哲学——纯自愈校正随下一次用户 commit 顺带落库,不占撤销步。
  // 画板成员取舍(有意为之):校正后中心若移出画板,下一次 commit 的 withContainment 会让它脱离——
  // 这是把旧数据(过小的声明盒)造成的误判纠正为与视觉一致,「框住=属于」按用户所见判定。
  const reconcileNodeHeight = useCallback(
    (nodeId: string, height: number) => {
      // updater 形式(不是 getNodes().map):老画布开屏多张图同 tick 背靠背命中此回调时,
      // 数组快照形式会拿旧 nodes 互相覆盖、只有最后一张校正落地,其余永久停在谎报高度(脏盒)。
      // 只改匹配那张的高度、幽灵节点 map 透传不受影响,无需走 setNodesKeepGhosts 的去重逻辑。
      setNodes((prev) =>
        prev.map((node) =>
          node.id === nodeId
            ? ({ ...node, height, data: { ...node.data, height } } as CanvasNode)
            : node
        )
      );
    },
    [setNodes]
  );

  // 手势开始建一次候选缓存;Stop 时清掉。缓存里存的是绝对坐标,视口裁剪留到每帧再做
  // ——xyflow 拖到边缘会自动平移视口,拿手势开始那一刻的视口去裁会裁错。
  const primeSnapCandidates = useCallback(
    (movingIds: string[]) => {
      snapCandidatesRef.current = buildSnapCandidates(getNodes().map(toInteractionNode), new Set(movingIds));
    },
    [getNodes]
  );

  const clearSnapCandidates = useCallback(() => {
    snapCandidatesRef.current = null;
  }, []);

  // 缩放起点。「哪条边在动」只能靠和起点比对得出——xyflow 不告诉你用户抓的是哪个手柄,
  // 而 XYResizer 只给 shouldResize 一个布尔否决,改不了它算出来的值。
  // 这几个必须声明在 nodeTypes 之前:nodeTypes 的 useMemo 依赖它们。
  const resizeStartRef = useRef<{ id: string; x: number; y: number; width: number; height: number } | null>(null);

  const handleResizeStart = useCallback(
    (id: string, params: { x: number; y: number; width: number; height: number }) => {
      resizeStartRef.current = { id, ...params };
      // 候选**不**在这里建。XYResizer 的 start 在每次按下手柄时都会发,而 end 只在真的
      // 拖动过之后才发(@xyflow/system:3539-3541 的 resizeDetected 判断)。在这里建缓存的话,
      // 「点一下手柄但没拖」会留下一份永远清不掉的陈旧候选;之后用方向键微移选中的元素时,
      // 那份候选里还包含它自己的旧矩形,一步 5px 会被直接吸回原位——按键像失灵一样。
      // 改成第一条 resize change 到达时按需建(见 handleNodesChange 的 resize 分支)。
    },
    []
  );

  const handleResizeEnd = useCallback(
    (id: string) => {
      setGuides((prev) => (prev.length ? [] : prev));
      // 持久化镜像在这里写一次,读的是【吸附之后】store 里的最终尺寸。
      // 拿 NodeResizer 回调里的 params 会写进未吸附的值 —— 存的和看到的就对不上了。
      // 兜底读 measured 而不是 commit():commit() 快照走 data.*,而 data 此刻恰恰是陈旧的,
      // 快照与上一版逐字节相同 → commit 提前返回 → 这次缩放既不进历史也不落库,静默丢失。
      const node = getNodes().find((item) => item.id === id);
      const width = node?.width ?? node?.measured?.width;
      const height = node?.height ?? node?.measured?.height;
      if (width !== undefined && height !== undefined) {
        updateNodeData(id, { width, height }, { commit: true });
      }
      // resizeStartRef / 候选缓存留给收尾那条 dimensions{resizing:false} 清 —— 它在本回调
      // 之后才到(@xyflow/system:3542-3543 先 onResizeEnd 再 onEnd),那条还要用到它们。
    },
    [getNodes, updateNodeData]
  );

  const updateNodeMeta = useCallback(
    (nodeId: string, patch: Record<string, unknown>) => {
      const nextNodes = getNodes().map((node) => {
        if (node.id !== nodeId) return node;
        const meta = (node.data.metadata || {}) as Record<string, unknown>;
        return { ...node, data: { ...node.data, metadata: { ...meta, ...patch } } } as CanvasNode;
      });
      setNodesKeepGhosts(nextNodes);
      if (metaCommitTimerRef.current) window.clearTimeout(metaCommitTimerRef.current);
      metaCommitTimerRef.current = window.setTimeout(() => {
        commit();
        metaCommitTimerRef.current = null;
      }, 300);
    },
    [commit, getNodes, setNodesKeepGhosts]
  );

  /** 修改中的 loading 是纯运行时态,绝不写进画布 metadata(避免刷新后残留遮罩)。 */
  const setReeditLoading = useCallback(
    (nodeId: string, loading: boolean) => {
      setNodes((prev) => {
        let changed = false;
        const nextNodes = prev.map((node) => {
          if (node.id !== nodeId) return node;
          const meta = (node.data.metadata || {}) as Record<string, unknown>;
          if (meta.reeditLoading === loading) return node;
          changed = true;
          return { ...node, data: { ...node.data, metadata: { ...meta, reeditLoading: loading } } } as CanvasNode;
        });
        return changed ? nextNodes : prev;
      });
    },
    [setNodes]
  );

  useEffect(() => {
    const current = getNodes();
    const stale = current.filter((node) => (node.data.metadata as Record<string, unknown> | undefined)?.reeditLoading === true);
    if (!stale.length) return;
    setNodesKeepGhosts(
      current.map((node) => {
        const meta = (node.data.metadata || {}) as Record<string, unknown>;
        if (meta.reeditLoading !== true) return node;
        const { reeditLoading: _reeditLoading, ...rest } = meta;
        return { ...node, data: { ...node.data, metadata: rest } } as CanvasNode;
      })
    );
  }, [getNodes, setNodesKeepGhosts]);

  useEffect(() => {
    return () => {
      if (metaCommitTimerRef.current) window.clearTimeout(metaCommitTimerRef.current);
    };
  }, []);

  // 删除融合节点:连同其所有入边/出边,一个撤销步;顺带清掉该节点残留的错误信息
  const removeFusionNode = useCallback(
    (nodeId: string) => {
      const nextNodes = getNodes().filter((node) => node.id !== nodeId);
      const nextEdges = getEdges().filter((edge) => edge.source !== nodeId && edge.target !== nodeId);
      commit({ nodes: nextNodes, edges: nextEdges });
      setFusionStatus((prev) => {
        if (!(nodeId in prev.errorById)) return prev;
        const { [nodeId]: _dropped, ...rest } = prev.errorById;
        return { ...prev, errorById: rest };
      });
    },
    [commit, getEdges, getNodes]
  );

  // 运行融合节点:收集入边图片 → 多参考图出图 → 结果图落节点右侧并补一条出边
  const runFusion = useCallback(
    async (nodeId: string) => {
      const all = getNodes();
      const node = all.find((item) => item.id === nodeId);
      if (!node) return;
      const prompt = String(((node.data.metadata || {}) as Record<string, unknown>).prompt || "").trim();
      if (!prompt) {
        setCanvasNotice({ kind: "warn", text: "先在节点里输入融合指令" });
        return;
      }
      // 单一 walker:徽章编号、提示词「图N」、实发 referenceImageUrls 全从这里派生,同序不漂。
      // 传 origin 让客户端去重与服务端「归一后去重」对齐,避免编号比实喂多一位。
      const payload = buildFusionRunPayload(nodeId, getEdges(), all, prompt, { origin: window.location.origin });
      if (payload.urls.length < 1) {
        setCanvasNotice({ kind: "warn", text: "至少需要一张已连线的输入图片" });
        return;
      }
      if (genBusyRef.current) {
        setCanvasNotice({ kind: "info", text: "画布正在生成其他图片,请稍候再试" });
        return;
      }

      genBusyRef.current = true;
      setGenBusy(true);
      setFusionStatus({ runningId: nodeId, errorById: {} });
      setCanvasNotice({
        kind: "info",
        text:
          payload.totalInputs > MAX_FUSION_INPUTS
            ? `输入超过 ${MAX_FUSION_INPUTS} 张,已取前 ${MAX_FUSION_INPUTS} 张,正在融合生成...`
            : "正在融合生成图片...",
      });
      try {
        const width = 280;
        const height = 280;
        const abs = absolutePosition(node, all);
        const size = canvasNodeSize(node);
        const position = fusionResultPlacement(
          { id: nodeId, x: abs.x, y: abs.y, width: size.width, height: size.height },
          width,
          height
        );
        const response = await authFetch(`/api/canvas/${canvasId}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: payload.prompt,
            provider: "dataeyes",
            width,
            height,
            x: position.x,
            y: position.y,
            referenceImageUrls: payload.urls,
          }),
        });
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
          element?: CanvasElement;
          credits?: { charged?: number };
        };
        if (!response.ok || !data.element) throw new Error(data.error || "融合生成失败");

        const resultId = data.element.id;
        // 统一取一次快照建 nodes/edges,保证同一次 commit 内部自洽
        const currentNodes = getNodes();
        const nextNodes = (upsertFlowCanvasNode(currentNodes, data.element) as CanvasNode[]).map((item) => ({
          ...item,
          selected: item.id === resultId,
        }));
        // 生成期间节点可能已被撤销/删除:图照落(已产生费用),只是不补悬空出边
        const nodeStillThere = currentNodes.some((item) => item.id === nodeId);
        const nextEdges = nodeStillThere
          ? [...getEdges(), { id: fusionEdgeId(nodeId, resultId), source: nodeId, target: resultId } as CanvasEdge]
          : getEdges();
        commit({ nodes: nextNodes, edges: nextEdges });
        confirmAssetPlacement(data.element);
        setFusionStatus(IDLE_FUSION_STATUS);
        // 真实扣费从服务端回执取;数值守卫防「扣 undefined 积分」(回执缺字段时退回中性文案)
        const charged = data.credits?.charged;
        setCanvasNotice({
          kind: "info",
          text: typeof charged === "number" ? `融合图片已加入画布 · 扣 ${charged} 积分` : "融合图片已加入画布",
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "融合生成失败";
        setFusionStatus({ runningId: null, errorById: { [nodeId]: message } });
        setCanvasNotice({ kind: "warn", text: message });
      } finally {
        genBusyRef.current = false;
        setGenBusy(false);
      }
    },
    [canvasId, commit, getEdges, getNodes]
  );

  // 失败 chip 的「关闭」:落位标记(canvasNodeId)兼作已确认标记 —— 写上后 planVideoReconcile
  // 永久跳过该行,刷新/换端都不复活;节点本地即时移除,PATCH 尽力而为(离线丢了标记的话,
  // 下次回焦/打开的 sweep 会重现 chip,可再关一次——无在飞任务时 20s 循环已停,不会当场复活)。
  const dismissFailedGhost = useCallback(
    (taskId: string, nodeId: string) => {
      setNodes((prev) => prev.filter((node) => node.id !== nodeId));
      void authFetch(`/api/video/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ canvasNodeId: nodeId }),
      }).catch(() => {});
    },
    [setNodes]
  );

  const nodeTypes = useMemo(
    () => ({
      canvasElement: (props: NodeProps) => <AssetNode {...props} onIntrinsicHeight={reconcileNodeHeight} />,
      text: (props: NodeProps) => <TextNode {...props} onDataChange={updateNodeData} />,
      shape: (props: NodeProps) => (
        <ShapeNode
          {...props}
          onDataChange={updateNodeData}
          onCommit={() => commit()}
          onResizeStart={handleResizeStart}
          onResizeEnd={handleResizeEnd}
        />
      ),
      frame: (props: NodeProps) => (
        <FrameNode {...props} onDataChange={updateNodeData} onResizeStart={handleResizeStart} onResizeEnd={handleResizeEnd} />
      ),
      mark: (props: NodeProps) => <MarkNode {...props} onDataChange={updateNodeData} />,
      freedraw: FreedrawNode,
      generating: (props: NodeProps) => <GeneratingNode {...props} onDismiss={dismissFailedGhost} />,
      [FUSION_ELEMENT_TYPE]: (props: NodeProps) => (
        <ConnectionPromptNode
          {...props}
          onPromptChange={updateNodeMeta}
          onRun={(nodeId) => void runFusion(nodeId)}
          onRemove={removeFusionNode}
        />
      ),
    }),
    [commit, updateNodeData, updateNodeMeta, removeFusionNode, runFusion, reconcileNodeHeight, dismissFailedGhost, handleResizeStart, handleResizeEnd]
  );

  const edgeTypes = useMemo(() => ({ editableRelation: EditableRelationEdge }), []);

  // 删除选中(节点+连线):节点连带挂在被删画板下的子节点(支持多层),再清悬空边与选中边;
  // 走 commit(可撤销+持久化)。deleteKeyCode 关了 React Flow 内置删除,这里是唯一删除口。
  // 级联前先按空间关系收编一遍:存量画布里画板下压着的无归属元素也算「画板里的」,
  // 删画板 = 删掉画板框住的一切,与拖拽同一套成员语义(有撤销兜底)。
  const deleteSelected = useCallback(() => {
    const all = withContainment(getNodes());
    const removed = new Set(all.filter((n) => n.selected).map((n) => n.id));
    const selectedNodeCount = removed.size;
    const selectedEdges = new Set(getEdges().filter((e) => e.selected).map((e) => e.id));
    if (removed.size === 0 && selectedEdges.size === 0) return;
    let grew = true;
    while (grew) {
      grew = false;
      for (const n of all) {
        if (n.parentId && removed.has(n.parentId) && !removed.has(n.id)) {
          removed.add(n.id);
          grew = true;
        }
      }
    }
    const remaining = all.filter((n) => !removed.has(n.id));
    const remainingEdges = getEdges().filter(
      (e) => !selectedEdges.has(e.id) && !removed.has(e.source) && !removed.has(e.target)
    );

    commit({ nodes: remaining, edges: remainingEdges });
    // 删除节点本身可撤销；墓碑负责在没有撤销时阻止它重新出现在画布。
    for (const n of all) {
      if (!removed.has(n.id)) continue;
      const dataAssetId = (n.data as Record<string, unknown> | undefined)?.assetId;
      const aid = typeof dataAssetId === "string" && dataAssetId ? dataAssetId : assetIdFromNodeId(n.id);
      if (aid) tombstoneAssetPlacement(aid);
      const videoTaskId = videoTaskIdFromNode(n as CanvasNode);
      if (videoTaskId) tombstoneVideoTaskPlacement(videoTaskId);
    }
    const cascaded = removed.size - selectedNodeCount;
    if (cascaded > 0) setCanvasNotice({ kind: "info", text: `已删除 ${cascaded} 个连带素材(可撤销)` });
    else if (selectedNodeCount > 0) setCanvasNotice({ kind: "info", text: "素材已从画布删除(可撤销)" });
    setSelectedActionNode(null);
  }, [commit, getNodes, getEdges, withContainment]);

  const clearSelection = useCallback(() => {
    setNodes((current) => current.map((node) => (node.selected ? { ...node, selected: false } : node)));
    setEdges((current) => current.map((edge) => (edge.selected ? { ...edge, selected: false } : edge)));
    setSelectedActionNode(null);
  }, [setEdges, setNodes]);

  const groupSelected = useCallback(() => {
    const all = withContainment(getNodes());
    const selected = all.filter(
      (node) => node.selected && node.type !== "generator" && node.type !== "generating"
    );
    if (selected.length < 2) return;

    const padding = 32;
    const boxes = selected.map((node) => {
      const absolute = absolutePosition(node, all);
      const size = canvasNodeSize(node);
      return {
        id: node.id,
        x: absolute.x,
        y: absolute.y,
        width: size.width || 240,
        height: size.height || 160,
        zIndex: node.zIndex ?? 0,
      };
    });
    const left = Math.min(...boxes.map((box) => box.x)) - padding;
    const top = Math.min(...boxes.map((box) => box.y)) - padding;
    const right = Math.max(...boxes.map((box) => box.x + box.width)) + padding;
    const bottom = Math.max(...boxes.map((box) => box.y + box.height)) + padding;
    const selectedIds = new Set(selected.map((node) => node.id));
    const groupId = nextId("frame");
    const group: CanvasElement = {
      id: groupId,
      type: "frame",
      x: left,
      y: top,
      width: right - left,
      height: bottom - top,
      zIndex: Math.min(...boxes.map((box) => box.zIndex)) - 1,
      metadata: { label: `分组 ${all.filter((node) => node.type === "frame").length + 1}` },
    };

    const withGroup = upsertFlowCanvasNode(all, group) as CanvasNode[];
    const next = orderByParent(
      withGroup.map((node) => {
        if (node.id === groupId) return { ...node, selected: true };
        if (!selectedIds.has(node.id)) return { ...node, selected: false };
        const absolute = absolutePosition(node, all);
        return {
          ...node,
          parentId: groupId,
          position: { x: absolute.x - left, y: absolute.y - top },
          selected: false,
        };
      })
    );
    commit({ nodes: next });
    setSelectedActionNode(next.find((node) => node.id === groupId) ?? null);
    setCanvasNotice({ kind: "info", text: `已编组 ${selected.length} 项` });
  }, [commit, getNodes, withContainment]);

  const exportSelected = useCallback(() => {
    const selected = getNodes().filter(
      (node) => node.selected && node.type !== "generator" && node.type !== "generating"
    );
    const items = selected
      .map((node) => ({ node, url: nodeAssetUrl(node) }))
      .filter((item): item is { node: CanvasNode; url: string } => Boolean(item.url));
    if (!items.length) {
      setCanvasNotice({ kind: "warn", text: "所选内容里没有可直接导出的图片或视频" });
      return;
    }
    for (const { node, url } of items) {
      const anchor = document.createElement("a");
      const label = String(node.data?.label || node.id).replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80) || node.id;
      anchor.href = url;
      anchor.target = "_blank";
      anchor.rel = "noreferrer";
      anchor.download = `${label}.${nodeAssetKind(node) === "video" ? "mp4" : "png"}`;
      anchor.click();
    }
    setCanvasNotice({ kind: "info", text: `正在导出 ${items.length} 项素材` });
  }, [getNodes]);

  // 图↔图直连升格为融合结构:两图中点插指令节点,各一条入边汇入(一次 commit,整体可撤销)。
  // 其余连线(图→已有节点追加输入、任意元素间参考线)保持普通落边。
  const onConnect = useCallback(
    (connection: FlowConnection) => {
      // 自连守卫:同一节点右锚点拖到自己左锚点,升格分支会给自己造两条同 id 入边(重复 key + 脏持久化)
      if (connection.source === connection.target) return;

      const all = getNodes();
      const source = all.find((node) => node.id === connection.source);
      const target = all.find((node) => node.id === connection.target);

      // 追加输入:图 → 已存在的融合节点。同一张图重复连同一节点 addEdge 本就去重(不落重复边),
      // 这里补一条可见提示,否则用户以为图没连上又拖一次。仅对融合节点目标提示,普通参考线不受影响。
      const targetIsFusion =
        !!target &&
        (target.type === FUSION_ELEMENT_TYPE || (target.data as Record<string, unknown> | undefined)?.type === FUSION_ELEMENT_TYPE);
      if (source && target && targetIsFusion && isImageInputData(source.data) && fusionEdgeExists(getEdges(), target.id, source.id)) {
        setCanvasNotice({ kind: "info", text: "这张图已经连到该节点了" });
        return;
      }

      if (source && target && isImageInputData(source.data) && isImageInputData(target.data)) {
        const nodeId = nextId("fuse");
        const sourceAbs = absolutePosition(source, all);
        const targetAbs = absolutePosition(target, all);
        const sourceSize = canvasNodeSize(source);
        const targetSize = canvasNodeSize(target);
        const { element, connections } = buildFusionInsertion(
          { id: source.id, x: sourceAbs.x, y: sourceAbs.y, width: sourceSize.width, height: sourceSize.height },
          { id: target.id, x: targetAbs.x, y: targetAbs.y, width: targetSize.width, height: targetSize.height },
          nodeId
        );
        const nextNodes = (upsertFlowCanvasNode(all, element) as CanvasNode[]).map((node) => ({
          ...node,
          selected: node.id === nodeId,
        }));
        const nextEdges = [
          ...getEdges(),
          ...connections.map(
            (item) => ({ id: item.id, source: item.sourceElementId, target: item.targetElementId }) as CanvasEdge
          ),
        ];
        commit({ nodes: nextNodes, edges: nextEdges });
        window.setTimeout(() => focusFusionPrompt(nodeId), 30);
        return;
      }

      commit({ edges: addEdge(connection, getEdges()) });
    },
    [commit, getEdges, getNodes]
  );

  const noteDragStart = useCallback(
    (_event: MouseEvent | TouchEvent, node: CanvasNode) => {
      const selected = getNodes().filter((item) => item.selected).map((item) => item.id);
      // 抓着某个已选中的节点拖 = 整个选区一起动,候选要把整个选区都排除掉
      primeSnapCandidates(selected.includes(node.id) && selected.length > 1 ? selected : [node.id]);
    },
    [getNodes, primeSnapCandidates]
  );

  const noteSelectionDragStart = useCallback(() => {
    primeSnapCandidates(getNodes().filter((item) => item.selected).map((item) => item.id));
  }, [getNodes, primeSnapCandidates]);

  const handleNodesChange = useCallback<typeof onNodesChange>(
    (changes) => {
      const drag = changes.filter((change) => change.type === "position" && !!change.position && (change.dragging === true || change.dragging === false));
      let nextChanges = changes;

      const vp = getViewport();
      const vpZoom = vp.zoom || 1;
      const snapViewport: SnapViewport = {
        x: -vp.x / vpZoom,
        y: -vp.y / vpZoom,
        width: paneWidth / vpZoom,
        height: paneHeight / vpZoom,
      };

      // ── 缩放 ────────────────────────────────────────────────────────────────
      // XYResizer 把结果通过 triggerNodeChanges 发成 position + dimensions 两条 change
      // (@xyflow/react:4863-4884),会流到这里 —— 上面的 drag 过滤按 dragging 字段筛,
      // 正好把它们漏掉了,所以缩放一直没有吸附。这里按 id 精确匹配拦下来改写。
      const resizeChange = changes.find(
        (change) => change.type === "dimensions" && typeof change.resizing === "boolean" && !!change.dimensions
      );
      if (resizeChange && resizeChange.type === "dimensions" && resizeChange.dimensions) {
        const start = resizeStartRef.current;
        const current = getNodes();
        const target = current.find((item) => item.id === resizeChange.id);

        // 收尾那一条(resizing:false)带的是 XYResizer 自己的 prevValues —— 它不知道我们在
        // 下游改过尺寸。applyNodeChanges 会拿它**无条件**覆盖 node.measured(没有
        // setAttributes 时只写 measured,@xyflow/react:679-691)。不改的话 measured 会停在
        // 【未吸附】的尺寸上,而下一次缩放的起点读的正是 measured(@xyflow/system:3400-3404)
        // → 再抓同一个手柄,元素第一下就跳回未吸附的大小。measured 还喂着小地图矩形、
        // fitView 边界、框选命中和多选外框。
        if (resizeChange.resizing === false) {
          resizeStartRef.current = null;
          clearSnapCandidates();
          const settled =
            target?.width !== undefined && target?.height !== undefined
              ? { width: target.width, height: target.height }
              : resizeChange.dimensions;
          onNodesChange(
            changes.map((change) =>
              change.type === "dimensions" && change.id === resizeChange.id
                ? { ...change, dimensions: settled }
                : change
            )
          );
          return;
        }
        // 保比例的形状(星形/三角形)跳过:吸一条边就破坏比例,两者不可兼得。
        const keepsRatio =
          target?.type === "shape" &&
          ["star", "triangle"].includes(String((target.data?.metadata as { shape?: string } | undefined)?.shape ?? ""));

        if (start && start.id === resizeChange.id && target && !keepsRatio) {
          const posChange = changes.find(
            (change) => change.type === "position" && change.id === resizeChange.id && !!change.position
          );
          const relX = posChange?.type === "position" && posChange.position ? posChange.position.x : target.position.x;
          const relY = posChange?.type === "position" && posChange.position ? posChange.position.y : target.position.y;
          // 换绝对坐标再吸:候选是绝对的,参考线也画在画布坐标系上。
          // 起点同样是相对父存下来的,两边一起换才是同源比较。
          const parent = target.parentId ? current.find((item) => item.id === target.parentId) : undefined;
          const off = parent ? parent.position : { x: 0, y: 0 };
          const absX = off.x + relX;
          const absY = off.y + relY;
          const absStartX = off.x + start.x;
          const absStartY = off.y + start.y;
          const nextW = resizeChange.dimensions.width;
          const nextH = resizeChange.dimensions.height;
          const edges = {
            left: Math.abs(absX - absStartX) > 1e-6,
            top: Math.abs(absY - absStartY) > 1e-6,
            right: Math.abs(absX + nextW - (absStartX + start.width)) > 1e-6,
            bottom: Math.abs(absY + nextH - (absStartY + start.height)) > 1e-6,
          };
          // 候选按需建(不在 handleResizeStart 里建,理由见那里的注释)
          if (!snapCandidatesRef.current) primeSnapCandidates([resizeChange.id]);
          const others = cullToViewport(snapCandidatesRef.current ?? [], snapViewport, SNAP_VIEWPORT_PAD_PX);
          const snapped = computeResizeSnap(
            { x: absX, y: absY, width: nextW, height: nextH },
            edges,
            others,
            SNAP_PX / vpZoom,
            target.type === "frame" ? { minWidth: 120, minHeight: 90 } : { minWidth: 24, minHeight: 24 }
          );
          setGuides(snapped.guides);
          // 写回 change 批次(含被缩放画板子节点的补偿二次修正)走纯函数——
          // 那段逻辑住在这里就没法单测,而它正好藏着一个只在真机现形的缺陷。
          // 理由与测试见 interactions.ts / tests/unit-canvas-resize-changes.test.ts。
          nextChanges = applyResizeSnapToChanges(changes, {
            targetId: resizeChange.id,
            parentOffset: off,
            before: { x: absX, y: absY },
            after: snapped.rect,
            childIds: new Set(current.filter((item) => item.parentId === resizeChange.id).map((item) => item.id)),
          });
        }
        onNodesChange(nextChanges);
        return;
      }

      if (drag.length === 1) {
        const change = drag[0];
        if (change.type === "position" && change.position) {
          const current = getNodes();
          const selectedCount = current.filter((node) => node.selected).length;
          const distance = SNAP_PX / vpZoom;
          const snap: SnapOutcome =
            selectedCount <= 1
              ? computeSnap(current.map(toInteractionNode), change.id, change.position, distance, {
                  // 缓存只在【真的用指针拖】的时候用。方向键微移发的 position change 也带
                  // dragging(为 false),那条路径没有 DragStart 建缓存,用到的只可能是别处
                  // 漏下来的陈旧缓存 —— 里面还含着这个节点自己的旧矩形,一步就被吸回原位。
                  candidates: change.dragging === true ? snapCandidatesRef.current ?? undefined : undefined,
                  viewport: snapViewport,
                })
              : { guides: [] };
          const position = snap.position ?? change.position;

          if (snap.position) {
            nextChanges = changes.map((item) => (item === change ? { ...item, position } : item));
          }

          if (change.dragging) {
            setGuides(snap.guides);
            const moving = current.find((node) => node.id === change.id);
            // 高亮预告与落定共用 stickyParentFor:预告的画板 = 松手后真正归属的画板
            if (moving && moving.type !== "frame" && moving.type !== "generator") {
              const parent = moving.parentId ? current.find((node) => node.id === moving.parentId) : undefined;
              const parentPos = parent ? parent.position : { x: 0, y: 0 };
              const size = canvasNodeSize(moving);
              const cx = parentPos.x + position.x + size.width / 2;
              const cy = parentPos.y + position.y + size.height / 2;
              setDropTargetId(stickyParentFor(moving, cx, cy, current.map(toNestBox)));
            } else {
              setDropTargetId(null);
            }
          } else {
            setGuides((prev) => (prev.length ? [] : prev));
            setDropTargetId(null);
          }
        }
      } else if (drag.length > 1) {
        // 多选整体拖:刚体平移只能有一个 delta,拿选区外接框算一次,再施加到批次里每一条。
        // 归属预告(dropTargetId)不做——整体拖时「哪一个元素进了哪个画板」不是单一答案,
        // 落定时 commit 里的 reconcileContainment 会统一收编。
        const current = getNodes();
        const distance = SNAP_PX / vpZoom;
        const proposed = drag
          .map((change) => (change.type === "position" && change.position ? { id: change.id, position: change.position } : null))
          .filter((item): item is { id: string; position: { x: number; y: number } } => !!item);
        const dragging = drag.some((change) => change.type === "position" && change.dragging === true);
        // 只在指针拖拽时吸附。方向键微移多选也走这条分支,而多选此前从不吸附;
        // 让它突然吸附会导致选区在某条对齐线附近怎么按都走不过去。
        const sel = dragging
          ? computeSelectionSnap(current.map(toInteractionNode), proposed, distance, {
              candidates: snapCandidatesRef.current ?? undefined,
              viewport: snapViewport,
            })
          : { delta: { x: 0, y: 0 }, guides: [] as Guide[] };

        if (sel.delta.x !== 0 || sel.delta.y !== 0) {
          const moved = new Set(proposed.map((item) => item.id));
          nextChanges = changes.map((item) =>
            item.type === "position" && item.position && moved.has(item.id)
              ? { ...item, position: { x: item.position.x + sel.delta.x, y: item.position.y + sel.delta.y } }
              : item
          );
        }
        setGuides(dragging ? sel.guides : []);
        setDropTargetId(null);
      } else {
        setGuides((prev) => (prev.length ? [] : prev));
        setDropTargetId(null);
      }

      onNodesChange(nextChanges);
    },
    [clearSnapCandidates, getNodes, getViewport, onNodesChange, paneWidth, paneHeight, primeSnapCandidates]
  );

  const noteDragStop = useCallback(
    (_event: MouseEvent | TouchEvent, node: CanvasNode) => {
      setGuides((prev) => (prev.length ? [] : prev));
      setDropTargetId(null);

      const current = getNodes();
      const selectedCount = current.filter((item) => item.selected).length;
      const vp = getViewport();
      const vpZoom = vp.zoom || 1;
      const distance = SNAP_PX / vpZoom;
      // 落定这一次必须与拖动中最后一帧用同一套候选和同一个视口,否则「松手瞬间又跳一下」
      const snap: SnapOutcome =
        selectedCount <= 1
          ? computeSnap(current.map(toInteractionNode), node.id, node.position, distance, {
              candidates: snapCandidatesRef.current ?? undefined,
              viewport: {
                x: -vp.x / vpZoom,
                y: -vp.y / vpZoom,
                width: paneWidth / vpZoom,
                height: paneHeight / vpZoom,
              },
            })
          : { guides: [] };
      const snapped = snap.position
        ? current.map((item) => (item.id === node.id ? ({ ...item, position: snap.position } as CanvasNode) : item))
        : current;
      // 归属/脱离在 commit 里统一 reconcile:单拖、抓着节点拖多选、拖画板本体全走同一条路
      commit({ nodes: snapped });
      clearSnapCandidates();
    },
    [clearSnapCandidates, commit, getNodes, getViewport, paneWidth, paneHeight]
  );

  // 拖多选框(nodesselection)整体移动只发 onSelectionDragStop 不发 onNodeDragStop,
  // 之前没接 → 集体拖完不进历史不落库(刷新即丢)也不做画板归属;统一走 commit 收口。
  const noteSelectionDragStop = useCallback(() => {
    setGuides((prev) => (prev.length ? [] : prev));
    clearSnapCandidates();
    commit();
  }, [clearSnapCandidates, commit]);

  const noteMarqueePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 || !event.isPrimary || toolMode !== "select" || pendingTool || spacePanning) return;
      const target = event.target as HTMLElement;
      if (
        target.closest(
          ".react-flow__node, button, input, textarea, select, a, [role='menu'], [data-canvas-selection-action-bar], [data-canvas-image-action-bar], [data-canvas-bottom-toolbar]"
        )
      ) {
        return;
      }
      if (!target.closest(".react-flow__pane")) return;
      const stage = stageRef.current;
      if (!stage) return;
      const stageRect = stage.getBoundingClientRect();
      const startX = event.clientX - stageRect.left;
      const startY = event.clientY - stageRect.top;
      selectionGestureRef.current = {
        pointerId: event.pointerId,
        startX,
        startY,
        startFlow: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      };
      setSelectionBox({ left: startX, top: startY, width: 0, height: 0 });
      stage.setPointerCapture(event.pointerId);
      event.preventDefault();
      event.stopPropagation();
    },
    [pendingTool, screenToFlowPosition, spacePanning, toolMode]
  );

  const noteMarqueePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = selectionGestureRef.current;
    const stage = stageRef.current;
    if (!gesture || !stage || gesture.pointerId !== event.pointerId) return;
    const stageRect = stage.getBoundingClientRect();
    const x = event.clientX - stageRect.left;
    const y = event.clientY - stageRect.top;
    setSelectionBox({
      left: Math.min(gesture.startX, x),
      top: Math.min(gesture.startY, y),
      width: Math.abs(x - gesture.startX),
      height: Math.abs(y - gesture.startY),
    });
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const finishMarqueeSelection = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const gesture = selectionGestureRef.current;
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const end = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const all = getNodes();
      const selected = selectIdsInRect(
        all.map((node) => {
          const position = absolutePosition(node, all);
          const size = canvasNodeSize(node);
          return {
            id: node.id,
            x: position.x,
            y: position.y,
            width: size.width || 0,
            height: size.height || 0,
            selectable: node.selectable,
            hidden: node.hidden,
          };
        }),
        {
          left: gesture.startFlow.x,
          top: gesture.startFlow.y,
          right: end.x,
          bottom: end.y,
        }
      );
      setNodes((current) =>
        current.map((node) => (node.selected === selected.has(node.id) ? node : { ...node, selected: selected.has(node.id) }))
      );
      setEdges((current) => current.map((edge) => (edge.selected ? { ...edge, selected: false } : edge)));
      selectionGestureRef.current = null;
      setSelectionBox(null);
      stageRef.current?.releasePointerCapture(event.pointerId);
      event.preventDefault();
      event.stopPropagation();
    },
    [getNodes, screenToFlowPosition, setEdges, setNodes]
  );

  const cancelMarqueeSelection = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (selectionGestureRef.current?.pointerId !== event.pointerId) return;
    selectionGestureRef.current = null;
    setSelectionBox(null);
    stageRef.current?.releasePointerCapture(event.pointerId);
  }, []);

  // 参考生视频的多选参考图:React Flow 只上报"当前选中集",**点选顺序**要自己累积——
  // 旧顺序里仍选中的保留在前,本次新增的按上报顺序补在后。顺序即语义(角色→物体→背景),
  // 用 Set 或 nodes 数组原序都会把用户按住 Shift 逐张点出来的次序抹掉。
  const selectionOrderRef = useRef<string[]>([]);
  const [videoReferenceImages, setVideoReferenceImages] = useState<{ url: string; label: string }[]>([]);

  const noteSelectionChange = useCallback(({ nodes: selectedNodes }: { nodes: CanvasNode[] }) => {
    setSelectedActionNode(selectedNodes.length === 1 ? selectedNodes[0] : null);
    setTextEdit(null);
    setTextEditOpen(false);
    setConvertibleAssetId(null);
    const ids = new Set(selectedNodes.map((n) => n.id));
    const kept = selectionOrderRef.current.filter((id) => ids.has(id));
    const keptSet = new Set(kept);
    const added = selectedNodes.filter((n) => !keptSet.has(n.id)).map((n) => n.id);
    selectionOrderRef.current = [...kept, ...added];
    const byId = new Map(selectedNodes.map((n) => [n.id, n]));
    setVideoReferenceImages(
      selectionOrderRef.current
        .map((id) => byId.get(id))
        .filter((n): n is CanvasNode => !!n && n.type !== "generator" && nodeAssetKind(n) !== "video")
        .map((n) => ({ url: nodeAssetUrl(n) || "", label: String(n.data?.label || n.id) }))
        .filter((item) => !!item.url)
    );
  }, []);

  const applyLayerOp = useCallback(
    (op: LayerOp) => {
      const current = getNodes();
      let targets = current.filter((node) => node.selected && node.type !== "generator");
      if (!targets.length && selectedActionNode) targets = current.filter((node) => node.id === selectedActionNode.id);
      if (!targets.length) return;

      const nextNodes = applyLayerOpToNodes(current, targets.map((node) => node.id), op);
      if (nextNodes) commit({ nodes: nextNodes });
    },
    [commit, getNodes, selectedActionNode]
  );

  // 抠图走 /api/canvas/[id]/cutout 的主备链：阿里云视觉智能 → 本地语义服务 → 像素引擎。
  // 生成白底图落画布并与原图连线；语义通道负责复杂背景，像素引擎负责纯色底与镂空辅助。
  const runCutout = useCallback(
    async (node: CanvasNode) => {
      const url = nodeAssetUrl(node);
      if (!url) {
        setCanvasNotice({ kind: "warn", text: "这张图没有可抠的源地址" });
        return;
      }
      if (genBusyRef.current) {
        setCanvasNotice({ kind: "info", text: "画布正在生成其他图片,请稍候再试" });
        return;
      }
      const all = getNodes();
      const abs = absolutePosition(node, all);
      const size = canvasNodeSize(node);
      const width = 280;
      const height = 280;
      const position = fusionResultPlacement(
        { id: node.id, x: abs.x, y: abs.y, width: size.width, height: size.height },
        width,
        height
      );
      genBusyRef.current = true;
      setGenBusy(true);
      setImgActionBusy("cutout");
      setCanvasNotice({ kind: "info", text: "正在抠图去背景（会消耗积分）..." });
      try {
        // G8:改走确定性像素抠图(白底)——主体像素与原图逐位一致,产品包装印字不再被 i2i 重画成火星文。
        // 背景不是近纯色时路由返回 422 code:"cutout_unavailable",这里按普通失败把原因如实提示给用户。
        const response = await authFetch(`/api/canvas/${canvasId}/cutout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            referenceImageUrl: url,
            width,
            height,
            x: position.x,
            y: position.y,
          }),
        });
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
          element?: CanvasElement;
          elements?: CanvasElement[];
          engine?: string;
          fallbackReason?: string;
          credits?: { charged?: number };
        };
        if (!response.ok || !data.element) throw new Error(data.error || "抠图失败");
        const elements = data.elements?.length ? data.elements : [data.element];
        const resultIds = new Set(elements.map((element) => element.id));
        const currentNodes = getNodes();
        let nextNodes = currentNodes;
        for (const element of elements) {
          nextNodes = upsertFlowCanvasNode(nextNodes, element) as CanvasNode[];
        }
        nextNodes = nextNodes.map((item) => ({ ...item, selected: item.id === data.element!.id }));
        const nodeStillThere = currentNodes.some((item) => item.id === node.id);
        const nextEdges = nodeStillThere
          ? [
              ...getEdges(),
              ...elements.map(
                (element) =>
                  ({
                    id: fusionEdgeId(node.id, element.id),
                    source: node.id,
                    target: element.id,
                  }) as CanvasEdge
              ),
            ]
          : getEdges();
        commit({ nodes: nextNodes, edges: nextEdges });
        for (const element of elements) confirmAssetPlacement(element);
        setCanvasNotice({
          kind: "info",
          text:
            elements.length > 1
              ? `抠图完成：已同时生成「白底图」和「白底图·镂空」，请按实物二选一，扣 ${data.credits?.charged ?? 0} 积分`
              : data.engine === "local-semantic" && data.fallbackReason
                ? `阿里云抠图暂不可用，已使用本地语义分割完成，扣 ${data.credits?.charged ?? 0} 积分`
                : data.engine === "pixel-cutout" && data.fallbackReason
                  ? `阿里云抠图暂不可用，已使用本地像素引擎兜底完成，扣 ${data.credits?.charged ?? 0} 积分`
                : `抠图完成，白底图已加入画布（与原图连线），扣 ${data.credits?.charged ?? 0} 积分`,
        });
      } catch (error) {
        setCanvasNotice({ kind: "warn", text: error instanceof Error ? error.message : "抠图失败" });
      } finally {
        genBusyRef.current = false;
        setGenBusy(false);
        setImgActionBusy(null);
      }
    },
    [canvasId, commit, getEdges, getNodes]
  );

  // 「转可编辑」:把模型直出的信息图转成可改字版。会调一次模型出干净底图 + 扣一次图价,
  // 所以先明确确认(付费动作),再落一张**新资产并排**(不动原直出稿)。之后选中新图即可免费改字。
  const runMakeEditable = useCallback(
    async (node: CanvasNode) => {
      const assetId = assetIdFromNodeData(node);
      if (!assetId) return;
      if (genBusyRef.current) {
        setCanvasNotice({ kind: "info", text: "画布正在生成其他图片,请稍候再试" });
        return;
      }
      if (typeof window !== "undefined" && !window.confirm("转成可改字版会生成一张干净底图,消耗一次图价(约 10 积分),并在旁边新增一张可编辑图。继续?")) {
        return;
      }
      genBusyRef.current = true;
      setGenBusy(true);
      setImgActionBusy("make-editable");
      setCanvasNotice({ kind: "info", text: "正在转成可编辑版(约 20 秒)..." });
      try {
        const response = await authFetch(`/api/assets/${assetId}/make-editable`, { method: "POST" });
        const data = (await response.json().catch(() => ({}))) as { error?: string; element?: CanvasElement };
        if (!response.ok || !data.element) throw new Error(data.error || "转换失败");
        const resultId = data.element.id;
        const nextNodes = (upsertFlowCanvasNode(getNodes(), data.element) as CanvasNode[]).map((item) => ({
          ...item,
          selected: item.id === resultId,
        }));
        commit({ nodes: nextNodes, edges: getEdges() });
        confirmAssetPlacement(data.element);
        setCanvasNotice({ kind: "info", text: "已转为可编辑版(并排新增),选中它即可免费改字" });
      } catch (error) {
        setCanvasNotice({ kind: "warn", text: error instanceof Error ? error.message : "转换失败" });
      } finally {
        genBusyRef.current = false;
        setGenBusy(false);
        setImgActionBusy(null);
      }
    },
    [commit, getEdges, getNodes]
  );

  // 选中变化就重问一次;换选/取消选中立刻清空,免得把上一张的文案端给下一张
  useEffect(() => {
    const nodeId = selectedActionNode?.id;
    const node = nodeId ? (getNodes() as CanvasNode[]).find((item) => item.id === nodeId) : null;
    const assetId = node ? assetIdFromNodeData(node) : null;
    if (!assetId) return;
    let alive = true;
    void (async () => {
      try {
        const res = await authFetch(`/api/assets/${assetId}/recompose`, { method: "GET" });
        if (!alive || !res.ok) return;
        const body = await res.json();
        // 三态:editable → 免费改字;no-base-convertible(带 hasRegen)→ 付费转可编辑;
        // 其余(旧行缺底图/根本不是信息图)一律不给按钮——改不动/转不了的按钮比没有更糟。
        if (body?.editable && body?.data) setTextEdit({ assetId, data: body.data as ComposeData });
        else if (body?.reason === "no-base-convertible" && body?.hasRegen) setConvertibleAssetId(assetId);
      } catch {
        // 问不到就当不能改,不打扰用户
      }
    })();
    return () => {
      alive = false;
    };
  }, [getNodes, selectedActionNode?.id]);

  const handleImageAction = useCallback(
    (id: string) => {
      const node = selectedActionNode ? getNodes().find((item) => item.id === selectedActionNode.id) : null;
      if (!node) return;

      if (id === "preview") {
        const url = nodeAssetUrl(node);
        if (url) setPreviewUrl(url);
        return;
      }

      if (id === "download") {
        const url = nodeAssetUrl(node);
        if (!url) return;
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.target = "_blank";
        anchor.rel = "noreferrer";
        anchor.download = `${String(node.data?.label || node.id)}.${nodeAssetKind(node) === "video" ? "mp4" : "png"}`;
        anchor.click();
        return;
      }

      if (id === "delete") {
        void deleteSelected();
        return;
      }

      if (id === "front" || id === "back" || id === "forward" || id === "backward") {
        applyLayerOp(id);
        return;
      }

      if (id === "edit-text") {
        setTextEditOpen(true);
        return;
      }

      if (id === "cutout") {
        void runCutout(node);
        return;
      }

      if (id === "make-editable") {
        void runMakeEditable(node);
        return;
      }

      if (id === "to-project-media") {
        setImgActionBusy(id);
        void (async () => {
          try {
            const url = nodeAssetUrl(node);
            const taskId =
              videoTaskIdFromNode(node) ||
              (url ? await findCanvasVideoTaskId(canvasId, url) : null);
            if (!taskId || !projectId) {
              setCanvasNotice({ kind: "warn", text: "这段视频暂时找不到对应生成任务，暂不能加入素材库" });
              return;
            }
            const clipProjectId = await createBlankProject("video-studio");
            if (!clipProjectId) return;
            try {
              await adoptAccountGeneratedVideo(clipProjectId, `video_task:${taskId}`);
            } catch (error) {
              // 刚建的空剪辑项目回滚:归"空草稿清理"语义(不是人工删除);有内容时服务端会保留
              await authFetch(`/api/projects/${encodeURIComponent(clipProjectId)}?draftCleanup=1`, { method: "DELETE" }).catch(() => {});
              throw error;
            }
            setCanvasNotice({ kind: "info", text: "已为这段视频创建剪辑项目副本" });
            go("video-studio", clipProjectId);
          } catch (error) {
            setCanvasNotice({ kind: "warn", text: error instanceof Error ? error.message : "加入素材库失败" });
          } finally {
            setImgActionBusy(null);
          }
        })();
        return;
      }

      setImgActionBusy(id);
      const meta = (node.data?.metadata || {}) as Record<string, unknown>;
      window.dispatchEvent(
        new CustomEvent("moyag:canvas-image-action", {
          detail: {
            action: id,
            nodeId: node.id,
            url: nodeAssetUrl(node),
            kind: nodeAssetKind(node),
            posterUrl: normalizeRemoteMediaUrl(typeof meta.posterUrl === "string" ? meta.posterUrl : undefined),
            label: String(node.data?.label || node.id),
          },
        })
      );
      window.setTimeout(() => setImgActionBusy(null), 180);
    },
    [applyLayerOp, canvasId, projectId, runCutout, runMakeEditable, deleteSelected, getNodes, selectedActionNode]
  );

  // 复制/粘贴/再制:内部剪贴板存顶层元素(绝对坐标),粘贴生成新 id + 递增偏移 + 选中新节点。
  const clipboardRef = useRef<CanvasElement[]>([]);
  const pasteCountRef = useRef(0);
  const copySelection = useCallback(() => {
    const all = getNodes();
    // generating(占位块)与 generator 同规矩:不进剪贴板——flowToCanvas 会滤掉它,
    // 不滤则 {...undefined} 产出无 id 无类型的残元素,粘贴后永久入库(审查实测复现过)
    const sel = all.filter((n) => n.selected && n.type !== "generator" && n.type !== "generating");
    if (!sel.length) return;
    clipboardRef.current = sel
      .map((n): CanvasElement | null => {
        const abs = absolutePosition(n, all);
        const el = flowToCanvas({ nodes: [n], edges: [], viewport: getViewport() }).elements[0];
        return el ? ({ ...el, x: abs.x, y: abs.y, parentId: undefined } as CanvasElement) : null;
      })
      .filter((el): el is CanvasElement => !!el && !!el.id);
    pasteCountRef.current = 0;
  }, [getNodes, getViewport]);
  const pasteClipboard = useCallback(() => {
    const items = clipboardRef.current;
    if (!items.length) return;
    pasteCountRef.current += 1;
    const off = 24 * pasteCountRef.current;
    let next = getNodes();
    const newIds = new Set<string>();
    items.forEach((el, i) => {
      const type = String(el.type ?? "node");
      const newId = `${type}_${Date.now()}_${i}_${Math.floor(Math.random() * 100000)}`;
      newIds.add(newId);
      const detached = detachClipboardAssetIdentity(el);
      next = upsertFlowCanvasNode(next, { ...detached, id: newId, x: Number(el.x ?? 0) + off, y: Number(el.y ?? 0) + off }) as CanvasNode[];
    });
    next = next.map((n) => ({ ...n, selected: newIds.has(n.id) }));
    commit({ nodes: next });
  }, [getNodes, commit]);
  const duplicateSelection = useCallback(() => {
    copySelection();
    pasteClipboard();
  }, [copySelection, pasteClipboard]);

  // 视口只持久化,不进历史
  const onMoveEnd = useCallback(
    (_: unknown, viewport: Viewport) => {
      doSave({ viewport: { x: viewport.x, y: viewport.y, scale: viewport.zoom } });
    },
    [doSave]
  );

  const viewportCenter = useCallback(
    (width: number, height: number) => {
      const stage = document.querySelector("[data-flow-canvas-stage]") as HTMLElement | null;
      const rect = stage?.getBoundingClientRect();
      const center = rect
        ? screenToFlowPosition({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
        : { x: 200, y: 200 };
      return { x: center.x - width / 2, y: center.y - height / 2 };
    },
    [screenToFlowPosition]
  );

  // 批次原点缓存:同一批的后续元素复用同一个原点,不再重算空位。
  // 有容量上限,未命中就退回单张落位——漏收一个批次首元素只会退化成今天的行为,不会崩。
  const batchOriginsRef = useRef<Map<string, BatchReservation>>(new Map());
  // 只记「这批见过没有」,不记原点。原点缓存容量小(8),被挤掉之后不能再当新批处理——
  // 否则迟到元素会另开第二个方阵、并再拽一次视口。见过但原点没了 = 退回单张落位(设计稿 §5)。
  const seenBatchesRef = useRef<Set<string>>(new Set());

  // 碰撞盒:画布现有节点 + 刚 commit 但 React Flow store 还没回流的落图 + 已预留但没填满的批次矩形。
  // pendingUpserts 那份不并进来,同一 tick 连落多张会算到同一空位而叠一起;
  // 预留矩形不并进来,另一条链路上的并发视频会落进一个填了一半的方阵里。
  const collisionBoxes = useCallback((): Box[] => {
    const nodes = getNodes() as CanvasNode[];
    const boxes: Box[] = nodes
      .filter((n) => !n.hidden && Number.isFinite(n.position?.x) && Number.isFinite(n.position?.y))
      .map((n) => {
        // 子节点存的是相对父坐标,碰撞盒必须用绝对坐标(否则画板内子元素成幻影障碍)
        const abs = absolutePosition(n, nodes);
        return {
          x: abs.x,
          y: abs.y,
          w: Number(n.width ?? (n.data as { width?: number })?.width ?? 200),
          h: Number(n.height ?? (n.data as { height?: number })?.height ?? 200),
        };
      });
    const liveIds = new Set(nodes.map((n) => n.id));
    for (const p of pendingUpsertsRef.current.values()) {
      if (liveIds.has(p.id)) continue;
      boxes.push({ x: Number(p.x) || 0, y: Number(p.y) || 0, w: Number(p.width) || 200, h: Number(p.height) || 200 });
    }
    for (const reserved of batchOriginsRef.current.values()) {
      boxes.push({ x: reserved.origin.x, y: reserved.origin.y, w: reserved.block.w, h: reserved.block.h });
    }
    return boxes;
  }, [getNodes]);

  // 自动落图/落视频/资料入布的「找空位」:从视口中心起,平局时**横向优先**(见 lib/canvas/placement.ts)。
  const freeSpot = useCallback(
    (width: number, height: number) => findFreeRect(collisionBoxes(), viewportCenter(width, height), { w: width, h: height }),
    [collisionBoxes, viewportCenter]
  );

  const addCanvasElement = useCallback(
    (element: CanvasElement & Record<string, unknown>, options?: { select?: boolean; focus?: boolean; fit?: boolean; center?: boolean }) => {
      const live = getNodes() as CanvasNode[];
      const pending = pendingUpsertsRef.current;
      for (const id of [...pending.keys()]) {
        if (live.some((node) => node.id === id)) pending.delete(id);
      }
      let base = live;
      for (const pendingElement of pending.values()) {
        base = upsertFlowCanvasNode(base, pendingElement) as CanvasNode[];
      }
      let nextNodes = upsertFlowCanvasNode(base, element) as CanvasNode[];
      if (options?.select) nextNodes = nextNodes.map((node) => ({ ...node, selected: node.id === element.id }));
      pending.set(element.id, element);
      commit({ nodes: nextNodes });
      // 生成元素(带 assetId)统一在此确认落位:对话 SSE/收编/快捷出图/字体都汇入本收口
      confirmAssetPlacement(element);
      if (options?.focus) window.setTimeout(() => focusContentEditable(element.id), 30);
      if (options?.fit) window.setTimeout(() => fitView({ nodes: [{ id: element.id }], padding: 0.2, duration: 240, maxZoom: 1 }), 30);
      // center:新图落在空位后,平滑把画布中心移到它上面(保持当前缩放)——新图既不遮挡旧图,又出现在画面正中
      if (options?.center)
        window.setTimeout(() => {
          const cx = element.x + (Number(element.width) || 0) / 2;
          const cy = element.y + (Number(element.height) || 0) / 2;
          setCenter(cx, cy, { zoom: getViewport().zoom, duration: 320 });
        }, 30);
    },
    [commit, fitView, setCenter, getViewport, getNodes]
  );

  /**
   * 成批落元素:与 `addCanvasElement` 同一条 upsert 路径,但**整批只 commit 一次**。
   *
   * 非有不可:`commit` 每次都把整张快照 `JSON.stringify` 一遍再 `push` 进撤销栈。逐张调 N 次 =
   * ① 撤销栈变成 N 步(拖 12 个文件进来要按 12 次 Ctrl+Z 才撤干净,用户预期是一次)
   * ② N 次全量序列化,而快照随本批线性变大 —— 本地导入的元素带 dataURL,尤其大,
   *    12 张 2MB 照片按逐张 commit 会在一个 tick 里同步产出上 GB 字符串,主线程直接冻住。
   * 选中/居中/聚焦这些「单个元素才有意义」的副作用不在这里做,调用方单张时仍走 addCanvasElement。
   */
  const addCanvasElements = useCallback(
    (elements: ReadonlyArray<CanvasElement & Record<string, unknown>>) => {
      if (!elements.length) return;
      const live = getNodes() as CanvasNode[];
      const pending = pendingUpsertsRef.current;
      for (const id of [...pending.keys()]) {
        if (live.some((node) => node.id === id)) pending.delete(id);
      }
      let nextNodes = live;
      for (const pendingElement of pending.values()) {
        nextNodes = upsertFlowCanvasNode(nextNodes, pendingElement) as CanvasNode[];
      }
      for (const element of elements) {
        nextNodes = upsertFlowCanvasNode(nextNodes, element) as CanvasNode[];
        pending.set(element.id, element);
      }
      commit({ nodes: nextNodes });
      for (const element of elements) confirmAssetPlacement(element);
    },
    [commit, getNodes]
  );

  const openImport = useCallback((accept: string) => {
    const input = toolFileRef.current;
    if (!input) return;
    input.accept = accept;
    input.value = "";
    input.click();
  }, []);


  // 资料库「+ 画布 / 拖拽入布」:落成可持久化节点(commit=入历史+保存),与生产版同形。
  // 无显式落点(面板按钮加入)时按序轻微级联错位,避免连续加入全叠在视口中心互相盖住;
  // 有 pos(拖拽)则精确落在光标处,不错位。
  const libraryAddSeqRef = useRef(0);
  const addLibraryItem = useCallback<AddLibraryItem>(
    (item, pos) => {
      const base = pos ?? viewportCenter(LIBRARY_NODE_WIDTH, LIBRARY_NODE_HEIGHT);
      const step = pos ? 0 : (libraryAddSeqRef.current++ % 6) * 28;
      const position = { x: base.x + step, y: base.y + step };
      addCanvasElement(buildLibraryElement(item, position, nextId("asset")), { select: true });
      setCanvasNotice({ kind: "info", text: `已把「${item.label}」加入画布` });
    },
    [addCanvasElement, viewportCenter]
  );

  useEffect(() => {
    onRegisterAddLibraryItem?.(addLibraryItem);
    return () => onRegisterAddLibraryItem?.(null);
  }, [onRegisterAddLibraryItem, addLibraryItem]);

  const dropPresetFrame = useCallback(
    (action: string) => {
      const preset = FRAME_PRESETS[action];
      if (!preset) return;
      const pos = viewportCenter(preset.width, preset.height);
      const id = nextId("frame");
      addCanvasElement(
        {
          id,
          type: "frame",
          label: preset.label,
          x: pos.x,
          y: pos.y,
          width: preset.width,
          height: preset.height,
          metadata: { label: preset.label },
        } as CanvasElement & Record<string, unknown>,
        { select: true, fit: true }
      );
      // 画板压住的既有元素在 addCanvasElement 的 commit 里同步收编(reconcile),
      // 之后拖画板=整组动、删画板=整组删;无需再等 store 回流补一拍。
    },
    [addCanvasElement, viewportCenter]
  );

  const runImageGeneration = useCallback(
    async (params: GenerateParams) => {
      const prompt = params.prompt.trim();
      if (!prompt || genBusyRef.current) return;

      const position = freeSpot(params.width, params.height);
      setGenComposerOpen(false);
      genBusyRef.current = true;
      setGenBusy(true);
      setCanvasNotice({ kind: "info", text: "正在生成图片..." });

      try {
        const response = await authFetch(`/api/canvas/${canvasId}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt,
            provider: params.provider,
            ratio: params.ratio,
            width: params.width,
            height: params.height,
            outputWidth: params.outputWidth,
            outputHeight: params.outputHeight,
            referenceImageUrl: params.referenceImageUrl,
            hedgeLanes: params.hedgeLanes,
            x: Math.round(position.x),
            y: Math.round(position.y),
          }),
        });
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
          element?: CanvasElement;
          credits?: { charged?: number; hedgeLanes?: number };
        };
        if (!response.ok || !data.element) throw new Error(data.error || "图片生成失败");

        addCanvasElement(data.element as CanvasElement & Record<string, unknown>, { select: true, center: true });
        // 加速实际生效几路、实收多少,以服务端回执为准报给用户(前端开关上的价只是预估)
        const lanes = data.credits?.hedgeLanes ?? 1;
        setCanvasNotice({
          kind: "info",
          text: lanes > 1 ? `图片已加入画布 · 并投 ${lanes} 路,扣 ${data.credits?.charged} 积分` : "图片已加入画布",
        });
      } catch (error) {
        setCanvasNotice({ kind: "warn", text: error instanceof Error ? error.message : "图片生成失败" });
      } finally {
        genBusyRef.current = false;
        setGenBusy(false);
      }
    },
    [addCanvasElement, canvasId, freeSpot]
  );

  // 对话面板的真出图通道:走 DataEyes 付费档(质量档已拍板);想省钱在 .env 开 DEV_IMAGE_FREE_ONLY 整体裁到免费链
  const chatGenerate = useCallback<ChatCanvasGenerate>(
    async ({ prompt, referenceImageUrl, referenceImageUrls, imageModel }) => {
      const trimmed = prompt.trim();
      if (!trimmed) return { ok: false, error: "生成提示词为空" };
      if (genBusyRef.current) return { ok: false, error: "画布正在生成其他图片,请稍候再试" };

      const width = 280;
      const height = 280;
      const position = freeSpot(width, height);
      genBusyRef.current = true;
      setGenBusy(true);
      try {
        const response = await authFetch(`/api/canvas/${canvasId}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: trimmed,
            provider: "dataeyes",
            width,
            height,
            x: Math.round(position.x),
            y: Math.round(position.y),
            referenceImageUrl,
            // 多张编号标记全带上:走融合通道(直连 dataeyes,与连线互动同链)
            ...(referenceImageUrls && referenceImageUrls.length > 1 ? { referenceImageUrls } : {}),
            model: imageModel,
          }),
        });
        const data = (await response.json().catch(() => ({}))) as { error?: string; element?: CanvasElement };
        if (!response.ok || !data.element) return { ok: false, error: data.error || "图片生成失败" };

        addCanvasElement(data.element as CanvasElement & Record<string, unknown>, { select: true, center: true });
        setCanvasNotice({ kind: "info", text: "图片已加入画布" });
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : "图片生成失败" };
      } finally {
        genBusyRef.current = false;
        setGenBusy(false);
      }
    },
    [addCanvasElement, canvasId, freeSpot]
  );

  useEffect(() => {
    onRegisterChatGenerate?.(chatGenerate);
    return () => onRegisterChatGenerate?.(null);
  }, [chatGenerate, onRegisterChatGenerate]);

  // AI 字体:知识层拼 prompt(迁移自生产 font_generation_service),走与 AI 图同一条生成管线(转存/建资产/落元素)
  const runFontGeneration = useCallback(
    async (params: FontGenerateParams) => {
      const text = params.text.trim();
      if (!text || genBusyRef.current) return;
      const position = freeSpot(FONT_DISPLAY_SIZE, FONT_DISPLAY_SIZE);
      setFontComposerOpen(false);
      genBusyRef.current = true;
      setGenBusy(true);
      setCanvasNotice({ kind: "info", text: "正在生成字体(约 15 秒)..." });
      try {
        const response = await authFetch(`/api/canvas/${canvasId}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: buildFontPrompt(text, params.styleName),
            // 字体艺术字的交付物**就是字形本身**,必须豁免不烤字守卫,否则等于让功能自杀。
            // 这是全站唯一的合法豁免口,见 src/lib/text-guard.ts。
            mode: "font",
            provider: "dataeyes",
            width: FONT_DISPLAY_SIZE,
            height: FONT_DISPLAY_SIZE,
            outputWidth: FONT_OUTPUT_SIZE,
            outputHeight: FONT_OUTPUT_SIZE,
            x: Math.round(position.x),
            y: Math.round(position.y),
            title: `字体·${text.slice(0, 12)}`,
          }),
        });
        const data = (await response.json().catch(() => ({}))) as { error?: string; element?: CanvasElement };
        if (!response.ok || !data.element) throw new Error(data.error || "字体生成失败");
        addCanvasElement(data.element as CanvasElement & Record<string, unknown>, { select: true, center: true });
        setCanvasNotice({ kind: "info", text: "字体图已加入画布" });
      } catch (error) {
        setCanvasNotice({ kind: "warn", text: error instanceof Error ? error.message : "字体生成失败" });
      } finally {
        genBusyRef.current = false;
        setGenBusy(false);
      }
    },
    [addCanvasElement, canvasId, freeSpot]
  );

  // AI 视频:提交任务 → 轮询(6s×70=420s 预算,对齐 agent 出视频) → 成片落画布;
  // 超时不丢任务(DB 有记录),刷新画布后由收编逻辑补放——与 agent 视频链同一兜底。
  const runVideoGeneration = useCallback(
    // link:二次修改时传入,让新视频落在源节点旁并连「修改」关系线;不传=普通新建落视口中心。
    async (
      params: VideoGenerateParams,
      link?: { sourceNodeId: string; position: { x: number; y: number }; replace?: boolean; previousTaskId?: string }
    ) => {
      const prompt = params.prompt.trim();
      if (!prompt || videoBusyRef.current) return;
      // 新建视频:freeSpot 找空位避让既有元素;二次修改(link)仍落在源节点旁
      const position = link ? link.position : freeSpot(params.width, params.height);
      setVideoComposerOpen(false);
      videoBusyRef.current = true;
      videoAbortRef.current = false;
      videoTaskIdRef.current = null;
      setVideoBusy(true);
      setCanvasNotice({
        kind: "info",
        text: link
          ? "正在按你的修改重新生成视频,约 1-3 分钟,期间画布照常可用..."
          : "视频任务已提交,约 1-3 分钟出片,期间画布照常可用...",
      });
      const startedAt = Date.now();
      try {
        const submitRes = await authFetch("/api/video/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            canvasId,
            prompt,
            duration: params.duration,
            width: params.outputWidth,
            height: params.outputHeight,
            referenceImageUrl: params.referenceImageUrl,
            // 参考生视频(多参考图):复数与模型同时给,路由按 vidu/ 前缀钉 alimaas 通道
            ...(params.referenceImageUrls?.length ? { referenceImageUrls: params.referenceImageUrls } : {}),
            ...(params.videoModel ? { model: params.videoModel } : {}),
            ...(link?.replace
              ? {
                  replaceNodeId: link.sourceNodeId,
                  ...(link.previousTaskId ? { replacePreviousTaskId: link.previousTaskId } : {}),
                }
              : {}),
          }),
        });
        const task = (await submitRes.json().catch(() => ({}))) as {
          id?: string;
          status?: string;
          error?: string;
          errorMessage?: string;
        };
        if (!submitRes.ok || !task.id) throw new Error(task.error || task.errorMessage || "视频任务提交失败");
        if (task.status === "failed") throw new Error(task.errorMessage || "视频任务提交失败");
        videoTaskIdRef.current = task.id;
        for (let i = 0; i < 70; i += 1) {
          await new Promise((resolve) => window.setTimeout(resolve, 6000));
          if (videoAbortRef.current) {
            // 用户中止:调后端取消端点真停任务(省额度),不再落画布
            void authFetch(`/api/video/tasks/${task.id}`, { method: "DELETE" }).catch(() => {});
            setCanvasNotice({ kind: "info", text: "已停止视频生成" });
            return;
          }
          const pollRes = await authFetch(`/api/video/tasks/${task.id}`);
          const polled = (await pollRes.json().catch(() => ({}))) as {
            status?: string;
            videoUrl?: string | null;
            errorMessage?: string;
            error?: string;
          };
          if (polled.status === "succeeded" && polled.videoUrl) {
            const url = polled.videoUrl;
            const newId = link?.replace ? link.sourceNodeId : nextId("video");
            // 存全出片参数(duration/outWidth/outHeight),后续「二次修改」可忠实按原比例/时长重生成
            const el = {
              id: newId,
              type: "image",
              label: "AI 视频",
              x: Math.round(position.x),
              y: Math.round(position.y),
              width: params.width,
              height: params.height,
              thumbnail_url: url,
              asset_ref: { type: "video", url },
              metadata: {
                label: `AI 视频·${prompt.slice(0, 16)}`,
                url,
                kind: "video",
                videoTaskId: task.id,
                source: link ? "reedit-ai-video" : "toolbar-ai-video",
                prompt,
                duration: params.duration,
                outWidth: params.outputWidth,
                outHeight: params.outputHeight,
                ...(params.referenceImageUrl ? { referenceImageUrl: params.referenceImageUrl } : {}),
                // 参考生视频的"出片配方"随节点存:✎二次修改要按原模型+原参考图重做,
                // 丢了这两样,重生成会静默换成默认 Seedance t2v——烧 60 积分出一支无关片
                ...(params.videoModel ? { videoModel: params.videoModel } : {}),
                ...(params.referenceImageUrls?.length ? { referenceImageUrls: params.referenceImageUrls } : {}),
              },
            } as CanvasElement & Record<string, unknown>;
            if (link?.replace) {
              const currentNodes = getNodes();
              if (!currentNodes.some((n) => n.id === link.sourceNodeId)) {
                // 用户在异步生成期间删除了原节点 = 明确取消落位。不要把节点悄悄复活；
                // 任务仍留在剪辑中心，但不重新占领画布。
                tombstoneVideoTaskPlacement(task.id);
                if (link.previousTaskId && link.previousTaskId !== task.id) {
                  tombstoneVideoTaskPlacement(link.previousTaskId);
                }
                setCanvasNotice({ kind: "warn", text: "原视频已在生成期间删除，修改结果未放回画布" });
                return;
              }
              const nextNodes = (upsertFlowCanvasNode(currentNodes, el) as CanvasNode[]).map((n) => ({
                ...n,
                selected: n.id === newId,
              }));
              commit({ nodes: nextNodes, edges: getEdges() });
              setCanvasNotice({ kind: "info", text: "已替换当前视频" });
              // 新任务落位、旧任务写墓碑:替换后旧任务不能借“节点已丢失”的收编恢复回来。
              markVideoTaskPlacement(task.id, newId);
              if (link.previousTaskId && link.previousTaskId !== task.id) {
                tombstoneVideoTaskPlacement(link.previousTaskId);
              }
            } else if (link) {
              // 落新节点 + 连「修改」关系线,单次 commit 原子提交(与图片二次编辑同构,避免节点/边分两拍的竞态)。
              // 视频生成 1-3 分钟内源节点可能被删:仍在才连线,否则只落新视频不留悬空边(对齐 runCutout/runFusion)。
              const currentNodes = getNodes();
              const nextNodes = (upsertFlowCanvasNode(currentNodes, el) as CanvasNode[]).map((n) => ({
                ...n,
                selected: n.id === newId,
              }));
              const sourceStillThere = currentNodes.some((n) => n.id === link.sourceNodeId);
              const nextEdges: CanvasEdge[] = sourceStillThere
                ? [
                    ...getEdges(),
                    {
                      id: `reedit-${link.sourceNodeId}-${newId}`,
                      source: link.sourceNodeId,
                      target: newId,
                      type: "editableRelation",
                      label: "修改",
                      data: { label: "修改" },
                    } as CanvasEdge,
                  ]
                : getEdges();
              commit({ nodes: nextNodes, edges: nextEdges });
              markVideoTaskPlacement(task.id, newId);
              setCanvasNotice({
                kind: "info",
                text: sourceStillThere ? "已生成修改后的新视频,并连上「修改」关系线" : "已生成修改后的新视频",
              });
            } else {
              addCanvasElement(el, { select: true, center: true });
              markVideoTaskPlacement(task.id, newId);
              setCanvasNotice({ kind: "info", text: "视频已生成并加入画布" });
            }
            return;
          }
          if (polled.status === "failed") {
            throw new Error(polled.errorMessage || polled.error || "视频生成失败");
          }
          setCanvasNotice({
            kind: "info",
            text: `视频生成中 ${Math.round((Date.now() - startedAt) / 1000)}s(完成自动加入画布)...`,
          });
        }
        setCanvasNotice({ kind: "warn", text: "视频仍在生成,超出等待窗口;稍后刷新画布即可查看成片" });
      } catch (error) {
        setCanvasNotice({ kind: "warn", text: error instanceof Error ? error.message : "视频生成失败" });
      } finally {
        videoBusyRef.current = false;
        setVideoBusy(false);
      }
    },
    [addCanvasElement, canvasId, freeSpot, commit, getNodes, getEdges]
  );

  const stopVideoGeneration = useCallback(() => {
    if (!videoBusyRef.current) return;
    videoAbortRef.current = true;
    const id = videoTaskIdRef.current;
    // 已拿到 task id 就立刻调后端取消端点真停(省额度);轮询循环下一轮也会兜底 DELETE + 退出
    if (id) void authFetch(`/api/video/tasks/${id}`, { method: "DELETE" }).catch(() => {});
    setCanvasNotice({ kind: "info", text: "正在停止视频生成..." });
  }, []);

  // 视频档位直出:提交(带 expand)即返回让气泡显示已提交,轮询与落画布在后台自管,composer 不被 1-3 分钟卡住。
  // 超时不算失败——任务在 DB,画布收编(planVideoReconcile)回来会补放。
  const videoDirectBusyRef = useRef(false);
  const runVideoDirect = useCallback<VideoDirectGenerate>(
    async ({ prompt, referenceImageUrl, videoModel, onUpdate }) => {
      const text = prompt.trim();
      if (!text) return { ok: false, error: "请先描述你想要的视频" };
      if (videoDirectBusyRef.current) return { ok: false, error: "上一条视频还在生成中,请稍候" };
      videoDirectBusyRef.current = true;
      let handedOff = false; // 后台轮询接手后由它负责解锁,同步分支不许抢着清
      try {
        const submitRes = await authFetch("/api/video/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            canvasId,
            prompt: text,
            expand: true,
            ...(referenceImageUrl ? { referenceImageUrl } : {}),
            ...(videoModel ? { model: videoModel } : {}),
          }),
        });
        const task = (await submitRes.json().catch(() => ({}))) as {
          id?: string;
          status?: string;
          error?: string;
          errorMessage?: string;
          expandedPrompt?: string;
          notes?: string[];
        };
        if (!submitRes.ok || !task.id) {
          return { ok: false, error: task.error || task.errorMessage || "视频任务提交失败" };
        }
        if (task.status === "failed") {
          return { ok: false, error: task.errorMessage || "视频任务提交失败" };
        }

        const taskId = task.id;
        const position = freeSpot(300, 225);
        const startedAt = Date.now();
        handedOff = true;
        void (async () => {
          try {
            for (let i = 0; i < 70; i += 1) {
              await new Promise((resolve) => window.setTimeout(resolve, 6000));
              const pollRes = await authFetch(`/api/video/tasks/${taskId}`);
              const polled = (await pollRes.json().catch(() => ({}))) as {
                status?: string;
                videoUrl?: string | null;
                previewUrl?: string | null;
                posterUrl?: string | null;
                errorMessage?: string;
              };
              if (polled.status === "succeeded" && polled.videoUrl) {
                const url = polled.videoUrl;
                addCanvasElement(
                  {
                    id: nextId("video"),
                    type: "image",
                    label: text.slice(0, 24) || "AI 视频",
                    x: Math.round(position.x),
                    y: Math.round(position.y),
                    width: 300,
                    height: 225,
                    thumbnail_url: url,
                    asset_ref: { type: "video", url },
                    metadata: {
                      label: text.slice(0, 24) || "AI 视频",
                      url,
                      // 预览双轨:画布播低码率预览版,原件仍在 url 供下载/剪辑
                      ...(polled.previewUrl ? { previewUrl: polled.previewUrl } : {}),
                      ...(polled.posterUrl ? { posterUrl: polled.posterUrl } : {}),
                      kind: "video",
                      videoTaskId: taskId,
                      source: "chat-video-direct",
                      prompt: text,
                      ...(referenceImageUrl ? { referenceImageUrl } : {}),
                      // 出片配方随节点存(与 composer 路径对齐):没有它,✎二次修改会丢通道——
                      // custom:自建接口(0积分)的片子重生成静默换成平台 Seedance(60积分)
                      ...(videoModel ? { videoModel } : {}),
                    },
                  } as unknown as CanvasElement & Record<string, unknown>,
                  { select: true, center: true }
                );
                setCanvasNotice({ kind: "info", text: "视频已生成并加入画布" });
                onUpdate?.({ phase: "succeeded", text: "✅ 视频已生成并放入画布。" });
                return;
              }
              if (polled.status === "failed") {
                const msg = polled.errorMessage || "视频生成失败";
                setCanvasNotice({ kind: "warn", text: msg });
                onUpdate?.({ phase: "failed", text: `**视频生成失败**\n\n${msg}` });
                return;
              }
              onUpdate?.({
                phase: "polling",
                text: `🎬 视频生成中 ${Math.round((Date.now() - startedAt) / 1000)}s，完成后会自动加入画布...`,
              });
            }
            // 超出等待窗口不算失败:任务仍在后台,画布收编会补放
            onUpdate?.({
              phase: "timeout",
              text: "🎬 视频还在制作中，不用重新提交。做好后会自动出现在画布上，稍后刷新画布即可查看。",
            });
          } finally {
            videoDirectBusyRef.current = false;
          }
        })();

        return { ok: true, expandedPrompt: task.expandedPrompt, notes: task.notes };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : "视频任务提交失败" };
      } finally {
        if (!handedOff) videoDirectBusyRef.current = false;
      }
    },
    [addCanvasElement, canvasId, freeSpot]
  );

  useEffect(() => {
    onRegisterVideoDirect?.(runVideoDirect);
    return () => onRegisterVideoDirect?.(null);
  }, [runVideoDirect, onRegisterVideoDirect]);

  // 视频撰写浮窗的可选参考图 = 当前单选的图片节点(视频不能作参考)
  const videoReferenceImage = useMemo(() => {
    const node = selectedActionNode;
    if (!node) return null;
    if (nodeAssetKind(node) === "video") return null;
    const url = nodeAssetUrl(node);
    if (!url) return null;
    return { url, label: String(node.data?.label || node.id) };
  }, [selectedActionNode]);

  // 缓存上限 8 批:一个画布同时在飞的批次不会更多,超了就丢最早的(Map 保插入序)。
  // 「见过」集合同处写入,两者绝不会脱节:原点被挤掉时 id 仍在,迟到元素据此退回单张而不是另开方阵。
  const rememberBatchOrigin = useCallback((id: string, reserved: BatchReservation) => {
    const cache = batchOriginsRef.current;
    cache.set(id, reserved);
    while (cache.size > 8) {
      const oldest = cache.keys().next().value;
      if (oldest === undefined) break;
      cache.delete(oldest);
    }
    const seen = seenBatchesRef.current;
    seen.add(id);
    while (seen.size > 32) {
      const oldest = seen.values().next().value;
      if (oldest === undefined) break;
      seen.delete(oldest);
    }
  }, []);

  // 整批开头把预留区域框进视野一次。**只允许缩小不允许放大**——用户自己拉的缩放级别不能被硬拽过去。
  const frameRegion = useCallback(
    (origin: Point, block: Size) => {
      window.setTimeout(() => {
        const stage = document.querySelector("[data-flow-canvas-stage]") as HTMLElement | null;
        const rect = stage?.getBoundingClientRect();
        const current = getViewport().zoom;
        const fit = rect ? Math.min(rect.width / (block.w + 80), rect.height / (block.h + 80)) : current;
        setCenter(origin.x + block.w / 2, origin.y + block.h / 2, {
          zoom: Math.min(current, fit),
          duration: 320,
        });
      }, 30);
    },
    [getViewport, setCenter]
  );

  /**
   * 本地文件成批落画布(工具条多选 / 从资源管理器拖入 / 截图粘贴 共用这一条)。
   *
   * 为什么不逐张调 `freeSpot`:那样能避开重叠(pendingUpserts 已并进碰撞盒),但 N 张会被摆成
   * 一条向外延伸的链,而且每张都 `center: true` 会让视口逐张追着跑 —— 传 6 张等于被拽 6 次。
   * 按批预留一次、算好 N 个槽位摆成方阵、视口只框一次,是仓里对同类问题的既有解法
   * (见 placement.ts 头注的 45° 阶梯事故),这里复用同一批原语,不另造几何。
   *
   * 图片仍以 dataURL 进 `elementsJson` 并随画布存档,所以保留批量大小/字节闸；视频则先进入
   * SourceMedia 的持久化上传链,节点只保存可鉴权预览地址,刷新后仍可稳定播放并保留画布来源归属。
   */
  const importLocalFiles = useCallback(
    async (files: readonly File[]) => {
      if (!files.length) return;
      const usable = files.filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"));
      if (!usable.length) {
        // 拖了一堆 PDF 进来却什么都不发生 = 看起来像功能坏了。说清楚画布只收图片和视频。
        setCanvasNotice({ kind: "warn", text: "画布只能放图片和视频;文档请用对话框的上传按钮收进资料库" });
        return;
      }
      // 双闸(个数 + 字节)在纯函数层,那里有单测钉着;这里只消费结果。见 upload-intake.selectWithinBudget
      const { accepted, dropped, reason } = selectWithinBudget(
        usable,
        MAX_LOCAL_IMPORT,
        MAX_LOCAL_IMPORT_BYTES,
        // 视频走 SourceMedia，不写入 elementsJson；只有图片的 dataURL 占画布存档字节。
        (file) => (file.type.startsWith("video/") ? 0 : file.size)
      );

      // 混合批(图+视频)按最大件定格,同一方阵里不互相压叠
      const hasVideo = accepted.some((file) => file.type.startsWith("video/"));
      const cellSize = { w: hasVideo ? 480 : 280, h: hasVideo ? 360 : 280 };
      const cell = Math.max(BATCH_CELL, cellSize.w, cellSize.h);
      const block = batchBlockSize(accepted.length, cell);
      // 坐标在读文件**之前**全部算定:读取是异步且耗时不等的,先算好谁也抢不到别人的格子
      const origin = findFreeRect(collisionBoxes(), viewportCenter(block.w, block.h), block);
      const spots = planBatchPositions(accepted.length, cellSize, origin, cell);

      // ⚠️算完立刻把这块矩形**登记成预留**再去 await。只算不登记,保护的只有批内:
      // 读文件可能几百毫秒(大视频更久),这期间 collisionBoxes() 看不见这块地,
      // 第二批拖入 / 并发落地的 SSE 生成图会拿到同一个 origin,两批逐格精确叠死。
      const reserveKey = `local-import-${nextBatchSeq()}`;
      batchOriginsRef.current.set(reserveKey, { origin, block, placed: 0 });
      const releaseReserve = () => batchOriginsRef.current.delete(reserveKey);

      // 一个文件读失败(权限/被占用/拔了U盘)不能把整批静默吞掉 —— 那是"点了没反应"的经典形态
      const failedVideoNames: string[] = [];
      const prepared: Array<{ file: File; index: number; url: string; sourceMediaId?: string }> = [];
      try {
        for (const [index, file] of accepted.entries()) {
          if (!file.type.startsWith("video/")) {
            prepared.push({ file, index, url: await readFileAsDataUrl(file) });
            continue;
          }
          try {
            // 视频走剪辑引擎的分片上传/校验/索引链，不再把 data URL 塞进 CanvasState。
            const uploaded = await uploadSourceMedia(projectId, file, { surface: SOURCE_MEDIA_UPLOAD_SURFACES.canvas });
            const sourceMediaId = uploaded.sourceMedia.id;
            prepared.push({
              file,
              index,
              sourceMediaId,
              url: `/api/video/editing/projects/${encodeURIComponent(projectId)}/source-media/${encodeURIComponent(sourceMediaId)}/preview`,
            });
          } catch {
            failedVideoNames.push(file.name || "未命名视频");
          }
        }
      } catch {
        releaseReserve(); // 读失败也要还地,否则画布上留一块谁也用不了的死区
        setCanvasNotice({ kind: "warn", text: "有文件读不出来,本次未加入画布,请重试或换个文件" });
        return;
      }
      if (!prepared.length) {
        releaseReserve();
        setCanvasNotice({ kind: "warn", text: `视频上传失败,未加入画布${failedVideoNames.length ? `（${failedVideoNames.join("、")}）` : ""}` });
        return;
      }
      const single = prepared.length === 1;
      const elements = prepared.map(({ file, index, url, sourceMediaId }) => {
        const isVideo = file.type.startsWith("video/");
        // 视频节点放大到长边约 480,画布上看得清(图片保持 280)
        const width = isVideo ? 480 : 280;
        const height = isVideo ? 360 : 280;
        return {
          id: nextId(isVideo ? "video" : "image"),
          type: "image",
          label: file.name,
          x: Math.round(spots[index].x),
          y: Math.round(spots[index].y),
          width,
          height,
          thumbnail_url: url,
          asset_ref: { type: isVideo ? "video" : "image", url },
          metadata: { label: file.name, url, kind: isVideo ? "video" : "image", source: isVideo ? "source-media-upload" : "toolbar-import", ...(sourceMediaId ? { sourceMediaId } : {}) },
        } as CanvasElement & Record<string, unknown>;
      });
      if (single) {
        // 单张仍走单数口:要选中它、要把视口平移过去
        addCanvasElement(elements[0], { select: true, center: true });
      } else {
        // 成批走批量口:一次 commit = 一步撤销 + 一次序列化(见 addCanvasElements 注释),
        // 不逐张选中/逐张平移视口(与 placeChatElement 同规矩),视口只在结尾框一次
        addCanvasElements(elements);
        frameRegion(origin, block);
      }
      releaseReserve(); // 落满即还地,不给画布留死区
      // 未收下的必须明说,且要说清是"太多"还是"太大" —— 两种原因的下一步动作不一样
      // (太多 → 分批;太大 → 换小图或先传进资料库)。静默丢会被当成"上传坏了"。
      const notes: string[] = [];
      if (dropped > 0) {
        notes.push(
          reason === "bytes"
            ? `另 ${dropped} 个未加入(图片会整份存进画布存档,一次合计不超过 ${Math.round(MAX_LOCAL_IMPORT_BYTES / 1024 / 1024)}MB,请分批或先压缩)`
            : `另 ${dropped} 个未加入(一次最多 ${MAX_LOCAL_IMPORT} 个,请分批)`
        );
      }
      if (failedVideoNames.length > 0) notes.push(`${failedVideoNames.length} 个视频上传失败,未加入画布`);
      // 混合批里被过滤掉的非媒体文件同样不许静默消失:拖「1 张图 + 1 个 PDF」进来
      // 只提图那一张的话,PDF 就无声没了
      const skipped = files.length - usable.length;
      if (skipped > 0) notes.push(`${skipped} 个非图片/视频文件未加入(文档请用对话框的上传按钮收进资料库)`);
      // ⚠️这条路(工具条/拖入/粘贴)**不自动打编号标记**,与对话框上传不一样,必须说破。
      // 不自动打是有意的:对话框那颗按钮写着"上传参考图"=明确的参考意图,而往画布上拖素材不是;
      // 但两条路表现不同又不解释,用户只会觉得"有时候能当参考图有时候不能",这才是缺陷。
      const hint = accepted.some((f) => f.type.startsWith("image/"))
        ? "(画布素材,未设为参考图;要当参考图请用标记工具点它)"
        : "";
      setCanvasNotice({
        kind: notes.length ? "warn" : "info",
        text: notes.length
          ? `已加入 ${elements.length} 个文件;${notes.join(";")}`
          : single
            ? `已加入画布${hint}`
            : `已加入 ${elements.length} 个文件${hint}`,
      });
    },
    [addCanvasElement, addCanvasElements, collisionBoxes, frameRegion, projectId, viewportCenter]
  );

  /**
   * 对话面板多选上传的落点:图片已在服务端存好(真实 URL,不是 dataURL),这里只负责落位 + 打编号标记。
   * 打了标记 = 进入既有的多参考图链路(marks → referenceImageUrls → 融合通道),本函数不碰发送逻辑。
   */
  const addReferenceImages = useCallback<AddReferenceImages>(
    (items) => {
      if (!items.length) return { placed: 0, markedCount: 0, notice: null };
      // ⚠️这里是两个不同的集合,别合成一个:
      //   allMarks —— 发号用。必须避开**所有**节点已占的号(含视频身上历史遗留的),否则会发重号。
      //   refMarks —— 算额度用。只数真会被送出去的那批:视频即便带着 markNumber 也进不了
      //               referenceImageUrls(上抛标记集时被滤掉),算进额度等于平白少给一个名额。
      const marked = (getNodes() as CanvasNode[])
        .map((node) => ({ mark: markNumberFrom(node.data?.metadata), isVideo: nodeAssetKind(node) === "video" }))
        .filter((item): item is { mark: number; isVideo: boolean } => !!item.mark);
      const allMarks = marked.map((item) => item.mark);
      const refMarkCount = marked.filter((item) => !item.isVideo).length;
      const plan = planReferenceIntake(items.length, refMarkCount);

      const size = { w: 280, h: 280 };
      const block = batchBlockSize(items.length, BATCH_CELL);
      const origin = findFreeRect(collisionBoxes(), viewportCenter(block.w, block.h), block);
      const spots = planBatchPositions(items.length, size, origin, BATCH_CELL);

      // 编号连续分配:每分配一个就把它并回"已占用"集合,否则 N 张会拿到同一个号
      const assigned = [...allMarks];
      const single = items.length === 1;
      const elements = items.map((item, index) => {
        const mark = index < plan.markCount ? nextMarkNumber(assigned) : null;
        if (mark) assigned.push(mark);
        const assetId = item.assetId;
        return {
          id: assetId ? assetNodeId(assetId) : nextId("image"),
          type: "image",
          label: item.label,
          x: Math.round(spots[index].x),
          y: Math.round(spots[index].y),
          width: size.w,
          height: size.h,
          thumbnail_url: item.url,
          ...(assetId ? { assetId } : {}),
          asset_ref: { type: "image", url: item.url, ...(assetId ? { asset_id: assetId } : {}) },
          metadata: {
            label: item.label,
            url: item.url,
            kind: "image",
            source: "chat-upload",
            ...(mark ? { markNumber: mark } : {}),
          },
        } as CanvasElement & Record<string, unknown>;
      });
      if (single) {
        addCanvasElement(elements[0], { select: true, center: true });
      } else {
        // 一次 commit:撤销一步撤全批,序列化只做一次(见 addCanvasElements 注释)
        addCanvasElements(elements);
        frameRegion(origin, block);
      }
      // 提示落在画布上,不回抛给对话面板走 setError:图是落在这儿的,而且"超了上限"是取舍交代,
      // 不是失败 —— 塞进红色报错框里会被当成上传出错。
      //
      // ⚠️这句话的边界必须写死,不能图省事说成无条件的"一起作参考":
      //   出图(Agent 档 + 图像直出档)现在确实全都送 —— 两档共用 buildReferenceUrlList;
      //   **出视频只用第 1 张** —— VideoDirectGenerate 与 agent 的 generate_video 都没有复数字段;
      //   电商套图走 productImageUrl + detailUrls 另一套口径,也不吃这个列表。
      // 这个提示是落图时弹的、拿不到 composer 档位,所以只能把差异写进文案本身。
      // 哪条链路以后变了,这句必须同步改 —— 界面承诺了代码不保证,是本仓最贵的一类缺陷。
      setCanvasNotice({
        kind: plan.notice ? "warn" : "info",
        text:
          plan.notice ??
          (single
            ? `已放入参考图「${items[0].label}」`
            : `已放入 ${items.length} 张参考图(出图时一起作参考;出视频只用第 1 张)`),
      });
      return { placed: items.length, markedCount: plan.markCount, notice: plan.notice };
    },
    [addCanvasElement, addCanvasElements, collisionBoxes, frameRegion, getNodes, viewportCenter]
  );

  useEffect(() => {
    onRegisterAddReferenceImages?.(addReferenceImages);
    return () => onRegisterAddReferenceImages?.(null);
  }, [onRegisterAddReferenceImages, addReferenceImages]);

  // 截图粘贴入布。挂 window 而不是挂容器:容器不可聚焦,React 的 onPaste 永远收不到。
  // 代价是要自己让开正在输入的地方 —— 在输入框里 Ctrl+V 贴的是文字,不该往画布上扔图。
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      const files = Array.from(event.clipboardData?.files ?? []).filter((file) => file.type.startsWith("image/"));
      if (!files.length) return;
      event.preventDefault();
      void importLocalFiles(files);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [importLocalFiles]);

  const placeChatElement = useCallback<ChatPlaceElement>(
    (element, opts) => {
      // 占位块原位落定:同 id 节点存在但还是 ghost(type=generating)时**不是**重复,而是成片到了。
      // 沿用 ghost 当前位置(用户拖过就以拖后为准)整体换成真元素——upsert 按 id 替换,位置不跳。
      const ghostNode = getNodes().find((node) => node.id === element.id && node.type === "generating");
      if (ghostNode && !pendingUpsertsRef.current.has(element.id)) {
        addCanvasElement(
          stripBatchTag({
            ...(element as CanvasElement & Record<string, unknown>),
            x: Math.round(ghostNode.position.x),
            y: Math.round(ghostNode.position.y),
          }),
          {}
        );
        if (!opts?.quiet) setCanvasNotice({ kind: "info", text: "成片已就位" });
        return;
      }
      const replaceNodeId =
        typeof (element.metadata as Record<string, unknown> | undefined)?.replaceVideoNodeId === "string"
          ? String((element.metadata as Record<string, unknown>).replaceVideoNodeId)
          : null;
      if (replaceNodeId) {
        if (getNodes().some((node) => node.id === replaceNodeId)) {
          addCanvasElement({ ...(element as CanvasElement & Record<string, unknown>), id: replaceNodeId }, {
            select: !opts?.quiet,
          });
          const previousTaskId = (element.metadata as Record<string, unknown> | undefined)?.replacePreviousVideoTaskId;
          if (typeof previousTaskId === "string" && previousTaskId) tombstoneVideoTaskPlacement(previousTaskId);
          if (!opts?.quiet) setCanvasNotice({ kind: "info", text: "修改后的视频已替换原节点" });
        }
        return;
      }
      // 已在画布(SSE 与收编竞态/双标签页重复触发):不重放不挪位——否则重算会把图拽走跳位。
      // pendingUpserts 也必须看:刚 commit 还没回流时 getNodes() 看不见它,收编与 SSE 同时
      // 处理同一个资产就会以**另一个 batch id** 再放一次(聊天方阵空一格、收编方阵多一个野的)。
      if (getNodes().some((node) => node.id === element.id) || pendingUpsertsRef.current.has(element.id)) return;
      const el = element as { type?: string; width?: number; height?: number; metadata?: Record<string, unknown> };
      const quiet = !!opts?.quiet;
      // 标记来源两条:服务端打在元素上(对话/套图,已过 readBatchTag 的闸),
      // 或调用方显式传(收编 sweep 自造,绕过那道闸,total 上界在此单独补)
      const opted = opts?.batch;
      const tag = opted ? (opted.total <= MAX_OPT_BATCH_TOTAL ? opted : null) : readBatchTag(element);

      let spot: Point;
      let framed: BatchReservation | null = null;
      // 三态:原点命中→按槽位落;第一次见这批→预留整块;见过但原点已被挤掉→退回单张(设计稿 §5)
      let reserved = tag ? batchOriginsRef.current.get(tag.id) : undefined;
      if (tag && !reserved && !seenBatchesRef.current.has(tag.id)) {
        // 整批只预留一次:第一个**到达**的元素定原点,后续元素按槽位偏移,不再重算空位。
        // 不按 index===0 判定:首张生成失败(或已被收编放过)时第一个到达的就是 index 1,
        // 那样整批会退化成单张落位;此处照样成阵,槽位 0 空着不前移(设计稿 §3.2)。
        // 格距按首个到达元素的真实卡尺寸定(服务端已按媒体比例落库):竖版套图卡真高 ~382-405,
        // 旧固定 320 方格装不下 → 第二行压第一行(客户 bug)。cellH 撑够真高,阵形才不上下相压。
        const { cell, cellH } = batchCellFor(el);
        const block = batchBlockSize(tag.total, cell, cellH);
        reserved = { origin: findFreeRect(collisionBoxes(), viewportCenter(block.w, block.h), block), block, placed: 0, cell, cellH };
        rememberBatchOrigin(tag.id, reserved);
        framed = reserved;
      }
      if (tag && reserved) {
        // 格距用首元素定的 cell/cellH(同比例套图=全批一致)。**不钳回预留块**:钳只能把卡
        // 往上/左拉进前一行(空位在下/右方),混合批里更高的迟到元素会被钳进上一行而制造堆叠
        // ——正是本车要消的病。宁可让极少见的迟到高卡溢出自己预留块(findFreeRect 给邻批留了
        // gap),也绝不制造批内自叠(对抗审查 P1)。
        const cell = reserved.cell ?? BATCH_CELL;
        const cellH = reserved.cellH ?? cell;
        const slot = batchSlot(tag.index, tag.total, cell, cellH);
        spot = { x: reserved.origin.x + slot.x, y: reserved.origin.y + slot.y };
      } else {
        // 无标记,或见过但原点已被挤掉的迟到元素:退回单张落位,不另开第二个方阵、不二次拽视口
        spot = freeSpot(Number(el.width) || 280, Number(el.height) || 280);
      }

      // 成批时不逐张选中、不逐张平移视口:视口只在整批开头框一次
      addCanvasElement(stripBatchTag({ ...element, x: Math.round(spot.x), y: Math.round(spot.y) }), {
        select: !quiet && !tag,
        center: !quiet && !tag,
      });
      // 落满即释放预留区:收编那两处是同步循环一次放完,循环跑完计数自然到 total、原点当场
      // 消失,不再留一块死区把后续上传/视频/资料入布推到老远;SSE 逐张到达的批次在末张释放。
      // 只删原点、**保留 seen**——迟到元素照旧走「见过 → 退回单张」,不会又开一块新方阵。
      // 部分失败的批次(7 张只成 5 张)计数到不了 total,那块矩形等 LRU 挤掉:没有干净的完成信号。
      if (tag && reserved) {
        reserved.placed += 1;
        if (reserved.placed >= tag.total) batchOriginsRef.current.delete(tag.id);
      }
      if (framed && !quiet) frameRegion(framed.origin, framed.block);
      if (quiet) return;
      // 成批只在整批开头弹一条,其余各张不弹(设计稿 §3.4)。文案必须**类别中性**:提示在第一个
      // 元素到达时弹,按最先落地那个猜类别的话,混合轮(2 图 + 1 视频)会播报成「3 段视频」。
      if (tag) {
        if (framed) setCanvasNotice({ kind: "info", text: `已开始生成 ${tag.total} 个产出,将陆续放入画布` });
        return;
      }
      const noticeKind = el.metadata?.kind === "video" ? "视频" : el.type === "text" ? "文字卡" : "图片";
      setCanvasNotice({ kind: "info", text: `${noticeKind}已加入画布` });
    },
    [addCanvasElement, collisionBoxes, freeSpot, frameRegion, getNodes, rememberBatchOrigin, viewportCenter]
  );

  useEffect(() => {
    onRegisterPlaceElement?.(placeChatElement);
    return () => onRegisterPlaceElement?.(null);
  }, [onRegisterPlaceElement, placeChatElement]);

  // 视频收编:对话内轮询有 SSE 预算(约 7 分钟),预算耗尽后成片由后台对账循环落库,
  // 但落画布只能由画布端完成——打开/回焦时把"已成但未落位"的接回来(刷新即愈);
  // 仍有在飞任务时保持 20s 复查直到全部终态。补放节点 id 由任务 id 确定性导出,
  // 双标签页/StrictMode 重复触发都按 id upsert 收敛,不会放出两份。
  const placeChatElementRef = useRef(placeChatElement);
  useEffect(() => {
    placeChatElementRef.current = placeChatElement;
  }, [placeChatElement]);

  // 占位块(ghost)同步:任务行状态的派生视图,整个生命周期只走 setNodes ——
  // 不 commit(不进撤销历史、不触发持久化写),flowToCanvas 的 type 过滤是第二道兜底。
  // 新增按 freeSpot 落位且碰撞盒就地累加(同轮多枚不重叠);已有的只改 data,位置不动
  // (用户拖过占位块,成片就落在拖后的位置);任务转终态/行消失即移除,僵尸不可能存在。
  // 尺寸 300×225 与 videoTaskToCanvasElement 的成片元素同款,morph 时原位无缝覆盖。
  const syncGhostNodes = useCallback(
    (ghosts: ReconcilableVideoTask[], failedGhosts: ReconcilableVideoTask[]) => {
      const wanted = new Map<string, GeneratingNodeData>();
      const describe = (task: ReconcilableVideoTask, state: GeneratingNodeData["ghostState"]): GeneratingNodeData => {
        const narration = isNarrationVendor(task.vendor || task.provider);
        // ETA 与失败文案都由纯函数定夺(有单测),这里只负责搬运 —— 组件层零测试是本仓常态,
        // 凡是"要判断"的东西留在这里就等于没人看着。
        const etaMin = ghostEtaMinutes(task);
        return {
          type: "generating",
          width: 300,
          height: 225,
          taskId: task.id,
          ghostState: state,
          narration,
          ...(etaMin ? { etaMin } : {}),
          ...(task.createdAt ? { createdAt: task.createdAt } : {}),
          ...(task.errorMessage ? { errorMessage: task.errorMessage } : {}),
          ...(state === "failed" ? { failedText: failedGhostText(task) } : {}),
        };
      };
      for (const task of ghosts) {
        wanted.set(videoTaskNodeId(task.id), describe(task, task.submittedToProvider ? "rendering" : "submitting"));
      }
      for (const task of failedGhosts) wanted.set(videoTaskNodeId(task.id), describe(task, "failed"));

      const live = getNodes() as CanvasNode[];
      const liveIds = new Set(live.map((node) => node.id));
      const boxes = collisionBoxes();
      const additions: CanvasNode[] = [];
      for (const [nodeId, data] of wanted) {
        // 同 id 已有节点(含真元素)或真元素正在 pendingUpserts 里 → 不新增占位
        if (liveIds.has(nodeId) || pendingUpsertsRef.current.has(nodeId)) continue;
        const spot = findFreeRect(boxes, viewportCenter(data.width, data.height), { w: data.width, h: data.height });
        boxes.push({ x: spot.x, y: spot.y, w: data.width, h: data.height });
        additions.push({
          id: nodeId,
          type: "generating",
          position: { x: Math.round(spot.x), y: Math.round(spot.y) },
          width: data.width,
          height: data.height,
          data,
        } as unknown as CanvasNode);
      }

      // updater 形式吃到最新数组:place 循环刚 morph 掉的 ghost 在 prev 里已是真元素,
      // 移除谓词只认 type==="generating",绝不会误删刚落定的成片。
      setNodes((prev) => {
        let changed = false;
        let next = prev.map((node) => {
          if (node.type !== "generating") return node;
          const data = wanted.get(node.id);
          if (!data) return node;
          const before = node.data as unknown as GeneratingNodeData;
          // ⚠️比对清单漏一个字段 = 那个字段永远停在第一次的值。failedText 尤其容易漏:
          // 账本结论可能比失败状态**晚一轮**才到(退款与判死不同事务),漏了它红牌就一直停在
          // 「生成失败」不再升级成「已退回 N 积分」,直到用户刷新。
          if (
            before.ghostState === data.ghostState &&
            before.etaMin === data.etaMin &&
            before.errorMessage === data.errorMessage &&
            before.narration === data.narration &&
            before.failedText === data.failedText
          ) {
            return node;
          }
          changed = true;
          return { ...node, data: { ...node.data, ...data } } as unknown as CanvasNode;
        });
        const stale = new Set(prev.filter((node) => node.type === "generating" && !wanted.has(node.id)).map((node) => node.id));
        if (stale.size) {
          changed = true;
          next = next.filter((node) => !stale.has(node.id));
        }
        const fresh = additions.filter((ghost) => !next.some((node) => node.id === ghost.id));
        if (fresh.length) {
          changed = true;
          next = [...next, ...fresh];
        }
        return changed ? next : prev;
      });
    },
    [collisionBoxes, getNodes, setNodes, viewportCenter]
  );
  const syncGhostNodesRef = useRef(syncGhostNodes);
  useEffect(() => {
    syncGhostNodesRef.current = syncGhostNodes;
  }, [syncGhostNodes]);

  useEffect(() => {
    let disposed = false;
    let sweeping = false;
    let rerunAfterSweep = false; // sweep 进行中收到的触发不丢弃:收尾后立刻补扫(新提交的任务可能不在本轮回包里)
    let timer: number | null = null;
    let knownInflight: boolean | null = null; // 上一成功轮的在飞口径;null=从未成功
    let failStreak = 0; // 连续失败轮数,401/403 直接置顶熔断
    const sweep = async () => {
      if (disposed) return;
      if (sweeping) {
        rerunAfterSweep = true;
        return;
      }
      sweeping = true;
      if (timer) {
        window.clearTimeout(timer);
        timer = null;
      }
      try {
        const res = await authFetch(`/api/video/tasks?canvasId=${encodeURIComponent(canvasId)}`, { cache: "no-store" });
        if (!res.ok) {
          // 401/403=登录态/属主已终结,重试必然同码,直接熔断;其余非 2xx 计连败
          failStreak = res.status === 401 || res.status === 403 ? RECONCILE_FAIL_LIMIT : failStreak + 1;
          return;
        }
        if (disposed) return;
        const payload = (await res.json()) as { tasks?: ReconcilableVideoTask[] };
        const tasks = Array.isArray(payload.tasks) ? payload.tasks : [];
        const live = getNodes() as CanvasNode[];
        // ⚠️占位块与成片共用同一个节点 id(videotask-<id>):把占位块的 id 喂进 nodeIds,
        // planner 会把刚成片的任务当「已补放」跳过——成片永远落不下、占位块被移除、轮询停机
        // (审查抓到的 P0)。真元素 id 才是去重口径;同 id 撞上占位块由 morph 分支原位替换。
        const ghostIds = new Set(live.filter((node) => node.type === "generating").map((node) => node.id));
        const videoUrlByNodeId = new Map(
          live
            .filter((node) => nodeAssetKind(node) === "video")
            .map((node) => [node.id, nodeAssetUrl(node) || ""] as const)
        );
        const plan = planVideoReconcile(tasks, {
          nodeIds: live.filter((node) => node.type !== "generating").map((node) => node.id),
          videoUrls: live.filter((node) => nodeAssetKind(node) === "video").map((node) => nodeAssetUrl(node) || ""),
          videoUrlByNodeId,
        });
        knownInflight = plan.hasInflight;
        if (disposed) return;
        // 一次捞回多支:成阵落位,不排成阶梯。id 用单调序号,不用会撞的 Date.now()。
        // 有占位块的走 morph(原位替换),不参与成阵计数——否则方阵永远填不满,预留死区等 LRU
        const freshPlace = plan.place.filter((task) => !ghostIds.has(videoTaskNodeId(task.id)));
        const freshIndex = new Map(freshPlace.map((task, index) => [task.id, index]));
        const videoBatchId = freshPlace.length >= 2 ? `reclaim-video-${canvasId}-${nextBatchSeq()}` : "";
        for (const task of plan.place) {
          const element = videoTaskToCanvasElement(task) as CanvasElement & Record<string, unknown>;
          const batchIndex = freshIndex.get(task.id);
          // quiet:收编是后台补救,不抢用户选中/不平移视口/不逐条弹通知
          placeChatElementRef.current(element, {
            quiet: true,
            ...(videoBatchId && batchIndex !== undefined
              ? { batch: { id: videoBatchId, index: batchIndex, total: freshPlace.length } }
              : {}),
          });
          // 落位标记尽力而为:失败也不重复补放(节点已在画布,下次收编按 id 去重)
          void authFetch(`/api/video/tasks/${task.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ canvasNodeId: String(element.id) }),
          }).catch(() => {});
        }
        if (plan.place.length) setCanvasNotice({ kind: "info", text: `已接回 ${plan.place.length} 段完成的视频` });
        // 占位块同步放在补放之后:刚 morph 的任务已出 ghost 集,移除谓词只认 generating 类型
        syncGhostNodesRef.current(plan.ghosts, plan.failedGhosts);
        failStreak = 0;
      } catch {
        // 网络波动:计入连败,在飞口径不刷新
        failStreak += 1;
      } finally {
        sweeping = false;
        if (!disposed && rerunAfterSweep) {
          // 补扫走完整入口(自带 finally 续期判定),本轮不再另排 20s 定时器
          rerunAfterSweep = false;
          void sweep();
        } else if (!disposed && shouldContinueReconcile({ knownInflight, failStreak })) {
          // 一次失败不掐死轮询;是否续期只看画布状态与连败预算(契约见 reconcile-loop)
          timer = window.setTimeout(() => void sweep(), 20_000);
        }
      }
    };
    void sweep();
    const onFocus = () => void sweep();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void sweep();
    };
    // 对话回合刚结束(可能刚提交了口播/视频任务):立即扫一轮,占位块秒级出现而不是等 20s/回焦
    const onNudge = () => {
      failStreak = 0; // 用户侧新动作 = 新授权,熔断预算重置(与图片收编的断流事件同规矩)
      void sweep();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("moyag:video-reconcile", onNudge);
    return () => {
      disposed = true;
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("moyag:video-reconcile", onNudge);
    };
  }, [canvasId, getNodes]);

  // 图片收编:对话生成图落画布的唯一通道是 SSE event:asset,断流(公网抖动/部署重启)后
  // 服务端照常把整批图生完落库,但没人再放上画布——打开/回焦时把「已成但未确认落位」的
  // 接回来(刷新即愈)。对话面板检测到流断会派 moyag:canvas-reconcile:进入 15 分钟宽限期
  // 20s 复查,服务端还在继续生成的批次逐张自动回到画布,用户不用刷新也不用重跑。
  // 节点 id 确定性派生(asset-<id>),双标签页/StrictMode 重复触发按 id upsert 收敛。
  useEffect(() => {
    let disposed = false;
    let sweeping = false;
    let timer: number | null = null;
    let graceUntil = 0;
    let knownInflight: boolean | null = null; // 上一成功轮的在飞口径;null=从未成功
    let failStreak = 0; // 连续失败轮数,401/403 直接置顶熔断
    const sweep = async () => {
      if (disposed || sweeping) return;
      sweeping = true;
      if (timer) {
        window.clearTimeout(timer);
        timer = null;
      }
      try {
        const res = await authFetch(`/api/assets?canvasId=${encodeURIComponent(canvasId)}`, { cache: "no-store" });
        if (!res.ok) {
          // 401/403=登录态/属主已终结,重试必然同码,直接熔断;其余非 2xx 计连败
          failStreak = res.status === 401 || res.status === 403 ? RECONCILE_FAIL_LIMIT : failStreak + 1;
          return;
        }
        if (disposed) return;
        const payload = (await res.json()) as { assets?: ReconcilableAsset[] };
        const assets = Array.isArray(payload.assets) ? payload.assets : [];
        const live = getNodes() as CanvasNode[];
        const plan = planImageReconcile(assets, {
          nodeIds: live.map((node) => node.id),
          imageUrls: live.map((node) => nodeAssetUrl(node) || ""),
          emptyCanvas: live.length === 0,
        });
        knownInflight = plan.hasInflight;
        if (disposed) return;
        const imageBatchId = plan.place.length >= 2 ? `reclaim-image-${canvasId}-${nextBatchSeq()}` : "";
        for (const [index, item] of plan.place.entries()) {
          // 落位确认(PATCH 打标)由 addCanvasElement 的统一收口发出,这里不重复;
          // quiet:收编是后台补救,不抢用户选中/不平移视口/不逐张弹通知
          placeChatElementRef.current(generatedAssetToCanvasElement(item) as CanvasElement & Record<string, unknown>, {
            quiet: true,
            ...(imageBatchId ? { batch: { id: imageBatchId, index, total: plan.place.length } } : {}),
          });
        }
        if (plan.place.length) setCanvasNotice({ kind: "info", text: `已接回 ${plan.place.length} 张已完成的图片` });
        for (const item of plan.mark) {
          // 已在画布但标记缺失(置入时确认丢失的兜底):只补标记,之后用户删掉不复活
          void authFetch(`/api/assets/${item.id}/placement`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ canvasNodeId: assetNodeId(item.id) }),
          }).catch(() => {});
        }
        failStreak = 0;
      } catch {
        // 网络波动:计入连败,在飞口径不刷新
        failStreak += 1;
      } finally {
        sweeping = false;
        // 一次失败不掐死轮询;是否续期只看画布状态、宽限期与连败预算(契约见 reconcile-loop)
        if (!disposed && shouldContinueReconcile({ knownInflight, failStreak, graceUntil })) {
          timer = window.setTimeout(() => void sweep(), 20_000);
        }
      }
    };
    void sweep();
    const onFocus = () => void sweep();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void sweep();
    };
    // 流断后服务端还会继续生成几分钟(agent SSE 预算 600s 封顶):宽限期取 15min
    // 留出余量,预算末端才完成的尾图不会漏在宽限期外
    const onReconcileRequest = () => {
      graceUntil = Date.now() + 15 * 60_000;
      failStreak = 0; // 新的断流补救授权,熔断预算重置
      void sweep();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("moyag:canvas-reconcile", onReconcileRequest);
    return () => {
      disposed = true;
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("moyag:canvas-reconcile", onReconcileRequest);
    };
  }, [canvasId, getNodes]);

  const listCanvasImages = useCallback<ListCanvasImages>(() => {
    return getNodes()
      .flatMap((node) => {
        const kind = mentionAssetKindFromData(node.data);
        if (!kind) return [];
        const meta = (node.data?.metadata || {}) as Record<string, unknown>;
        return [{
          id: node.id,
          label: String(node.data?.label || node.id),
          url: nodeAssetUrl(node) || "",
          kind,
          posterUrl: normalizeRemoteMediaUrl(typeof meta.posterUrl === "string" ? meta.posterUrl : undefined),
          mark: markNumberFrom(node.data?.metadata),
        }];
      })
      .filter((item) => item.url.startsWith("http") || item.url.startsWith("/") || item.url.startsWith("data:"));
  }, [getNodes]);

  useEffect(() => {
    onRegisterListImages?.(listCanvasImages);
    return () => onRegisterListImages?.(null);
  }, [listCanvasImages, onRegisterListImages]);

  // 对话面板芯片的反向联动:面板点 X → 移除画布上的编号徽标
  const setImageMark = useCallback<SetImageMark>(
    (nodeId, mark) => {
      updateNodeMeta(nodeId, { markNumber: mark });
    },
    [updateNodeMeta]
  );

  useEffect(() => {
    onRegisterSetImageMark?.(setImageMark);
    return () => onRegisterSetImageMark?.(null);
  }, [onRegisterSetImageMark, setImageMark]);

  // 标记集上抛(对话面板芯片数据源):nodes 每次变化重算,内容没变不打扰父级
  const lastMarksJsonRef = useRef("[]");
  useEffect(() => {
    if (!onMarksChange) return;
    const marked: MarkedCanvasImage[] = [];
    for (const node of nodes) {
      const mark = markNumberFrom(node.data?.metadata);
      if (!mark) continue;
      if (nodeAssetKind(node) === "video") continue;
      const url = nodeAssetUrl(node);
      if (!url) continue;
      marked.push({ id: node.id, mark, label: String(node.data?.label || node.id), url });
    }
    marked.sort((a, b) => a.mark - b.mark);
    const json = JSON.stringify(marked);
    if (json === lastMarksJsonRef.current) return;
    lastMarksJsonRef.current = json;
    onMarksChange(marked);
  }, [nodes, onMarksChange]);

  const handleTool = useCallback(
    (action: string) => {
      if (action === "select") {
        setPendingTool(null);
        setToolMode("select");
        return;
      }
      if (action === "move") {
        setPendingTool(null);
        setToolMode("move");
        return;
      }
      if (action === "upload-image") {
        setPendingTool(null);
        openImport("image/*");
        return;
      }
      if (action === "upload-video") {
        setPendingTool(null);
        openImport("video/*");
        return;
      }
      if (FRAME_PRESETS[action]) {
        setPendingTool(null);
        dropPresetFrame(action);
        return;
      }
      if (action === "ai-image") {
        setPendingTool(null);
        if (genBusy) {
          setCanvasNotice({ kind: "info", text: "图片生成中，请稍候" });
          return;
        }
        setFontComposerOpen(false);
        setVideoComposerOpen(false);
        setGenComposerOpen(true);
        return;
      }
      if (action === "ai-video") {
        setPendingTool(null);
        if (videoBusy) {
          setCanvasNotice({ kind: "info", text: "视频生成中,请稍候(完成会自动加入画布)" });
          return;
        }
        setGenComposerOpen(false);
        setFontComposerOpen(false);
        setVideoComposerOpen(true);
        return;
      }
      if (action === "ai-text") {
        setPendingTool(null);
        if (genBusy) {
          setCanvasNotice({ kind: "info", text: "图片生成中，请稍候" });
          return;
        }
        setGenComposerOpen(false);
        setVideoComposerOpen(false);
        setFontComposerOpen(true);
        return;
      }
      if (action === "mark" || action === "pen" || action === "text" || action === "frame" || action.startsWith("shape-")) {
        setPendingTool(action);
        if (action === "mark") {
          setCanvasNotice({ kind: "info", text: "点击图片打编号标记(再点取消);点空白处放文字批注" });
        }
      }
    },
    [dropPresetFrame, genBusy, openImport, videoBusy]
  );

  // 标记工具点在图片上:打/取消编号标记(Lovart 对齐),编号进 metadata.markNumber 随画布持久化
  const onNodeClick = useCallback(
    (_event: ReactMouseEvent, node: CanvasNode) => {
      if (pendingTool !== "mark") return;
      if (nodeAssetKind(node) === "video") {
        setCanvasNotice({ kind: "info", text: "视频不能作参考图,标记请点图片" });
        return;
      }
      const url = nodeAssetUrl(node);
      if (!url) return; // 非图片节点(画板/文字/图形)不吃标记,落回原选中行为
      const current = markNumberFrom(node.data?.metadata);
      // 发号集合与额度集合分开,与 addReferenceImages 同源:视频身上的历史标记要避开(防重号),
      // 但不占参考图额度(上抛标记集时被滤掉,根本送不出去)。
      const marked = (getNodes() as CanvasNode[])
        .map((item) => ({ mark: markNumberFrom(item.data?.metadata), isVideo: nodeAssetKind(item) === "video" }))
        .filter((item): item is { mark: number; isVideo: boolean } => !!item.mark);
      const outcome = planMarkToggle(
        current,
        marked.map((item) => item.mark),
        marked.filter((item) => !item.isVideo).length
      );
      if (outcome.kind === "refused") {
        // 拒绝而不是照打:照打的话界面 7 个徽标、服务端 collectReferenceUrls 只送前 6 张,
        // 少的那张没有任何交代 —— 本仓明令禁止的静默截断。
        setCanvasNotice({
          kind: "warn",
          text: `一次最多带 ${outcome.cap} 张参考图,已经满了;想换哪张,先点掉一个已有标记再标这张`,
        });
        return;
      }
      const next = outcome.kind === "marked" ? outcome.mark : null;
      updateNodeMeta(node.id, { markNumber: next });
      setCanvasNotice(
        next
          ? { kind: "info", text: `已标记 ${next} 号,右侧对话框可直接引用「标记${next}」` }
          : { kind: "info", text: "已移除该图片的标记" }
      );
    },
    [getNodes, pendingTool, updateNodeMeta]
  );

  // 双击图片 → 放大预览。视频有自带控件不做;标记模式让位给标记逻辑。
  const onNodeDoubleClick = useCallback(
    (_event: ReactMouseEvent, node: CanvasNode) => {
      if (pendingTool === "mark") return;
      if (nodeAssetKind(node) === "video") return;
      const url = nodeAssetUrl(node);
      if (url) setPreviewUrl(url);
    },
    [pendingTool]
  );

  const onPaneClick = useCallback(
    (event: ReactMouseEvent) => {
      if (pendingTool !== "mark") return;
      const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const label = "批注";
      addCanvasElement(
        {
          id: nextId("mark"),
          type: "mark",
          label,
          x: pos.x,
          y: pos.y,
          width: 160,
          height: 32,
          metadata: { label },
        } as CanvasElement & Record<string, unknown>,
        { select: true }
      );
    },
    [addCanvasElement, pendingTool, screenToFlowPosition]
  );

  const onDragCreateComplete = useCallback(
    (start: { x: number; y: number }, end: { x: number; y: number }, dragged: boolean) => {
      const tool = pendingTool;
      if (!tool) return;
      const x = Math.min(start.x, end.x);
      const y = Math.min(start.y, end.y);
      const width = Math.round(Math.abs(end.x - start.x));
      const height = Math.round(Math.abs(end.y - start.y));
      const id = nextId(tool.replace(/[^a-z0-9]/gi, "_"));

      if (tool === "text") {
        addCanvasElement(
          {
            id,
            type: "text",
            label: "",
            content: "",
            x: dragged ? x : start.x,
            y: dragged ? y : start.y,
            width: dragged ? Math.max(48, width) : 120,
            height: dragged ? Math.max(28, height) : 40,
            metadata: { fontSize: 18, label: "" },
          } as CanvasElement & Record<string, unknown>,
          { select: true, focus: true }
        );
        setPendingTool(null);
        return;
      }

      if (tool === "frame") {
        const label = "画板";
        addCanvasElement(
          {
            id,
            type: "frame",
            label,
            x: dragged ? x : start.x,
            y: dragged ? y : start.y,
            width: dragged ? Math.max(120, width) : 400,
            height: dragged ? Math.max(90, height) : 300,
            metadata: { label },
          } as CanvasElement & Record<string, unknown>,
          { select: true }
        );
        return;
      }

      const shape = SHAPE_MAP[tool] || "rect";
      const isLine = shape === "line" || shape === "arrow";
      const metadata: Record<string, unknown> = { shape };
      if (isLine && dragged) metadata.endCorner = (end.y - start.y >= 0 ? "b" : "t") + (end.x - start.x >= 0 ? "r" : "l");
      addCanvasElement(
        {
          id,
          type: "shape",
          label: "",
          x: dragged ? x : start.x,
          y: dragged ? y : start.y,
          width: dragged ? Math.max(12, width) : 160,
          height: dragged ? Math.max(12, height) : isLine ? 100 : 120,
          metadata,
        } as CanvasElement & Record<string, unknown>,
        { select: true }
      );
    },
    [addCanvasElement, pendingTool]
  );

  const onFreedrawComplete = useCallback(
    (flowPoints: Array<{ x: number; y: number }>, color: string, baseSize: number) => {
      if (flowPoints.length < 2) return;
      const xs = flowPoints.map((point) => point.x);
      const ys = flowPoints.map((point) => point.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      const maxX = Math.max(...xs);
      const maxY = Math.max(...ys);
      const pad = baseSize * 2;
      const relative = flowPoints.map((point) => [point.x - minX + pad, point.y - minY + pad]);
      const path = getSvgPathFromStroke(getStroke(relative, strokeOptions(baseSize)));
      addCanvasElement(
        {
          id: nextId("freedraw"),
          type: "freedraw",
          label: "",
          x: minX - pad,
          y: minY - pad,
          width: maxX - minX + pad * 2,
          height: maxY - minY + pad * 2,
          metadata: { path, color },
        } as CanvasElement & Record<string, unknown>,
        { select: true }
      );
    },
    [addCanvasElement]
  );

  // 关页/切视图时把未落库的改动用 keepalive 直发,绕过防抖,最后的拖动不丢。
  // 快照现读 store(拖拽进行中的位置也带上);store 已随 Provider 卸载时退回上次 commit 的快照。
  useEffect(() => {
    const flush = () => {
      if (!dirtyRef.current) return;
      let snap = latestRef.current;
      let viewport = snap.viewport;
      try {
        snap = toSnapshot(getNodes(), getEdges());
        const vp = getViewport();
        viewport = { x: vp.x, y: vp.y, scale: vp.zoom };
      } catch {
        // Provider 已卸载,退回缓存快照
      }
      void authFetch(`/api/canvas/${canvasId}/state`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...snap,
          viewport,
          ...(getRevision() ? { revision: getRevision() } : {}),
        }),
        keepalive: true,
      }).catch(() => {});
    };
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("beforeunload", flush);
      flush();
    };
  }, [canvasId, getNodes, getEdges, getViewport, getRevision]);

  // 画布级快捷键:Undo/Redo 任何时候放行;编辑输入框时其余画布键不拦截。
  useEffect(() => {
    const isEditing = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      if (!el) return false;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable) return true;
      // Radix/shadcn 的弹层(下拉/菜单/对话框)聚焦的是 role 元素,不是 input;开着弹层时别抢 Delete
      return !!el.closest?.('[role="dialog"],[role="listbox"],[role="menu"],[role="combobox"]');
    };
    const onKey = (e: KeyboardEvent) => {
      // 预览弹窗打开时吞掉画布快捷键(别让 Delete 删掉背后选中的图);Esc 关闭预览
      if (previewUrl) {
        if (e.key === "Escape") setPreviewUrl(null);
        return;
      }
      const meta = e.metaKey || e.ctrlKey;
      if (meta && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (meta && (e.key === "y" || e.key === "Y")) {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (meta && e.code === "BracketRight") {
        if (isEditing(e.target)) return;
        e.preventDefault();
        applyLayerOp(e.shiftKey ? "front" : "forward");
        return;
      }
      if (meta && e.code === "BracketLeft") {
        if (isEditing(e.target)) return;
        e.preventDefault();
        applyLayerOp(e.shiftKey ? "back" : "backward");
        return;
      }
      if (meta && (e.key === "c" || e.key === "C")) {
        if (isEditing(e.target)) return;
        copySelection();
        return;
      }
      if (meta && (e.key === "v" || e.key === "V")) {
        if (isEditing(e.target)) return;
        e.preventDefault();
        pasteClipboard();
        return;
      }
      if (meta && (e.key === "d" || e.key === "D")) {
        if (isEditing(e.target)) return;
        e.preventDefault();
        duplicateSelection();
        return;
      }
      if (meta || isEditing(e.target)) return;
      if (e.key === "Escape") {
        setPendingTool(null);
        clearSelection();
        return;
      }
      if (e.key === "v" || e.key === "V") {
        setPendingTool(null);
        setToolMode("select");
        return;
      }
      if (e.key === "h" || e.key === "H") {
        setPendingTool(null);
        setToolMode("move");
        return;
      }
      if (e.shiftKey && e.code === "Digit1") {
        e.preventDefault();
        void fitCanvas();
        return;
      }
      if (e.shiftKey && e.code === "Digit2") {
        e.preventDefault();
        const sel = getNodes().filter((n) => n.selected);
        if (sel.length) fitView({ ...canvasFitOptions(paneHeight), nodes: sel.map((n) => ({ id: n.id })) });
        return;
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        void deleteSelected();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleUndo, handleRedo, applyLayerOp, deleteSelected, clearSelection, fitView, fitCanvas, paneHeight, copySelection, pasteClipboard, duplicateSelection, getNodes, previewUrl]);

  // 画板「适应内容」:FrameNode 标题按钮派 moyag:fit-frame → 按子节点包围盒 shrink-wrap(补偿子坐标视觉不动)→ commit。
  useEffect(() => {
    const handler = (e: Event) => {
      const frameId = (e as CustomEvent).detail?.frameId;
      if (!frameId) return;
      const all = getNodes();
      const boxes: NestBox[] = all.map((n) => ({
        id: n.id,
        type: String(n.type ?? ""),
        parentId: n.parentId,
        position: n.position,
        width: Number((n.data as { width?: number })?.width ?? n.width ?? 0),
        height: Number((n.data as { height?: number })?.height ?? n.height ?? 0),
      }));
      const fit = fitFrameToChildren(String(frameId), boxes);
      if (!fit) {
        setCanvasNotice({ kind: "info", text: "空画板:先往画板里放点东西再适应内容" });
        return;
      }
      const next = all.map((n) => {
        if (n.id === frameId) return { ...n, position: fit.position, width: fit.width, height: fit.height, data: { ...n.data, width: fit.width, height: fit.height } };
        const cu = fit.children.find((c) => c.id === n.id);
        return cu ? { ...n, position: cu.position } : n;
      });
      commit({ nodes: next });
    };
    window.addEventListener("moyag:fit-frame", handler as EventListener);
    return () => window.removeEventListener("moyag:fit-frame", handler as EventListener);
  }, [getNodes, commit]);

  useEffect(() => {
    const handler = (e: Event) => {
      const { edgeId, label } = (e as CustomEvent).detail ?? {};
      if (!edgeId) return;
      const nextEdges = getEdges().map((edge) =>
        edge.id === edgeId ? { ...edge, label, data: { ...edge.data, label } } : edge
      );
      commit({ edges: nextEdges });
    };
    window.addEventListener("moyag:edge-label-commit", handler as EventListener);
    return () => window.removeEventListener("moyag:edge-label-commit", handler as EventListener);
  }, [getEdges, commit]);

  // 二次编辑:✎ → 弹窗输入修改指令 → 以原图为参考图生成新图 + 连「修改」关系线
  useEffect(() => {
    const handler = (e: Event) => {
      const nodeId = (e as CustomEvent).detail?.nodeId;
      if (!nodeId) return;
      setReeditText("");
      setReeditNodeId(String(nodeId));
    };
    window.addEventListener("moyag:reedit", handler as EventListener);
    return () => window.removeEventListener("moyag:reedit", handler as EventListener);
  }, []);

  const reEdit = useCallback(
    async (nodeId: string, instruction: string) => {
      const node = getNodes().find((n) => n.id === nodeId);
      if (!node || !instruction.trim()) return;

      // 视频二次修改:不做 img2img,而是按「原描述 + 新指令」重新生成一段新视频,连「修改」关系线。
      // 原描述/时长/出片分辨率取自节点 metadata(新视频落全);老视频缺这些字段时按显示宽高比推断。
      if (nodeAssetKind(node) === "video") {
        if (videoBusyRef.current) {
          setCanvasNotice({ kind: "warn", text: "正在生成视频,请稍候再试" });
          return;
        }
        const meta = (node.data?.metadata || {}) as Record<string, unknown>;
        // 口播视频不进这条路:这里的"重新生成"是把「原描述+修改要求」喂给通用 t2v 模型,
        // 而口播节点的 metadata.prompt 是口播稿——沿这条路走会烧 60 积分渲染出一段
        // 没有用户音色、没有口型、没有本人脸的无关视频(产品审查实锤:说"不像我"的用户
        // 点的恰恰是这颗铅笔)。指回口播流程,别静默吞掉点击。
        if (
          meta.source === "canvas-agent-narration" ||
          // 与 NARRATION_VENDORS(narration/engine.ts)同步维护;客户端用字面量,避免把
          // 读 env 的 provider 代码卷进浏览器包。reaper 补交付的节点只带 provider 不带 source。
          ["bailian-liveportrait", "kling-avatar"].includes(String(meta.provider))
        ) {
          setCanvasNotice({
            kind: "warn",
            text: "口播视频不能在这里改词重做(会丢掉你的音色和口型)。请在聊天里重新选「口播:你的声音」,改好稿子再出一支",
          });
          return;
        }
        const origPrompt = typeof meta.prompt === "string" ? meta.prompt.trim() : "";
        const dispW = Number(node.data?.width ?? node.width ?? 480);
        const dispH = Number(node.data?.height ?? node.height ?? 270);
        const landscape = dispW >= dispH;
        const outputWidth = Number(meta.outWidth) || (landscape ? 1280 : 720);
        const outputHeight = Number(meta.outHeight) || (landscape ? 720 : 1280);
        const duration = Number(meta.duration) || 5;
        const abs = absolutePosition(node, getNodes());
        const combined = origPrompt ? `${origPrompt}\n\n修改要求:${instruction.trim()}` : instruction.trim();
        // 出片配方回填:参考生视频节点带 videoModel+referenceImageUrls,二次修改必须原样带上,
        // 否则静默降级成默认 Seedance t2v(换通道换模型丢参考图,60 积分买一支无关片)
        const origModel = typeof meta.videoModel === "string" && meta.videoModel ? meta.videoModel : undefined;
        const previousTaskId = typeof meta.videoTaskId === "string" && meta.videoTaskId ? meta.videoTaskId : undefined;
        const origRef = typeof meta.referenceImageUrl === "string" && meta.referenceImageUrl
          ? meta.referenceImageUrl
          : undefined;
        const origRefs = Array.isArray(meta.referenceImageUrls)
          ? (meta.referenceImageUrls as unknown[]).filter((u): u is string => typeof u === "string" && !!u)
          : undefined;
        setReeditLoading(nodeId, true);
        try {
          await runVideoGeneration(
            {
              prompt: combined, duration, ratio: landscape ? "16:9" : "9:16", outputWidth, outputHeight, width: dispW, height: dispH,
              ...(origModel ? { videoModel: origModel } : {}),
              ...(origRefs?.length ? { referenceImageUrls: origRefs } : {}),
              ...(!origRefs?.length && origRef ? { referenceImageUrl: origRef } : {}),
            },
            {
              sourceNodeId: nodeId,
              position: { x: Math.round(abs.x), y: Math.round(abs.y) },
              replace: true,
              ...(previousTaskId ? { previousTaskId } : {}),
            }
          );
        } finally {
          setReeditLoading(nodeId, false);
        }
        return;
      }

      if (genBusyRef.current) {
        setCanvasNotice({ kind: "warn", text: "画布正在生成其他图片,请稍候再试" });
        return;
      }
      const url = nodeAssetUrl(node);
      if (!url) {
        setCanvasNotice({ kind: "warn", text: "这张图没有可用的源地址" });
        return;
      }
      const replaceAssetId = assetIdFromNodeData(node);

      genBusyRef.current = true;
      setReeditBusy(true);
      setReeditLoading(nodeId, true);
      setCanvasNotice({ kind: "info", text: "正在修改当前图片…" });

      const nodeW = Number(node.data?.width ?? node.width ?? 280);
      const nodeH = Number(node.data?.height ?? node.height ?? 280);
      const abs = absolutePosition(node, getNodes());
      const sourceModel = typeof (node.data?.metadata as Record<string, unknown> | undefined)?.modelId === "string"
        ? String((node.data?.metadata as Record<string, unknown>).modelId)
        : undefined;

      try {
        const response = await authFetch(`/api/canvas/${canvasId}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: instruction,
            provider: "dataeyes",
            referenceImageUrl: url,
            width: nodeW,
            height: nodeH,
            outputWidth: 1024,
            outputHeight: 1024,
            x: Math.round(abs.x),
            y: Math.round(abs.y),
            ...(sourceModel ? { model: sourceModel } : {}),
            ...(replaceAssetId ? { replaceAssetId } : {}),
          }),
        });
        const data = (await response.json().catch(() => ({}))) as { error?: string; element?: CanvasElement };
        if (!response.ok || !data.element) throw new Error(data.error || "图片生成失败");

        const received = data.element as CanvasElement & Record<string, unknown>;
        const el = await replaceGeneratedImageElement(nodeId, replaceAssetId, received);
        const currentNodes = getNodes();
        if (!currentNodes.some((n) => n.id === nodeId)) {
          const orphanAssetId = typeof el.assetId === "string" && el.assetId ? el.assetId : null;
          if (orphanAssetId) tombstoneAssetPlacement(orphanAssetId);
          setCanvasNotice({ kind: "warn", text: "原图已在生成期间删除，修改结果未放回画布" });
          return;
        }
        const nextNodes = (upsertFlowCanvasNode(currentNodes, el) as CanvasNode[]).map((n) => ({
          ...n,
          selected: n.id === nodeId,
        }));
        commit({ nodes: nextNodes, edges: getEdges() });
        confirmAssetPlacement(el);
        setCanvasNotice({ kind: "info", text: "已替换当前图片" });
      } catch (error) {
        setCanvasNotice({ kind: "warn", text: error instanceof Error ? error.message : "图片生成失败" });
      } finally {
        setReeditLoading(nodeId, false);
        genBusyRef.current = false;
        setReeditBusy(false);
      }
    },
    [canvasId, commit, getEdges, getNodes, runVideoGeneration, setReeditLoading]
  );

  const confirmReedit = () => {
    const id = reeditNodeId;
    const text = reeditText.trim();
    if (!id || !text) return;
    setReeditNodeId(null);
    void reEdit(id, text);
  };

  const selectedId = selectedActionNode?.id ?? null;
  const liveSelected = useMemo(
    () => (selectedId ? nodes.find((node) => node.id === selectedId) ?? null : null),
    [nodes, selectedId]
  );
  const selectedNodes = useMemo(
    () => nodes.filter((node) => node.selected && node.type !== "generator" && node.type !== "generating"),
    [nodes]
  );
  const selectionGroupOutline = useMemo(() => {
    if (selectedNodes.length < 2) return null;
    const bounds = unionSelectionBounds(
      selectedNodes.map((node) => {
        const position = absolutePosition(node, nodes);
        const size = canvasNodeSize(node);
        return {
          id: node.id,
          x: position.x,
          y: position.y,
          width: size.width || 0,
          height: size.height || 0,
        };
      })
    );
    if (!bounds) return null;
    const padding = 6;
    return {
      left: Math.round(tx + bounds.x * zoom - padding),
      top: Math.round(ty + bounds.y * zoom - padding),
      width: Math.round(bounds.width * zoom + padding * 2),
      height: Math.round(bounds.height * zoom + padding * 2),
    };
  }, [nodes, selectedNodes, tx, ty, zoom]);
  const showPenPanel = pendingTool === "pen";
  const selectedPanelKind: PropertyPanelKind | null =
    !showPenPanel && liveSelected && NODE_PANEL_KINDS.has(String(liveSelected.type))
      ? (String(liveSelected.type) as PropertyPanelKind)
      : null;
  const propertyPanelValues = useMemo(() => {
    if (showPenPanel) return { color: penColor, size: penSize };
    return liveSelected ? ({ ...((liveSelected.data.metadata || {}) as Record<string, unknown>) } as Record<string, unknown>) : {};
  }, [liveSelected, penColor, penSize, showPenPanel]);
  const handlePropertyPanelChange = useCallback(
    (patch: Record<string, unknown>) => {
      if (showPenPanel) {
        if (typeof patch.color === "string") setPenColor(patch.color);
        if (patch.size !== undefined && Number.isFinite(Number(patch.size))) setPenSize(Number(patch.size));
        return;
      }
      if (liveSelected) updateNodeMeta(liveSelected.id, patch);
    },
    [liveSelected, showPenPanel, updateNodeMeta]
  );

  const selectedActionAnchor = useMemo(() => {
    // 生成卡片与融合指令节点不出图片动作条(下载/抠图等对它们无意义,节点自带删除)
    if (!liveSelected || liveSelected.type === "generator" || liveSelected.type === FUSION_ELEMENT_TYPE) return null;
    const absolute = absolutePosition(liveSelected, nodes);
    const size = canvasNodeSize(liveSelected);
    return actionBarAnchor(
      {
        x: absolute.x,
        y: absolute.y,
        width: size.width || 240,
        height: size.height || 160,
      },
      { x: tx, y: ty, zoom }
    );
  }, [liveSelected, nodes, tx, ty, zoom]);

  const saveHint = saving ? "保存中…" : isDirty ? "有改动未保存" : lastSaved ? "已保存" : "";

  return (
    <div
      ref={stageRef}
      data-flow-canvas-stage
      /* 光标:按住空格显示小手,让用户看得见「现在拖是平移」。放置工具优先——
         放置期覆盖层(DragCreateLayer/FreedrawLayer)吃掉指针事件,空格平移到不了 pane,
         这时给小手是骗人的。 */
      data-canvas-tool-mode={pendingTool ? "place" : spacePanning ? "move" : toolMode}
      className="absolute inset-0 overflow-hidden"
      onPointerDownCapture={noteMarqueePointerDown}
      onPointerMoveCapture={noteMarqueePointerMove}
      onPointerUpCapture={finishMarqueeSelection}
      onPointerCancelCapture={cancelMarqueeSelection}
      onDragOver={(event) => {
        // 两条拖拽源:站内资料库(自定义 MIME)与操作系统文件。后者的 types 里是 "Files"。
        // ⚠️不 preventDefault 就没有 drop 事件,而浏览器默认行为是**用图片替换整个页面** ——
        // 改造前从资源管理器拖图进来什么都不发生,正是因为这里只认资料库那一种。
        if (event.dataTransfer.types.includes(LIBRARY_ASSET_MIME) || event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }
      }}
      onDrop={(event) => {
        // ⚠️无条件先 preventDefault:onDragOver 已经对 types 含 "Files" 的拖拽放行了,
        // 一旦走到"types 说有 Files 但 dataTransfer.files 是空的"(虚拟目录、某些应用的
        // promise 式附件拖拽),晚一步 return 就把事件还给浏览器 —— 默认行为是**用那个文件替换整个页面**。
        event.preventDefault();
        const item = parseLibraryDragPayload(event.dataTransfer.getData(LIBRARY_ASSET_MIME));
        if (item) {
          const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
          // 以落点为节点中心
          addLibraryItem(item, { x: pos.x - LIBRARY_NODE_WIDTH / 2, y: pos.y - LIBRARY_NODE_HEIGHT / 2 });
          return;
        }
        const files = Array.from(event.dataTransfer.files ?? []);
        if (!files.length) return;
        void importLocalFiles(files);
      }}
    >
      <style>{`[data-canvas-tool-mode="place"] .react-flow__pane{cursor:crosshair}[data-canvas-tool-mode="select"] .react-flow__pane{cursor:default}[data-canvas-tool-mode="move"] .react-flow__pane{cursor:grab}[data-canvas-tool-mode="move"] .react-flow__pane.dragging{cursor:grabbing}[data-text-placeholder]:focus:empty::before{content:attr(data-text-placeholder);color:var(--muted-foreground);pointer-events:none}`}</style>
      <input
        ref={toolFileRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(event) => {
          // 先取出再清空:清空 value 会把 files 一起清掉,顺序反了拿到的是空表
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          void importLocalFiles(files);
        }}
      />
      {selectionBox && (
        <div
          data-canvas-selection-box
          className="pointer-events-none absolute z-30 border border-primary bg-primary/10"
          style={selectionBox}
        />
      )}
      {selectionGroupOutline && (
        <div
          data-canvas-selection-group-outline
          className="pointer-events-none absolute z-30 rounded-md border-2 border-primary/80 bg-primary/[0.03]"
          style={selectionGroupOutline}
        />
      )}
      {reeditNodeId && (
        <div className="absolute inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={() => setReeditNodeId(null)}>
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-1 flex items-center justify-between">
              <h3 className="text-sm font-semibold">✎ 二次修改</h3>
              <button type="button" onClick={() => setReeditNodeId(null)} className="text-muted-foreground transition-colors hover:text-foreground">✕</button>
            </div>
            <p className="mb-3 text-xs text-muted-foreground">描述你想怎么修改,例如「换成男性模特」「背景换成夜景」。图片会以原图为参考重绘;视频会按原描述加上你的修改重新生成一段。</p>
            <textarea
              autoFocus
              value={reeditText}
              onChange={(e) => setReeditText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); confirmReedit(); }
                if (e.key === "Escape") setReeditNodeId(null);
              }}
              rows={3}
              placeholder="描述修改需求…(Ctrl/⌘+Enter 提交)"
              className="w-full max-w-full resize rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" onClick={() => setReeditNodeId(null)} className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent">取消</button>
              <button type="button" onClick={confirmReedit} disabled={!reeditText.trim()} className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors disabled:opacity-50">确定</button>
            </div>
          </div>
        </div>
      )}
      {canvasNotice && typeof document !== "undefined" && (() => {
        // 渲染到顶栏中央的槽位(canvas.tsx 的 #canvas-notice-portal),更醒目;找不到槽位则不渲染(不崩)
        const slot = document.getElementById("canvas-notice-portal");
        if (!slot) return null;
        return createPortal(
          <div
            data-canvas-notice
            className={`pointer-events-none flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs shadow-lg ${
              canvasNotice.kind === "warn"
                ? "border-destructive/30 bg-destructive/95 text-destructive-foreground"
                : "canvas-floating-chrome border-border text-foreground"
            }`}
          >
            {(genBusy || videoBusy || reeditBusy) && <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />}
            <span>{canvasNotice.text}</span>
            {videoBusy && (
              <button
                type="button"
                onClick={stopVideoGeneration}
                title="停止视频生成"
                className="pointer-events-auto ml-1 inline-flex items-center gap-1 rounded border border-current/30 px-1.5 py-0.5 font-medium transition-colors hover:bg-black/10"
              >
                <Square className="size-3 fill-current" />
                停止
              </button>
            )}
          </div>,
          slot
        );
      })()}
      {(showPenPanel || selectedPanelKind) && (
        <div className="pointer-events-none absolute left-1/2 top-3 z-40 -translate-x-1/2">
          <CanvasPropertyPanel
            kind={showPenPanel ? "pen" : selectedPanelKind!}
            values={propertyPanelValues}
            onChange={handlePropertyPanelChange}
            onExitPen={() => {
              setPendingTool(null);
              setToolMode("select");
            }}
          />
        </div>
      )}
      {selectedNodes.length > 1 && (
        <SelectionActionBar
          count={selectedNodes.length}
          onGroup={groupSelected}
          onExport={exportSelected}
          onDelete={deleteSelected}
        />
      )}
      {/* 放大预览:Portal 到 body,脱离画布祖先链——任何祖先日后加 transform/will-change/filter
          都不会把这个全屏浮层困住(fixed 的包含块只认 body)。 */}
      {previewUrl && typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] grid cursor-zoom-out place-items-center bg-black/80 p-6"
            onClick={() => setPreviewUrl(null)}
            role="dialog"
            aria-modal="true"
            aria-label="图片预览"
          >
            <img
              src={previewUrl}
              alt="预览"
              draggable={false}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[92vw] cursor-default rounded-lg object-contain shadow-2xl"
            />
            <button
              type="button"
              aria-label="关闭预览"
              onClick={() => setPreviewUrl(null)}
              className="absolute right-5 top-5 grid size-9 place-items-center rounded-full bg-white/10 text-lg text-white/90 backdrop-blur transition-colors hover:bg-white/20"
            >
              ✕
            </button>
          </div>,
          document.body
        )}
      {selectedActionAnchor && liveSelected && (
        <ImageActionBar
          left={selectedActionAnchor.left}
          top={selectedActionAnchor.top}
          onAction={handleImageAction}
          busy={imgActionBusy}
          elementType={nodeAssetKind(liveSelected)}
          canLayer={nodes.filter((item) => item.type !== "generator").length > 1}
          canStoreMaterial={Boolean(liveSelected && isGeneratedVideoNode(liveSelected))}
          editState={textEdit ? "editable" : convertibleAssetId ? "convertible" : "none"}
        />
      )}
      {textEditOpen && textEdit && (
        <div
          className="absolute right-4 top-20 z-30 rounded-lg border border-border bg-popover shadow-lg"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <InfoImageTextEditor
            assetId={textEdit.assetId}
            data={textEdit.data}
            onClose={() => setTextEditOpen(false)}
            onDone={(url) => {
              // 就地换图并持久化:改字不重生成，但画布快照必须同步保存，否则刷新会回到旧 URL。
              const nextNodes = getNodes().map((n) => {
                const ref = (n.data?.asset_ref || {}) as Record<string, unknown>;
                const nodeAssetId =
                  (typeof n.data?.assetId === "string" && n.data.assetId) ||
                  (typeof ref.asset_id === "string" && ref.asset_id) ||
                  assetIdFromNodeId(n.id);
                if (nodeAssetId !== textEdit.assetId) return n;
                const metadata = { ...((n.data?.metadata || {}) as Record<string, unknown>), url };
                return {
                  ...n,
                  data: { ...n.data, imageUrl: url, url, thumbnail_url: url, metadata },
                } as CanvasNode;
              });
              commit({ nodes: nextNodes });
              setTextEditOpen(false);
              setCanvasNotice({ kind: "info", text: "文字已更新，当前图片已替换" });
            }}
          />
        </div>
      )}
      <DropTargetContext.Provider value={dropTargetId}>
      <FusionStatusContext.Provider value={fusionStatus}>
      <MultiSelectionProvider value={selectedNodes.length > 1}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={{ type: "editableRelation" }}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStart={noteDragStart}
        onNodeDragStop={noteDragStop}
        onSelectionDragStart={noteSelectionDragStart}
        onSelectionDragStop={noteSelectionDragStop}
        onSelectionChange={noteSelectionChange}
        onMoveEnd={onMoveEnd}
        onPaneClick={onPaneClick}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        defaultViewport={initialFlow.viewport}
        minZoom={0.02}
        maxZoom={3}
        panOnDrag={toolMode === "move" ? true : [1, 2]}
        zoomOnScroll
        zoomOnPinch
        zoomOnDoubleClick={false}
        selectionOnDrag={false}
        selectionKeyCode={null}
        multiSelectionKeyCode={["Meta", "Control"]}
        deleteKeyCode={null}
        /* 按住空格必须连节点拖拽一起禁掉:xyflow 只把 panOnDrag 顶成 true,节点自己的 drag
           不受它影响——不禁的话空格拖到图片上是把图挪走,而不是平移画布。 */
        nodesDraggable={toolMode !== "move" && !spacePanning}
        nodesConnectable
        elementsSelectable
        /* 图层四键(置顶/置底/上下移)只在选中态可用,而选中抬升把渲染 z 钉成 zIndex+1000,
           正好把这四键改的 zIndex 全遮蔽成「点了没反应」;关掉后 zIndex 是渲染层唯一真相,
           选中反馈由节点 ring 承担(对齐 Figma:选中不改堆叠)。frame 子节点不受影响:
           xyflow 对 child 恒有 parentZ+1 保底,与该开关无关。 */
        elevateNodesOnSelect={false}
        proOptions={{ hideAttribution: true }}
        colorMode={resolvedTheme === "dark" ? "dark" : "light"}
        className="canvas-flow bg-[#171717] dark:bg-[#171717]"
      >
        <HelperLinesOverlay guides={guides} tx={tx} ty={ty} zoom={zoom} width={paneWidth} height={paneHeight} />
        <Background gap={28} size={1.2} />
        <Controls
          position="bottom-left"
          showZoom={false}
          showFitView={false}
          showInteractive={false}
          style={{ marginLeft: paneHeight >= 480 ? 224 : 12 }}
          className="[&>span:not(:last-child)>button]:border-b"
        >
          <CanvasTooltip label="放大" disabled={zoom >= 3}>
            <ControlButton
              className="react-flow__controls-zoomin"
              aria-label="放大"
              disabled={zoom >= 3}
              onClick={() => zoomIn()}
            >
              <Plus className="size-4" />
            </ControlButton>
          </CanvasTooltip>
          <CanvasTooltip label="缩小" disabled={zoom <= 0.02}>
            <ControlButton
              className="react-flow__controls-zoomout"
              aria-label="缩小"
              disabled={zoom <= 0.02}
              onClick={() => zoomOut()}
            >
              <Minus className="size-4" />
            </ControlButton>
          </CanvasTooltip>
          <CanvasTooltip label="适应视图">
            <ControlButton
              className="react-flow__controls-fitview"
              aria-label="适应视图"
              onClick={() => void fitCanvas()}
            >
              <Maximize className="size-4" />
            </ControlButton>
          </CanvasTooltip>
        </Controls>
        {paneHeight >= 480 && <MiniMap position="bottom-left" pannable zoomable nodeStrokeWidth={2} />}
        <Panel position="bottom-right">
          <div data-canvas-history className="canvas-floating-chrome flex items-center gap-0.5 rounded-xl border border-border px-1 py-1 shadow-md">
            <CanvasTooltip label="撤销 (Ctrl+Z)" disabled={!canUndo}>
              <button
                data-canvas-undo
                type="button"
                aria-label="撤销 (Ctrl+Z)"
                disabled={!canUndo}
                onClick={handleUndo}
                className="grid size-8 place-items-center rounded-lg transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Undo2 className="size-4" />
              </button>
            </CanvasTooltip>
            <CanvasTooltip label="重做 (Ctrl+Shift+Z)" disabled={!canRedo}>
              <button
                data-canvas-redo
                type="button"
                aria-label="重做 (Ctrl+Shift+Z)"
                disabled={!canRedo}
                onClick={handleRedo}
                className="grid size-8 place-items-center rounded-lg transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Redo2 className="size-4" />
              </button>
            </CanvasTooltip>
            <span className="mx-0.5 h-5 w-px bg-border" />
            <CanvasTooltip label="适应视图 (Shift+1)">
              <button
                data-canvas-fit
                type="button"
                aria-label="适应视图 (Shift+1)"
                onClick={() => void fitCanvas()}
                className="grid size-8 place-items-center rounded-lg transition-colors hover:bg-accent"
              >
                <Maximize className="size-4" />
              </button>
            </CanvasTooltip>
          </div>
        </Panel>
        <Panel position="top-right">
          {saveHint && <span className="canvas-floating-chrome rounded-md px-2 py-1 text-[11px] text-muted-foreground shadow-sm">{saveHint}</span>}
        </Panel>
      </ReactFlow>
      </MultiSelectionProvider>
      </FusionStatusContext.Provider>
      </DropTargetContext.Provider>
      {genComposerOpen && (
        <GeneratorComposer
          busy={genBusy}
          projectId={projectId}
          onGenerate={(params) => void runImageGeneration(params)}
          onUploaded={onFirstMutation}
          onClose={() => {
            if (!genBusy) setGenComposerOpen(false);
          }}
        />
      )}
      {fontComposerOpen && (
        <FontComposer
          busy={genBusy}
          onGenerate={(params) => void runFontGeneration(params)}
          onClose={() => {
            if (!genBusy) setFontComposerOpen(false);
          }}
        />
      )}
      {videoComposerOpen && (
        <VideoComposer
          busy={videoBusy}
          referenceImage={videoReferenceImage}
          referenceImages={videoReferenceImages}
          onGenerate={(params) => void runVideoGeneration(params)}
          onClose={() => setVideoComposerOpen(false)}
        />
      )}
      <CanvasToolbarDock activeTool={genComposerOpen ? "ai-image" : pendingTool ?? toolMode} onTool={handleTool} />
      {pendingTool === "pen" && (
        <FreedrawLayer
          color={penColor}
          size={penSize}
          onComplete={onFreedrawComplete}
          onExit={() => {
            setPendingTool(null);
            setToolMode("select");
          }}
        />
      )}
      {pendingTool && pendingTool !== "pen" && pendingTool !== "mark" && <DragCreateLayer onComplete={onDragCreateComplete} />}
      <Model3dViewerModal />
    </div>
  );
}

export function CanvasFlow(props: CanvasFlowProps) {
  // absolute inset-0 撑满外层(需外层 relative)。不能用 h-full:
  // 父级 flex-1 的高度是弹性算出来的 used height、其 CSS height 计算值仍是 auto,
  // 子级 height:100% 对 auto 解析会塌成 0,ReactFlow 就整个不可见。
  return (
    <ReactFlowProvider>
      <div className="absolute inset-0">
        <CanvasFlowInner {...props} />
      </div>
    </ReactFlowProvider>
  );
}
