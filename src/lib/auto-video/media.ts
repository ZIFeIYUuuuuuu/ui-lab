import { assetKeyFromUrl } from "@/lib/auth/asset-access";

export function studioAssetKey(url?: string | null) {
  if (!url?.startsWith("/api/asset-files/") || url.includes("?") || url.includes("#")) return null;
  return assetKeyFromUrl(url).info;
}

export function appendStudioVideoBrief(previous: string, next: string) {
  const lines = [previous, next].flatMap((part) => part.split("\n")).map((line) => line.trim()).filter(Boolean);
  return [...new Set(lines)].join("\n");
}
