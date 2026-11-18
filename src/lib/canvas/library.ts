/**
 * 资料库 → 画布的纯逻辑:拖拽载荷编解码 + 落布元素构造。
 * MIME 与元素形状对齐生产版(application/x-moyag-asset、280×320、added_from_library 标记),
 * 元素同时带老键(label/thumbnail_url/asset_ref)和新键(metadata.*),与画布适配器双键约定一致。
 */
import type { CanvasElement } from "./types";

export const LIBRARY_ASSET_MIME = "application/x-moyag-asset";
export const LIBRARY_NODE_WIDTH = 280;
export const LIBRARY_NODE_HEIGHT = 320;

export interface LibraryCanvasItem {
  id: string;
  /** 目标项目中的 Asset id；加入画布时同时写入节点与 asset_ref。 */
  assetId?: string;
  /** "image"(默认)| "color"(色卡方块)| "text"(文字便签)。 */
  type: string;
  label: string;
  /** 图片节点缩略图/资产地址(image 必填;color/text 不用)。 */
  url?: string;
  /** 视频节点封面地址(仅 type==="video")。 */
  thumbnailUrl?: string;
  /** 色卡填充色(仅 type==="color",如 #1E3A8A / rgb(...))。 */
  color?: string;
  /** 文字便签正文(仅 type==="text")。 */
  text?: string;
}

export function libraryDragPayload(item: LibraryCanvasItem): string {
  return JSON.stringify(item);
}

export function parseLibraryDragPayload(raw: string): LibraryCanvasItem | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<LibraryCanvasItem> | null;
    if (!data || typeof data !== "object") return null;
    if (typeof data.id !== "string" || !data.id) return null;
    if (typeof data.label !== "string") return null;
    if (typeof data.url !== "string" || !data.url) return null;
    return { id: data.id, type: typeof data.type === "string" ? data.type : "image", label: data.label, url: data.url };
  } catch {
    return null;
  }
}

export function buildLibraryElement(
  item: LibraryCanvasItem,
  pos: { x: number; y: number },
  elementId: string
): CanvasElement & Record<string, unknown> {
  const provenance = { source: "library", added_from_library: true, library_id: item.id };
  // pos 是按 280×320 图片节点算出的左上角;非图片节点按各自尺寸对齐到同一个中心点,避免偏出视口。
  const center = { x: pos.x + LIBRARY_NODE_WIDTH / 2, y: pos.y + LIBRARY_NODE_HEIGHT / 2 };
  const topLeft = (w: number, h: number) => ({ x: Math.round(center.x - w / 2), y: Math.round(center.y - h / 2) });

  // 色卡:落成一个可持久化、可再编辑的填充矩形(ShapeNode 读 metadata.{shape,fill,stroke,strokeWidth})。
  // 按 type 单独判定(不再 && item.color):脏数据(空色值)也稳落成色卡,绝不掉进图片分支落成坏图元。
  if (item.type === "color") {
    const size = 160;
    const p = topLeft(size, size);
    const fill = item.color || "#e5e7eb"; // 兜底中性灰
    return {
      id: elementId,
      type: "shape",
      label: item.label || fill,
      x: p.x,
      y: p.y,
      width: size,
      height: size,
      metadata: { shape: "rect", fill, stroke: fill, strokeWidth: 2, label: item.label || fill, ...provenance },
    } as CanvasElement & Record<string, unknown>;
  }

  // 文字便签:落成一个可编辑文本节点(字体/设计指南等品牌规范文本)。空文本=可再编辑的空便签,
  // 同样按 type 单独判定,防脏数据掉进图片分支。
  if (item.type === "text") {
    const w = 300;
    const h = 140;
    const p = topLeft(w, h);
    const body = item.text ?? item.label ?? "";
    return {
      id: elementId,
      type: "text",
      label: body,
      content: body,
      x: p.x,
      y: p.y,
      width: w,
      height: h,
      metadata: { fontSize: 18, label: body, ...provenance },
    } as CanvasElement & Record<string, unknown>;
  }

  if (item.type === "video") {
    const width = 480;
    const height = 270;
    const p = topLeft(width, height);
    const poster = item.thumbnailUrl || item.url;
    return {
      id: elementId,
      type: "image",
      label: item.label,
      x: Math.round(p.x),
      y: Math.round(p.y),
      width,
      height,
      thumbnail_url: poster,
      ...(item.thumbnailUrl ? { poster_url: item.thumbnailUrl } : {}),
      ...(item.assetId ? { assetId: item.assetId } : {}),
      asset_ref: { type: "video", url: item.url, ...(item.assetId ? { asset_id: item.assetId } : {}) },
      metadata: {
        label: item.label,
        url: item.url,
        ...(item.assetId ? { assetId: item.assetId } : {}),
        kind: "video",
        ...(item.thumbnailUrl ? { posterUrl: item.thumbnailUrl } : {}),
        ...provenance,
      },
    } as CanvasElement & Record<string, unknown>;
  }

  // 默认:图片节点(坐标仍取 pos 左上角,与既有拖拽落点/测试保持一致)。
  return {
    id: elementId,
    type: "image",
    label: item.label,
    x: Math.round(pos.x),
    y: Math.round(pos.y),
    width: LIBRARY_NODE_WIDTH,
    height: LIBRARY_NODE_HEIGHT,
    thumbnail_url: item.url,
    ...(item.assetId ? { assetId: item.assetId } : {}),
    asset_ref: { type: "image", url: item.url, ...(item.assetId ? { asset_id: item.assetId } : {}) },
    metadata: {
      label: item.label,
      url: item.url,
      ...(item.assetId ? { assetId: item.assetId } : {}),
      kind: "image",
      ...provenance,
    },
  } as CanvasElement & Record<string, unknown>;
}
