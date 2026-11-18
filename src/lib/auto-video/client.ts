import { authFetch } from "@/store/auth";
import type { AutoVideoInput, AutoVideoPlan } from "@/lib/auto-video/domain";
import type { ReferenceAnalysis, ReferencePlatform } from "@/lib/auto-video/reference-analysis";
import type { ImportedReferenceMedia } from "@/lib/auto-video/reference-import";
import {
  aggregateAutoVideoStatus,
  isAutoVideoTerminalStatus,
  isAutoVideoVariantTerminalStatus,
} from "@/lib/auto-video/status";

export type AutoVideoVariant = {
  id: string;
  batchId: string;
  taskId?: string | null;
  videoType: string;
  status: string;
  plan: AutoVideoPlan;
  subtitleSrt: string;
  revisionOfId?: string | null;
  revision?: number;
  videoUrl?: string | null;
  providerVideoUrl?: string | null;
  playbackUrl?: string | null;
  storageStatus?: string;
  storageError?: string | null;
  isAdopted?: boolean;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AutoVideoBatch = {
  id: string;
  projectId: string;
  mode: string;
  status: string;
  input?: Partial<AutoVideoInput>;
  referenceVideoUrl?: string | null;
  adoptedVariantId?: string | null;
  adoptedAt?: string | null;
  variants: AutoVideoVariant[];
  createdAt: string;
  updatedAt: string;
};

export type UploadedAutoVideoAsset = {
  url: string;
  fileName: string;
  size: number;
  assetId?: string;
};

export type ImportedAutoVideoReference = ImportedReferenceMedia & {
  assetId?: string;
  fileName?: string;
};

export type AutoVideoLibraryItem = {
  id: string;
  title: string;
  url: string;
  thumbnailUrl?: string;
  type?: string;
  duration?: number | null;
  storageStatus?: "available" | "missing" | "unavailable";
  readabilityStatus?: string;
  frameIndexStatus?: string;
  selectable?: boolean;
};

export type AutoVideoSourceLibrary = {
  images: AutoVideoLibraryItem[];
  videos: AutoVideoLibraryItem[];
};

export type AccountGeneratedVideo = {
  id: string;
  kind: "video_task" | "render_job" | "uploaded_asset";
  title: string;
  projectId: string;
  projectTitle: string;
  canDelete: boolean;
  videoUrl: string | null;
  playbackUrl: string | null;
  previewUrl: string | null;
  posterUrl: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  createdAt: string;
};

export type AccountGeneratedImage = {
  id: string;
  title: string;
  type: string;
  projectId: string;
  projectTitle: string;
  canDelete: boolean;
  url: string;
  thumbnailUrl: string;
  createdAt: string;
};

export type AccountPersonalAssets = {
  images: AccountGeneratedImage[];
  videos: AccountGeneratedVideo[];
};

export type AccountPersonalAssetsPage = AccountPersonalAssets & {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type AutoVideoSourceLibraryOptions = Readonly<{
  surface?: "video_studio";
}>;

type JsonRecord = Record<string, unknown>;

export class AutoVideoSubmissionError extends Error {
  constructor(message: string, readonly batchId?: string) {
    super(message);
    this.name = "AutoVideoSubmissionError";
  }
}

async function responseError(response: Response, fallback: string) {
  const payload = await response.json().catch(() => ({})) as { error?: string; errorMessage?: string; message?: string };
  return payload.error || payload.errorMessage || payload.message || `${fallback}（HTTP ${response.status}）`;
}

function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" ? value as JsonRecord : {};
}

function parsePlan(value: unknown): AutoVideoPlan {
  if (typeof value === "string") {
    try { return JSON.parse(value) as AutoVideoPlan; } catch { return {} as AutoVideoPlan; }
  }
  return asRecord(value) as AutoVideoPlan;
}

function normalizeVariant(value: unknown): AutoVideoVariant {
  const item = asRecord(value);
  const task = asRecord(item.task);
  return {
    id: String(item.id || ""),
    batchId: String(item.batchId || ""),
    taskId: item.taskId == null ? null : String(item.taskId),
    videoType: String(item.videoType || "custom"),
    status: String(item.status || task.status || "pending"),
    plan: parsePlan(item.plan ?? item.planJson),
    subtitleSrt: String(item.subtitleSrt || ""),
    revisionOfId: item.revisionOfId == null ? null : String(item.revisionOfId),
    revision: Number(item.revision || 1),
    videoUrl: item.videoUrl == null && task.videoUrl == null ? null : String(item.videoUrl || task.videoUrl),
    playbackUrl: typeof item.playbackUrl === "string" ? item.playbackUrl : null,
    providerVideoUrl: item.providerVideoUrl == null && task.providerVideoUrl == null ? null : String(item.providerVideoUrl || task.providerVideoUrl),
    storageStatus: String(item.storageStatus || task.storageStatus || "not_required"),
    storageError: item.storageError == null && task.storageError == null ? null : String(item.storageError || task.storageError),
    isAdopted: Boolean(item.isAdopted),
    errorMessage: item.errorMessage == null && task.errorMessage == null ? null : String(item.errorMessage || task.errorMessage),
    createdAt: String(item.createdAt || ""),
    updatedAt: String(item.updatedAt || item.createdAt || ""),
  };
}

function normalizeBatch(value: unknown): AutoVideoBatch {
  const item = asRecord(value);
  let input: Partial<AutoVideoInput> | undefined;
  if (typeof item.input === "object" && item.input) input = item.input as Partial<AutoVideoInput>;
  if (typeof item.inputJson === "string") {
    try { input = JSON.parse(item.inputJson) as Partial<AutoVideoInput>; } catch { /* malformed persisted input stays unavailable */ }
  }
  return {
    id: String(item.id || ""),
    projectId: String(item.projectId || ""),
    mode: String(item.mode || input?.mode || "generate"),
    status: String(item.status || "pending"),
    input,
    referenceVideoUrl: item.referenceVideoUrl == null ? null : String(item.referenceVideoUrl),
    adoptedVariantId: item.adoptedVariantId == null ? null : String(item.adoptedVariantId),
    adoptedAt: item.adoptedAt == null ? null : String(item.adoptedAt),
    variants: Array.isArray(item.variants) ? item.variants.map(normalizeVariant) : [],
    createdAt: String(item.createdAt || ""),
    updatedAt: String(item.updatedAt || item.createdAt || ""),
  };
}

function batchFromPayload(payload: unknown) {
  const body = asRecord(payload);
  return normalizeBatch(body.batch ?? body.data ?? body);
}

export async function uploadAutoVideoAsset(file: File, projectId: string): Promise<UploadedAutoVideoAsset> {
  const body = new FormData();
  body.append("file", file);
  body.append("projectId", projectId);
  const response = await authFetch("/api/video/auto-cut/assets", { method: "POST", body });
  if (!response.ok) throw new Error(await responseError(response, "素材上传失败"));
  const payload = asRecord(await response.json());
  if (!payload.url) throw new Error("上传服务没有返回可用素材地址");
  return {
    url: String(payload.url),
    fileName: String(payload.fileName || payload.file_name || file.name),
    size: Number(payload.size || file.size),
    assetId: typeof payload.assetId === "string" ? payload.assetId : undefined,
  };
}

export async function polishAutoVideoProductInfo(input: {
  projectId: string;
  productInfo: string;
  mode: string;
  videoType: string;
  market: string;
  language: string;
  ratio: string;
  duration: number;
  subtitleMode: string;
}) {
  const response = await authFetch("/api/video/auto-cut/polish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await responseError(response, "商品信息润色失败"));
  const payload = asRecord(await response.json());
  const polishedText = stringValue(payload.polishedText);
  if (!polishedText) throw new Error("润色服务没有返回可用内容");
  return polishedText;
}

export async function analyzeAutoVideoReference(input: {
  projectId: string;
  referenceVideoUrl: string;
  platform: ReferencePlatform;
  productImageUrl?: string;
  productInfo?: string;
}) {
  const response = await authFetch("/api/video/auto-cut/analyze-reference", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await responseError(response, "参考视频分析失败"));
  const payload = asRecord(await response.json());
  const analysis = asRecord(payload.analysis);
  if (!analysis.platform || !Array.isArray(analysis.shots)) throw new Error("视频分析服务没有返回可用结构");
  return analysis as unknown as ReferenceAnalysis;
}

export async function importAutoVideoReference(input: {
  projectId: string;
  shareText: string;
  rightsConfirmed: boolean;
}): Promise<ImportedAutoVideoReference> {
  const response = await authFetch("/api/video/auto-cut/import-reference", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "import", ...input }),
  });
  if (!response.ok) throw new Error(await responseError(response, "参考视频导入失败"));
  return await response.json() as ImportedAutoVideoReference;
}

