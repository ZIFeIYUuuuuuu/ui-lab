"use client";

/**
 * 画布视图:解析项目默认画布(没有就建一张)→ 拉状态 → 项目资产幂等补进画布 → 挂 CanvasFlow。
 * 数据取齐后才挂内层组件,保证撤销历史的基线是「加载完成的状态」而不是空画布
 * (否则一次 Ctrl+Z 会退到空画布并自动保存,等于清库)。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Image as ImageIcon,
  LoaderCircle,
  Play,
  X,
} from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMoyag } from "@/store/moyag";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authFetch, authHeaders, requireLogin } from "@/store/auth";
import { toast } from "sonner";
import {
  CanvasFlow,
  type AddLibraryItem,
  type ChatCanvasGenerate,
  type AddReferenceImages,
  type ChatPlaceElement,
  type ListCanvasImages,
  type MarkedCanvasImage,
  type VideoDirectGenerate,
  type SetImageMark,
} from "@/components/moyag/canvas/CanvasFlow";
import { CanvasLibraryPanel } from "@/components/moyag/canvas/CanvasLibraryPanel";
import { CanvasChatPanel } from "@/components/moyag/chat/CanvasChatPanel";
import type { CanvasSkill } from "@/components/moyag/chat/skill-utils";
import { CanvasDock } from "@/components/moyag/canvas/CanvasDock";
import { CanvasTour } from "@/components/moyag/canvas/CanvasTour";
import { GuidedFirstImage } from "@/components/moyag/canvas/GuidedFirstImage";
import { CanvasCreativePanel, type AppliedCreativeRef } from "@/components/moyag/canvas/CanvasCreativePanel";
import { CanvasBrandPanel } from "@/components/moyag/canvas/CanvasBrandPanel";
import { CanvasProductPanel } from "@/components/moyag/canvas/CanvasProductPanel";
import { DesignRunPanel } from "@/components/moyag/canvas/DesignRunPanel";
import { NarrationComposer } from "@/components/moyag/canvas/NarrationComposer";
import { CanvasShareDialog } from "@/components/moyag/canvas/CanvasShareDialog";
import { ProjectContextSwitcher, ProjectContextWidget } from "@/components/moyag/canvas/project-context-widget";
import { listAccountAssetsPage } from "@/lib/auto-video/client";
import type { AccountPersonalAssets } from "@/lib/auto-video/client";
import { normalizeRemoteMediaUrl } from "@/lib/client/media-url";
import { copyAssetToProject } from "@/lib/client/project-upload-asset";
import { setResourcesInitialTab } from "@/components/moyag/views/resources-nav";
import { setWorkspaceHandoff } from "@/components/moyag/workspace-handoff";
import { createBlankProject } from "@/components/moyag/blank-project";
import { clearProjectDraft, isProjectDraft } from "@/lib/projects/project-draft";
import { consumeCanvasInitialIntent } from "@/lib/canvas-intent";
import { seedElementsFromAssets, type SeedableAsset } from "@/lib/canvas/seed-assets";
import { formatCanvasCreatedAt } from "@/lib/canvas/canvas-title";
import type { LibraryCanvasItem } from "@/lib/canvas/library";
import type { CanvasStateData } from "@/lib/canvas/types";
import { resolveAppliedBrand, type BrandOverride } from "@/lib/brands/applied-brand-override";

interface CanvasListItem {
  id: string;
  name: string;
  createdAt: string;
}

interface LoadedCanvas {
  canvasId: string;
  canvasName: string;
  /** This canvas's creation time (ISO); the header title is its formatted form. */
  canvasCreatedAt: string;
  projectTitle: string;
  initial: CanvasStateData;
  canvases: CanvasListItem[];
  /** 服务端解析出的、本项目实际会被应用的品牌(绑定/默认/唯一)。null=不会注入品牌。 */
  appliedBrand: { id: string; name: string } | null;
  /** 本项目当前绑定的产品 id(画布产品面板显示「当前绑的是哪个」)。null=没绑。
   *  与 appliedBrand 不同:产品没有「默认/唯一」这套回落,绑了才有,所以是裸 id 不是解析结果。 */
  boundProductId: string | null;
}

function normalizeOptionalMediaUrl(value: string | null) {
  return value ? normalizeRemoteMediaUrl(value) || value : value;
}

function normalizeAccountAssetLibrary(library: AccountPersonalAssets): AccountPersonalAssets {
  return {
    images: library.images.map((item) => ({
      ...item,
      url: normalizeRemoteMediaUrl(item.url) || item.url,
      thumbnailUrl: normalizeRemoteMediaUrl(item.thumbnailUrl) || item.thumbnailUrl,
    })),
    videos: library.videos.map((item) => ({
      ...item,
      videoUrl: normalizeOptionalMediaUrl(item.videoUrl),
      playbackUrl: normalizeOptionalMediaUrl(item.playbackUrl),
      previewUrl: normalizeOptionalMediaUrl(item.previewUrl),
      posterUrl: normalizeOptionalMediaUrl(item.posterUrl),
      thumbnailUrl: normalizeOptionalMediaUrl(item.thumbnailUrl),
    })),
  };
}

type PersonalAssetEntry = {
  key: string;
  id: string;
  kind: "image" | "video";
  title: string;
  createdAt: string;
  url: string;
  sourceUrl?: string;
  thumbnailUrl: string;
};

type PersonalAssetDateGroup = {
  key: string;
  label: string;
  items: PersonalAssetEntry[];
};

const personalAssetDateFormatter = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short",
});

const ASSET_PAGE_SIZE_OPTIONS = [12, 24, 48, 96] as const;

function paginationPageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const start = Math.max(1, Math.min(currentPage - 3, totalPages - 6));
  return Array.from({ length: 7 }, (_, index) => start + index);
}

function personalAssetEntries(library: AccountPersonalAssets | null): PersonalAssetEntry[] {
  if (!library) return [];
  return [
    ...library.images.map((item) => ({
      key: `image:${item.id}`,
      id: item.id,
      kind: "image" as const,
      title: item.title,
      createdAt: item.createdAt,
      url: item.url,
      sourceUrl: item.url,
      thumbnailUrl: item.thumbnailUrl || item.url,
    })),
    ...library.videos.map((item) => ({
      key: `video:${item.id}`,
      id: item.id,
      kind: "video" as const,
      title: item.title,
      createdAt: item.createdAt,
      url: item.playbackUrl || item.previewUrl || item.videoUrl || "",
      sourceUrl: item.videoUrl || item.previewUrl || item.playbackUrl || "",
      thumbnailUrl: item.thumbnailUrl || item.posterUrl || "",
    })),
  ].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

function groupPersonalAssetsByDate(items: readonly PersonalAssetEntry[]): PersonalAssetDateGroup[] {
  const groups = new Map<string, PersonalAssetDateGroup>();
  for (const item of items) {
    const date = new Date(item.createdAt);
    const valid = !Number.isNaN(date.getTime());
    const key = valid
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
      : "unknown";
    const group = groups.get(key) || {
      key,
      label: valid ? personalAssetDateFormatter.format(date) : "日期未知",
      items: [],
    };
    group.items.push(item);
    groups.set(key, group);
  }
  return [...groups.values()].sort((left, right) => right.key.localeCompare(left.key));
}

function AssetLibraryThumbnail({ src, fallbackSrc, alt, onUnavailable }: {
  src: string;
  fallbackSrc: string;
  alt: string;
  onUnavailable: () => void;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="h-full w-full object-cover"
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
          return;
        }
        onUnavailable();
      }}
    />
  );
}

