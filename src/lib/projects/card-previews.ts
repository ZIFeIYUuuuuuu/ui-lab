import type { ProjectPreviewTile } from "@/store/moyag";

export const PROJECT_COVER_LIMIT = 4;

const VIDEO_FILE_RE = /\.(?:mp4|mov|webm|m4v|avi|mkv)(?:[?#]|$)/i;

type ProjectCoverCounts = Readonly<{
  assets?: number;
  videoTasks?: number;
  sourceMedia?: number;
  canvasAssets?: number;
}>;

export function projectCoverCount(counts?: ProjectCoverCounts | null): number {
  const total = (counts?.assets || 0)
    + (counts?.videoTasks || 0)
    + (counts?.sourceMedia || 0)
    + (counts?.canvasAssets || 0);
  return Math.min(PROJECT_COVER_LIMIT, Math.max(0, total));
}

export function isVideoFileUrl(value: string): boolean {
  return VIDEO_FILE_RE.test(value);
}

/**
 * 受保护的同源缩略图不能直接塞给 <img>:带 ticket 会过期,不带 ticket 时
 * <img> 又无法发送 Bearer。返回去掉 ticket 的同源地址,由调用方用 authFetch
 * 读取成 blob URL。
 */
export function protectedProjectCoverRequest(preview: ProjectPreviewTile): string | null {
  const parsed = parseMediaUrl(preview.posterUrl || preview.url);
  if (!parsed) return null;

  const videoAssetId = parsed.searchParams.get("id");
  if (
    (parsed.pathname === "/api/video/assets/thumbnail"
      || parsed.pathname === "/api/video/assets/playback")
    && videoAssetId
  ) {
    return `/api/video/assets/thumbnail?id=${encodeURIComponent(videoAssetId)}`;
  }

  const sourceMedia = /^(\/api\/video\/editing\/projects\/[^/]+\/source-media\/[^/]+)\/(thumbnail|preview)$/u.exec(parsed.pathname);
  if (sourceMedia) {
    // SourceMedia 的 thumbnail 路由只生成视频封面;图片素材走 preview 路由。
    return `${sourceMedia[1]}/${preview.kind === "image" ? "preview" : "thumbnail"}`;
  }

  const renderJob = /^\/api\/video\/editing\/projects\/[^/]+\/render-jobs\/([^/]+)\/(?:output|thumbnail)$/u.exec(parsed.pathname);
  if (renderJob?.[1]) {
    return `/api/video/assets/thumbnail?id=${encodeURIComponent(`render_job:${renderJob[1]}`)}`;
  }

  return null;
}

export function projectCoverCandidateKey(preview: ProjectPreviewTile): string {
  const request = protectedProjectCoverRequest(preview);
  if (request) return `protected:${request}`;

  const parsed = parseMediaUrl(preview.posterUrl || preview.url);
  if (!parsed) return `${preview.kind}:${preview.posterUrl || preview.url}`;
  parsed.searchParams.delete("ticket");
  parsed.hash = "";
  return `${preview.kind}:${parsed.toString()}`;
}

export function mergeProjectCoverCandidates(
  primary: readonly ProjectPreviewTile[],
  fallback: readonly ProjectPreviewTile[],
  coverImage: string | undefined,
  limit = PROJECT_COVER_LIMIT,
): ProjectPreviewTile[] {
  const candidates: ProjectPreviewTile[] = [];
  const seen = new Set<string>();

  const push = (preview: ProjectPreviewTile) => {
    if (!preview.url || seen.has(projectCoverCandidateKey(preview))) return;
    seen.add(projectCoverCandidateKey(preview));
    candidates.push(preview);
  };

  for (const preview of primary) push(preview);
  for (const preview of fallback) push(preview);
  if (coverImage) push({ url: coverImage, kind: "image" });

  return candidates.slice(0, Math.max(0, limit));
}

function parseMediaUrl(value: string): URL | null {
  try {
    return new URL(value, "http://local");
  } catch {
    return null;
  }
}