export async function clipAutoVideoReference(input: {
  projectId: string;
  sourceUrl: string;
  platform: "douyin" | "xiaohongshu";
  startSeconds: number;
  durationSeconds: 5 | 8 | 10 | 15;
  rightsConfirmed: boolean;
}): Promise<ImportedAutoVideoReference> {
  const response = await authFetch("/api/video/auto-cut/import-reference", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "clip", ...input }),
  });
  if (!response.ok) throw new Error(await responseError(response, "参考片段截取失败"));
  return await response.json() as ImportedAutoVideoReference;
}

export async function listAutoVideoSourceLibrary(projectId: string, options: AutoVideoSourceLibraryOptions = {}): Promise<AutoVideoSourceLibrary> {
  const query = new URLSearchParams({ projectId });
  if (options.surface) query.set("surface", options.surface);
  const response = await authFetch(`/api/video/auto-cut/assets?${query.toString()}`, { cache: "no-store" });
  if (!response.ok) throw new Error(await responseError(response, "项目素材读取失败"));
  const payload = asRecord(await response.json());
  const normalize = (value: unknown): AutoVideoLibraryItem[] => Array.isArray(value)
    ? value.map((item) => {
      const source = asRecord(item);
      const storageStatus: AutoVideoLibraryItem["storageStatus"] = source.storageStatus === "available"
        ? "available"
        : source.storageStatus === "missing"
          ? "missing"
          : source.storageStatus === "unavailable"
            ? "unavailable"
            : undefined;
      return {
        id: String(source.id || ""),
        title: String(source.title || "未命名素材"),
        url: String(source.url || ""),
        thumbnailUrl: source.thumbnailUrl == null ? undefined : String(source.thumbnailUrl),
        type: source.type == null ? undefined : String(source.type),
        duration: typeof source.duration === "number" ? source.duration : null,
        ...(storageStatus ? { storageStatus } : {}),
        ...(typeof source.readabilityStatus === "string" ? { readabilityStatus: source.readabilityStatus } : {}),
        ...(typeof source.frameIndexStatus === "string" ? { frameIndexStatus: source.frameIndexStatus } : {}),
        ...(typeof source.selectable === "boolean" ? { selectable: source.selectable } : {}),
      };
    }).filter((item) => Boolean(item.id && item.url)) : [];
  return { images: normalize(payload.images), videos: normalize(payload.videos) };
}