function AssetLibraryAssetCard({ item, selected, playing, onToggle, onPlay, onUnavailable }: {
  item: PersonalAssetEntry;
  selected: boolean;
  playing: boolean;
  onToggle: () => void;
  onPlay: () => void;
  onUnavailable: () => void;
}) {
  const [videoThumbnailFailed, setVideoThumbnailFailed] = useState(false);
  const canPlay = item.kind === "video" && Boolean(item.url);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onToggle();
      }}
      className={`group relative overflow-hidden rounded-md border text-left transition-colors ${
        selected
          ? "border-[#C94E58] ring-1 ring-[#C94E58]"
          : "border-border hover:border-foreground/30"
      }`}
    >
      <div className="relative aspect-video bg-foreground/5">
        {playing && canPlay ? (
          <video
            src={item.url}
            controls
            autoPlay
            playsInline
            className="h-full w-full bg-black object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        ) : item.kind === "image" ? (
          item.thumbnailUrl ? (
            <AssetLibraryThumbnail
              src={item.thumbnailUrl}
              fallbackSrc={item.url}
              alt={item.title}
              onUnavailable={onUnavailable}
            />
          ) : (
            <span className="grid h-full place-items-center"><ImageIcon className="size-5 text-muted-foreground" /></span>
          )
        ) : item.thumbnailUrl && !videoThumbnailFailed ? (
          <img
            src={item.thumbnailUrl}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
            onError={() => setVideoThumbnailFailed(true)}
          />
        ) : (
          <span className="grid h-full place-items-center"><Film className="size-5 text-muted-foreground" /></span>
        )}
        {!playing && canPlay && (
          <button
            type="button"
            aria-label={`播放${item.title}`}
            title="播放视频"
            onClick={(event) => {
              event.stopPropagation();
              onPlay();
            }}
            className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white shadow-lg transition-transform hover:scale-105"
          >
            <Play className="ml-0.5 size-4 fill-current" />
          </button>
        )}
        {selected && (
          <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-[#C94E58] text-white">
            <Check className="size-3" />
          </span>
        )}
      </div>
      <div className="p-2">
        <p className="truncate text-xs font-medium">{item.title}</p>
      </div>
    </div>
  );
}

