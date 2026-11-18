import { BATCH_CELL, gridCols } from "./placement";
import type { CanvasElement } from "./types";

export interface CanvasPoint {
  x: number;
  y: number;
}

/** 生成元素落位(服务端侧,落进 Asset 行的 posX/posY)。
 * 传 total 时按 gridCols 的方阵列数排,与画布实时阵形同源;不传维持 4 列旧行为。
 * ⚠️ 这份坐标目前没有消费者:客户端 placeChatElement 会重算绝对坐标,而 seed-assets
 * 对带 canvasId 的资产直接 continue(seed-assets.ts:63),生成物恒带 canvasId。
 * 保留并与方阵对齐,是为了留痕面看到的坐标不与画布自相矛盾。 */
export function layoutSlot(index: number, total?: number): CanvasPoint {
  const safe = Number.isInteger(index) && index >= 0 ? index : 0;
  const cols = typeof total === "number" ? gridCols(total) : 4;
  return {
    x: 80 + (safe % cols) * BATCH_CELL,
    y: 80 + Math.floor(safe / cols) * BATCH_CELL,
  };
}

export interface GeneratedAssetRecord {
  id: string;
  type?: string | null;
  title?: string | null;
  prompt?: string | null;
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
  fileUrl?: string | null;
  posX?: number | null;
  posY?: number | null;
  width?: number | null;
  height?: number | null;
  sourceModel?: string | null;
  modelId?: string | null;
  canvasNodeId?: string | null;
  /** 上传件富信息(API 读模型从导入任务拼回):减面 preview 观看件。 */
  previewUrl?: string | null;
  /** 上传件富信息:源文件裸包围盒(无单位)——单位确认门的燃料。 */
  extents?: number[] | null;
}

export interface GeneratedAssetDataInput {
  projectId: string;
  canvasId: string;
  prompt: string;
  imageUrl: string;
  provider: string;
  /** 真实模型 id(如 gpt-image-2)。provider 是**通道名**,两者不是一回事,留痕页要分开显示。 */
  modelId?: string | null;
  /** 产出人:租户多成员时,只有项目属主是问不出"谁做的"的 */
  userId?: string | null;
  x: number;
  y: number;
  width: number;
  height: number;
  title?: string;
}

export type GeneratedCanvasElement = CanvasElement & {
  label?: string;
  thumbnail_url?: string;
  asset_ref?: { type: "image" | "model3d"; url: string; asset_id?: string; file_url?: string };
};

/** 资产的画布节点 id 唯一约定(run-turn 出图/电商套图/资产回填/收编共用):
 * 确定性派生,断流重试/双标签页收编都按同一 id upsert 收敛。 */
export function assetNodeId(assetId: string): string {
  return `asset-${assetId}`;
}

/**
 * assetNodeId 的反解。⚠️只对按约定派生的节点 id 有效:资产可以带自己的 `canvasNodeId`
 * (落位确认时客户端 PATCH 上去的),那种 id 反解不出来 —— 此时返回 null 而不是瞎猜。
 * 调用方据此决定「这个节点能不能按 assetId 去问服务端」,拿不到就当不能,不编一个 id 出来。
 */
export function assetIdFromNodeId(nodeId: string): string | null {
  if (!nodeId.startsWith("asset-")) return null;
  const id = nodeId.slice("asset-".length);
  return id || null;
}

function finiteOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** 包围盒守卫(全仓唯一一份):非数组/空/含非有限数一律当没有,不给单位确认门喂脏燃料。 */
export function validModel3dExtents(value: unknown): number[] | undefined {
  return Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === "number" && Number.isFinite(v))
    ? (value as number[])
    : undefined;
}

export function topLeftFromCenter(center: CanvasPoint, width: number, height: number): CanvasPoint {
  return {
    x: center.x - width / 2,
    y: center.y - height / 2,
  };
}

export function buildGeneratedAssetData(input: GeneratedAssetDataInput) {
  const title = input.title || input.prompt.slice(0, 24) || "AI 图片";
  return {
    projectId: input.projectId,
    canvasId: input.canvasId,
    type: "mainImage",
    title,
    prompt: input.prompt,
    sourceModel: input.provider,
    modelId: input.modelId ?? null,
    userId: input.userId ?? null,
    imageUrl: input.imageUrl,
    thumbnailUrl: input.imageUrl,
    posX: input.x,
    posY: input.y,
    width: input.width,
    height: input.height,
    size: `${Math.round(input.width)}x${Math.round(input.height)}`,
    status: "done",
  };
}

export function generatedAssetToCanvasElement(asset: GeneratedAssetRecord): GeneratedCanvasElement {
  const url = asset.imageUrl || asset.thumbnailUrl || "";
  const width = finiteOr(asset.width, 320);
  const height = finiteOr(asset.height, 320);
  const id = asset.canvasNodeId || assetNodeId(asset.id);

  // 3D 模型:节点显示渲染图缩略(url),GLB 观看件走 metadata.glbUrl,由 AssetNode 的 360° 弹窗消费。
  // 上传件富信息(previewUrl/extents 由 API 读模型从导入任务拼回):观看件优先减面 preview;
  // 换了 preview 就必须同时钉 masterUrl —— 导出走 trimesh 而 trimesh 不解 draco,
  // 喂 preview 拿到的是退化网格空壳(见 Model3dViewer.View3dDetail 注释)。extents 进 metadata
  // 后单位确认门才有燃料(STL/OBJ 无单位元数据,丢了 = 导出差 10/1000 倍零报错)。
  if (asset.type === "model3d") {
    const label = asset.title || "3D 模型";
    const viewUrl = asset.previewUrl || asset.fileUrl;
    const extents = validModel3dExtents(asset.extents);
    return {
      id,
      type: "image",
      label,
      x: finiteOr(asset.posX, 0),
      y: finiteOr(asset.posY, 0),
      width,
      height,
      assetId: asset.id,
      thumbnail_url: url,
      asset_ref: { type: "model3d", url, asset_id: asset.id, ...(asset.fileUrl ? { file_url: asset.fileUrl } : {}) },
      metadata: {
        url,
        label,
        kind: "model3d",
        ...(viewUrl ? { glbUrl: viewUrl } : {}),
        ...(asset.previewUrl && asset.fileUrl ? { masterUrl: asset.fileUrl } : {}),
        ...(extents ? { extents } : {}),
        provider: asset.sourceModel || "",
        source: "canvas-generate",
      },
    };
  }

  const label = asset.title || "AI 图片";
  return {
    id,
    type: "image",
    label,
    x: finiteOr(asset.posX, 0),
    y: finiteOr(asset.posY, 0),
    width,
    height,
    assetId: asset.id,
    thumbnail_url: url,
    asset_ref: { type: "image", url, asset_id: asset.id },
    metadata: {
      url,
      label,
      prompt: asset.prompt || "",
      provider: asset.sourceModel || "",
      modelId: asset.modelId || "",
      source: "canvas-generate",
    },
  };
}

export function diffNewCanvasElements(existingIds: Iterable<string>, nextElements: CanvasElement[]): CanvasElement[] {
  const seen = new Set(existingIds);
  const fresh: CanvasElement[] = [];

  for (const element of nextElements) {
    if (seen.has(element.id)) continue;
    seen.add(element.id);
    fresh.push(element);
  }

  return fresh;
}