export async function listAccountAssets(): Promise<AccountPersonalAssets> {
  const response = await authFetch("/api/video/assets", { cache: "no-store" });
  const payload = asRecord(await response.json().catch(() => ({})));
  if (!response.ok || !Array.isArray(payload.videos)) throw new Error(await responseError(response, "账号视频读取失败"));
  const videos = normalizeAccountVideos(payload.videos);
  if (Array.isArray(payload.images)) return { images: normalizeAccountImages(payload.images), videos };
  const fallback = await listAccountAssetsFallback();
  const dedupedVideos = new Map<string, AccountGeneratedVideo>();
  for (const video of [...videos, ...fallback.videos]) {
    dedupedVideos.set(video.videoUrl || video.id, video);
  }
  return { images: fallback.images, videos: [...dedupedVideos.values()] };
}

export async function listAccountAssetsPage(page: number, pageSize: number): Promise<AccountPersonalAssetsPage> {
  const safePage = Math.max(1, Math.trunc(page) || 1);
  const safePageSize = Math.min(100, Math.max(1, Math.trunc(pageSize) || 24));
  const query = new URLSearchParams({
    unified: "1",
    page: String(safePage),
    pageSize: String(safePageSize),
  });
  const response = await authFetch(`/api/video/assets?${query}`, { cache: "no-store" });
  const payload = asRecord(await response.json().catch(() => ({})));
  if (response.ok && Array.isArray(payload.items)) {
    const items = payload.items.map(asRecord);
    const total = typeof payload.total === "number" ? Math.max(0, payload.total) : items.length;
    return {
      images: normalizeAccountImages(items.filter((item) => item.assetKind === "image")),
      videos: normalizeAccountVideos(items.filter((item) => item.assetKind === "video")),
      total,
      page: typeof payload.page === "number" ? payload.page : safePage,
      pageSize: typeof payload.pageSize === "number" ? payload.pageSize : safePageSize,
      totalPages: typeof payload.totalPages === "number"
        ? payload.totalPages
        : Math.max(1, Math.ceil(total / safePageSize)),
    };
  }

  // Backward compatibility for deployments that still return the legacy unpaginated shape.
  const legacy = await listAccountAssets();
  const allItems = [
    ...legacy.images.map((item) => ({ assetKind: "image" as const, item })),
    ...legacy.videos.map((item) => ({ assetKind: "video" as const, item })),
  ].sort((left, right) => right.item.createdAt.localeCompare(left.item.createdAt));
  const total = allItems.length;
  const start = (safePage - 1) * safePageSize;
  const pageItems = allItems.slice(start, start + safePageSize);
  return {
    images: pageItems.filter((item) => item.assetKind === "image").map((item) => item.item as AccountGeneratedImage),
    videos: pageItems.filter((item) => item.assetKind === "video").map((item) => item.item as AccountGeneratedVideo),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(1, Math.ceil(total / safePageSize)),
  };
}

