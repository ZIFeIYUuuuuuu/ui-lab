/**
 * 画布图片收编规划 — 纯逻辑,供 CanvasFlow 在画布打开/回焦/流断宽限期调用。
 *
 * 背景:对话生成的图片落画布唯一通道是 SSE event:asset → 客户端 placeElement,
 * 浏览器↔服务器断流(公网抖动/部署重启)后服务端照常把图生完落库,但没人再放上画布——
 * Asset 成了「已成未落位」的孤儿,用户只看到错误卡。这里决定哪些资产要补救:
 * - place:done 有图、从未确认落位(canvasNodeId null)、画布上也没有 → 补放(刷新即愈);
 * - mark:画布上已有(按节点 id 或图 URL 对上)但标记还是 null → 只补打落位标记,
 *   不重复放。堵住「落位确认丢失 → 用户删图 → 下次收编又复活」的窗口;
 * - canvasNodeId 非 null 且画布上没有 = 落位过被用户删掉,不复活。
 *
 * 与视频收编(video-reconcile)的差异:图片资产的落位确认由客户端置入时打标
 * (addCanvasElement 统一收口),服务端不再在创建期抢打——事故证明流断时服务端
 * 无法感知客户端是否真收到,抢打的标记会把孤儿永远伪装成「已落位」。
 *
 * 已知窄口(有意取舍):置入确认是 fire-and-forget,置入后确认落库前的秒级窗口内
 * 用户删图、且下一轮扫描先于确认到库,会复活一次;随即被确认打标,再删不复活。
 */

import { assetNodeId, type GeneratedAssetRecord } from "./generation";
import { normalizeVideoUrl as normalizeUrl } from "./video-reconcile";
import { PLACEMENT_TOMBSTONE } from "./placement-tombstone";

export { PLACEMENT_TOMBSTONE } from "./placement-tombstone";

export interface ReconcilableAsset extends GeneratedAssetRecord {
  status: string;
  /** 竞态复活窗判据(/api/assets 需带回);缺失按 fail-closed 不复活 */
  updatedAt?: string | Date | null;
}

/** 竞态复活窗:窗口挡的是**历史存量**(墓碑机制之前的用户删除,标记都是真实节点 id,无窗必全体诈尸) */
const LOSS_RESURRECT_WINDOW_MS = 48 * 3600_000;

export interface ImageReconcilePlan {
  /** 需要补放上画布的资产(元素经 generatedAssetToCanvasElement 转换,x/y 交由 freeSpot)。 */
  place: ReconcilableAsset[];
  /** 已在画布上但落位标记缺失:只补 PATCH 标记,不动画布。 */
  mark: ReconcilableAsset[];
  /** 是否仍有生成中的资产:有则调用方保持短周期复查。 */
  hasInflight: boolean;
}

export function planImageReconcile(
  assets: ReconcilableAsset[],
  existing: { nodeIds: Iterable<string>; imageUrls: Iterable<string>; emptyCanvas?: boolean },
  /** 注入式当前时刻(测试确定性);默认真实时钟 */
  now: number = Date.now()
): ImageReconcilePlan {
  const nodeIds = new Set(existing.nodeIds);
  const urls = new Set(Array.from(existing.imageUrls, normalizeUrl).filter(Boolean));
  const place: ReconcilableAsset[] = [];
  const mark: ReconcilableAsset[] = [];
  let hasInflight = false;

  for (const item of assets) {
    if (item.status === "generating") {
      hasInflight = true;
      continue;
    }
    if (item.status !== "done") continue; // failed 无事可做
    const url = item.imageUrl || item.thumbnailUrl;
    // 3D 模型允许无 poster(转存 poster 失败照样收编,AssetNode 有占位框);其余仍要有图
    if (!url && !(item.type === "model3d" && item.fileUrl)) continue;

    // 在画布判定:确定性派生 id、历史存量标记值、图 URL(绝对/相对归一)三重对账
    const onCanvas =
      nodeIds.has(assetNodeId(item.id)) ||
      (!!item.canvasNodeId && nodeIds.has(item.canvasNodeId)) ||
      (!!url && urls.has(normalizeUrl(url)));

    if (onCanvas) {
      // 补标只针对「无标记」;墓碑资产若仍在画布(删了又撤销)保持现状,不把墓碑覆写成真实 id
      if (!item.canvasNodeId) mark.push(item);
      continue;
    }
    // 墓碑=用户主动删过:永不复活(删除语义的唯一载体)
    if (item.canvasNodeId === PLACEMENT_TOMBSTONE) continue;
    if (item.canvasNodeId) {
      // 空画布 + 真实落位 id 指向不存在的节点 = CanvasState 丢失(不是用户删除)。
      // 这种整布丢失直接补回,不被防历史复活的 48h 窗口拦住。
      if (existing.emptyCanvas) {
        place.push(item);
        continue;
      }
      // 落过位、非墓碑、现在不在画布 = **竞态丢失**(真机第5张的形状)。
      // 只在近窗内复活:窗口挡墓碑机制之前的历史删除(那些标记是真实节点 id)整体诈尸;
      // updatedAt 缺失(老 API 响应)按 fail-closed 不复活。
      const ts = item.updatedAt ? Date.parse(String(item.updatedAt)) : NaN;
      if (Number.isFinite(ts) && now - ts <= LOSS_RESURRECT_WINDOW_MS) place.push(item);
      continue;
    }
    place.push(item);
  }

  return { place, mark, hasInflight };
}
