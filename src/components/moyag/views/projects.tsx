"use client";
import { isEnterKey, isImeCompositionKey } from "@/lib/ime-composition";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FolderKanban, Plus, MoreVertical, Trash2, Play, PenTool, Loader2, CheckCircle2, Clapperboard, ChevronDown, Box, Pencil } from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useMoyag, type ProjectPreviewTile, type ProjectSummary } from "@/store/moyag";
import { NewProjectMenu, useCreateInto } from "@/components/moyag/new-project-menu";
import { authFetch, useAuth } from "@/store/auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { normalizeRemoteMediaUrl } from "@/lib/client/media-url";
import { PROJECT_RENAMED_EVENT } from "@/components/moyag/chat/project-auto-name";
import { PROJECT_WORKSPACE_LABELS, resolveProjectWorkspace } from "@/lib/projects/project-workspace";
import { isHiddenDraft } from "@/lib/projects/project-draft";
import {
  mergeProjectCoverCandidates,
  projectCoverCandidateKey,
  projectCoverCount,
  protectedProjectCoverRequest,
  PROJECT_COVER_LIMIT,
} from "@/lib/projects/card-previews";
import { ProjectModelPreview } from "@/components/moyag/views/project-model-preview";

function glowMove(e: { currentTarget: HTMLDivElement; clientX: number; clientY: number }) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
  const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
  el.style.setProperty("--cursor-angle", `${(Math.atan2(nx, -ny) * 180 / Math.PI).toFixed(1)}deg`);
  el.style.setProperty("--edge-proximity", Math.min(100, Math.max(Math.abs(nx), Math.abs(ny)) * 100).toFixed(1));
}

const canvasPreviewCache = new Map<string, Promise<ProjectPreviewTile[]>>();
const projectAssetPreviewCache = new Map<string, Promise<ProjectPreviewTile[]>>();
const projectModelPreviewCache = new Map<string, Promise<ProjectPreviewTile[]>>();
let accountPreviewIndexCache: Promise<Map<string, ProjectPreviewTile[]>> | null = null;

function canvasFallbackPreviews(projectId: string) {
  const cached = canvasPreviewCache.get(projectId);
  if (cached) return cached;
  const pending = (async () => {
    const response = await authFetch(`/api/canvas?projectId=${encodeURIComponent(projectId)}`, { cache: "no-store" });
    if (!response.ok) return [];
    const payload = await response.json().catch(() => ({})) as { canvases?: unknown[] };
    const canvases = (payload.canvases || [])
      .map((value) => value && typeof value === "object" ? value as Record<string, unknown> : {})
      .filter((canvas) => typeof canvas.id === "string")
      .slice(0, 4);
    const previews: ProjectPreviewTile[] = [];
    const seen = new Set<string>();
    for (const canvas of canvases) {
      const stateResponse = await authFetch(`/api/canvas/${encodeURIComponent(String(canvas.id))}/state`, { cache: "no-store" });
      if (!stateResponse.ok) continue;
      const state = await stateResponse.json().catch(() => ({})) as { elements?: unknown[] };
      for (const value of state.elements || []) {
        const element = value && typeof value === "object" ? value as Record<string, unknown> : {};
        const metadata = element.metadata && typeof element.metadata === "object"
          ? element.metadata as Record<string, unknown>
          : {};
        const assetRef = element.asset_ref && typeof element.asset_ref === "object"
          ? element.asset_ref as Record<string, unknown>
          : {};
        const kind = String(metadata.kind || assetRef.type || element.type || "");
        if (kind !== "image" && kind !== "video" && kind !== "model3d") continue;
        const rawModelUrl = [
          metadata.glbUrl,
          metadata.masterUrl,
          assetRef.file_url,
        ].find((candidate): candidate is string => typeof candidate === "string" && !!candidate);
        const rawImageUrl = [
          metadata.posterUrl,
          metadata.url,
          element.thumbnail_url,
          assetRef.url,
        ].find((candidate): candidate is string => typeof candidate === "string" && !!candidate);
        const rawUrl = kind === "model3d" ? rawModelUrl : rawImageUrl;
        if (!rawUrl) continue;
        const rawPoster = kind === "model3d" && rawImageUrl !== rawUrl ? rawImageUrl : undefined;
        const preview: ProjectPreviewTile = {
          url: normalizeRemoteMediaUrl(rawUrl) || rawUrl,
          kind: kind === "video" ? "video" as const : kind === "model3d" ? "model3d" as const : "image" as const,
          ...(rawPoster ? { posterUrl: normalizeRemoteMediaUrl(rawPoster) || rawPoster } : {}),
        };
        const key = projectCoverCandidateKey(preview);
        if (!seen.has(key)) {
          seen.add(key);
          previews.push(preview);
        }
        if (previews.length >= PROJECT_COVER_LIMIT) return previews;
      }
    }
    return previews;
  })().catch(() => []);
  canvasPreviewCache.set(projectId, pending);
  return pending;
}