export async function listAccountGeneratedVideos(): Promise<AccountGeneratedVideo[]> {
  const response = await authFetch("/api/video/assets", { cache: "no-store" });
  const payload = asRecord(await response.json().catch(() => ({})));
  if (!response.ok || !Array.isArray(payload.videos)) throw new Error(await responseError(response, "账号视频读取失败"));
  return normalizeAccountVideos(payload.videos);
}

function normalizeAccountVideos(values: readonly unknown[]): AccountGeneratedVideo[] {
  return values.flatMap((value) => {
    const item = asRecord(value);
    if (!item.id || !item.projectId) return [];
    return [{
      id: String(item.id),
      kind: item.kind === "render_job"
        ? "render_job" as const
        : item.kind === "uploaded_asset"
          ? "uploaded_asset" as const
          : "video_task" as const,
      title: String(item.title || "生成视频"),
      projectId: String(item.projectId),
      projectTitle: String(item.projectTitle || "未命名项目"),
      canDelete: item.canDelete === true,
      videoUrl: item.videoUrl == null ? null : String(item.videoUrl),
      playbackUrl: item.playbackUrl == null ? null : String(item.playbackUrl),
      previewUrl: item.previewUrl == null ? null : String(item.previewUrl),
      posterUrl: item.posterUrl == null ? null : String(item.posterUrl),
      thumbnailUrl: item.thumbnailUrl == null ? null : String(item.thumbnailUrl),
      duration: typeof item.duration === "number" ? item.duration : null,
      createdAt: String(item.createdAt || ""),
    }];
  }).sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

function normalizeAccountImages(values: readonly unknown[]): AccountGeneratedImage[] {
  return values.flatMap((value) => {
    const item = asRecord(value);
    if (!item.id || !item.projectId || typeof item.url !== "string" || !item.url) return [];
    return [{
      id: String(item.id),
      title: String(item.title || "生成图片"),
      type: String(item.type || "image"),
      projectId: String(item.projectId),
      projectTitle: String(item.projectTitle || "未命名项目"),
      canDelete: item.canDelete === true,
      url: item.url,
      thumbnailUrl: typeof item.thumbnailUrl === "string" && item.thumbnailUrl ? item.thumbnailUrl : item.url,
      createdAt: String(item.createdAt || ""),
    }];
  }).sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

async function listAccountAssetsFallback(): Promise<AccountPersonalAssets> {
  const projectsResponse = await authFetch("/api/projects?withPreviews=1", { cache: "no-store" });
  if (!projectsResponse.ok) return { images: [], videos: [] };
  const payload = asRecord(await projectsResponse.json().catch(() => ({})));
  const projects = Array.isArray(payload.projects) ? payload.projects.map(asRecord) : [];
  const perProject = await Promise.all(projects.flatMap((project) => {
    const projectId = stringValue(project.id);
    return projectId ? [projectId] : [];
  }).map(async (projectId) => {
    const response = await authFetch(`/api/video/auto-cut/assets?projectId=${encodeURIComponent(projectId)}`, { cache: "no-store" });
    if (!response.ok) return { images: [], videos: [] };
    const data = asRecord(await response.json().catch(() => ({})));
    const project = projects.find((item) => stringValue(item.id) === projectId);
    const images = (Array.isArray(data.images) ? data.images : []).map(asRecord);
    const videos = (Array.isArray(data.videos) ? data.videos : []).map(asRecord);
    if (!images.length && !videos.length) return { images: [], videos: [] };
    const assetsResponse = await authFetch(`/api/assets?projectId=${encodeURIComponent(projectId)}`, { cache: "no-store" });
    if (!assetsResponse.ok) return { images: [], videos: [] };
    const assetsPayload = asRecord(await assetsResponse.json().catch(() => ({})));
    const validAssetIds = new Set<string>();
    const createdAtById = new Map<string, string>();
    if (Array.isArray(assetsPayload.assets)) {
      for (const value of assetsPayload.assets) {
        const asset = asRecord(value);
        const id = stringValue(asset.id);
        if (!id) continue;
        validAssetIds.add(id);
        const createdAt = stringValue(asset.createdAt);
        if (createdAt) createdAtById.set(id, createdAt);
      }
    }
    const normalizedImages = normalizeAccountImages(images
      .filter((item) => {
        const id = stringValue(item.id);
        return id.startsWith("source-media-") || validAssetIds.has(id);
      })
      .map((item) => ({
        ...item,
        projectId,
        projectTitle: stringValue(project?.title) || "未命名项目",
        canDelete: false,
        createdAt: stringValue(item.createdAt) || createdAtById.get(stringValue(item.id)) || "",
      })))
      .filter((item) => Boolean(item.createdAt));
    const normalizedVideos = normalizeAccountVideos(videos
      .filter((item) => {
        const id = stringValue(item.id);
        return id.startsWith("source-media-") || validAssetIds.has(id);
      })
      .map((item) => {
        const url = stringValue(item.url);
        return {
          id: stringValue(item.id),
          kind: "uploaded_asset",
          title: stringValue(item.title) || "上传视频",
          projectId,
          projectTitle: stringValue(project?.title) || "未命名项目",
          canDelete: false,
          videoUrl: url || null,
          playbackUrl: null,
          previewUrl: url || null,
          posterUrl: stringValue(item.thumbnailUrl) || null,
          thumbnailUrl: stringValue(item.thumbnailUrl) || null,
          duration: typeof item.duration === "number" ? item.duration : null,
          createdAt: stringValue(item.createdAt) || createdAtById.get(stringValue(item.id)) || "",
        };
      }))
      .filter((item) => Boolean(item.createdAt));
    return { images: normalizedImages, videos: normalizedVideos };
  }));
  const seenImages = new Set<string>();
  const images = perProject.flatMap((item) => item.images).filter((item) => {
    const key = item.url || item.id;
    if (seenImages.has(key)) return false;
    seenImages.add(key);
    return true;
  }).sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  const seenVideos = new Set<string>();
  const videos = perProject.flatMap((item) => item.videos).filter((item) => {
    const key = item.videoUrl || item.id;
    if (seenVideos.has(key)) return false;
    seenVideos.add(key);
    return true;
  }).sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  return { images, videos };
}

export async function adoptAccountGeneratedVideo(projectId: string, videoAssetId: string) {
  const response = await authFetch("/api/video/assets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "adopt_video", projectId, videoAssetId }),
  });
  const payload = asRecord(await response.json().catch(() => ({})));
  if (!response.ok || !payload.sourceMedia) throw new Error(await responseError(response, "视频导入失败"));
  return asRecord(payload.sourceMedia);
}

export async function deleteAccountGeneratedVideo(videoAssetId: string) {
  const response = await authFetch("/api/video/assets", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoAssetId }),
  });
  const payload = asRecord(await response.json().catch(() => ({})));
  if (!response.ok) {
    throw new Error(typeof payload.error === "string" ? payload.error : `视频删除失败（HTTP ${response.status}）`);
  }
  return payload;
}

