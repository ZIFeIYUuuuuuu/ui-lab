/**
 * 项目资产补进画布:把已生成的图片资产(Asset 记录)按固定 id `asset-{id}` 转成
 * 画布 image 元素,fill-if-absent 幂等 —— 已在画布上的不动,只补缺的。
 * 出图实时落画布的链路是 AI 联动一期的事,这一步先保证打开画布能看到已有产物。
 */
import { assetNodeId, validModel3dExtents } from "./generation";
import type { CanvasElement } from "./types";

export interface SeedableAsset {
  id: string;
  canvasId?: string | null;
  type?: string | null;
  title?: string | null;
  platform?: string | null;
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
  /** 3D 资产主件(master GLB)资产 key。 */
  fileUrl?: string | null;
  /** 上传件富信息(API 读模型拼回):减面 preview 观看件。 */
  previewUrl?: string | null;
  /** 上传件富信息:裸包围盒(无单位)——单位确认门的燃料。 */
  extents?: number[] | null;
  posX?: number | null;
  posY?: number | null;
  width?: number | null;
  height?: number | null;
}

function numberOr(v: unknown, dflt: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : dflt;
}

/** 3D 节点 metadata,与收编(generatedAssetToCanvasElement)同契约:glbUrl=观看件
 * (preview 优先),换 preview 必须钉 masterUrl(trimesh 不解 draco);extents 喂单位门。
 * 防御分支:两条 3D 入口都强制 canvasId,当前造不出走种子的 3D 资产 —— 但若未来出现
 * (如画布删除后的孤儿重整),保证种出的仍是可用 3D 节点而非哑图片;行上缺富信息时
 * 单位门由 AssetNode 弹窗回补兜底。 */
function model3dSeedMetadata(asset: SeedableAsset, url: string | null | undefined): Record<string, unknown> {
  const viewUrl = asset.previewUrl || asset.fileUrl;
  const extents = validModel3dExtents(asset.extents);
  return {
    ...(url ? { url } : {}),
    label: asset.title || "3D 模型",
    kind: "model3d",
    ...(viewUrl ? { glbUrl: viewUrl } : {}),
    ...(asset.previewUrl && asset.fileUrl ? { masterUrl: asset.fileUrl } : {}),
    ...(extents ? { extents } : {}),
    source: "asset-seed",
  };
}

export function seedElementsFromAssets(
  elements: CanvasElement[],
  assets: SeedableAsset[]
): { elements: CanvasElement[]; added: number } {
  const existing = new Set(elements.map((el) => el.id));
  const seeded = [...elements];
  let added = 0;

  for (const asset of assets) {
    // 画布出身的资产(带 canvasId)归所属画布的收编(image-reconcile)管:
    // 回填会把用户删掉的对话图复活、还把别的画布的图渗进默认画布
    if (asset.canvasId) continue;
    const url = asset.imageUrl || asset.thumbnailUrl;
    const isModel3d = asset.type === "model3d";
    // 3D 上传件没 poster 也要种(AssetNode 有 3D 占位框);其余资产仍以有图为准
    if (!url && !(isModel3d && asset.fileUrl)) continue;
    const id = assetNodeId(asset.id);
    if (existing.has(id)) continue;

    const width = numberOr(asset.width, 320);
    const height = numberOr(asset.height, 400);
    // 网格兜底槽位按「实际补进的个数」算,跳过的资产不占坑
    seeded.push({
      id,
      type: "image",
      x: numberOr(asset.posX, 80 + (added % 4) * (width + 40)),
      y: numberOr(asset.posY, 80 + Math.floor(added / 4) * (height + 60)),
      width,
      height,
      assetId: asset.id,
      metadata: isModel3d
        ? model3dSeedMetadata(asset, url)
        : {
            url,
            label: asset.title || "素材",
            ...(asset.platform ? { platform: asset.platform } : {}),
            source: "asset-seed",
          },
    });
    existing.add(id);
    added += 1;
  }

  return { elements: seeded, added };
}