function pushProjectPreview(
  index: Map<string, ProjectPreviewTile[]>,
  projectId: string,
  preview: ProjectPreviewTile,
) {
  const previews = index.get(projectId) || [];
  const key = projectCoverCandidateKey(preview);
  if (previews.some((item) => projectCoverCandidateKey(item) === key)) return;
  previews.push(preview);
  index.set(projectId, previews);
}

function previewsFromVideoAssetPage(payload: unknown): Readonly<{
  items: readonly unknown[];
  totalPages: number;
}> {
  const value = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  if (Array.isArray(value.items)) {
    return {
      items: value.items,
      totalPages: Math.max(1, Number(value.totalPages) || 1),
    };
  }
  return {
    items: [
      ...(Array.isArray(value.images) ? value.images.map((item) => ({ assetKind: "image", item })) : []),
      ...(Array.isArray(value.videos) ? value.videos.map((item) => ({ assetKind: "video", item })) : []),
    ],
    totalPages: 1,
  };
}

function accountPreviewIndex(payload: unknown, index: Map<string, ProjectPreviewTile[]>) {
  const structured = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const entries = Array.isArray(structured.items)
    ? structured.items
    : [
        ...(Array.isArray(structured.images) ? structured.images.map((item) => ({ assetKind: "image", item })) : []),
        ...(Array.isArray(structured.videos) ? structured.videos.map((item) => ({ assetKind: "video", item })) : []),
      ];
  for (const raw of entries) {
    const entry = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
    const item = entry.item && typeof entry.item === "object"
      ? entry.item as Record<string, unknown>
      : entry;
    const projectId = typeof item.projectId === "string" ? item.projectId : "";
    if (!projectId) continue;
    const assetKind = entry.assetKind === "image" ? "image" : "video";
    if (assetKind === "image") {
      const url = typeof item.thumbnailUrl === "string"
        ? item.thumbnailUrl
        : typeof item.url === "string" ? item.url : "";
      if (url) pushProjectPreview(index, projectId, { url, kind: "image" });
      continue;
    }
    const posterUrl = typeof item.thumbnailUrl === "string"
      ? item.thumbnailUrl
      : typeof item.posterUrl === "string" ? item.posterUrl : "";
    const url = posterUrl
      || (typeof item.url === "string" ? item.url : "")
      || (typeof item.videoUrl === "string" ? item.videoUrl : "");
    if (url) pushProjectPreview(index, projectId, { url, kind: "video", ...(posterUrl ? { posterUrl } : {}) });
  }
}

function loadAccountPreviewIndex() {
  if (accountPreviewIndexCache) return accountPreviewIndexCache;
  accountPreviewIndexCache = (async () => {
    const index = new Map<string, ProjectPreviewTile[]>();
    const firstResponse = await authFetch("/api/video/assets?unified=1&page=1&pageSize=100", { cache: "no-store" });
    if (!firstResponse.ok) return index;
    const firstPayload = await firstResponse.json().catch(() => ({}));
    const first = previewsFromVideoAssetPage(firstPayload);
    accountPreviewIndex(firstPayload, index);
    const pageCount = Math.min(first.totalPages, 5);
    if (pageCount > 1) {
      const remaining = await Promise.all(
        Array.from({ length: pageCount - 1 }, (_, offset) => {
          const page = offset + 2;
          return authFetch(`/api/video/assets?unified=1&page=${page}&pageSize=100`, { cache: "no-store" })
            .then((response) => response.ok ? response.json().catch(() => ({})) : {})
            .catch(() => ({}));
        }),
      );
      for (const payload of remaining) accountPreviewIndex(payload, index);
    } else if (first.items.length === 0) {
      const fallbackResponse = await authFetch("/api/video/assets", { cache: "no-store" });
      if (fallbackResponse.ok) accountPreviewIndex(await fallbackResponse.json().catch(() => ({})), index);
    }
    return index;
  })().catch(() => new Map<string, ProjectPreviewTile[]>());
  return accountPreviewIndexCache;
}