function studioVideoPath(projectId: string) {
  return `/api/video/editing/projects/${encodeURIComponent(projectId)}/studio-video`;
}

export async function createAutoVideo(input: AutoVideoInput, requestId: string, studio = false): Promise<AutoVideoBatch> {
  const response = await authFetch(studio ? studioVideoPath(input.projectId) : "/api/video/auto-cut", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": requestId },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const payload = asRecord(await response.json().catch(() => ({})));
    const message = stringValue(payload.error) || stringValue(payload.errorMessage) || stringValue(payload.message) || `自动成片任务提交失败（HTTP ${response.status}）`;
    throw new AutoVideoSubmissionError(message, stringValue(payload.batchId) || undefined);
  }
  return batchFromPayload(await response.json());
}

export async function listAutoVideos(projectId: string, studio = false): Promise<AutoVideoBatch[]> {
  const response = await authFetch(studio ? studioVideoPath(projectId) : `/api/video/auto-cut?projectId=${encodeURIComponent(projectId)}`, { cache: "no-store" });
  if (!response.ok) throw new Error(await responseError(response, "自动成片历史读取失败"));
  const payload = asRecord(await response.json());
  const items = payload.batches ?? payload.items ?? payload.data;
  return Array.isArray(items) ? items.map(normalizeBatch) : [];
}

