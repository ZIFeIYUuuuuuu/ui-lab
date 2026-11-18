import { authFetch } from "@/store/auth";

function sameMediaUrl(left: string | null | undefined, right: string) {
  if (!left) return false;
  if (left === right) return true;
  try {
    const a = new URL(left, "http://local");
    const b = new URL(right, "http://local");
    return a.pathname === b.pathname && a.search === b.search;
  } catch {
    return false;
  }
}

export async function ensureUploadedProjectAsset(input: {
  projectId: string;
  title: string;
  url: string;
  kind?: "image" | "video";
  thumbnailUrl?: string;
  assetId?: string;
}) {
  if (input.assetId) return input.assetId;
  const lookup = await authFetch(`/api/assets?projectId=${encodeURIComponent(input.projectId)}`, { cache: "no-store" });
  if (lookup.ok) {
    const payload = await lookup.json().catch(() => ({})) as { assets?: Array<{ id?: string; imageUrl?: string | null; thumbnailUrl?: string | null }> };
    const existing = payload.assets?.find((asset) => {
      return asset.id && (sameMediaUrl(asset.imageUrl, input.url) || sameMediaUrl(asset.thumbnailUrl, input.url));
    });
    if (existing?.id) return existing.id;
  }
  const response = await authFetch("/api/assets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      projectId: input.projectId,
      title: input.title,
      type: input.kind === "video" ? "storyboard" : "mainImage",
      imageUrl: input.url,
      thumbnailUrl: input.thumbnailUrl || (input.kind === "video" ? null : input.url),
    }),
  });
  const payload = await response.json().catch(() => ({})) as { asset?: { id?: string }; error?: string };
  if (!response.ok || !payload.asset?.id) {
    throw new Error(payload.error || "未能保存为项目素材");
  }
  return payload.asset.id;
}

export async function copyAssetToProject(sourceAssetId: string, targetProjectId: string) {
  const response = await authFetch("/api/assets/copy-to-project", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sourceAssetId, targetProjectId }),
  });
  const payload = await response.json().catch(() => ({})) as {
    asset?: { id?: string; imageUrl?: string | null; thumbnailUrl?: string | null };
    error?: string;
  };
  if (!response.ok || !payload.asset?.id || !payload.asset.imageUrl) {
    throw new Error(payload.error || "资产副本创建失败");
  }
  return {
    id: payload.asset.id,
    url: payload.asset.imageUrl,
    thumbnailUrl: payload.asset.thumbnailUrl || payload.asset.imageUrl,
  };
}