function projectAssetPreviews(projectId: string) {
  const cached = projectAssetPreviewCache.get(projectId);
  if (cached) return cached;
  const pending = authFetch(`/api/video/auto-cut/assets?projectId=${encodeURIComponent(projectId)}`, { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) return [];
      const payload = await response.json().catch(() => ({})) as { images?: unknown[]; videos?: unknown[] };
      const previews: ProjectPreviewTile[] = [];
      const seen = new Set<string>();
      const push = (preview: ProjectPreviewTile) => {
        const key = projectCoverCandidateKey(preview);
        if (seen.has(key)) return;
        seen.add(key);
        previews.push(preview);
      };
      for (const value of payload.images || []) {
        const item = value && typeof value === "object" ? value as Record<string, unknown> : {};
        const url = typeof item.thumbnailUrl === "string"
          ? item.thumbnailUrl
          : typeof item.url === "string" ? item.url : "";
        if (url) push({ url, kind: "image" });
      }
      for (const value of payload.videos || []) {
        const item = value && typeof value === "object" ? value as Record<string, unknown> : {};
        const url = typeof item.url === "string" ? item.url : "";
        if (url) push({ url, kind: "video" });
      }
      return previews.slice(0, PROJECT_COVER_LIMIT);
    })
    .catch(() => []);
  projectAssetPreviewCache.set(projectId, pending);
  return pending;
}

function projectModelPreviews(projectId: string) {
  const cached = projectModelPreviewCache.get(projectId);
  if (cached) return cached;
  const pending = Promise.all([
    authFetch(`/api/cad/models?projectId=${encodeURIComponent(projectId)}`, { cache: "no-store" })
      .then(async (response) => response.ok ? response.json().catch(() => ({})) : {})
      .catch(() => ({})),
    authFetch(`/api/assets?projectId=${encodeURIComponent(projectId)}`, { cache: "no-store" })
      .then(async (response) => response.ok ? response.json().catch(() => ({})) : {})
      .catch(() => ({})),
  ]).then(([cadPayload, assetPayload]) => {
    const previews: ProjectPreviewTile[] = [];
    const seen = new Set<string>();
    const push = (preview: ProjectPreviewTile) => {
      const key = projectCoverCandidateKey(preview);
      if (seen.has(key)) return;
      seen.add(key);
      previews.push(preview);
    };

    const models = (cadPayload as { models?: unknown[] }).models || [];
    for (const value of models) {
      const model = value && typeof value === "object" ? value as Record<string, unknown> : {};
      const glbUrl = typeof model.glbUrl === "string" ? normalizeRemoteMediaUrl(model.glbUrl) || model.glbUrl : "";
      if (model.status !== "ready" || !glbUrl) continue;
      const posterUrl = typeof model.posterUrl === "string"
        ? normalizeRemoteMediaUrl(model.posterUrl) || model.posterUrl
        : undefined;
      push({ url: glbUrl, kind: "model3d", ...(posterUrl ? { posterUrl } : {}) });
      if (previews.length >= PROJECT_COVER_LIMIT) return previews;
    }

    const assets = (assetPayload as { assets?: unknown[] }).assets || [];
    for (const value of assets) {
      const asset = value && typeof value === "object" ? value as Record<string, unknown> : {};
      if (asset.type !== "model3d" || asset.status !== "done") continue;
      const rawModelUrl = typeof asset.fileUrl === "string" ? asset.fileUrl : "";
      if (!rawModelUrl) continue;
      const modelUrl = normalizeRemoteMediaUrl(rawModelUrl) || rawModelUrl;
      const rawPosterUrl = typeof asset.thumbnailUrl === "string"
        ? asset.thumbnailUrl
        : typeof asset.imageUrl === "string" ? asset.imageUrl : "";
      const posterUrl = rawPosterUrl ? normalizeRemoteMediaUrl(rawPosterUrl) || rawPosterUrl : undefined;
      push({ url: modelUrl, kind: "model3d", ...(posterUrl ? { posterUrl } : {}) });
      if (previews.length >= PROJECT_COVER_LIMIT) break;
    }
    return previews.slice(0, PROJECT_COVER_LIMIT);
  }).catch(() => []);
  projectModelPreviewCache.set(projectId, pending);
  return pending;
}

const STATUS_MAP: Record<string, { label: string; color: string; icon: typeof Loader2 }> = {
  draft: { label: "草稿", color: "bg-muted text-muted-foreground", icon: Loader2 },
  confirming: { label: "确认中", color: "bg-amber-500/15 text-amber-600", icon: Loader2 },
  running: { label: "生成中", color: "bg-[#C94E58]/15 text-[#E87D70]", icon: Loader2 },
  done: { label: "已完成", color: "bg-emerald-500/15 text-emerald-600", icon: CheckCircle2 },
  failed: { label: "失败", color: "bg-destructive/15 text-destructive", icon: CheckCircle2 },
};