export async function pollAutoVideo(batchId: string, studioProjectId?: string): Promise<AutoVideoBatch> {
  const response = studioProjectId
    ? await authFetch(`${studioVideoPath(studioProjectId)}?batchId=${encodeURIComponent(batchId)}`, { method: "POST", cache: "no-store" })
    : await authFetch(`/api/video/auto-cut/${encodeURIComponent(batchId)}`, { cache: "no-store" });
  if (!response.ok) throw new Error(await responseError(response, "自动成片状态查询失败"));
  return batchFromPayload(await response.json());
}

export async function requestAutoVideoRevision(input: {
  projectId: string;
  batchId: string;
  variantId: string;
  instruction: string;
  requestId: string;
  studio?: boolean;
}): Promise<AutoVideoBatch> {
  const revision = { sourceVariantId: input.variantId, instruction: input.instruction };
  const url = input.studio
    ? `/api/video/editing/projects/${encodeURIComponent(input.projectId)}/studio-video`
    : `/api/video/auto-cut/${encodeURIComponent(input.batchId)}/revisions`;
  const response = await authFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": input.requestId },
    body: JSON.stringify(input.studio ? { revision: { batchId: input.batchId, ...revision } } : { projectId: input.projectId, ...revision }),
  });
  if (!response.ok) throw new Error(await responseError(response, "微调版本提交失败"));
  return batchFromPayload(await response.json());
}

