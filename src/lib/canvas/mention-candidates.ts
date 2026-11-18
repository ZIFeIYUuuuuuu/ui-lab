import { assetUrlFromData, mediaKindFromData } from "./fusion";

export type MentionAssetKind = "image" | "video";

/**
 * @提及候选的媒体种类。
 * 图片不能只认 kind === "image":历史/业务图片还可能是 mainImage、storyboard
 * 或没有显式 kind。只要取到地址且明确不是视频,就按图片候选处理。
 */
export function mentionAssetKindFromData(data: Record<string, unknown> | undefined): MentionAssetKind | null {
  if (!assetUrlFromData(data)) return null;
  return mediaKindFromData(data) === "video" ? "video" : "image";
}