/**
 * 项目库是 dynamic(ssr:false) 页面，从画布返回时会重新挂载。
 * 缓存按登录身份隔离:返回时先显示上次结果并明确标注刷新中，避免旧版
 * `projects=[]` 首帧直接闪成「还没有项目」。
 */
let projectsCache: { identityId: string | undefined; projects: ProjectSummary[] } | null = null;

function cachedProjectsFor(identityId: string | undefined): ProjectSummary[] {
  return projectsCache && projectsCache.identityId === identityId ? projectsCache.projects : [];
}

function CoverMedia({
  preview,
  onFailed,
}: {
  preview: ProjectPreviewTile;
  onFailed: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const failedRef = useRef(false);
  const onFailedRef = useRef(onFailed);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const candidateKey = projectCoverCandidateKey(preview);
  const request = useMemo(() => protectedProjectCoverRequest(preview), [preview]);

  useEffect(() => {
    onFailedRef.current = onFailed;
  }, [onFailed]);

  const fail = useCallback(() => {
    if (failedRef.current) return;
    failedRef.current = true;
    onFailedRef.current();
  }, []);

  useEffect(() => {
    if (!request) return;
    const element = containerRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setVisible(true);
      observer.disconnect();
    }, { rootMargin: "320px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [request, candidateKey]);

  useEffect(() => {
    if (!request || !visible) return;
    let cancelled = false;
    let objectUrl: string | undefined;
    void authFetch(request, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`封面读取失败（${response.status}）`);
        const blob = await response.blob();
        if (!blob.size) throw new Error("封面文件为空");
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          objectUrl = undefined;
          return;
        }
        setResolvedUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) fail();
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [candidateKey, fail, request, visible]);

  const imageUrl = resolvedUrl || (!request ? preview.posterUrl || preview.url : null);
  const renderVideo = !request && !imageUrl && preview.kind === "video";
  if (preview.kind === "model3d") {
    return <ProjectModelPreview src={preview.url} poster={preview.posterUrl} />;
  }
  return (
    <div ref={containerRef} className="w-full h-full bg-muted">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={fail}
          className="w-full h-full object-cover"
        />
      ) : renderVideo ? (
        <video
          src={preview.url}
          muted
          playsInline
          preload="metadata"
          onError={fail}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <Loader2 className="size-4 animate-spin text-muted-foreground/50" />
        </div>
      )}
    </div>
  );
}