export async function retryAutoVideoVariant(input: {
  batchId: string;
  variantId: string;
  requestId: string;
}): Promise<AutoVideoBatch> {
  const response = await authFetch(`/api/video/auto-cut/${encodeURIComponent(input.batchId)}/variants/${encodeURIComponent(input.variantId)}/retry`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": input.requestId },
    body: JSON.stringify({ requestId: input.requestId }),
  });
  if (!response.ok) throw new Error(await responseError(response, "候选重新提交失败"));
  return batchFromPayload(await response.json());
}

export async function stopTrackingAutoVideoVariant(input: { batchId: string; variantId: string }): Promise<AutoVideoBatch> {
  const response = await authFetch(`/api/video/auto-cut/${encodeURIComponent(input.batchId)}/variants/${encodeURIComponent(input.variantId)}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(await responseError(response, "停止跟踪失败"));
  return batchFromPayload(await response.json());
}

export async function retryAutoVideoVariantStorage(input: { batchId: string; variantId: string }): Promise<AutoVideoBatch> {
  const response = await authFetch(`/api/video/auto-cut/${encodeURIComponent(input.batchId)}/variants/${encodeURIComponent(input.variantId)}/storage-retry`, {
    method: "POST",
  });
  if (!response.ok) throw new Error(await responseError(response, "成片落库重试失败"));
  return batchFromPayload(await response.json());
}

export async function adoptAutoVideoVariant(input: { batchId: string; variantId: string }): Promise<AutoVideoBatch> {
  const response = await authFetch(`/api/video/auto-cut/${encodeURIComponent(input.batchId)}/variants/${encodeURIComponent(input.variantId)}/adopt`, {
    method: "POST",
  });
  if (!response.ok) throw new Error(await responseError(response, "采用成片失败"));
  return batchFromPayload(await response.json());
}

export async function downloadAutoVideoVariant(input: { batchId: string; variantId: string }) {
  const response = await authFetch(`/api/video/auto-cut/${encodeURIComponent(input.batchId)}/variants/${encodeURIComponent(input.variantId)}/download`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(await responseError(response, "成片下载失败"));
  const blob = await response.blob();
  const contentDisposition = response.headers.get("content-disposition") || "";
  const filename = /filename="?([^";]+)"?/i.exec(contentDisposition)?.[1] || `moyag-${input.variantId}.mp4`;
  return { blob, filename };
}

export async function archiveAutoVideoBatch(batchId: string): Promise<void> {
  const response = await authFetch(`/api/video/auto-cut/${encodeURIComponent(batchId)}`, { method: "DELETE" });
  if (!response.ok) throw new Error(await responseError(response, "归档自动剪辑任务失败"));
}

export function isAutoVideoTerminal(status: string) {
  return isAutoVideoTerminalStatus(status);
}

export function getAutoVideoBatchStatus(batch: AutoVideoBatch) {
  return aggregateAutoVideoStatus(batch.variants.map((variant) => variant.status), batch.status);
}

export function isAutoVideoBatchTerminal(batch: AutoVideoBatch) {
  return batch.variants.length > 0
    && batch.variants.every((variant) => isAutoVideoVariantTerminalStatus(variant.status, variant.taskId, variant.errorMessage));
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}