export function CanvasView() {
  const go = useMoyag((s) => s.go);
  const projectId = useMoyag((s) => s.currentProjectId);
  // 结果按请求 key 记账:key 不匹配当前请求即视为加载中,免去 effect 里同步重置 state
  const [result, setResult] = useState<{ key: string; loaded?: LoadedCanvas; error?: string } | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  // 当前选中画布(null=默认第一张);切换/新建即改它 → requestKey 变 → loader 重载
  const [selectedCanvasId, setSelectedCanvasId] = useState<string | null>(null);
  // 切项目时重置选中画布(渲染期随 prop 变化重置,React 官方写法,避免 effect 内 setState)
  const [trackedProjectId, setTrackedProjectId] = useState(projectId);
  if (projectId !== trackedProjectId) {
    setTrackedProjectId(projectId);
    setSelectedCanvasId(null);
  }
  const requestKey = `${projectId}:${retryNonce}:${selectedCanvasId ?? ""}`;
  // 刚绑完品牌的就地覆盖态:只刷 appliedBrand 这一个字段,不 bump retryNonce。
  // 重载会让 CanvasChatPanel/CanvasFlow 双双卸载,把输入框里没发的字、选中的技能、
  // 以及已经排好等你回「确认」的套图方案一起冲掉——而换品牌恰恰最常发生在写到一半的时候。
  // 覆盖态自带 requestKey 戳,靠 resolveAppliedBrand 判定失效,不用手写清理(同 result.key 那套)。
  const [brandOverride, setBrandOverride] = useState<BrandOverride | null>(null);
  const canvasDraftTouchedRef = useRef(false);

  useEffect(() => {
    canvasDraftTouchedRef.current = false;
    if (!isProjectDraft(projectId)) return;
    const draftProjectId = projectId!;
    const deleteUntouchedDraft = () => {
      if (canvasDraftTouchedRef.current || !isProjectDraft(draftProjectId)) return;
      // ?draftCleanup=1 声明"这是空草稿的自动清理":服务端只要有内容就保留(见该路由注释),
      // 返回 kept 时把本地标记也清掉,别让它下次又把有内容的项目藏起来。
      void authFetch(`/api/projects/${draftProjectId}?draftCleanup=1`, { method: "DELETE", keepalive: true })
        .then((res) => res.json().catch(() => null))
        .then((data) => { if (data?.kept) clearProjectDraft(draftProjectId); })
        .catch(() => {});
    };
    window.addEventListener("pagehide", deleteUntouchedDraft);
    return () => {
      window.removeEventListener("pagehide", deleteUntouchedDraft);
      clearProjectDraft(draftProjectId);
      deleteUntouchedDraft();
    };
  }, [projectId]);

  const handleFirstCanvasMutation = useCallback(() => {
    if (!projectId) return;
    canvasDraftTouchedRef.current = true;
    clearProjectDraft(projectId);
  }, [projectId]);

  // 全页 OS 文件拖放安全网:画布 stage 与对话面板各自接了自己那块拖放,但顶栏/侧板/消息区外沿是裸区——
  // 拖偏一点松手,浏览器默认会用那个文件替换整个页面(没发的字、选中的技能、待确认方案全丢)。这里兜底
  // 吞掉所有「没人接管的 Files 拖放」:已被 stage/面板 preventDefault 的(defaultPrevented)不碰;只认
  // types 含 "Files"(网页图/链接拖拽不带 Files,不在射程,见 spec §9)。挂冒泡段(非 capture)是承重的:
  // React 委托监听在 document,原生冒泡到 window 在其后,子级 preventDefault 到这里 defaultPrevented 已为真。
  // data-page-drop-guard 标记既作产物判据,也让真机能在 devtools 一眼确认安全网确实挂上了。
  useEffect(() => {
    const guard = (event: DragEvent) => {
      if (event.defaultPrevented) return;
      const types = Array.from(event.dataTransfer?.types ?? []);
      if (!types.includes("Files")) return;
      event.preventDefault();
      if (event.type === "dragover" && event.dataTransfer) event.dataTransfer.dropEffect = "none";
    };
    window.addEventListener("dragover", guard);
    window.addEventListener("drop", guard);
    document.documentElement.setAttribute("data-page-drop-guard", "1");
    return () => {
      window.removeEventListener("dragover", guard);
      window.removeEventListener("drop", guard);
      document.documentElement.removeAttribute("data-page-drop-guard");
    };
  }, []);

  // 首句自动命名回报:对话面板改名成功后就地刷新顶栏项目名,不重载画布
  // (事件名风格与下方 moyag:canvas-* 家族一致,发端在 chat/project-auto-name.ts)
  useEffect(() => {
    const onRenamed = (e: Event) => {
      const detail = (e as CustomEvent<{ projectId?: string; title?: string }>).detail;
      const title = detail?.title;
      if (!title || detail?.projectId !== projectId) return;
      setResult((prev) => (prev?.loaded ? { ...prev, loaded: { ...prev.loaded, projectTitle: title } } : prev));
    };
    window.addEventListener("moyag:project-renamed", onRenamed);
    return () => window.removeEventListener("moyag:project-renamed", onRenamed);
  }, [projectId]);

  /**
   * 「带我做一遍」清单靠这一跳计数知道「AI 出的东西落到画布了」。
   *
   * ⚠️入口有**三个**,不是一个。`placeElement` 只承接 agent 流式落图;对话面板走「图像」/
   * 「视频」两档时调的是 generateImage / generateVideo,根本不经过 placeElement ——
   * 只挂 placeElement 的话,直出图这条最常用的路永远不会触发,清单会一直卡在「等图落到画布上」,
   * 图都出来了还在显示「还在生成」。(2026-08-10 真机撞出来的:我把下方 chatSending 那句
   * 「placeElement 是唯一入库路径」当成了通用事实,其实它只说 agent 流那一条。)
   */
  const [placementNonce, setPlacementNonce] = useState(0);
  const bumpPlacement = useCallback(() => setPlacementNonce((n) => n + 1), []);

  // 对话面板 ↔ 画布的生成通道:CanvasFlow 挂载时注册,面板经稳定包装函数调用
  const chatGenerateRef = useRef<ChatCanvasGenerate | null>(null);
  const registerChatGenerate = useCallback((generate: ChatCanvasGenerate | null) => {
    chatGenerateRef.current = generate;
  }, []);
  const generateImageForChat = useCallback<ChatCanvasGenerate>(async (params) => {
    const generate = chatGenerateRef.current;
    if (!generate) return { ok: false, error: "画布尚未就绪,稍后再试" };
    const outcome = await generate(params);
    if (outcome.ok) bumpPlacement();
    return outcome;
  }, [bumpPlacement]);

  // 视频直出通道:CanvasFlow 挂载时注册,面板经稳定包装函数调用(同 generateImageForChat)
  const videoDirectRef = useRef<VideoDirectGenerate | null>(null);
  const registerVideoDirect = useCallback((generate: VideoDirectGenerate | null) => {
    videoDirectRef.current = generate;
  }, []);
  const videoDirectForChat = useCallback<VideoDirectGenerate>(async (params) => {
    const generate = videoDirectRef.current;
    if (!generate) return { ok: false, error: "画布尚未就绪,稍后再试" };
    const outcome = await generate(params);
    if (outcome.ok) bumpPlacement();
    return outcome;
  }, [bumpPlacement]);

  const placeElementRef = useRef<ChatPlaceElement | null>(null);
  const registerPlaceElement = useCallback((place: ChatPlaceElement | null) => {
    placeElementRef.current = place;
  }, []);
  const placeElementForChat = useCallback<ChatPlaceElement>(
    (element, opts) => {
      placeElementRef.current?.(element, opts);
      bumpPlacement();
    },
    [bumpPlacement]
  );

  const listImagesRef = useRef<ListCanvasImages | null>(null);
  const registerListImages = useCallback((list: ListCanvasImages | null) => {
    listImagesRef.current = list;
  }, []);
  const listImagesForChat = useCallback<ListCanvasImages>(() => listImagesRef.current?.() ?? [], []);

  // 编号标记联动:画布上抛标记集 → 对话面板芯片;面板点 X → 反向移除画布徽标
  const [markedImages, setMarkedImages] = useState<MarkedCanvasImage[]>([]);
  const setImageMarkRef = useRef<SetImageMark | null>(null);
  const registerSetImageMark = useCallback((set: SetImageMark | null) => {
    setImageMarkRef.current = set;
  }, []);
  const removeMarkForPanel = useCallback((nodeId: string) => {
    setImageMarkRef.current?.(nodeId, null);
  }, []);

  // 对话面板多选上传的参考图 → 落画布并自动打编号标记(与上面几条同构的注册-转发对)
  const addReferenceImagesRef = useRef<AddReferenceImages | null>(null);
  const registerAddReferenceImages = useCallback((add: AddReferenceImages | null) => {
    addReferenceImagesRef.current = add;
  }, []);
  // placed:0 = 画布还没注册上(挂载竞态),面板据此走自己的退路。不能省成静默成功。
  const addReferenceImagesForChat = useCallback<AddReferenceImages>(
    (items) => addReferenceImagesRef.current?.(items) ?? { placed: 0, markedCount: 0, notice: null },
    []
  );

  // 生成/发送进行中(对话面板上抛):画布切换/新建须禁用——否则卸载 CanvasFlow 会把仍在流的
  // 生成图元丢失并落到切换后的错画布(后端只流不落库,客户端 placeElement 是唯一入库路径)
  const [chatSending, setChatSending] = useState(false);
  // 另外两个给「带我做一遍」用的对话侧信号(形状同 chatSending):方案在等确认、最近一次错误。
  // 走上抛而不是让引导去 DOM 里翻提示条 —— 探针会随重构静默失效,prop 不会。
  const [pendingPlan, setPendingPlan] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const creatingCanvasRef = useRef(false);

  // dock「④ 分享给同事」→ 打开分享弹窗(本组件持有当前画布 id)
  const [shareOpen, setShareOpen] = useState(false);
  // 资产库弹窗:先打开,后 lata来时查项目素材(图片+视频)
  const [assetLibraryOpen, setAssetLibraryOpen] = useState(false);
  const [assetLibraryData, setAssetLibraryData] = useState<AccountPersonalAssets | null>(null);
  const [assetLibraryTotal, setAssetLibraryTotal] = useState(0);
  const [assetLibraryLoading, setAssetLibraryLoading] = useState(false);
  const [assetLibraryError, setAssetLibraryError] = useState("");
  const [selectedAssets, setSelectedAssets] = useState<Map<string, PersonalAssetEntry>>(new Map());
  const [playingAssetKey, setPlayingAssetKey] = useState<string | null>(null);
  const [assetPage, setAssetPage] = useState(1);
  const [assetPageSize, setAssetPageSize] = useState(24);
  const assetLibraryScrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const onShare = () => setShareOpen(true);
    window.addEventListener("moyag:canvas-share", onShare);
    return () => window.removeEventListener("moyag:canvas-share", onShare);
  }, []);

  // dock「② 创意库(脚本+灵感)」→ 近画布大面板开关(事件模式与④同构)。
  // 创意库/品牌库/资料库共用同一块画布浮层区域,互斥:开一个自动关另两个。
  const [scriptsOpen, setScriptsOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  // 口播「材料窗」:选中口播技能时弹,收录音+人像;narrationVoice=回头客已有音色(左格自动绿勾)
  const [narrationOpen, setNarrationOpen] = useState(false);
  const [narrationVoice, setNarrationVoice] = useState<{ voiceId: string; headMoveStrength: number | null } | null>(
    null
  );
  // 音色状态**没查成**(网络/500)≠ 查到了没建过:后者才该催用户去录。混为一谈=让人白录一遍
  // 查不到音色分两种,给用户的下一步动作完全不同:"auth"=登录掉了(该去登录),"error"=别的故障(该重试)。
  // 混成一个 boolean 的话,登录掉了也只能给「重新查一次」——而那必然还是 401,点一次失败一次。
  const [narrationLookupFailed, setNarrationLookupFailed] = useState<"auth" | "error" | null>(null);
  // 开窗时对话框挂着的参考图 / 对话框里选了"用作口播音色"的录音 → 直接预填材料窗两格
  const [narrationPortrait, setNarrationPortrait] = useState<{ url: string; label: string } | null>(null);
  const [narrationAudio, setNarrationAudio] = useState<File | null>(null);
  useEffect(() => {
    const onToggle = () => {
      setBrandsOpen(false);
      setLibraryOpen(false);
      setScriptsOpen((v) => !v);
    };
    window.addEventListener("moyag:canvas-open-scripts", onToggle);
    return () => window.removeEventListener("moyag:canvas-open-scripts", onToggle);
  }, []);
  // 绑定本项目到某个品牌(null=解绑,回到「跟随默认」)。
  // 写完不本地改 state 而是重拉:实际生效的品牌由服务端按 绑定 > 默认 > 唯一 解析,
  // 解绑后到底回落到哪个只有服务端知道——前端猜就会出现 chip 与出图用的不是一个。
  //
  // ⚠️**返回值是契约,不是装饰**:调用方要据此决定跟不跟着改自己那边的状态。
  // 输入框那颗 chip 就靠它——绑定失败还去清本画布的 brandOff,会留下
  // 「用户关掉的品牌开关被打开、项目仍绑着旧品牌」,之后每张图都按旧品牌出。
  // 返回 true = 服务端确实写进去了(**不代表一定会被用上**,越权/池内品牌另有 warning)。
  const bindBrand = useCallback(
    async (brandId: string | null): Promise<boolean> => {
      if (!projectId) return false;
      try {
        const res = await authFetch(`/api/projects/${projectId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ brandId }),
        });
        if (!res.ok) {
          const d = (await res.json().catch(() => ({}))) as { error?: string };
          toast.error(d.error || "绑定品牌失败");
          return false;
        }
        // 品牌库列表的可见范围(本人+本租户+公共池)比注入的取材范围(本租户)更宽,
        // 所以「绑定成功」不等于「会被用上」。让服务端把实际解析结果说出来,而不是我们
        // 假定成功——否则用户绑了一个池内品牌,界面一切正常却始终不生效,无从解释。
        const check = await authFetch(`/api/projects/${projectId}?view=canvas`);
        const applied = check.ok
          ? (((await check.json()) as { appliedBrand?: { id: string; name: string } | null }).appliedBrand ?? null)
          : null;
        if (check.ok && brandId && applied?.id !== brandId) {
          toast.warning("已绑定,但这个品牌不在当前工作区范围内,AI 暂时不会使用它");
        } else {
          toast.success(brandId ? "已绑定品牌,之后出图与文案按它来" : "已改回跟随默认品牌");
        }
        // 拿到服务端的解析结果 → 就地覆盖,画布不重载(不丢输入框里正在做的事)。
        // ⚠️只有 check 真成功才敢覆盖:check 挂了时 applied 是 null,那是「没问出来」,
        //   不是「没有品牌」——拿它当答案会把用户刚绑上的品牌显示成「无」。此时退回整块重载,
        //   由 loader 去问一次准的,宁可丢输入框状态也不显示一个编出来的答案。
        if (check.ok) setBrandOverride({ key: requestKey, brand: applied });
        else setRetryNonce((n) => n + 1);
        return true;
      } catch {
        toast.error("绑定品牌失败");
        return false;
      }
    },
    [projectId, requestKey]
  );

  // 绑定本项目到某个产品(null=解绑)。绑上之后 AI 出图与写文案拿到的是用户已核对过的
  // 真实规格(型号/尺寸/容积/功率),不再从像素里猜数字。
  // 与 bindBrand 的差别:产品没有「默认 / 唯一」那套回落,绑了才有 —— 所以不必回查
  // 服务端的解析结果,写成功即为生效,乐观更新本地 state 即可。
  const bindProduct = useCallback(
    async (nextProductId: string | null) => {
      if (!projectId) return;
      try {
        const res = await authFetch(`/api/projects/${projectId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: nextProductId }),
        });
        if (!res.ok) {
          const d = (await res.json().catch(() => ({}))) as { error?: string };
          toast.error(d.error || "绑定产品失败");
          return;
        }
        setResult((prev) =>
          prev?.loaded ? { ...prev, loaded: { ...prev.loaded, boundProductId: nextProductId } } : prev
        );
        toast.success(nextProductId ? "已绑定产品,之后出图与文案按它的真实规格来" : "已解除产品绑定");
      } catch {
        toast.error("绑定产品失败");
      }
    },
    [projectId]
  );

  // dock「③ 品牌库」→ 画布内品牌面板开关(资产直接加入画布,详见 CanvasBrandPanel)
  useEffect(() => {
    const onToggle = () => {
      setScriptsOpen(false);
      setLibraryOpen(false);
      setBrandsOpen((v) => !v);
    };
    window.addEventListener("moyag:canvas-open-brands", onToggle);
    return () => window.removeEventListener("moyag:canvas-open-brands", onToggle);
  }, []);
  // dock「③ 产品库」→ 画布内产品面板开关。与品牌/资料库面板互斥:它们占同一浮层区,
  // 同时开会叠在一起,后开的把先开的整块盖住。
  useEffect(() => {
    const onToggle = () => {
      setScriptsOpen(false);
      setLibraryOpen(false);
      setBrandsOpen(false);
      setProductsOpen((v) => !v);
    };
    window.addEventListener("moyag:canvas-open-products", onToggle);
    return () => window.removeEventListener("moyag:canvas-open-products", onToggle);
  }, []);
  // dock「③ 资料库」→ 覆盖画布的资料库面板开关(画布内唯一资料库入口,右侧栏只留 AI 对话)
  useEffect(() => {
    const onToggle = () => {
      setScriptsOpen(false);
      setBrandsOpen(false);
      setProductsOpen(false);
      setLibraryOpen((v) => !v);
    };
    window.addEventListener("moyag:canvas-open-library", onToggle);
    return () => window.removeEventListener("moyag:canvas-open-library", onToggle);
  }, []);
  // dock「③ 资产库」→ 弹窗,展示当前用户的全部个人资产(图片+视频),可选择加入画布
  useEffect(() => {
    const onOpen = () => {
      setAssetLibraryOpen(true);
      setSelectedAssets(new Map());
      setPlayingAssetKey(null);
      setAssetPage(1);
      setAssetLibraryLoading(true);
      setAssetLibraryError("");
    };
    window.addEventListener("moyag:canvas-open-assets", onOpen);
    return () => window.removeEventListener("moyag:canvas-open-assets", onOpen);
  }, []);
  useEffect(() => {
    if (!assetLibraryOpen) return;
    let cancelled = false;
    listAccountAssetsPage(assetPage, assetPageSize)
      .then((pageData) => {
        if (cancelled) return;
        if (assetPage > pageData.totalPages) {
          setAssetPage(pageData.totalPages);
          return;
        }
        setAssetLibraryData(normalizeAccountAssetLibrary({
          images: pageData.images,
          videos: pageData.videos,
        }));
        setAssetLibraryTotal(pageData.total);
      })
      .catch((err) => {
        if (!cancelled) setAssetLibraryError(err instanceof Error ? err.message : "资产加载失败");
      })
      .finally(() => {
        if (!cancelled) setAssetLibraryLoading(false);
      });
    return () => { cancelled = true; };
  }, [assetLibraryOpen, assetPage, assetPageSize]);
  const closeBrands = useCallback(() => setBrandsOpen(false), []);
  const closeProducts = useCallback(() => setProductsOpen(false), []);
  const closeLibrary = useCallback(() => setLibraryOpen(false), []);
  // 「管理完整品牌套件 →」(品牌/资料库面板共用):关面板,跳资料库 hub 品牌库页做上传/编辑
  const openBrandManage = useCallback(() => {
    setBrandsOpen(false);
    setLibraryOpen(false);
    setResourcesInitialTab("brands");
    go("resources");
  }, [go]);
  // 「管理产品档 →」:关面板,跳资料库 hub 产品库页做确认/编辑
  const openProductManage = useCallback(() => {
    setProductsOpen(false);
    setLibraryOpen(false);
    setResourcesInitialTab("products");
    go("resources");
  }, [go]);
  // 创意库「应用」:prompt+引用卡片元数据交给 CanvasChatPanel(挂成输入框上方的引用卡,不代发)
  const applyScript = useCallback((prompt: string, ref: AppliedCreativeRef) => {
    window.dispatchEvent(new CustomEvent("moyag:canvas-apply-script", { detail: { prompt, ref } }));
  }, []);
  // 稳定引用:抽屉的 Esc effect 依赖 onClose,内联箭头会让父组件每次渲染都重跑该 effect
  const closeScripts = useCallback(() => setScriptsOpen(false), []);
  const addLibraryItemRef = useRef<AddLibraryItem | null>(null);
  const registerAddLibraryItem = useCallback((add: AddLibraryItem | null) => {
    addLibraryItemRef.current = add;
  }, []);
  const addLibraryItemForPanel = useCallback((item: LibraryCanvasItem) => {
    addLibraryItemRef.current?.(item);
  }, []);
  // 资产库回调
  const closeAssetLibrary = useCallback(() => {
    setAssetLibraryOpen(false);
    setSelectedAssets(new Map());
    setPlayingAssetKey(null);
    setAssetPage(1);
  }, []);
  const removeUnavailableAsset = useCallback((key: string, id: string) => {
    setAssetLibraryData((current) => current ? {
      ...current,
      images: current.images.filter((item) => item.id !== id),
    } : current);
    setAssetLibraryTotal((current) => Math.max(0, current - 1));
    setSelectedAssets((current) => {
      if (!current.has(key)) return current;
      const next = new Map(current);
      next.delete(key);
      return next;
    });
  }, []);
  const toggleAssetSelection = useCallback((item: PersonalAssetEntry) => {
    setSelectedAssets((prev) => {
      const next = new Map(prev);
      if (next.has(item.key)) next.delete(item.key);
      else next.set(item.key, item);
      return next;
    });
  }, []);
  const changeAssetPage = useCallback((page: number) => {
    setAssetLibraryLoading(true);
    setAssetLibraryError("");
    setAssetPage(page);
    setPlayingAssetKey(null);
    assetLibraryScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  const changeAssetPageSize = useCallback((value: string) => {
    setAssetLibraryLoading(true);
    setAssetLibraryError("");
    setAssetPageSize(Number(value));
    setAssetPage(1);
    setPlayingAssetKey(null);
    assetLibraryScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  const addSelectedAssetsToCanvas = useCallback(async () => {
    if (!projectId) return;
    const selected = [...selectedAssets.values()];
    try {
      const copies = await Promise.all(selected.map(async (item) => {
        const copied = await copyAssetToProject(item.id, projectId);
        return {
          ...item,
          url: copied.url,
          thumbnailUrl: copied.thumbnailUrl,
          assetId: copied.id,
        };
      }));
      for (const item of copies) {
        addLibraryItemForPanel({
          id: item.id,
          assetId: item.assetId,
          type: item.kind,
          label: item.title,
          url: item.url,
          thumbnailUrl: item.kind === "image" ? item.thumbnailUrl || undefined : undefined,
        });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "资产复制失败");
      return;
    }
    setSelectedAssets(new Map());
    setPlayingAssetKey(null);
    setAssetPage(1);
    setAssetLibraryOpen(false);
    toast.success(`已添加 ${selected.length} 个资产到画布`);
  }, [selectedAssets, projectId, addLibraryItemForPanel]);
  // 查已有音色:成功→回头客左格自动绿勾;**查询本身挂了→标 lookupFailed**,由材料窗明说"没查到,不是没建过"。
  // 原先 catch 静默按"无音色"处理,等于把基础设施故障说成用户没建过——他会白录一遍(07-25 报的 bug 之一)。
  const lookupVoice = useCallback(async () => {
    setNarrationLookupFailed(null);
    try {
      const res = await authFetch("/api/voice-profile");
      if (!res.ok) {
        // 401 必须单独认:authFetch 撞 401 会顺手 logout,此后"再查一次"必然还是 401。
        // 老板 16:04 那次就是这样掉的登录——若这里只会说"没查到,再试试",他点多少次都一样,
        // 等于第二次对他说"坏了,但不告诉你怎么办"。
        setNarrationLookupFailed(res.status === 401 ? "auth" : "error");
        return;
      }
      const data = (await res.json()) as { hasVoice?: boolean; voiceId?: string; headMoveStrength?: number | null };
      // 查成了就以这次结果为准:答"没建过"要真把旧值清掉,否则上一次的音色会冒充这一次的事实
      setNarrationVoice(
        data.hasVoice && data.voiceId
          ? { voiceId: data.voiceId, headMoveStrength: data.headMoveStrength ?? null }
          : null
      );
    } catch {
      setNarrationLookupFailed("error");
    }
  }, []);
  // 登录掉了才给这条路:登完自动把音色状态重查一遍,省得用户再手动开关一次窗
  const reloginForVoice = useCallback(() => {
    requireLogin("登录后即可查看你已建立的音色", () => void lookupVoice());
  }, [lookupVoice]);
  // 选中口播技能 → 弹材料窗;portrait=对话框现挂的参考图,直接预填人像格
  const handleSkillPick = useCallback(
    async (skill: CanvasSkill, portrait?: { url: string; label: string } | null) => {
      if (skill.workspace === "video-studio") {
        await createBlankProject("video-studio", (id) => {
          setWorkspaceHandoff("video-studio", skill.prompt);
          go("video-studio", id);
        });
        return;
      }
      if (skill.id !== "voice-narration") return;
      setNarrationVoice(null);
      setNarrationAudio(null);
      setNarrationPortrait(portrait ?? null);
      setNarrationOpen(true);
      await lookupVoice();
    },
    [go, lookupVoice, projectId]
  );
  // 对话框里传的录音选了「用作口播音色」→ 开材料窗,录音递进音色槽,**同时**把对话里现挂的参考图递进人像格。
  //
  // portrait 这一路是二轮审查抓出来的:原先只有 handleSkillPick(点技能按钮那条路)预填人像,
  // 这条路只填音色。可老板的原场景恰恰是"录音和图都传了"——他最自然的入口就是录音弹出来的这个确认框,
  // 于是音色格填上了、人像格还空着,他仍然要问一遍"图我也传了,为什么还要再传"。
  // 两个特性各自单测都过,却从不在同一条路径上组合,而那条路径正是本次要修的那个场景。
  const handleAudioForVoice = useCallback(
    (file: File, portrait?: { url: string; label: string } | null) => {
      setNarrationVoice(null); // 先清再查:查询失败时不让上一次的结果冒充这一次(lookupVoice 挂了不会清)
      setNarrationAudio(file);
      setNarrationPortrait(portrait ?? null);
      setNarrationOpen(true);
      void lookupVoice();
    },
    [lookupVoice]
  );
  // 关窗把三样预填态全清。留任何一样,下次开窗都会拿"上一次的状态"冒充这一次的事实:
  // audio 留着→旧录音又被灌进音色槽;voice 留着→existingVoice 恒真、授权框默认勾上、
  // 音色格假装已就绪;portrait 留着→别的对话的参考图串进人像格。
  const closeNarration = useCallback(() => {
    setNarrationOpen(false);
    setNarrationAudio(null);
    setNarrationVoice(null);
    setNarrationPortrait(null);
  }, []);
  // 材料齐 → 人像挂成聊天参考图(复用画布动作条同款通道)+ 关窗;音色状态 DB 已存,聊天下轮自动查到
  const onNarrationReady = useCallback(
    (payload: { voiceId: string; portraitUrl: string; portraitLabel: string }) => {
      window.dispatchEvent(
        new CustomEvent("moyag:canvas-image-action", {
          detail: { action: "to-chat", url: payload.portraitUrl, label: payload.portraitLabel },
        })
      );
      closeNarration();
    },
    [closeNarration]
  );

  useEffect(() => {
    if (!projectId) {
      go("projects");
      return;
    }
    let cancelled = false;
    const key = requestKey;

    (async () => {
      // project(?view=canvas 瘦身:只要 title+assets)与画布列表相互独立 → 并行拉,省一个串行来回
      const [projRes, listRes] = await Promise.all([
        // authFetch 带身份:项目与画布读面都已收口要 token(池内项目/画布匿名照读不受影响)
        authFetch(`/api/projects/${projectId}?view=canvas`),
        authFetch(`/api/canvas?projectId=${projectId}`),
      ]);
      const projData = await projRes.json();
      const listData = await listRes.json();
      if (!projRes.ok || !projData.project) throw new Error(projData.error || "项目加载失败");
      const project = projData.project as { title: string; assets?: SeedableAsset[]; productId?: string | null };
      // 服务端已按「绑定 > 默认 > 唯一」解析好,前端不重算——chip 显示的必须与出图实际用的是同一个
      const appliedBrand = (projData.appliedBrand ?? null) as { id: string; name: string } | null;
      if (!listRes.ok) throw new Error(listData.error || "画布列表加载失败");
      let list = (listData.canvases || []) as CanvasListItem[];
      // 选中画布优先;没选或选的已不在列表则退回第一张
      let canvas = (selectedCanvasId ? list.find((c) => c.id === selectedCanvasId) : undefined) || list[0];
      if (!canvas) {
        const createRes = await authFetch("/api/canvas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId }),
        });
        const createData = await createRes.json();
        if (!createRes.ok || !createData.canvas) throw new Error(createData.error || "创建画布失败");
        // 建完重拉列表:两个窗口同时首开同项目会各建一张,收敛到列表,不会各看各的
        const recheck = await authFetch(`/api/canvas?projectId=${projectId}`).then((r) => r.json()).catch(() => null);
        list = (recheck?.canvases || [createData.canvas]) as CanvasListItem[];
        canvas = list.find((c) => c.id === createData.canvas.id) || list[0] || createData.canvas;
      }

      // 用 authHeaders 而非 authFetch:读面撞 401 不该触发 logout()——
      // 那会被 app-shell 的 [token] effect 接成「静默退回 demo 身份」而不弹登录框。
      const stateRes = await fetch(`/api/canvas/${canvas!.id}/state`, { headers: authHeaders() });
      const stateData = await stateRes.json();
      if (!stateRes.ok) throw new Error(stateData.error || "画布状态加载失败");
      const state: CanvasStateData = {
        elements: stateData.elements || [],
        connections: stateData.connections || [],
        viewport: stateData.viewport || { x: 0, y: 0, scale: 1 },
        ...(typeof stateData.revision === "string" ? { revision: stateData.revision } : {}),
      };

      // 仅默认(首张)画布回填项目已生成资产;新建/切换的画布保持自身状态(新建=空白,不塞满全项目资产)
      if (!selectedCanvasId) {
        const seeded = seedElementsFromAssets(state.elements, project.assets || []);
        if (seeded.added > 0) {
          state.elements = seeded.elements;
          // 补种落库须在挂 CanvasFlow 前完成:否则这个异步写可能晚于用户首个改动的 commit,
          // 用旧种子态覆盖掉刚做的改动(数据丢失)。只在有新资产要补时才发,常见返回加载不走这里。
          const seededRes = await authFetch(`/api/canvas/${canvas!.id}/state`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              elements: state.elements,
              ...(state.revision ? { revision: state.revision } : {}),
            }),
          }).catch(() => {});
          if (seededRes instanceof Response) {
            const seeded = (await seededRes.json().catch(() => ({}))) as { revision?: string };
            if (typeof seeded.revision === "string") state.revision = seeded.revision;
          }
        }
      }

      if (!cancelled) {
        setResult({
          key,
          loaded: {
            canvasId: canvas!.id,
            canvasName: canvas!.name,
            canvasCreatedAt: canvas!.createdAt,
            projectTitle: project.title,
            initial: state,
            canvases: list,
            appliedBrand,
            boundProductId: project.productId ?? null,
          },
        });
      }
    })().catch((e) => {
      if (!cancelled) setResult({ key, error: e instanceof Error ? e.message : "画布加载失败" });
    });

    return () => {
      cancelled = true;
    };
  }, [projectId, go, requestKey, selectedCanvasId]);

  // 新建画布:建一张空画布 → 切过去(loader 随 selectedCanvasId 重载、显示空画布并刷新列表)
  // 生成中禁止(防丢图/污染);creatingCanvasRef 防连点/双事件建出多张空画布
  const createAndSwitchCanvas = useCallback(async () => {
    if (!projectId || chatSending || creatingCanvasRef.current) return;
    // 登录门:显式「新建画布」要求先登录(开项目时自动建默认画布走另一路径,不受影响)。
    // retry 重派事件而非直接调本函数,避开 useCallback 自引用的 use-before-define
    if (!requireLogin("新建画布需要先登录", () => window.dispatchEvent(new CustomEvent("moyag:canvas-new-canvas")))) return;
    creatingCanvasRef.current = true;
    try {
      const res = await authFetch("/api/canvas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });
      const data = await res.json();
      if (res.ok && data.canvas?.id) setSelectedCanvasId(data.canvas.id);
    } catch {
      // 建失败静默:用户可重试
    } finally {
      creatingCanvasRef.current = false;
    }
  }, [projectId, chatSending]);

  const renameCanvas = useCallback(async (canvasId: string, name: string) => {
    const nextName = name.trim();
    if (!nextName) throw new Error("画布名称不能为空");
    const res = await authFetch(`/api/canvas/${canvasId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nextName }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) throw new Error(data.error || "画布重命名失败");
    setResult((prev) => prev?.loaded
      ? {
          ...prev,
          loaded: {
            ...prev.loaded,
            ...(prev.loaded.canvasId === canvasId ? { canvasName: nextName } : {}),
            canvases: prev.loaded.canvases.map((canvas) =>
              canvas.id === canvasId ? { ...canvas, name: nextName } : canvas
            ),
          },
        }
      : prev);
  }, []);

  // dock「新建画布」派发事件 → 建 + 切
  useEffect(() => {
    const onNewCanvas = () => {
      void createAndSwitchCanvas();
    };
    window.addEventListener("moyag:canvas-new-canvas", onNewCanvas);
    return () => window.removeEventListener("moyag:canvas-new-canvas", onNewCanvas);
  }, [createAndSwitchCanvas]);

  // 非画布页 Dock 带来的落地意图 → 复用上面同一套事件通道,行为等同进画布后手点一次。
  // 声明在所有监听 effect 之后 + 延迟一拍派发:保证本组件与子组件(ChatPanel)的监听都已挂好
  useEffect(() => {
    const intent = consumeCanvasInitialIntent();
    if (!intent) return;
    const EVENT_BY_INTENT: Record<string, string> = {
      "new-canvas": "moyag:canvas-new-canvas",
      "new-conversation": "moyag:canvas-new-conversation",
      "open-scripts": "moyag:canvas-open-scripts",
      "open-brands": "moyag:canvas-open-brands",
      "open-products": "moyag:canvas-open-products",
      "open-library": "moyag:canvas-open-library",
      "open-assets": "moyag:canvas-open-assets",
      share: "moyag:canvas-share",
    };
    const t = window.setTimeout(() => window.dispatchEvent(new CustomEvent(EVENT_BY_INTENT[intent])), 80);
    return () => window.clearTimeout(t);
  }, []);

  // 画布顶栏已整体下架(2026-08-31 Andrew 要求):剪辑中心/3D入口在全局导航本就有入口,
  // 项目/标题/切换器已是画布左上悬浮件;随之撤掉整套「贴顶唤出」隐现 hooks。
  const current = result && result.key === requestKey ? result : null;
  const error = current?.error ?? null;
  const loaded = current?.loaded ?? null;
  // 品牌只从这里读,不要绕过 resolveAppliedBrand 直接取:刚绑完那一下服务端答案在覆盖态里,
  // loaded 还是旧的。两个读法并存 = chip 与出图用的不是同一个品牌。(brand-bind-order.test.ts 钉着)
  const appliedBrand = resolveAppliedBrand(brandOverride, loaded?.appliedBrand ?? null, requestKey);

  // AI 标识须知不挂在这里:它挂在 app-shell(view==="canvas" 时),那是一个跨本组件
  // 加载/错误/就绪三个分支都不卸载的稳定挂载点。早前挂在这三个分支里,画布从「加载中」
  // 切到「加载完」会让弹窗卸载重挂,用户刚拨开的开关被打回默认。
  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <p className="text-sm">{error}</p>
        <Button variant="outline" size="sm" onClick={() => setRetryNonce((n) => n + 1)}>
          重试
        </Button>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground gap-2">
        <RefreshCw className="size-5 animate-spin" /> 加载画布…
      </div>
    );
  }

  // 画布数据只会在有项目时加载;这里保留一个显式收窄,避免项目切换瞬间把空
  // projectId 传给需要项目归属的素材上传链路。真正缺少项目时由上面的 effect 导回项目页。
  if (!projectId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground gap-2">
        <RefreshCw className="size-5 animate-spin" /> 正在切换项目…
      </div>
    );
  }
  const pagePersonalAssets = personalAssetEntries(assetLibraryData);
  const totalAssetPages = Math.max(1, Math.ceil(assetLibraryTotal / assetPageSize));
  const currentAssetPage = Math.min(assetPage, totalAssetPages);
  const personalAssetGroups = groupPersonalAssetsByDate(pagePersonalAssets);
  const paginationPages = paginationPageNumbers(currentAssetPage, totalAssetPages);

  return (
    // 画布页占满 main 的剩余高度且自身不外溢:页面永不出全局滚动条,滚动只发生在对话消息区/画布内部。
    // 浅色模式整页铺用户选定的亮灰 #ECEEF1,不透出全局渐变;暗色保持原主题
    // relative:生成提示条绝对定位在这个盒子里。
    <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-[#171717] dark:bg-[#171717]">
      {/* 生成提示条落点:CanvasFlow 的 canvasNotice 用 Portal 渲染到这里。
          槽位独立挂在画布上沿(原顶栏已整体下架,「正在生成」必须始终看得见)。 */}
      <div id="canvas-notice-portal" className="pointer-events-none absolute left-1/2 top-3 z-[60] flex -translate-x-1/2 justify-center" />
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <div className="relative min-h-0 flex-1">
          {/* 项目/画布切换悬浮件:原顶栏左簇摘出的独立组件,常驻画布左上
              (该角自撤销/重做条移右下后空置)。z-40 低于顶栏 z-50:顶栏唤出时压过本件,不叠色。 */}
          <ProjectContextWidget
            className="absolute left-3 top-3 z-40"
            title={loaded.projectTitle?.trim() || formatCanvasCreatedAt(loaded.canvasCreatedAt)}
            onBack={() => go("projects")}
            canvasAnchor
          >
              {/* Title = this canvas's creation time. The project name comes from AI auto-naming,
                  which degrades into control words like "确认" inside a skill flow; the creation
                  time is fixed at insert. Fall back to the project name only when the timestamp
                  is unusable, so the header is never blank. */}
              <CanvasSwitcher
                canvases={loaded.canvases}
                currentId={loaded.canvasId}
                onSwitch={setSelectedCanvasId}
                onNew={createAndSwitchCanvas}
                onRename={renameCanvas}
                busy={chatSending}
              />
          </ProjectContextWidget>
          <CanvasFlow
            key={loaded.canvasId}
            canvasId={loaded.canvasId}
            projectId={projectId}
            initial={loaded.initial}
            onRegisterChatGenerate={registerChatGenerate}
            onRegisterVideoDirect={registerVideoDirect}
            onRegisterPlaceElement={registerPlaceElement}
            onRegisterListImages={registerListImages}
            onRegisterAddLibraryItem={registerAddLibraryItem}
            onRegisterSetImageMark={registerSetImageMark}
            onRegisterAddReferenceImages={registerAddReferenceImages}
            onMarksChange={setMarkedImages}
            onFirstMutation={handleFirstCanvasMutation}
          />
          <DesignRunPanel canvasId={loaded.canvasId} />
          {/* 左侧悬浮 Dock(新建/脚本/库/分享/说明)。平时藏在左缘一个把手后面,鼠标贴最左沿才滑出,
              与顶栏同一套手感 —— 画布因此少被它常年吃掉一块。
              peekKey 传当前画布 id:换画布后重放 1.6s 初亮,免得人以为工具栏没了。 */}
          <CanvasDock onNavigate={go} peekKey={selectedCanvasId} />
          {/* 新手首次引导:挂在 ready 分支里(不是 app-shell)——合规弹窗挂那么高是因为它要跨
              加载/错误/就绪三个分支都不卸载,而引导正相反:画布没就绪就去指一个还没挂载的 Dock,
              等于把第一印象做砸。它自己会让位给合规弹窗与登录弹窗,详见 CanvasTour 头注释。 */}
          <CanvasTour listCanvasImages={listImagesForChat} />
          {/* 带我做一遍:非阻断清单卡,只观察不代打。四个信号全从这里喂进去,
              组件自己不碰 DOM、不轮询(详见组件头注释)。 */}
          <GuidedFirstImage
            chatSending={chatSending}
            pendingPlan={pendingPlan}
            chatError={chatError}
            placementNonce={placementNonce}
          />
          {/* ② 创意库大面板(脚本+灵感,略小于画布):无遮罩,对话 composer 可达,应用即填入可改再发 */}
          {scriptsOpen && <CanvasCreativePanel onClose={closeScripts} onApply={applyScript} />}
          {/* ③ 品牌库大面板:品牌套件资产直接加入画布(与创意库互斥,占同一浮层区) */}
          {brandsOpen && (
            <CanvasBrandPanel
              onClose={closeBrands}
              onAddToCanvas={addLibraryItemForPanel}
              onManage={openBrandManage}
              appliedBrandId={appliedBrand?.id ?? null}
              onBindBrand={bindBrand}
            />
          )}
          {/* ③ 产品库大面板:实拍图 / 型号规格 / 产品特点直接加入画布,并可把本项目绑到某产品
              (与品牌库互斥,占同一浮层区) */}
          {productsOpen && (
            <CanvasProductPanel
              onClose={closeProducts}
              onAddToCanvas={addLibraryItemForPanel}
              onManage={openProductManage}
              boundProductId={loaded.boundProductId}
              onBindProduct={bindProduct}
            />
          )}
          {/* ③ 资料库覆盖面板:inset-0 刚好盖满画布,画布内唯一资料库入口(右侧栏只留 AI 对话) */}
          {libraryOpen && (
            <CanvasLibraryPanel
              onClose={closeLibrary}
              onAddToCanvas={addLibraryItemForPanel}
              onOpenBrandLibrary={openBrandManage}
            />
          )}
          {/* 资产库弹窗:展示当前用户全部项目生成的图片和视频,勾选后加入画布 */}
          <Dialog open={assetLibraryOpen} onOpenChange={(open) => { if (!open) closeAssetLibrary(); }}>
            <DialogContent className="canvas-floating-chrome !h-[85vh] !w-[60vw] !max-w-[60vw] grid-rows-[auto_1fr_auto] overflow-hidden">
              <DialogHeader>
                <DialogTitle>个人资产</DialogTitle>
                <DialogDescription>选择当前账号全部项目中生成的图片或视频，加入画布。</DialogDescription>
              </DialogHeader>
              {assetLibraryLoading ? (
                <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">
                  <LoaderCircle className="size-5 animate-spin" />
                </div>
              ) : assetLibraryError ? (
                <p role="alert" className="mx-4 rounded-lg border border-red-500/25 bg-red-500/[0.06] px-3 py-2 text-sm text-red-700 dark:text-red-300">
                  {assetLibraryError}
                </p>
              ) : (() => {
                return personalAssetGroups.length > 0 ? (
                  <div ref={assetLibraryScrollRef} className="moyag-scroll min-h-0 overflow-y-auto px-4">
                    {personalAssetGroups.map((group) => (
                      <section key={group.key} className="mb-6 last:mb-2">
                        <div className="sticky top-0 z-10 flex items-center justify-between rounded-md bg-[#202020]/95 px-2 py-1.5 backdrop-blur">
                          <h3 className="text-sm font-semibold">{group.label}</h3>
                          <span className="text-[11px] text-muted-foreground">{group.items.length} 个</span>
                        </div>
                        <div className="mt-3 grid grid-cols-4 gap-3">
                          {group.items.map((item) => (
                            <AssetLibraryAssetCard
                              key={item.key}
                              item={item}
                              selected={selectedAssets.has(item.key)}
                              playing={playingAssetKey === item.key}
                              onToggle={() => toggleAssetSelection(item)}
                              onPlay={() => setPlayingAssetKey(item.key)}
                              onUnavailable={() => removeUnavailableAsset(item.key, item.id)}
                            />
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                ) : (
                  <p className="mx-4 grid min-h-48 place-items-center text-sm text-muted-foreground">当前账号还没有已生成的图片或视频。</p>
                );
              })()}
              <DialogFooter className="shrink-0 border-t border-border px-4 py-4">
                <div className="w-full space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">
                      共 {assetLibraryTotal} 条资产 · 已选择 {selectedAssets.size} 条
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>每页</span>
                      <Select value={String(assetPageSize)} onValueChange={changeAssetPageSize}>
                        <SelectTrigger className="h-8 w-[76px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {ASSET_PAGE_SIZE_OPTIONS.map((size) => (
                            <SelectItem key={size} value={String(size)}>{size}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span>条</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label="上一页"
                        disabled={currentAssetPage <= 1}
                        onClick={() => changeAssetPage(currentAssetPage - 1)}
                      >
                        <ChevronLeft className="size-4" />
                      </Button>
                      {paginationPages.map((pageNumber) => (
                        <Button
                          key={pageNumber}
                          type="button"
                          variant={pageNumber === currentAssetPage ? "secondary" : "ghost"}
                          size="icon"
                          className="size-8"
                          aria-label={`第 ${pageNumber} 页`}
                          aria-current={pageNumber === currentAssetPage ? "page" : undefined}
                          onClick={() => changeAssetPage(pageNumber)}
                        >
                          {pageNumber}
                        </Button>
                      ))}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label="下一页"
                        disabled={currentAssetPage >= totalAssetPages}
                        onClick={() => changeAssetPage(currentAssetPage + 1)}
                      >
                        <ChevronRight className="size-4" />
                      </Button>
                      <span className="ml-2 text-xs text-muted-foreground">
                        第 {currentAssetPage} / {totalAssetPages} 页
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button type="button" variant="outline" onClick={closeAssetLibrary}>取消</Button>
                      <Button
                        type="button"
                        onClick={addSelectedAssetsToCanvas}
                        disabled={selectedAssets.size === 0}
                      >
                        加入画布
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          {shareOpen && (
            <CanvasShareDialog
              canvasId={loaded.canvasId}
              canvasName={loaded.canvasName}
              onClose={() => setShareOpen(false)}
            />
          )}
          {narrationOpen && (
            <NarrationComposer
              onClose={closeNarration}
              onReady={onNarrationReady}
              existingVoice={narrationVoice}
              lookupFailed={narrationLookupFailed}
              onRetryLookup={() => void lookupVoice()}
              onRelogin={reloginForVoice}
              pendingAudio={narrationAudio}
              existingPortrait={narrationPortrait}
              canvasImages={listImagesForChat}
            />
          )}
        </div>
        {/* 右侧恒为 AI 对话面板(原💬/🎨切换已撤,资料库收敛为画布内覆盖面板,唯一入口=Dock ③) */}
        <CanvasChatPanel
          canvasId={loaded.canvasId}
          appliedBrand={appliedBrand}
          onBindBrand={bindBrand}
          generateImage={generateImageForChat}
          generateVideo={videoDirectForChat}
          placeElement={placeElementForChat}
          listCanvasImages={listImagesForChat}
          markedImages={markedImages}
          addReferenceImages={addReferenceImagesForChat}
          onRemoveMark={removeMarkForPanel}
          onSendingChange={setChatSending}
          onPendingPlanChange={setPendingPlan}
          onError={setChatError}
          onSkillPick={handleSkillPick}
          onAudioForVoice={handleAudioForVoice}
        />
      </div>
    </div>
  );
}

/** 画布切换器:列出本项目所有画布,点选切换;底部「新建画布」。生成中禁用切换/新建(防丢图/污染)。 */
function CanvasSwitcher({
  canvases,
  currentId,
  onSwitch,
  onNew,
  onRename,
  busy,
  onOpenChange,
}: {
  canvases: CanvasListItem[];
  currentId: string;
  onSwitch: (id: string) => void;
  onNew?: () => void;
  onRename?: (id: string, name: string) => Promise<void>;
  busy: boolean;
  /** 展开状态上报给顶栏,菜单开着期间顶栏钉住不收(理由见 CanvasView 里 switcherOpen 那段)。 */
  onOpenChange?: (open: boolean) => void;
}) {
  const current = canvases.find((c) => c.id === currentId);
  return (
    <ProjectContextSwitcher
      options={canvases.map((canvas) => ({ id: canvas.id, label: canvas.name }))}
      currentId={currentId}
      currentLabel={`${current?.name || "画布"} · 无限画布`}
      onSwitch={onSwitch}
      onNew={onNew}
      onRename={onRename}
      busy={busy}
      onOpenChange={onOpenChange}
      ariaLabel="切换画布"
      newLabel="新建画布"
      renameLabel="修改画布名称"
    />
  );
}