// 封面严格按卡片显示的资产数取 min(N, 4) 个槽位；每个槽位独立加载、独立失败回退，
// 任一票据过期或媒体坏掉不会再把整组拼贴一起替换成占位。
function CardCover({ p }: { p: ProjectSummary }) {
  const previews = useMemo(() => (p.previews ?? []).map((preview) => ({
    ...preview,
    url: normalizeRemoteMediaUrl(preview.url) || preview.url,
    posterUrl: normalizeRemoteMediaUrl(preview.posterUrl),
  })), [p.previews]);
  const assetBackedCoverCount = projectCoverCount(p._count);
  // 正式资产计数是卡片格数的硬上限。预览数组还包含历史任务/CAD 兜底记录,
  // 不能拿它抬高格数,否则「1 个资产」的项目会被铺成多张历史图。
  // 只有资产计数为 0 时才允许用一条预览兜底,避免任务已出件但 Asset 尚未认领时空卡。
  const previewTargetCount = assetBackedCoverCount > 0
    ? assetBackedCoverCount
    : Math.min(PROJECT_COVER_LIMIT, previews.length);
  const workspace = p.workspace || resolveProjectWorkspace({ type: p.type, counts: p._count });
  const needsModelFallback = workspace === "model3d" && !previews.some((preview) => preview.kind === "model3d");
  const targetCount = Math.max(previewTargetCount, needsModelFallback ? 1 : 0);
  const coverImage = normalizeRemoteMediaUrl(p.coverImage);
  const [fallbackPreviews, setFallbackPreviews] = useState<ProjectPreviewTile[]>([]);
  const [failureState, setFailureState] = useState<{ signature: string; keys: Set<string> }>(() => ({
    signature: "",
    keys: new Set(),
  }));
  const previewSignature = previews.map(projectCoverCandidateKey).join("|");

  useEffect(() => {
    if (!needsModelFallback && previews.length >= targetCount) return;
    let cancelled = false;
    void Promise.all([
      loadAccountPreviewIndex().then((index) => index.get(p.id) || []),
      (p._count?.canvases || 0) > 0 ? canvasFallbackPreviews(p.id) : Promise.resolve([]),
      projectAssetPreviews(p.id),
      needsModelFallback ? projectModelPreviews(p.id) : Promise.resolve([]),
    ]).then(([accountPreviews, canvasPreviews, assetPreviews, modelPreviews]) => {
      if (!cancelled) setFallbackPreviews([...accountPreviews, ...canvasPreviews, ...assetPreviews, ...modelPreviews]);
    });
    return () => { cancelled = true; };
  }, [needsModelFallback, p.id, p._count?.canvases, previews.length, targetCount]);

  const candidates = useMemo(
    () => mergeProjectCoverCandidates(previews, fallbackPreviews, coverImage, targetCount),
    [coverImage, fallbackPreviews, previews, targetCount],
  );
  const failedKeys = failureState.signature === previewSignature ? failureState.keys : new Set<string>();
  const shown = candidates.filter((preview) => !failedKeys.has(projectCoverCandidateKey(preview)));
  const markFailed = useCallback((preview: ProjectPreviewTile) => {
    const key = projectCoverCandidateKey(preview);
    setFailureState((current) => current.signature === previewSignature
      ? { signature: previewSignature, keys: new Set(current.keys).add(key) }
      : { signature: previewSignature, keys: new Set([key]) });
  }, [previewSignature]);

  if (targetCount === 0) {
    if (coverImage) {
      return <img src={coverImage} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />;
    }
    return (
      <div className="w-full h-full flex items-center justify-center">
        <PenTool className="size-10 text-muted-foreground/40" />
      </div>
    );
  }

  const n = targetCount;
  return (
    <div
      className={cn(
        "w-full h-full grid gap-0.5 group-hover:scale-105 transition-transform duration-300",
        n === 1 ? "grid-cols-1" : "grid-cols-2",
        n >= 3 && "grid-rows-2",
      )}
    >
      {Array.from({ length: n }).map((_, i) => {
        const pv = shown[i];
        const key = pv ? projectCoverCandidateKey(pv) : `empty-${i}`;
        return (
          <div key={key} className={cn("relative overflow-hidden bg-muted", n === 3 && i === 0 && "row-span-2")}>
            {pv ? (
              <CoverMedia
                preview={pv}
                onFailed={() => markFailed(pv)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <PenTool className="size-6 text-muted-foreground/35" />
              </div>
            )}
            {pv?.kind === "video" && (
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="size-7 rounded-full bg-black/50 flex items-center justify-center">
                  <Play className="size-3.5 text-white fill-white" />
                </span>
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ProjectsView() {
  const go = useMoyag((s) => s.go);
  // 身份纪元:登录/登出/会话过期清理都会改变 user.id,列表必须跟着身份重拉——
  // 旧版只在挂载拉一次,重新登录后仍显示登录前的匿名池视图(「我的项目不见了」的一环)
  const identityId = useAuth((s) => s.user?.id);
  const [projects, setProjects] = useState<ProjectSummary[]>(() => cachedProjectsFor(identityId));
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<ProjectSummary | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [renameBusy, setRenameBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [manageMode, setManageMode] = useState(false);
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleteBusy, setBulkDeleteBusy] = useState(false);
  const loadGeneration = useRef(0);

  const load = async () => {
    const generation = ++loadGeneration.current;
    setLoading(true);
    setLoadError(null);
    try {
      // authFetch 带身份:登录后列表=本人+本租户+公共池(匿名仍只见池)
      const res = await authFetch("/api/projects?withPreviews=1");
      const d = (await res.json().catch(() => ({}))) as { projects?: ProjectSummary[]; error?: string };
      if (!res.ok) throw new Error(d.error || "项目加载失败");
      if (generation !== loadGeneration.current) return;
      const next = d.projects || [];
      projectsCache = { identityId, projects: next };
      setProjects(next);
    } catch (error) {
      if (generation !== loadGeneration.current) return;
      setLoadError(error instanceof Error ? error.message : "项目加载失败");
    } finally {
      if (generation === loadGeneration.current) setLoading(false);
    }
  };
  useEffect(() => {
    // 让 load 的同步 loading setState 离开 effect 调用栈，避免级联渲染规则。
    queueMicrotask(() => void load());
    return () => {
      loadGeneration.current += 1;
    };
  }, [identityId]);
  // 身份变化后的首个 render 先隔离旧账号缓存；异步请求完成后 projects/cache 一起更新。
  // 草稿只在"客户端标记着 **且** 服务端确认它没内容"时才隐藏:有资产/素材的项目一律照常出卡
  // (判据与服务端删除侧的 draftCleanup 闸同源,见 lib/projects/project-content.ts)
  const visibleProjects = (projectsCache?.identityId === identityId ? projects : []).filter(
    (project) => !isHiddenDraft(project.id, project._count)
  );
  useEffect(() => {
    projectsCache = { identityId, projects };
  }, [identityId, projects]);

  const confirmDelete = async () => {
    const target = deleteTarget;
    if (!target || deleteBusy) return;
    setDeleteBusy(true);
    try {
      // DELETE 已要求登录+归属(authFetch 带 Bearer);失败别再报假的「已删除」
      // ?manual=1:人工删除声明。服务端对"没声明又删有内容的项目"一律拒(默认安全,见该路由注释)
      const res = await authFetch(`/api/projects/${target.id}?manual=1`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({} as { error?: string }));
        throw new Error(d.error || "删除失败");
      }
      toast.success("已删除");
      // 客户端已确知此项已删，直接从本地列表摘除，避免一次不可靠重拉把卡片留下。
      const next = visibleProjects.filter((x) => x.id !== target.id);
      setProjects(next);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "删除失败");
    } finally {
      setDeleteBusy(false);
    }
  };

  const toggleManageMode = () => {
    setManageMode((current) => !current);
    setSelectedProjectIds([]);
  };

  const toggleProjectSelected = (projectId: string) => {
    setSelectedProjectIds((current) => current.includes(projectId)
      ? current.filter((id) => id !== projectId)
      : [...current, projectId]);
  };

  const toggleSelectAllProjects = () => {
    setSelectedProjectIds((current) => current.length === visibleProjects.length
      ? []
      : visibleProjects.map((project) => project.id));
  };

  const confirmBulkDelete = async () => {
    if (bulkDeleteBusy || selectedProjectIds.length === 0) return;
    const ids = [...selectedProjectIds];
    setBulkDeleteBusy(true);
    try {
      const results = await Promise.allSettled(ids.map(async (projectId) => {
        const response = await authFetch(`/api/projects/${projectId}?manual=1`, { method: "DELETE" });
        if (!response.ok) {
          const payload = await response.json().catch(() => ({} as { error?: string }));
          throw new Error(payload.error || "删除失败");
        }
        return projectId;
      }));
      const deletedIds = new Set(results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []));
      const failedIds = ids.filter((id) => !deletedIds.has(id));
      const next = visibleProjects.filter((project) => !deletedIds.has(project.id));
      setProjects(next);
      setSelectedProjectIds(failedIds);
      setBulkDeleteOpen(false);
      if (failedIds.length) {
        toast.error(`已删除 ${deletedIds.size} 个项目，${failedIds.length} 个失败`);
      } else {
        toast.success(`已删除 ${deletedIds.size} 个项目`);
        setManageMode(false);
      }
    } finally {
      setBulkDeleteBusy(false);
    }
  };

  const startRename = (p: ProjectSummary) => {
    setRenameTarget(p);
    setRenameDraft(p.title);
  };

  const closeRename = () => {
    if (renameBusy) return;
    setRenameTarget(null);
  };

  const submitRename = async () => {
    const target = renameTarget;
    const title = renameDraft.trim();
    if (!target || !title || renameBusy || title === target.title) return;
    setRenameBusy(true);
    try {
      const res = await authFetch(`/api/projects/${target.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        project?: { title?: string };
      } | null;
      if (!res.ok) throw new Error(data?.error || "重命名失败");
      const savedTitle = data?.project?.title || title;
      const next = visibleProjects.map((project) =>
        project.id === target.id ? { ...project, title: savedTitle } : project
      );
      setProjects(next);
      window.dispatchEvent(new CustomEvent(PROJECT_RENAMED_EVENT, {
        detail: { projectId: target.id, title: savedTitle },
      }));
      setRenameTarget(null);
      toast.success("项目已重命名");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "重命名失败");
    } finally {
      setRenameBusy(false);
    }
  };

  // brief-confirm 页已删(2026-07-19):除 running 进度页外一律进画布继续编辑。
  // 未登录登录门统一由 app-shell 渲染层 LoginGate 兜底(canvas/video-studio/model3d 三个工作台一致:
  // 匿名进入→弹登录,关闭→回项目库),这里不再各自 requireLogin,避免三种入口行为分叉。
  const open = (p: ProjectSummary) => {
    if (p.status === "running") go("agent-working", p.id);
    else {
      const workspace = p.workspace || resolveProjectWorkspace({ type: p.type, counts: p._count });
      if (workspace === "video-studio") go("video-studio", p.id);
      else if (workspace === "model3d") go("model3d", p.id);
      else go("canvas", p.id);
    }
  };

  // 新建项目=直建空项目 → 进入所选子方向工具。无限画布/剪辑中心/3D入口都是同一个项目容器上的
  // 子方向工具,下拉菜单只决定新建后先落到哪个(2026-07-18:由"直进画布"改为可选;
  // 2026-08-13:菜单本体与顶栏共用,见 new-project-menu.tsx)。
  const { creating, createInto } = useCreateInto();

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#171717] animate-fade-in">
      <div className="flex shrink-0 items-center justify-between px-4 pb-4 pt-8 md:px-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl md:text-3xl font-bold">项目库</h1>
          </div>
          <p className="text-sm text-muted-foreground">过往项目存档，可继续编辑、复用或导出</p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {visibleProjects.length > 0 ? <Button data-testid="projects-manage-toggle" variant="outline" onClick={toggleManageMode}>{manageMode ? "完成" : "管理"}</Button> : null}
          {manageMode ? <Button variant="ghost" onClick={toggleSelectAllProjects}>{selectedProjectIds.length === visibleProjects.length ? "取消全选" : "全选"}</Button> : null}
          {manageMode && selectedProjectIds.length > 0 ? <Button data-testid="projects-bulk-delete" variant="destructive" onClick={() => setBulkDeleteOpen(true)} disabled={bulkDeleteBusy}><Trash2 className="size-4" />删除选中 {selectedProjectIds.length}</Button> : null}
          {!manageMode ? <NewProjectMenu
            onPick={createInto}
            trigger={
              <Button data-new-project variant="flat" className="gap-1.5" disabled={creating}>
                {creating ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} 新建项目
                {!creating && <ChevronDown className="size-3.5 opacity-70" />}
              </Button>
            }
          /> : null}
        </div>
      </div>

      <div className="moyag-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-12 md:px-8">
        {loadError && visibleProjects.length > 0 ? (
          <div className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
            <span>项目刷新失败：{loadError}</span>
            <Button variant="outline" size="sm" onClick={() => void load()}>重试</Button>
          </div>
        ) : null}
        {loading && visibleProjects.length > 0 ? (
          <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground" data-testid="projects-refreshing">
            <Loader2 className="size-3.5 animate-spin" />
            正在刷新项目…
          </div>
        ) : null}
        {loading && visibleProjects.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground" data-testid="projects-loading">
            <Loader2 className="size-5 animate-spin" />
            正在加载项目…
          </div>
        ) : loadError && visibleProjects.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="text-lg font-bold mb-1">项目加载失败</h2>
            <p className="text-sm text-muted-foreground mb-4">{loadError}</p>
            <Button variant="outline" onClick={() => void load()}>
              <FolderKanban className="size-4" /> 重试
            </Button>
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="text-lg font-bold mb-1">还没有项目</h2>
            <p className="text-sm text-muted-foreground mb-4">新建项目可进入无限画布、剪辑中心或 3D入口，开始你的第一个设计</p>
            <div className="inline-flex">
              <NewProjectMenu
                onPick={createInto}
                trigger={
                  <Button data-new-project variant="flat" className="gap-1.5" disabled={creating}>
                    {creating ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} 新建项目
                    {!creating && <ChevronDown className="size-3.5 opacity-70" />}
                  </Button>
                }
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,12.5rem),17.5rem))] justify-between gap-4">
            {visibleProjects.map((p) => {
              const st = STATUS_MAP[p.status] || STATUS_MAP.draft;
              const workspace = p.workspace || resolveProjectWorkspace({ type: p.type, counts: p._count });
              const workspaceLabel = PROJECT_WORKSPACE_LABELS[workspace];
              const WorkspaceIcon = workspace === "video-studio" ? Clapperboard : workspace === "model3d" ? Box : PenTool;
              const selectedForDelete = selectedProjectIds.includes(p.id);
              return (
                <div key={p.id} onPointerMove={glowMove} className={cn("border-glow-card rounded-2xl border bg-card group", selectedForDelete ? "border-primary ring-2 ring-primary/25" : "border-border")}>
                  <i className="edge-light" aria-hidden />
                  <button onClick={() => manageMode ? toggleProjectSelected(p.id) : open(p)} aria-pressed={manageMode ? selectedForDelete : undefined} className="block w-full aspect-[3/2] bg-muted relative overflow-hidden rounded-t-2xl">
                    <CardCover p={p} />
                    <div className="absolute top-2 left-2">
                      <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1", st.color)}>
                        {p.status === "running" && <Loader2 className="size-2.5 animate-spin" />}
                        {st.label}
                      </span>
                    </div>
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="gap-1 border-0 bg-black/50 text-[10px] text-white"><WorkspaceIcon className="size-3" />{workspaceLabel}</Badge>
                    </div>
                    {manageMode ? <span className={cn("absolute bottom-2 left-2 grid size-6 place-items-center rounded-full border-2 bg-black/45 text-white shadow-sm", selectedForDelete ? "border-primary bg-primary" : "border-white/80")}>{selectedForDelete ? <CheckCircle2 className="size-4" /> : null}</span> : null}
                  </button>
                  <div className="p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <button onClick={() => manageMode ? toggleProjectSelected(p.id) : open(p)} className="text-left flex-1 min-w-0">
                        <div className="font-semibold text-sm truncate">{p.title}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">{(p._count?.assets || 0) + (p._count?.videoTasks || 0) + (p._count?.sourceMedia || 0) + (p._count?.canvasAssets || 0)} 个资产 · {new Date(p.updatedAt).toLocaleDateString("zh-CN")}</div>
                      </button>
                      {!manageMode ? <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="size-7 rounded-md hover:bg-accent flex items-center justify-center shrink-0">
                            <MoreVertical className="size-4 text-muted-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => open(p)}><Play className="size-4 mr-2" /> 打开</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => startRename(p)}><Pencil className="size-4 mr-2" /> 重命名</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(p)}><Trash2 className="size-4 mr-2" /> 删除</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu> : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!renameTarget} onOpenChange={(open) => { if (!open) closeRename(); }}>
        <DialogContent className="max-w-sm" showCloseButton={!renameBusy}>
          <DialogHeader>
            <DialogTitle>重命名项目</DialogTitle>
            <DialogDescription>输入新的项目名称</DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            value={renameDraft}
            maxLength={80}
            disabled={renameBusy}
            aria-label="项目名称"
            onChange={(event) => setRenameDraft(event.target.value)}
            onKeyDown={(event) => {
              if (isImeCompositionKey(event) || event.key === "Process") return;
              if (isEnterKey(event)) {
                event.preventDefault();
                void submitRename();
              }
              if (event.key === "Escape") closeRename();
            }}
          />
          <DialogFooter>
            <Button variant="outline" onClick={closeRename} disabled={renameBusy}>取消</Button>
            <Button
              onClick={() => void submitRename()}
              disabled={renameBusy || !renameDraft.trim() || renameDraft.trim() === renameTarget?.title}
            >
              {renameBusy && <Loader2 className="size-4 animate-spin" />}保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-sm" showCloseButton={!deleteBusy}>
          <DialogHeader>
            <DialogTitle>删除项目？</DialogTitle>
            <DialogDescription>
              项目「{deleteTarget?.title || ""}」将从项目库移除，相关画布与对话将不可继续访问。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleteBusy}>
              取消
            </Button>
            <Button variant="destructive" onClick={() => void confirmDelete()} disabled={deleteBusy}>
              {deleteBusy && <Loader2 className="size-4 animate-spin" />}
              删除项目
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={bulkDeleteOpen}
        onOpenChange={(open) => {
          if (!open && !bulkDeleteBusy) setBulkDeleteOpen(false);
        }}
      >
        <DialogContent className="max-w-sm" showCloseButton={!bulkDeleteBusy}>
          <DialogHeader>
            <DialogTitle>删除选中的项目？</DialogTitle>
            <DialogDescription>
              将删除选中的 {selectedProjectIds.length} 个项目。项目会从项目库移除，相关画布、对话、剪辑和 3D 内容将不可继续访问。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkDeleteOpen(false)} disabled={bulkDeleteBusy}>取消</Button>
            <Button variant="destructive" onClick={() => void confirmBulkDelete()} disabled={bulkDeleteBusy || selectedProjectIds.length === 0}>
              {bulkDeleteBusy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              删除 {selectedProjectIds.length} 个项目
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// (新建项目下拉已抽成共享组件 new-project-menu.tsx,顶栏与本页共用)
