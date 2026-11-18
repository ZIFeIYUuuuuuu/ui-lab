// AssetNode 几何自愈:节点声明高度必须与媒体真实纵横比一致。
// React Flow 的连线锚点/边端点按「声明尺寸」(节点顶层 width/height 钉死的外层盒)测量,
// 而媒体此前按原始比例自由撑高内容盒——两者一旦脱节,用户看到的锚点和连线起点就是两个位置
// (竖版视频落在 300×225 声明盒里会把内容撑高 2 倍多,连线却从声明盒中心出发)。
// 各落图通道在服务端只能猜尺寸,真实比例只有媒体在客户端加载完成后才知道:
// 在 loadedmetadata/onload 瞬间校正声明高度,几何声明重新成为唯一真相,
// 顶层高度变化会让 React Flow 的 ResizeObserver 重测锚点,连线随之归位。

/** AssetNode 头部条(标题+类型徽标)的固定高度。 */
export const ASSET_HEADER_HEIGHT = 32;
/** 媒体区最小高度(与历史渲染的 48 下限一致)。 */
export const ASSET_MEDIA_MIN_HEIGHT = 48;
/** 媒体区最大高度:建卡时钳住极端比例,免得批量预留出上万像素高的死块(reconciledAssetHeight
 * 是渲染期自愈、不设上限,那里一张病态图撑高是既有行为;建卡是落位几何的源头,必须有界)。 */
export const ASSET_MEDIA_MAX_HEIGHT = 1200;

/**
 * 建卡即真尺寸:已知媒体像素,算出渲染稳态的卡盒(宽固定 displayWidth,高 = 等比媒体 + 表头)。
 * 与 reconciledAssetHeight 同口径(round(width*mh/mw)+header),使建出的卡正是渲染端的不动点,
 * 落位不再按谎报的 280 见方摆、加载后被校正成真高而行行相压。
 * 媒体尺寸无效时退回 displayWidth 见方(与历史"猜 280²"一致,不引入意外)。
 */
export function assetCardSize(
  mediaWidth: number,
  mediaHeight: number,
  displayWidth = 280
): { width: number; height: number } {
  if (
    !Number.isFinite(mediaWidth) ||
    mediaWidth <= 0 ||
    !Number.isFinite(mediaHeight) ||
    mediaHeight <= 0
  ) {
    return { width: displayWidth, height: displayWidth };
  }
  const media = Math.min(
    ASSET_MEDIA_MAX_HEIGHT,
    Math.max(ASSET_MEDIA_MIN_HEIGHT, Math.round((displayWidth * mediaHeight) / mediaWidth))
  );
  return { width: displayWidth, height: media + ASSET_HEADER_HEIGHT };
}

/**
 * 按媒体真实纵横比推算节点应有的声明高度(头部 + 等比媒体区)。
 * 返回 null 表示无需校正:媒体尺寸无效,或与现高偏差 ≤2px(避免抖动循环)。
 */
export function reconciledAssetHeight(
  nodeWidth: number,
  nodeHeight: number,
  mediaWidth: number,
  mediaHeight: number
): number | null {
  if (!Number.isFinite(nodeWidth) || nodeWidth <= 0) return null;
  if (!Number.isFinite(mediaWidth) || mediaWidth <= 0) return null;
  if (!Number.isFinite(mediaHeight) || mediaHeight <= 0) return null;
  // 与 assetCardSize 共用同一 [MIN, MAX] 值域:否则极端比例(mh/mw>4.28)下建卡钳到 1200、
  // 渲染期不钳会算出更大值 → 校正触发、卡片长出预留格 = 把 bug 又放回来(对抗审查 P2)。
  const media = Math.min(
    ASSET_MEDIA_MAX_HEIGHT,
    Math.max(ASSET_MEDIA_MIN_HEIGHT, Math.round((nodeWidth * mediaHeight) / mediaWidth))
  );
  const next = media + ASSET_HEADER_HEIGHT;
  if (Number.isFinite(nodeHeight) && Math.abs(next - nodeHeight) <= 2) return null;
  return next;
}
