"use client";

import { BEVERAGE_CREATIVE_CASES, planBeverageCreative } from "@/lib/auto-video/creative-planning";
import { appendStudioVideoBrief } from "@/lib/auto-video/media";

import {
  AlertCircle,
  Archive,
  Check,
  Download,
  FileImage,
  Film,
  History,
  Link2,
  LoaderCircle,
  Play,
  RefreshCw,
  Sparkles,
  Undo2,
  Upload,
  X,
} from "@/components/moyag/icons";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { STUDIO_VIDEO_SKILLS } from "@/lib/video-studio/editing-skill-constants";
import {
  AUTO_VIDEO_TYPES,
  AUTO_VIDEO_LANGUAGES,
  AUTO_VIDEO_MARKETS,
  MAX_REPLICA_REFERENCE_SECONDS,
  validateAutoVideoInput,
  type AutoSubtitleMode,
  type AutoVideoInput,
  type AutoVideoMode,
  type AutoVideoType,
} from "@/lib/auto-video/domain";
import {
  analyzeAutoVideoReference,
  adoptAutoVideoVariant,
  archiveAutoVideoBatch,
  AutoVideoSubmissionError,
  clipAutoVideoReference,
  createAutoVideo,
  downloadAutoVideoVariant,
  getAutoVideoBatchStatus,
  isAutoVideoBatchTerminal,
  isAutoVideoTerminal,
  listAutoVideoSourceLibrary,
  listAutoVideos,
  importAutoVideoReference,
  polishAutoVideoProductInfo,
  pollAutoVideo,
  requestAutoVideoRevision,
  retryAutoVideoVariant,
  retryAutoVideoVariantStorage,
  stopTrackingAutoVideoVariant,
  uploadAutoVideoAsset,
  type AutoVideoBatch,
  type AutoVideoLibraryItem,
  type AutoVideoSourceLibrary,
  type AutoVideoVariant,
  type ImportedAutoVideoReference,
  type UploadedAutoVideoAsset,
} from "@/lib/auto-video/client";
import {
  detectReferenceShareLink,
  REFERENCE_PLATFORMS,
  referenceShareLinkMessage,
  referencePlatformLabel,
  type ReferenceAnalysis,
  type ReferencePlatform,
} from "@/lib/auto-video/reference-analysis";
import { cn } from "@/lib/utils";

type CandidateDraft = {
  videoType: AutoVideoType;
  customScript: string;
};

type PendingVariantAction = {
  kind: "retry" | "stop";
  batchId: string;
  variantId: string;
  label: string;
};

type ReferenceVideoMetadata = {
  duration: 5 | 8 | 10 | 15;
  ratio: "9:16" | "16:9" | "1:1";
};

type Draft = Omit<AutoVideoInput, "projectId" | "productImageUrl" | "referenceVideoUrl" | "videoType" | "customScript" | "candidates"> & {
  referenceVideoUrl: string;
  referencePlatform: ReferencePlatform;
  candidates: CandidateDraft[];
};

const RATIOS = ["9:16", "16:9", "1:1"] as const;
const DURATIONS = [5, 8, 10, 15] as const;
const VARIANT_COUNTS = [1, 2, 3, 4] as const;
const VIDEO_TYPE_OPTIONS = [
  ...AUTO_VIDEO_TYPES.map((type) => ({ id: type.id as AutoVideoType, label: type.label, structure: type.structure })),
  { id: "custom" as AutoVideoType, label: "自定义脚本", structure: "严格按照该候选自己的完整脚本生成" },
];
const ACTIVE_STATUSES = new Set(["pending", "submitting", "submitted", "processing", "running", "queued"]);

const STATUS_LABEL: Record<string, string> = {
  pending: "等待提交",
  submitting: "正在提交",
  submitted: "已进入队列",
  processing: "正在生成",
  running: "正在生成",
  queued: "队列中",
  succeeded: "成片已就绪",
  failed: "生成失败",
  cancelled: "已取消",
  error: "生成失败",
  archiving: "正在保存成片",
  delivery_failed: "成片保存失败",
};

const STORAGE_LABEL: Record<string, string> = {
  not_required: "等待供应商成片",
  pending: "生成完成，正在保存",
  archiving: "正在保存到服务器",
  stored: "成片已保存",
  retryable_error: "生成完成，但成片落库失败",
  permanent_error: "成片无法保存",
};

const INVALID_LEGACY_ACCEPTANCE_VIDEO_PREFIX = "https://example.com/local-fake-";
const LOCAL_ACCEPTANCE_VIDEO_PATH = /^http:\/\/(127\.0\.0\.1|localhost):3001\/acceptance\/auto-video-local-preview-[1-4]\.mp4$/;
const AUTO_VIDEO_DRAFT_PREFIX = "moyag:auto-video-draft:";

function isInvalidLegacyAcceptanceVideo(url?: string | null) {
  return Boolean(url?.startsWith(INVALID_LEGACY_ACCEPTANCE_VIDEO_PREFIX));
}

function isLocalAcceptancePreview(url?: string | null) {
  return Boolean(url && LOCAL_ACCEPTANCE_VIDEO_PATH.test(url));
}

function createDraft(): Draft {
  return {
    mode: "generate",
    variantCount: 1,
    productInfo: "",
    market: "中国",
    language: "中文",
    ratio: "9:16",
    duration: 8,
    subtitleMode: "provider",
    referenceVideoUrl: "",
    referencePlatform: "auto",
    candidates: [
      { videoType: "ugc", customScript: "" },
      { videoType: "product-demo", customScript: "" },
      { videoType: "scene", customScript: "" },
      { videoType: "talking-head", customScript: "" },
    ],
  };
}

function autoVideoDraftKey(projectId: string, skillMode?: AutoVideoMode) {
  return `${AUTO_VIDEO_DRAFT_PREFIX}${projectId}${skillMode ? `:${skillMode}` : ""}`;
}

export function readAutoVideoDraft(projectId: string, skillMode?: AutoVideoMode) {
  const fallback = {
    ...createDraft(),
    ...(skillMode && { mode: skillMode, subtitleMode: "off" as const }),
  };
  if (typeof window === "undefined") return { draft: fallback, productAsset: null, referenceAsset: null, referenceMetadata: null, referenceAnalysis: null };
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(autoVideoDraftKey(projectId, skillMode)) || "null") as {
      draft?: Partial<Draft>;
      productAsset?: UploadedAutoVideoAsset | null;
      referenceAsset?: UploadedAutoVideoAsset | null;
      referenceMetadata?: ReferenceVideoMetadata | null;
      referenceAnalysis?: ReferenceAnalysis | null;
    } | null;
    if (!stored?.draft) return { draft: fallback, productAsset: null, referenceAsset: null, referenceMetadata: null, referenceAnalysis: null };
    const candidates = Array.isArray(stored.draft.candidates) && stored.draft.candidates.length
      ? fallback.candidates.map((candidate, index) => ({ ...candidate, ...stored.draft?.candidates?.[index] }))
      : fallback.candidates;
    return {
      draft: { ...fallback, ...stored.draft, candidates, ...(skillMode && { mode: skillMode }) },
      productAsset: stored.productAsset || null,
      referenceAsset: stored.referenceAsset || null,
      referenceMetadata: stored.referenceMetadata || null,
      referenceAnalysis: stored.referenceAnalysis || null,
    };
  } catch {
    return { draft: fallback, productAsset: null, referenceAsset: null, referenceMetadata: null, referenceAnalysis: null };
  }
}

function readVideoMetadata(url: string) {
  return new Promise<{ duration: number; width: number; height: number }>((resolve, reject) => {
    const video = document.createElement("video");
    const cleanup = () => {
      window.clearTimeout(timeout);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
    };
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("读取视频时长超时，请重新选择参考视频"));
    }, 15_000);
    video.preload = "metadata";
    video.muted = true;
    video.onloadedmetadata = () => {
      const metadata = { duration: video.duration, width: video.videoWidth, height: video.videoHeight };
      cleanup();
      resolve(metadata);
    };
    video.onerror = () => {
      cleanup();
      reject(new Error("无法读取视频时长"));
    };
    video.src = url;
  });
}

function replicaRatio(width: number, height: number): Draft["ratio"] {
  if (!width || !height) throw new Error("无法读取参考视频画幅");
  const value = width / height;
  if (Math.abs(value - 1) < 0.08) return "1:1";
  return value > 1 ? "16:9" : "9:16";
}

function replicaDuration(duration: number): 5 | 8 | 10 | 15 {
  const matching = DURATIONS.find((value) => Math.abs(value - duration) < 0.15);
  if (!matching) throw new Error("复刻模式当前只支持 5、8、10 或 15 秒参考视频，以保证镜头节奏一致");
  return matching;
}

function requestId(prefix: string) {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatDate(value: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return "刚刚";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function mergeBatch(items: AutoVideoBatch[], incoming: AutoVideoBatch) {
  return [incoming, ...items.filter((item) => item.id !== incoming.id)]
    .sort((left, right) => Date.parse(right.createdAt || "0") - Date.parse(left.createdAt || "0"));
}

function getLatestVariant(batch: AutoVideoBatch | undefined) {
  const variants = batch?.variants.slice() || [];
  return variants.sort((left, right) => Date.parse(right.createdAt || "0") - Date.parse(left.createdAt || "0"))[0];
}

function batchNeedsRefresh(batch: AutoVideoBatch) {
  return !isAutoVideoBatchTerminal(batch)
    || batch.variants.some((variant) => ["pending", "archiving"].includes(variant.storageStatus || ""));
}

function batchStatus(batch: AutoVideoBatch) {
  if (batch.variants.some((variant) => isInvalidLegacyAcceptanceVideo(variant.videoUrl))) return "failed";
  const candidateStatuses = initialCandidates(batch.variants).map((candidate) => variantDeliveryStatus(latestCandidateVariant(candidate, batch.variants)));
  if (candidateStatuses.some((status) => ACTIVE_STATUSES.has(status))) return getAutoVideoBatchStatus(batch);
  if (candidateStatuses.includes("archiving")) return "archiving";
  if (candidateStatuses.includes("delivery_failed")) return "delivery_failed";
  return getAutoVideoBatchStatus(batch);
}

function variantDeliveryStatus(variant: AutoVideoVariant) {
  if (variant.status !== "succeeded") return variant.status;
  if (variant.storageStatus === "stored") return "succeeded";
  if (variant.storageStatus === "retryable_error" || variant.storageStatus === "permanent_error") return "delivery_failed";
  // not_required = 没有可留存的成片(如 succeeded 但供应商没回 URL),按交付完成走,别卡在"保存中"
  if (variant.storageStatus === "not_required") return "succeeded";
  return "archiving";
}

function variantLabel(variant: AutoVideoVariant, variants: AutoVideoVariant[]) {
  const roots = initialCandidates(variants);
  const root = rootVariant(variant, variants);
  const candidate = Math.max(1, roots.findIndex((item) => item.id === root.id) + 1);
  if (!variant.revisionOfId) return roots.length > 1 ? `C${candidate}` : "V1";
  const revision = candidateLineage(root, variants).findIndex((item) => item.id === variant.id) + 1;
  return roots.length > 1 ? `C${candidate} · V${Math.max(2, revision)}` : `V${Math.max(2, revision)}`;
}

function initialCandidates(variants: AutoVideoVariant[]) {
  return variants.filter((variant) => !variant.revisionOfId).sort((left, right) => (left.revision ?? 1) - (right.revision ?? 1));
}

function rootVariant(variant: AutoVideoVariant, variants: AutoVideoVariant[]) {
  let root = variant;
  const seen = new Set<string>();
  while (root.revisionOfId && !seen.has(root.id)) {
    seen.add(root.id);
    root = variants.find((candidate) => candidate.id === root.revisionOfId) || root;
  }
  return root;
}

function candidateLineage(root: AutoVideoVariant, variants: AutoVideoVariant[]) {
  return variants
    .filter((variant) => rootVariant(variant, variants).id === root.id)
    .sort((left, right) => (left.revision ?? 1) - (right.revision ?? 1));
}

function latestCandidateVariant(root: AutoVideoVariant, variants: AutoVideoVariant[]) {
  return candidateLineage(root, variants).at(-1) || root;
}

function candidateTypeSummary(batch: AutoVideoBatch) {
  if (batch.mode === "replica") return "参考驱动复刻";
  return initialCandidates(batch.variants)
    .map((variant) => AUTO_VIDEO_TYPES.find((type) => type.id === variant.videoType)?.label || "自定义脚本")
    .join(" · ");
}

function candidateProgress(variants: AutoVideoVariant[]) {
  const candidates = initialCandidates(variants);
  const statuses = candidates.map((candidate) => variantDeliveryStatus(latestCandidateVariant(candidate, variants)));
  const ready = statuses.filter((status) => status === "succeeded").length;
  const failed = statuses.filter((status) => ["failed", "error", "cancelled", "delivery_failed"].includes(status)).length;
  const active = statuses.length - ready - failed;
  return [
    `${ready}/${candidates.length} 已就绪`,
    active ? `${active} 生成中` : "",
    failed ? `${failed} 失败` : "",
  ].filter(Boolean).join(" · ");
}

function downloadText(name: string, body: string) {
  const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export type StudioProductPreview = { url: string; fileName: string };

export type StudioVideoOutput = { id: string; batchId: string; label: string; title: string; url: string; fileName?: string };

export function AutoVideoWorkspace({ projectId, skillMode, brief, onClose, onOutputs, onFocusOutput, focusedOutput, revisionBatch, onProductPreview }: {
  projectId: string;
  skillMode?: AutoVideoMode;
  brief?: { messageId: string; text: string };
  onClose?: () => void;
  onOutputs?: (outputs: StudioVideoOutput[]) => void;
  onFocusOutput?: (output: StudioVideoOutput | null) => void;
  focusedOutput?: StudioVideoOutput | null;
  revisionBatch?: AutoVideoBatch | null;
  onProductPreview?: (product: StudioProductPreview | null) => void;
}) {
  const inline = Boolean(skillMode);
  const productInputRef = useRef<HTMLInputElement>(null);
  const referenceInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const libraryRef = useRef<HTMLElement>(null);
  const createRequestRef = useRef<{ signature: string; id: string } | null>(null);
  const submittingRef = useRef(false);
  const referenceMetadataRequest = useRef(0);
  const referenceAnalysisRequest = useRef(0);
  const revisionRequestRef = useRef<{ signature: string; id: string } | null>(null);
  const initialDraft = useMemo(() => readAutoVideoDraft(projectId, skillMode), [projectId, skillMode]);
  const [draft, setDraft] = useState<Draft>(() => initialDraft.draft);
  const [productAsset, setProductAsset] = useState<UploadedAutoVideoAsset | null>(() => initialDraft.productAsset);
  const [referenceAsset, setReferenceAsset] = useState<UploadedAutoVideoAsset | null>(() => initialDraft.referenceAsset);
  const [referenceMetadata, setReferenceMetadata] = useState<ReferenceVideoMetadata | null>(() => initialDraft.referenceMetadata);
  const [referenceMetadataLoading, setReferenceMetadataLoading] = useState(false);
  const [referenceMetadataError, setReferenceMetadataError] = useState("");
  const [referenceAnalysis, setReferenceAnalysis] = useState<ReferenceAnalysis | null>(() => initialDraft.referenceAnalysis);
  const [referenceAnalysisError, setReferenceAnalysisError] = useState("");
  const [analyzingReference, setAnalyzingReference] = useState(false);
  const [referenceShareText, setReferenceShareText] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [importingReference, setImportingReference] = useState(false);
  const [importedReference, setImportedReference] = useState<ImportedAutoVideoReference | null>(null);
  const [clipStartSeconds, setClipStartSeconds] = useState(0);
  const [clipDuration, setClipDuration] = useState<5 | 8 | 10 | 15>(8);
  const [productPreview, setProductPreview] = useState("");
  const [generateSettingsOpen, setGenerateSettingsOpen] = useState(false);
  const [creativePlatform, setCreativePlatform] = useState<"xiaohongshu" | undefined>(() =>
    initialDraft.draft.platform ?? (/小红书/u.test(initialDraft.draft.productInfo) ? "xiaohongshu" : undefined));
  const compactGenerate = skillMode === "generate";
  useEffect(() => {
    onProductPreview?.(productAsset ? { url: productAsset.url, fileName: productAsset.fileName } : null);
  }, [onProductPreview, productAsset]);
  const [batches, setBatches] = useState<AutoVideoBatch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [refreshingDelivery, setRefreshingDelivery] = useState(false);
  const [pollError, setPollError] = useState("");
  const [uploadingKind, setUploadingKind] = useState<"product" | "reference" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [polishing, setPolishing] = useState(false);
  const [prePolishProductInfo, setPrePolishProductInfo] = useState<string | null>(null);
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionInstruction, setRevisionInstruction] = useState("");
  const [revising, setRevising] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);
  const [preparedReplica, setPreparedReplica] = useState<{ signature: string; analysis: ReferenceAnalysis } | null>(null);
  const [sourceLibraryKind, setSourceLibraryKind] = useState<"product" | "reference" | null>(null);
  const [sourceLibrary, setSourceLibrary] = useState<AutoVideoSourceLibrary>({ images: [], videos: [] });
  const [sourceLibraryLoading, setSourceLibraryLoading] = useState(false);
  const [sourceLibraryError, setSourceLibraryError] = useState("");
  const [pendingVariantAction, setPendingVariantAction] = useState<PendingVariantAction | null>(null);
  const [variantActionId, setVariantActionId] = useState<string | null>(null);
  const [archiveConfirmBatchId, setArchiveConfirmBatchId] = useState<string | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [storageActionId, setStorageActionId] = useState<string | null>(null);
  const [adoptingVariantId, setAdoptingVariantId] = useState<string | null>(null);
  const [downloadingVariantId, setDownloadingVariantId] = useState<string | null>(null);

  const selectedBatch = batches.find((batch) => batch.id === selectedBatchId);
  const selectedVariant = selectedBatch?.variants.find((variant) => variant.id === selectedVariantId)
    || getLatestVariant(selectedBatch);
  const visibleVersions = useMemo(
    () => selectedBatch?.variants.slice().sort((left, right) => Date.parse(left.createdAt || "0") - Date.parse(right.createdAt || "0")) || [],
    [selectedBatch],
  );
  const outputs = useMemo(() => batches.flatMap((batch) => batch.variants.flatMap((variant) => {
    const url = variant.playbackUrl || variant.videoUrl;
    const title = variant.videoType === "custom"
      ? variant.plan?.structure.split(/[，,。；;：:]/u, 1)[0]?.trim().slice(0, 32)
      : variant.plan?.title;
    return variant.storageStatus === "stored" && url && !isInvalidLegacyAcceptanceVideo(variant.videoUrl)
      ? [{ id: variant.id, batchId: batch.id, label: variantLabel(variant, batch.variants), title: title || "成片", url, fileName: variant.videoUrl?.split("/").at(-1) }]
      : [];
  })), [batches]);
  useEffect(() => { onOutputs?.(outputs); }, [onOutputs, outputs]);
  useEffect(() => {
    if (!focusedOutput) return;
    setSelectedBatchId(focusedOutput.batchId);
    setSelectedVariantId(focusedOutput.id);
  }, [focusedOutput]);
  useEffect(() => {
    if (!revisionBatch) return;
    setBatches((current) => mergeBatch(current, revisionBatch));
    setSelectedBatchId(revisionBatch.id);
    setSelectedVariantId(getLatestVariant(revisionBatch)?.id || null);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "start" }));
  }, [revisionBatch]);

  const formIssues = useMemo(() => ({
    product: productAsset ? "" : "请先选择产品图",
    productInfo: draft.mode === "replica" || draft.productInfo.trim() ? "" : "请填写商品卖点、受众或使用场景",
    reference: draft.mode !== "replica"
      ? ""
      : !draft.referenceVideoUrl.trim()
        ? "爆款复刻需要参考视频"
        : referenceMetadataLoading
          ? "正在读取参考视频的比例和时长"
          : referenceMetadataError || !referenceMetadata
            ? "参考视频元数据尚未确认"
            : "",
    candidates: draft.mode === "replica" || !draft.candidates.slice(0, draft.variantCount).some((candidate) => candidate.videoType === "custom" && !candidate.customScript.trim()) ? "" : "请填写每个自定义候选的完整脚本",
  }), [draft, productAsset, referenceMetadata, referenceMetadataError, referenceMetadataLoading]);
  const formReady = !Object.values(formIssues).some(Boolean);
  const replicaReferenceReady = draft.mode === "replica" && Boolean(referenceMetadata) && !referenceMetadataLoading && !referenceMetadataError;
  const replicaReplacementReady = draft.mode === "replica" && Boolean(productAsset);

  useEffect(() => {
    let disposed = false;
    setLoadError("");
    setLoadingHistory(true);
    listAutoVideos(projectId, inline)
      .then((items) => {
        if (disposed) return;
        if (skillMode) items = items.filter((item) => item.mode === skillMode);
        setBatches(items);
        if (items[0]) {
          setSelectedBatchId((current) => current || items[0].id);
          setSelectedVariantId((current) => current || getLatestVariant(items[0])?.id || null);
        }
      })
      .catch((error) => {
        if (!disposed) setLoadError(error instanceof Error ? error.message : "历史读取失败");
      })
      .finally(() => { if (!disposed) setLoadingHistory(false); });
    return () => { disposed = true; };
  }, [historyRefresh, inline, projectId, skillMode]);

  useEffect(() => {
    if (!sourceLibraryKind) return;
    libraryRef.current?.scrollIntoView({ block: "nearest" });
    let disposed = false;
    listAutoVideoSourceLibrary(projectId)
      .then((library) => { if (!disposed) setSourceLibrary(library); })
      .catch((error) => { if (!disposed) setSourceLibraryError(error instanceof Error ? error.message : "项目素材读取失败"); })
      .finally(() => { if (!disposed) setSourceLibraryLoading(false); });
    return () => { disposed = true; };
  }, [projectId, sourceLibraryKind]);

  useEffect(() => {
    window.sessionStorage.setItem(autoVideoDraftKey(projectId, skillMode), JSON.stringify({ draft, productAsset, referenceAsset, referenceMetadata, referenceAnalysis }));
  }, [draft, productAsset, projectId, referenceAnalysis, referenceAsset, referenceMetadata, skillMode]);

  const appliedBrief = useRef<string | null>(null);
  useEffect(() => {
    if (!brief || appliedBrief.current === brief.messageId) return;
    appliedBrief.current = brief.messageId;
    if (/小红书/u.test(brief.text)) setCreativePlatform("xiaohongshu");
    setDraft((current) => {
      const twoDirections = current.mode === "generate"
        ? brief.text.match(/^(.*?)(?:[，,。；;\s]*(?:拍|做|生成)?[两二2]条)?[，,。；;\s]*(?:第一条|一条)\s*([^]+?)[，,。；;\s]+(?:另一条|第二条|再来一条)\s*([^]+)$/u)
        : null;
      const directions = twoDirections?.slice(2).map((direction) => direction.trim()) ?? [];
      return {
        ...current,
        productInfo: appendStudioVideoBrief(current.productInfo, twoDirections?.[1].trim() || brief.text).slice(0, 4000),
        ...(directions.length === 2 && {
          variantCount: 2 as const,
          candidates: current.candidates.map((candidate, index) => index < directions.length
            ? { videoType: "custom" as const, customScript: directions[index] }
            : candidate),
        }),
      };
    });
  }, [brief]);

  const activeSignature = batches
    .filter(batchNeedsRefresh)
    .map((batch) => `${batch.id}:${batch.status}:${batch.variants.map((variant) => `${variant.id}:${variant.status}:${variant.storageStatus}`).join(",")}`)
    .sort()
    .join("|");

  useEffect(() => {
    const activeIds = batches.filter(batchNeedsRefresh).map((batch) => batch.id);
    if (!activeIds.length) return;
    let disposed = false;
    const timer = window.setTimeout(async () => {
      const results = await Promise.allSettled(activeIds.map((id) => pollAutoVideo(id, inline ? projectId : undefined)));
      if (disposed) return;
      const failure = results.find((result) => result.status === "rejected");
      setPollError(failure ? (failure.reason instanceof Error ? failure.reason.message : "暂时无法读取任务状态") : "");
      setBatches((current) => results.reduce((items, result) => result.status === "fulfilled" ? mergeBatch(items, result.value) : items, [...current]));
    }, 3000);
    return () => { disposed = true; window.clearTimeout(timer); };
  }, [activeSignature, batches, inline, projectId]);

  const updateDraft = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const updateCandidate = (index: number, patch: Partial<CandidateDraft>) => {
    setDraft((current) => ({
      ...current,
      candidates: current.candidates.map((candidate, candidateIndex) =>
        candidateIndex === index ? { ...candidate, ...patch } : candidate),
    }));
  };

  async function applyReferenceMetadata(url: string) {
    if (!url.trim()) return;
    resetReferenceMetadata();
    const request = referenceMetadataRequest.current;
    const sharePlatform = detectReferenceShareLink(url);
    if (sharePlatform) {
      setReferenceMetadataError(referenceShareLinkMessage(sharePlatform));
      return;
    }
    setReferenceMetadataLoading(true);
    try {
      const metadata = await readVideoMetadata(url);
      if (request !== referenceMetadataRequest.current) return;
      if (!Number.isFinite(metadata.duration) || metadata.duration < 2 || metadata.duration > MAX_REPLICA_REFERENCE_SECONDS) {
        throw new Error("参考视频时长需要在 2 到 15 秒之间");
      }
      const next = { duration: replicaDuration(metadata.duration), ratio: replicaRatio(metadata.width, metadata.height) };
      setReferenceMetadata(next);
      setDraft((current) => ({ ...current, duration: next.duration, ratio: next.ratio }));
    } catch (error) {
      if (request === referenceMetadataRequest.current) setReferenceMetadataError(error instanceof Error ? error.message : "无法读取参考视频元数据");
    } finally {
      if (request === referenceMetadataRequest.current) setReferenceMetadataLoading(false);
    }
  }

  function resetReferenceMetadata() {
    referenceMetadataRequest.current++;
    setReferenceMetadata(null);
    setReferenceMetadataError("");
    setReferenceMetadataLoading(false);
  }

  const analyzeReference = async (url = draft.referenceVideoUrl, allowPreparedClip = false, product?: { productImageUrl: string; productInfo: string }) => {
    if (!url.trim()) return;
    if (importedReference && !allowPreparedClip) {
      const message = "请先从已解析视频中截取 5、8、10 或 15 秒参考片段";
      setReferenceAnalysisError(message);
      toast.error("参考视频需要截取", { description: message });
      return;
    }
    const sharePlatform = detectReferenceShareLink(url);
    if (sharePlatform) {
      const message = referenceShareLinkMessage(sharePlatform);
      setReferenceAnalysisError(message);
      toast.error("无法分析平台分享页", { description: message });
      return;
    }
    setReferenceAnalysisError("");
    setAnalyzingReference(true);
    const request = ++referenceAnalysisRequest.current;
    try {
      const analysis = await analyzeAutoVideoReference({
        projectId,
        referenceVideoUrl: url,
        platform: draft.referencePlatform,
        ...product,
      });
      if (request !== referenceAnalysisRequest.current) return;
      setReferenceAnalysis(analysis);
      toast.success("参考视频已拆解", { description: "复刻边界和平台执行建议已更新。" });
      return analysis;
    } catch (error) {
      if (request !== referenceAnalysisRequest.current) return;
      const message = error instanceof Error ? error.message : "参考视频分析失败";
      setReferenceAnalysisError(message);
      toast.error("参考视频分析失败", { description: message });
    } finally {
      if (request === referenceAnalysisRequest.current) setAnalyzingReference(false);
    }
  };

  const resetReferenceAnalysis = () => {
    referenceAnalysisRequest.current++;
    setAnalyzingReference(false);
    setReferenceAnalysis(null);
    setReferenceAnalysisError("");
  };

  const importReference = async () => {
    if (!referenceShareText.trim()) {
        toast.error("请粘贴小红书分享链接");
      return;
    }
    if (!rightsConfirmed) {
      toast.error("请先确认参考视频的使用授权");
      return;
    }
    setImportingReference(true);
    resetReferenceMetadata();
    resetReferenceAnalysis();
    try {
      const media = await importAutoVideoReference({ projectId, shareText: referenceShareText, rightsConfirmed });
      setReferenceAsset({ url: media.url, fileName: media.title, size: media.size });
      updateDraft("referenceVideoUrl", media.url);
      updateDraft("referencePlatform", media.platform);
      const matchingDuration = DURATIONS.find((value) => Math.abs(value - media.durationSeconds) < 0.15);
      if (matchingDuration && media.size <= 20 * 1024 * 1024) {
        setImportedReference(null);
        await applyReferenceMetadata(media.url);
        if (!inline) void analyzeReference(media.url, true);
        toast.success("参考视频已导入", { description: inline ? "可在对话框里查看参考视频并选择拆解。" : "已开始拆解可复刻的画面结构。" });
      } else {
        setImportedReference(media);
        setClipStartSeconds(0);
        setClipDuration(8);
        setReferenceMetadataError(media.size > 20 * 1024 * 1024
          ? "原视频较大，需要截取不超过 15 秒的参考片段"
          : "请选择一个 5、8、10 或 15 秒的参考片段");
        toast.success("原视频已导入", { description: "选择片段后即可进入真实视频拆解。" });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "参考视频导入失败";
      setReferenceMetadataError(message);
      toast.error("参考视频导入失败", { description: message });
    } finally {
      setImportingReference(false);
    }
  };

  const clipImportedReference = async () => {
    if (!importedReference) return;
    if (clipStartSeconds + clipDuration > importedReference.durationSeconds + 0.05) {
      toast.error("截取结束时间不能超过原视频时长");
      return;
    }
    setImportingReference(true);
    try {
      const media = await clipAutoVideoReference({
        projectId,
        sourceUrl: importedReference.url,
        platform: importedReference.platform,
        startSeconds: clipStartSeconds,
        durationSeconds: clipDuration,
        rightsConfirmed,
      });
      setImportedReference(null);
      setReferenceAsset({ url: media.url, fileName: media.fileName || media.title, size: media.size });
      updateDraft("referenceVideoUrl", media.url);
      await applyReferenceMetadata(media.url);
      if (inline) resetReferenceAnalysis();
      else void analyzeReference(media.url, true);
      toast.success("参考片段已准备好", { description: "已自动开始拆解视频结构。" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "参考片段截取失败";
      setReferenceMetadataError(message);
      toast.error("参考片段截取失败", { description: message });
    } finally {
      setImportingReference(false);
    }
  };

  const openSourceLibrary = (kind: "product" | "reference") => {
    setSourceLibraryKind(kind);
    setSourceLibraryLoading(true);
    setSourceLibraryError("");
  };

  const receiveAsset = async (event: ChangeEvent<HTMLInputElement>, kind: "product" | "reference") => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const allowed = kind === "product" ? file.type.startsWith("image/") : file.type.startsWith("video/");
    if (!allowed || file.size > 20 * 1024 * 1024) {
      toast.error(kind === "product" ? "请选择不超过 20MB 的图片" : "请选择不超过 20MB 的视频");
      return;
    }
    const localUrl = URL.createObjectURL(file);
    if (kind === "reference") {
      try {
        const metadata = await readVideoMetadata(localUrl);
        if (!Number.isFinite(metadata.duration) || metadata.duration < 2 || metadata.duration > MAX_REPLICA_REFERENCE_SECONDS) throw new Error("参考视频时长需要在 2 到 15 秒之间");
        replicaDuration(metadata.duration);
      } catch (error) {
        URL.revokeObjectURL(localUrl);
        toast.error(error instanceof Error ? error.message : "无法读取参考视频");
        return;
      }
    }
    if (kind === "product") setProductPreview(localUrl);
    setUploadingKind(kind);
    try {
      const asset = await uploadAutoVideoAsset(file, projectId);
      if (kind === "product") {
        setProductAsset(asset);
        setProductPreview(asset.url);
      }
      else {
        resetReferenceAnalysis();
        setReferenceAsset(asset);
        updateDraft("referenceVideoUrl", asset.url);
        void applyReferenceMetadata(asset.url);
        if (!inline) void analyzeReference(asset.url);
      }
      toast.success(kind === "product" ? "产品图已上传" : "参考视频已上传");
    } catch (error) {
      if (kind === "product") {
        setProductAsset(null);
        setProductPreview("");
      } else setReferenceAsset(null);
      toast.error("素材上传失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      URL.revokeObjectURL(localUrl);
      setUploadingKind(null);
    }
  };

  const clearProduct = () => {
    setProductAsset(null);
    setProductPreview("");
  };

  const clearReference = () => {
    setReferenceAsset(null);
    resetReferenceMetadata();
    resetReferenceAnalysis();
    setImportedReference(null);
    setReferenceShareText("");
    setClipStartSeconds(0);
    updateDraft("referenceVideoUrl", "");
  };

  const polishProductInfo = async () => {
    const productInfo = draft.productInfo.trim();
    if (!productInfo) {
      toast.error("请先填写商品信息再润色");
      return;
    }
    const primaryType = draft.mode === "replica" ? "custom" : draft.candidates[0]?.videoType || "ugc";
    setPolishing(true);
    try {
      const polishedText = await polishAutoVideoProductInfo({
        projectId,
        productInfo,
        mode: draft.mode,
        videoType: primaryType,
        market: draft.market,
        language: draft.language,
        ratio: draft.ratio,
        duration: draft.duration ?? 8,
        subtitleMode: draft.subtitleMode,
      });
      setPrePolishProductInfo(draft.productInfo);
      updateDraft("productInfo", polishedText);
      toast.success("商品表达已润色", { description: "已按当前视频策略补足可拍摄的场景与表达边界。" });
    } catch (error) {
      toast.error("润色失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setPolishing(false);
    }
  };

  const undoProductInfoPolish = () => {
    if (prePolishProductInfo === null) return;
    updateDraft("productInfo", prePolishProductInfo);
    setPrePolishProductInfo(null);
    toast.message("已恢复润色前的商品信息");
  };

  const chooseProjectSource = (item: AutoVideoLibraryItem) => {
    if (sourceLibraryKind === "product") {
      setProductAsset({ url: item.url, fileName: item.title, size: 0 });
      setProductPreview(item.thumbnailUrl || item.url);
    } else if (sourceLibraryKind === "reference") {
      resetReferenceAnalysis();
      setReferenceAsset({ url: item.url, fileName: item.title, size: 0 });
      updateDraft("referenceVideoUrl", item.url);
      void applyReferenceMetadata(item.url);
      if (!inline) void analyzeReference(item.url);
    }
    setSourceLibraryKind(null);
  };

  const buildInput = (): AutoVideoInput => {
    const variantCount = draft.variantCount ?? 1;
    const candidates = draft.mode === "replica"
      ? Array.from({ length: variantCount }, () => ({ videoType: "custom" as AutoVideoType, customScript: "参考视频驱动的商品替换复刻" }))
      : draft.candidates.slice(0, variantCount).map((candidate) => ({
      videoType: candidate.videoType,
      ...(candidate.videoType === "custom" ? { customScript: candidate.customScript } : {}),
    }));
    return {
      projectId,
      mode: draft.mode,
      videoType: candidates[0]?.videoType || "ugc",
      variantCount,
      candidates,
      productImageUrl: productAsset?.url || "",
      ...(draft.mode === "replica" && draft.referenceVideoUrl.trim() ? { referenceVideoUrl: draft.referenceVideoUrl.trim() } : {}),
      ...(draft.mode === "replica" && referenceAnalysis ? { referenceAnalysis } : {}),
      productInfo: draft.productInfo,
      ...(compactGenerate && creativePlatform && { platform: creativePlatform, creativeCaseId: draft.creativeCaseId }),
      market: draft.market,
      language: draft.language,
      ratio: draft.ratio,
      duration: draft.duration,
      subtitleMode: draft.subtitleMode,
    };
  };

  const replicaSignature = (input: AutoVideoInput) => {
    const { referenceAnalysis: _analysis, ...draftInput } = input;
    return JSON.stringify([draftInput, draft.referencePlatform]);
  };
  const visibleReplicaPlan = preparedReplica?.signature === replicaSignature(buildInput()) ? preparedReplica.analysis : undefined;

  const previewReplica = async () => {
    const input = buildInput();
    const signature = replicaSignature(input);
    const analysis = await analyzeReference(input.referenceVideoUrl, false, {
      productImageUrl: input.productImageUrl,
      productInfo: input.productInfo,
    });
    if (analysis) setPreparedReplica({ signature, analysis });
  };

  const requestSubmit = () => {
    const input = buildInput();
    try {
      validateAutoVideoInput(input);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "请检查输入");
      return;
    }
    setSubmitConfirmOpen(true);
  };

  const submit = async () => {
    if (submittingRef.current) return;
    const input = buildInput();
    if (input.mode === "replica") {
      // A preview can guide generation only for the same assets and brief.
      input.referenceAnalysis = visibleReplicaPlan ?? (referenceAnalysis?.shots.some((shot) => shot.adaptedAction) ? undefined : referenceAnalysis ?? undefined);
    }
    submittingRef.current = true;
    setSubmitConfirmOpen(false);
    const signature = JSON.stringify(input);
    if (createRequestRef.current?.signature !== signature) {
      createRequestRef.current = { signature, id: requestId("auto-video") };
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const batch = await createAutoVideo(input, createRequestRef.current.id, inline);
      createRequestRef.current = null;
      setBatches((current) => mergeBatch(current, batch));
      setSelectedBatchId(batch.id);
      setSelectedVariantId(initialCandidates(batch.variants)[0]?.id || null);
      if (inline) requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "start" }));
      toast.success("自动成片任务已提交", { description: "可以在下方查看提交和生成进度。" });
    } catch (error) {
      if (error instanceof AutoVideoSubmissionError && error.batchId) {
        try {
          const failedBatch = await pollAutoVideo(error.batchId, inline ? projectId : undefined);
          setBatches((current) => mergeBatch(current, failedBatch));
          setSelectedBatchId(failedBatch.id);
          setSelectedVariantId(initialCandidates(failedBatch.variants)[0]?.id || null);
        } catch {
          // Preserve the supplier rejection even when the follow-up detail request fails.
        }
      }
      const message = error instanceof Error ? error.message : "请稍后重试";
      setSubmitError(message);
      toast.error("任务提交失败", { description: message });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const revise = async () => {
    if (!selectedVariant || !revisionInstruction.trim()) return;
    const signature = `${selectedVariant.id}:${revisionInstruction.trim()}`;
    if (revisionRequestRef.current?.signature !== signature) {
      revisionRequestRef.current = { signature, id: requestId("auto-video-revision") };
    }
    setRevising(true);
    try {
      const batch = await requestAutoVideoRevision({
        projectId,
        batchId: selectedBatch!.id,
        variantId: selectedVariant.id,
        instruction: revisionInstruction.trim(),
        requestId: revisionRequestRef.current.id,
      });
      revisionRequestRef.current = null;
      setBatches((current) => mergeBatch(current, batch));
      setSelectedBatchId(batch.id);
      setSelectedVariantId(getLatestVariant(batch)?.id || null);
      setRevisionInstruction("");
      setRevisionOpen(false);
      toast.success("新版本已提交", { description: "原版本保持不变。" });
    } catch (error) {
      toast.error("微调提交失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setRevising(false);
    }
  };

  const executeVariantAction = async () => {
    if (!pendingVariantAction) return;
    const action = pendingVariantAction;
    setVariantActionId(action.variantId);
    try {
      const batch = action.kind === "retry"
        ? await retryAutoVideoVariant({ batchId: action.batchId, variantId: action.variantId, requestId: requestId("auto-video-retry") })
        : await stopTrackingAutoVideoVariant({ batchId: action.batchId, variantId: action.variantId });
      setBatches((current) => mergeBatch(current, batch));
      setSelectedBatchId(batch.id);
      setSelectedVariantId(action.kind === "retry" ? getLatestVariant(batch)?.id || null : action.variantId);
      toast.success(action.kind === "retry" ? "候选已重新提交" : "已停止跟踪", { description: action.kind === "retry" ? "这会创建一个新的候选版本。" : "上游生成可能仍会继续。" });
      setPendingVariantAction(null);
    } catch (error) {
      toast.error(action.kind === "retry" ? "重新提交失败" : "停止跟踪失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setVariantActionId(null);
    }
  };

  const archiveBatch = async () => {
    if (!archiveConfirmBatchId) return;
    const batchId = archiveConfirmBatchId;
    setArchiving(true);
    try {
      await archiveAutoVideoBatch(batchId);
      setBatches((current) => current.filter((batch) => batch.id !== batchId));
      if (selectedBatchId === batchId) {
        setSelectedBatchId(null);
        setSelectedVariantId(null);
        setRevisionOpen(false);
      }
      setArchiveConfirmBatchId(null);
      toast.success("任务已归档", { description: "视频和任务记录已保留，不会影响供应商侧生成。" });
    } catch (error) {
      toast.error("归档失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setArchiving(false);
    }
  };

  const retryStorage = async () => {
    if (!selectedBatch || !selectedVariant) return;
    setStorageActionId(selectedVariant.id);
    try {
      const batch = await retryAutoVideoVariantStorage({ batchId: selectedBatch.id, variantId: selectedVariant.id });
      setBatches((current) => mergeBatch(current, batch));
      toast.success("已重新尝试保存成片", { description: "不会重新提交供应商视频生成任务。" });
    } catch (error) {
      toast.error("成片保存重试失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setStorageActionId(null);
    }
  };

  const adoptVariant = async () => {
    if (!selectedBatch || !selectedVariant) return;
    setAdoptingVariantId(selectedVariant.id);
    try {
      const batch = await adoptAutoVideoVariant({ batchId: selectedBatch.id, variantId: selectedVariant.id });
      setBatches((current) => mergeBatch(current, batch));
      toast.success("已采用当前版本", { description: "它已作为这个项目的自动成片结果保存。" });
    } catch (error) {
      toast.error("采用成片失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setAdoptingVariantId(null);
    }
  };

  const downloadVariant = async () => {
    if (!selectedBatch || !selectedVariant) return;
    setDownloadingVariantId(selectedVariant.id);
    try {
      const download = await downloadAutoVideoVariant({ batchId: selectedBatch.id, variantId: selectedVariant.id });
      const url = URL.createObjectURL(download.blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = download.filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error("成片下载失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setDownloadingVariantId(null);
    }
  };

  const refreshDelivery = async () => {
    if (!selectedBatch || refreshingDelivery) return;
    setRefreshingDelivery(true);
    setPollError("");
    try {
      const updated = await pollAutoVideo(selectedBatch.id, projectId);
      setBatches((current) => mergeBatch(current, updated));
    } catch (error) {
      toast.error("成片状态读取失败", { description: error instanceof Error ? error.message : "请稍后重试" });
    } finally {
      setRefreshingDelivery(false);
    }
  };

  const submitDescription = draft.mode === "replica" ? `将并行提交 ${draft.variantCount} 个独立供应商复刻任务，每条都可能产生单独费用。按参考片脚本和新商品用途改拍，并生成对应声音。` : `将并行提交 ${draft.variantCount} 个独立供应商任务，每条都可能产生单独费用。当前候选类型：${draft.candidates.slice(0, draft.variantCount).map((candidate, index) => `C${index + 1} ${VIDEO_TYPE_OPTIONS.find((type) => type.id === candidate.videoType)?.label}`).join(" · ")}`;
  const sourceLibraryContents = sourceLibraryKind ? (
    sourceLibraryLoading ? <div className="py-10 text-center text-sm text-muted-foreground">正在读取项目素材...</div> : sourceLibraryError ? <div className="py-10 text-center text-sm text-destructive">{sourceLibraryError}</div> : <div className="max-h-[55vh] overflow-y-auto pr-1">{(sourceLibraryKind === "product" ? sourceLibrary.images : sourceLibrary.videos).length ? <div className="grid gap-3 sm:grid-cols-3">{(sourceLibraryKind === "product" ? sourceLibrary.images : sourceLibrary.videos).map((item) => <button key={item.id} type="button" onClick={() => chooseProjectSource(item)} className="overflow-hidden rounded-md border border-border text-left transition-colors hover:border-foreground/30 hover:bg-foreground/[0.03]"><div className="aspect-video bg-foreground/5">{sourceLibraryKind === "product" ? <img src={item.thumbnailUrl || item.url} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center"><Film className="size-5 text-muted-foreground" /></span>}</div><div className="p-2"><p className="truncate text-xs font-medium">{item.title}</p>{sourceLibraryKind === "reference" && item.duration ? <p className="mt-1 text-[10px] text-muted-foreground">{item.duration} 秒</p> : null}</div></button>)}</div> : <div className="py-10 text-center text-sm text-muted-foreground">暂无可选素材。可以上传文件，或使用公开参考视频链接。</div>}</div>
  ) : null;

  const creativePreview = compactGenerate && draft.candidates[0]?.videoType !== "custom"
    ? planBeverageCreative({ platform: creativePlatform, productInfo: draft.productInfo, duration: draft.duration, caseId: draft.creativeCaseId })
    : undefined;

  return (
    <div data-testid="auto-video-workspace" className={cn("min-w-0 overflow-hidden", inline ? compactGenerate ? "rounded-lg border border-white/10 bg-[#202020]" : "rounded-xl border border-white/10 bg-[#222]" : "grid min-h-0 flex-1 grid-cols-[380px_minmax(0,1fr)] max-[1100px]:grid-cols-[350px_minmax(0,1fr)]")}>
      <section aria-label="自动成片输入" className={cn("min-w-0", !inline && "moyag-scroll min-h-0 overflow-y-auto border-r border-border/60 bg-background")}>
        {skillMode ? <div className="border-b border-border/60 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <h2 tabIndex={-1} data-studio-video-heading className="text-sm font-semibold">{STUDIO_VIDEO_SKILLS[skillMode].name}</h2>
            {onClose && <IconButton label="关闭视频 Skill" onClick={onClose}><X className="size-4" /></IconButton>}
          </div>
          {!compactGenerate && <p className="text-xs leading-5 text-muted-foreground">{STUDIO_VIDEO_SKILLS[skillMode].description}</p>}
        </div> : <div className="sticky top-0 z-10 border-b border-border/60 bg-background/95 px-5 py-4 backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-medium text-muted-foreground">创作策略</span><span className="text-[10px] text-muted-foreground">{draft.mode === "replica" ? "结构复刻" : "内容生成"}</span></div>
          <div className="grid grid-cols-2 rounded-lg bg-foreground/[0.055] p-1" role="tablist" aria-label="自动成片模式">
            {([{"value":"generate","label":"生成爆款"},{"value":"replica","label":"爆款复刻"}] as const).map((mode) => (
              <button key={mode.value} type="button" role="tab" aria-selected={draft.mode === mode.value} onClick={() => { updateDraft("mode", mode.value); if (mode.value === "replica" && draft.referenceVideoUrl.trim() && !referenceMetadata) void applyReferenceMetadata(draft.referenceVideoUrl); }} className={cn("h-8 rounded-md text-xs font-medium transition-[background-color,color,box-shadow] duration-200 motion-reduce:transition-none", draft.mode === mode.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>{mode.label}</button>
            ))}
          </div>
        </div>}

        {compactGenerate && <div className="space-y-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-white/[0.07]">
              {productAsset ? <img src={productPreview || productAsset.url} alt="" className="size-full object-contain" /> : <FileImage className="size-4 text-muted-foreground" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{productAsset?.fileName || "商品图"}</p>
              <p className="truncate text-[11px] text-muted-foreground">{productAsset ? "已用于本次创作" : "添加商品的包装或实拍图"}</p>
            </div>
            <Button type="button" size="sm" variant="ghost" onClick={() => productInputRef.current?.click()} disabled={uploadingKind !== null}>
              {uploadingKind === "product" ? "上传中" : productAsset ? "换图" : "上传"}
            </Button>
          </div>
          {draft.productInfo ? <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{draft.productInfo}</p> : <p className="text-xs text-muted-foreground">在对话里说一下商品卖点或使用场景。</p>}
          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
            <label className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
              平台
              <select aria-label="发布平台" value={creativePlatform || ""} onChange={(event) => setCreativePlatform(event.target.value === "xiaohongshu" ? "xiaohongshu" : undefined)} className="rounded-md bg-background px-2 py-1 text-xs text-foreground">
                <option value="">通用</option><option value="xiaohongshu">小红书</option>
              </select>
            </label>
            <button type="button" aria-expanded={generateSettingsOpen} onClick={() => setGenerateSettingsOpen((open) => !open)} className="rounded px-2 py-1 text-xs text-muted-foreground hover:text-foreground">{generateSettingsOpen ? "收起设置" : "素材与设置"}</button>
          </div>
          {creativePlatform === "xiaohongshu" && <details className="border-t border-white/10 pt-2">
            <summary className="cursor-pointer text-xs font-medium">{creativePreview ? creativePreview.title : "小红书饮料案例"}<span className="ml-2 font-normal text-muted-foreground">{creativePreview ? "查看分镜与案例" : "查看案例资料"}</span></summary>
            {creativePreview && <ol className="my-2 space-y-2 text-[11px] leading-relaxed">{creativePreview.shots.map((shot) => <li key={shot.time}><span className="mr-1 text-muted-foreground">{shot.time}</span>{shot.action}<span className="block text-muted-foreground">{shot.sound}</span></li>)}</ol>}
            <div className="mt-2 divide-y divide-white/10">{BEVERAGE_CREATIVE_CASES.map((item) => <div className="py-2" key={item.id}><a className="text-xs underline-offset-2 hover:underline" href={item.source} target="_blank" rel="noreferrer">{item.title} ↗</a><p className="mt-1 text-[11px] text-muted-foreground">{item.takeaway}</p>{creativePreview && <button type="button" aria-pressed={creativePreview.caseId === item.id} onClick={() => updateDraft("creativeCaseId", item.id)} className="mt-1 text-[11px] underline underline-offset-2">{creativePreview.caseId === item.id ? "已采用该方向" : "用这个方向"}</button>}</div>)}</div>
          </details>}
        </div>}

        <div hidden={compactGenerate && !generateSettingsOpen} className={inline ? "px-4" : "px-5 pb-28"}>
          {draft.mode !== "replica" ? <InputSection title="产品图" description="作为成片中的商品身份参考。">
            <input ref={productInputRef} type="file" accept="image/*" className="hidden" onChange={(event) => void receiveAsset(event, "product")} />
            {productAsset ? <div className="flex items-center gap-3 border-y border-border/60 py-3"><div className="size-14 shrink-0 overflow-hidden rounded-md bg-foreground/5">{productPreview || productAsset.url ? <img src={productPreview || productAsset.url} alt="已选择产品图" className="h-full w-full object-cover" /> : <FileImage className="m-auto size-4" />}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{productAsset.fileName}</p><p className="mt-1 text-[11px] text-muted-foreground">{productAsset.size ? `${Math.ceil(productAsset.size / 1024)} KB · 已上传` : "来自项目素材"}</p></div><IconButton label="移除产品图" onClick={clearProduct}><X className="size-4" /></IconButton></div> : <><UploadButton loading={uploadingKind === "product"} label="上传产品图" detail="PNG、JPG、WebP，最大 20MB" onClick={() => productInputRef.current?.click()} /><Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => openSourceLibrary("product")}>从项目素材选择</Button></>}
            {formIssues.product ? <p className="mt-2 text-[11px] text-destructive">{formIssues.product}</p> : null}
          </InputSection> : null}

          {draft.mode === "replica" ? <InputSection title="1. 上传产品图" description="它会替换参考视频中的原商品，外观和包装以此图为准。">
            <input ref={productInputRef} type="file" accept="image/*" className="hidden" onChange={(event) => void receiveAsset(event, "product")} />
            {productAsset ? <div className="flex items-center gap-3 border-y border-border/60 py-3"><div className="size-14 shrink-0 overflow-hidden rounded-md bg-foreground/5">{productPreview || productAsset.url ? <img src={productPreview || productAsset.url} alt="已选择替换商品图" className="h-full w-full object-cover" /> : <FileImage className="m-auto size-4" />}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{productAsset.fileName}</p><p className="mt-1 text-[11px] text-muted-foreground">{productAsset.size ? `${Math.ceil(productAsset.size / 1024)} KB · 已上传` : "来自项目素材"}</p></div><IconButton label="移除替换商品图" onClick={clearProduct}><X className="size-4" /></IconButton></div> : <><UploadButton loading={uploadingKind === "product"} label="上传产品图" detail="PNG、JPG、WebP，最大 20MB" onClick={() => productInputRef.current?.click()} /><Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => openSourceLibrary("product")}>从项目素材选择</Button></>}
            {formIssues.product ? <p className="mt-2 text-[11px] text-destructive">{formIssues.product}</p> : null}
          </InputSection> : null}

          {draft.mode === "replica" ? <InputSection title="2. 上传参考视频" description="上传原视频或导入已授权的平台视频。比例和时长会从最终参考片段继承。">
            <input ref={referenceInputRef} type="file" accept="video/*" className="hidden" onChange={(event) => void receiveAsset(event, "reference")} />
            {referenceAsset ? <div className="mt-3 flex items-center gap-3 border-y border-border/60 py-3"><div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-md bg-foreground/6">{draft.referenceVideoUrl ? <video src={draft.referenceVideoUrl} muted preload="metadata" className="h-full w-full object-cover" /> : <Film className="size-4" />}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{referenceAsset.fileName}</p><p className="mt-1 text-[11px] text-muted-foreground">{importedReference ? `已解析原视频 · ${Math.round(importedReference.durationSeconds * 10) / 10} 秒，等待截取` : analyzingReference ? "正在拆解视频结构" : referenceAnalysis ? `${referenceMetadata?.ratio || "参考比例"} · ${referenceMetadata?.duration || "参考时长"} 秒 · 已拆解` : referenceMetadata ? `${referenceMetadata.ratio} · ${referenceMetadata.duration} 秒 · 已锁定` : referenceMetadataLoading ? "正在读取比例与时长" : referenceMetadataError || "等待参考视频校验"}</p></div><IconButton label="移除参考视频" onClick={clearReference}><X className="size-4" /></IconButton></div> : <><UploadButton loading={uploadingKind === "reference"} label="上传参考视频" detail="MP4、WebM，5/8/10/15 秒，最大 20MB" onClick={() => referenceInputRef.current?.click()} /><Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => openSourceLibrary("reference")}>从项目视频选择</Button></>}
            <details className="mt-3"><summary className="cursor-pointer text-[10px] text-muted-foreground">投放平台：{referencePlatformLabel(draft.referencePlatform)}</summary><fieldset className="mt-2"><legend className="sr-only">投放平台</legend><div className="grid grid-cols-2 gap-1.5">{REFERENCE_PLATFORMS.map((platform) => <button key={platform} type="button" aria-pressed={draft.referencePlatform === platform} onClick={() => { if (draft.referencePlatform === platform) return; resetReferenceAnalysis(); updateDraft("referencePlatform", platform); }} className={cn("h-8 rounded-md border px-2 text-xs transition-colors", draft.referencePlatform === platform ? "border-foreground bg-foreground text-background" : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground")}>{referencePlatformLabel(platform)}</button>)}</div></fieldset></details>
            <div className="mt-3 border-y border-border/60 py-3">
                <label className="block"><span className="mb-1.5 block text-[10px] font-medium text-muted-foreground">小红书分享链接</span><div className="flex items-center gap-2"><Link2 className="size-4 shrink-0 text-muted-foreground" /><Input value={referenceShareText} onChange={(event) => setReferenceShareText(event.target.value)} placeholder="粘贴小红书分享文案或链接" className="h-9 text-xs" aria-label="小红书分享链接" /><Button type="button" size="sm" className="h-9 shrink-0 px-3 text-xs" disabled={importingReference || !referenceShareText.trim()} onClick={() => void importReference()}>{importingReference ? <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" /> : <Download className="size-3.5" />}{importingReference ? "导入中" : "解析导入"}</Button></div></label>
              <label className="mt-2 flex cursor-pointer items-start gap-2 text-[10px] leading-4 text-muted-foreground"><input type="checkbox" checked={rightsConfirmed} onChange={(event) => setRightsConfirmed(event.target.checked)} className="mt-0.5 size-3.5 rounded border-input" /><span>我确认拥有该参考视频的使用授权，系统将把视频保存到项目媒体库。</span></label>
            </div>
            {importedReference ? <div className="mt-3 border border-border bg-foreground/[0.025] p-3"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-medium">截取用于复刻的片段</p><p className="mt-1 text-[10px] leading-4 text-muted-foreground">原视频会保留在媒体服务中。选择画面最能代表结构的连续片段。</p></div><span className="shrink-0 text-[10px] text-muted-foreground">{Math.round(importedReference.durationSeconds * 10) / 10}s</span></div><div className="mt-3 grid grid-cols-2 gap-2"><label><span className="mb-1 block text-[10px] font-medium text-muted-foreground">起始秒数</span><Input type="number" min={0} max={Math.max(0, Math.floor(importedReference.durationSeconds - 5))} step={1} value={clipStartSeconds} onChange={(event) => setClipStartSeconds(Math.max(0, Number(event.target.value) || 0))} className="h-9 text-xs" /></label><SelectField label="片段时长" value={String(clipDuration)} onChange={(value) => setClipDuration(Number(value) as 5 | 8 | 10 | 15)} options={DURATIONS.map(String)} suffix=" 秒" /></div><Button type="button" variant="outline" size="sm" className="mt-3 w-full" disabled={importingReference} onClick={() => void clipImportedReference()}>{importingReference ? <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" /> : <Film className="size-3.5" />}{importingReference ? "正在截取" : "截取并用于复刻"}</Button></div> : null}
            <details className="mt-3"><summary className="cursor-pointer text-[10px] text-muted-foreground">已有公开 MP4/WebM 地址</summary><div className="mt-2 flex items-center gap-2"><Link2 className="size-4 shrink-0 text-muted-foreground" /><Input type="url" value={draft.referenceVideoUrl} onChange={(event) => { setImportedReference(null); setReferenceAsset(null); resetReferenceMetadata(); resetReferenceAnalysis(); updateDraft("referenceVideoUrl", event.target.value); }} onBlur={(event) => void applyReferenceMetadata(event.target.value)} placeholder="https://.../reference.mp4" className="h-9 text-xs" aria-label="公开参考视频地址" /></div></details>
            <div className="mt-2 flex items-center justify-between gap-3"><p className="text-[10px] leading-4 text-muted-foreground">{inline ? "可单独查看原片结构。" : "导入或上传后会读取真实画面结构。仅分析你拥有或获授权使用的素材。"}</p>{draft.referenceVideoUrl && !importedReference ? <Button type="button" variant="outline" size="sm" className="h-7 shrink-0 px-2 text-[10px]" disabled={analyzingReference} onClick={() => void analyzeReference()}>{analyzingReference ? <LoaderCircle className="size-3 animate-spin motion-reduce:animate-none" /> : <RefreshCw className="size-3" />}{analyzingReference ? "分析中" : "拆解参考片"}</Button> : null}</div>
            {formIssues.reference ? <p className="mt-1 text-[11px] text-destructive">{formIssues.reference}</p> : null}
            {referenceAnalysisError ? <p className="mt-2 text-[11px] text-destructive">{referenceAnalysisError}</p> : null}
          </InputSection> : null}

          {draft.mode !== "replica" ? <InputSection title="投放设置" description="决定口播语言、画幅和生成时长。">
            <div className="grid grid-cols-2 gap-2">
              <SelectField label="市场" value={draft.market} onChange={(value) => updateDraft("market", value)} options={[...AUTO_VIDEO_MARKETS]} />
              <SelectField label="语言" value={draft.language} onChange={(value) => updateDraft("language", value)} options={[...AUTO_VIDEO_LANGUAGES]} />
            </div>
            <div className="mt-3 grid grid-cols-[1fr_1.35fr] gap-2">
              <SelectField label="比例" value={draft.ratio} onChange={(value) => updateDraft("ratio", value as Draft["ratio"])} options={[...RATIOS]} />
              <SelectField label="时长" value={String(draft.duration)} onChange={(value) => updateDraft("duration", Number(value) as Draft["duration"])} options={DURATIONS.map(String)} suffix=" 秒" />
            </div>
            <div className="mt-3">
              <SelectField label="生成数量" value={String(draft.variantCount)} onChange={(value) => updateDraft("variantCount", Number(value) as Draft["variantCount"])} options={VARIANT_COUNTS.map(String)} suffix=" 条候选" />
              <p className="mt-1.5 text-[10px] text-muted-foreground">每条候选都会创建独立视频任务并分别返回成片。</p>
            </div>
          </InputSection> : null}

          {draft.mode === "replica" ? <InputSection title="3. 目标市场与语言" description="比例和时长始终继承参考片段，语言和字幕可以按投放市场调整。">
            <div className="grid grid-cols-2 gap-2"><SelectField label="市场" value={draft.market} onChange={(value) => updateDraft("market", value)} options={[...AUTO_VIDEO_MARKETS]} /><SelectField label="语言" value={draft.language} onChange={(value) => updateDraft("language", value)} options={[...AUTO_VIDEO_LANGUAGES]} /></div>
            <div className="mt-3 grid grid-cols-2 gap-2"><ReferenceLock label="参考比例" value={referenceMetadata?.ratio || "等待参考视频"} /><ReferenceLock label="参考时长" value={referenceMetadata ? `${referenceMetadata.duration} 秒` : "等待参考视频"} /></div>
            <div className="mt-3 flex items-center justify-between gap-4 border-t border-border/60 pt-3"><div><p className="text-xs font-medium">模型内嵌字幕</p><p className="mt-1 text-[10px] text-muted-foreground">开启后由模型生成画面字幕。</p></div><Switch checked={draft.subtitleMode === "provider"} onCheckedChange={(checked) => updateDraft("subtitleMode", (checked ? "provider" : "off") as AutoSubtitleMode)} aria-label="模型字幕" /></div>
          </InputSection> : null}

          <InputSection title={draft.mode === "replica" ? "替换要求（可选）" : "商品信息"} description={draft.mode === "replica" ? "告诉助手你想换哪个商品，或哪些镜头需要特别保留。" : "写清核心卖点、受众与使用场景。"}>
            <div className="relative"><Textarea value={draft.productInfo} onChange={(event) => { setPrePolishProductInfo(null); updateDraft("productInfo", event.target.value); }} maxLength={4000} placeholder={draft.mode === "replica" ? "例如：把笔换成这把尺子，展示怎么量尺寸" : "例如：人体工学非对称鼠标，适合日常办公使用"} className="min-h-28 resize-none pb-10 text-sm" aria-invalid={Boolean(formIssues.productInfo)} /><div className="absolute bottom-2 right-2 flex items-center gap-1"><Button type="button" variant="secondary" size="sm" className="h-7 px-2 text-[11px]" disabled={polishing || !draft.productInfo.trim()} onClick={() => void polishProductInfo()}>{polishing ? <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" /> : <Sparkles className="size-3.5" />}{polishing ? "润色中" : "润色"}</Button>{prePolishProductInfo !== null ? <IconButton label="恢复润色前内容" onClick={undoProductInfoPolish}><Undo2 className="size-3.5" /></IconButton> : null}</div></div>
            <p className="mt-1.5 text-right text-[10px] text-muted-foreground">{draft.productInfo.length} / 4000</p>
            {formIssues.productInfo ? <p className="mt-1 text-[11px] text-destructive">{formIssues.productInfo}</p> : null}
          </InputSection>

          {draft.mode === "replica" ? <>
            <ReplicaBriefPreview referenceReady={replicaReferenceReady} replacementReady={replicaReplacementReady} referenceMetadata={referenceMetadata} referenceName={referenceAsset?.fileName} productName={productAsset?.fileName} productInfo={draft.productInfo} analysis={referenceAnalysis} />
          </> : <InputSection title="候选内容" description="每条候选独立选择视频类型，并生成各自的结构、提示词和成片。">
            <div className="divide-y divide-border/60 border-y border-border/60">
              {draft.candidates.slice(0, draft.variantCount).map((candidate, index) => {
                const selectedType = VIDEO_TYPE_OPTIONS.find((type) => type.id === candidate.videoType)!;
                return <div key={`candidate-${index}`} className="py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-foreground/[0.06] text-[11px] font-semibold">C{index + 1}</span>
                    <label className="min-w-0 flex-1">
                      <span className="sr-only">候选 C{index + 1} 视频类型</span>
                      <select aria-label={`候选 C${index + 1} 视频类型`} value={candidate.videoType} onChange={(event) => updateCandidate(index, { videoType: event.target.value as AutoVideoType })} className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs font-medium outline-none focus:border-ring focus:ring-2 focus:ring-ring/30">
                        {VIDEO_TYPE_OPTIONS.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
                      </select>
                    </label>
                  </div>
                  <p className="mt-2 pl-11 text-[10px] leading-4 text-muted-foreground">{selectedType.structure}</p>
                  {candidate.videoType === "custom" ? <Textarea aria-label={`候选 C${index + 1} 自定义脚本`} value={candidate.customScript} onChange={(event) => updateCandidate(index, { customScript: event.target.value })} maxLength={2000} placeholder={`填写 C${index + 1} 的完整脚本...`} className="mt-3 min-h-24 resize-none text-sm" aria-invalid={!candidate.customScript.trim()} /> : null}
                </div>;
              })}
            </div>
            {formIssues.candidates ? <p className="mt-2 text-[11px] text-destructive">{formIssues.candidates}</p> : null}
          </InputSection>}

          {draft.mode !== "replica" ? <section className="flex items-center justify-between gap-4 border-b border-border/60 py-5">
            <div><p className="text-sm font-semibold">模型内嵌字幕</p><p className="mt-1 text-[11px] text-muted-foreground">关闭后仍可导出计划 SRT；计划 SRT 不是成片语音转写。</p></div>
            <Switch checked={draft.subtitleMode === "provider"} onCheckedChange={(checked) => updateDraft("subtitleMode", (checked ? "provider" : "off") as AutoSubtitleMode)} aria-label="模型字幕" />
          </section> : null}
        </div>

        <div className={cn("border-t border-border/60 px-4 py-3", !inline && "sticky bottom-0 z-10 bg-background/95 px-5 py-4 backdrop-blur-xl")}>
          {inline && sourceLibraryKind && <section ref={libraryRef} aria-label="选择项目素材" className="mb-3 space-y-2 rounded-md border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-medium">{sourceLibraryKind === "product" ? "选择项目产品图" : "选择项目参考视频"}</h3>
              <IconButton label="关闭项目素材" onClick={() => setSourceLibraryKind(null)}><X className="size-4" /></IconButton>
            </div>
            {sourceLibraryContents}
          </section>}
          {draft.mode === "replica" && !submitConfirmOpen && <section className="mb-3 space-y-2">
            <Button type="button" size="sm" variant="outline" disabled={!formReady || analyzingReference || uploadingKind !== null} onClick={() => void previewReplica()}>
              {analyzingReference ? "正在准备分镜和声音" : visibleReplicaPlan ? "重新预览分镜" : "预览分镜（可选）"}
            </Button>
            <ReplicaShotPlan analysis={visibleReplicaPlan} />
          </section>}
          {inline && submitConfirmOpen ? <section aria-label="确认生成" className="space-y-3 rounded-md border border-border p-3">
            <p className="text-xs leading-5">{submitDescription}</p>
            {draft.mode === "replica" && <ReplicaShotPlan analysis={visibleReplicaPlan} />}
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => setSubmitConfirmOpen(false)}>返回修改</Button>
              <Button type="button" size="sm" onClick={() => void submit()}>确认创建 {draft.variantCount} 条</Button>
            </div>
          </section> :
          <Button data-testid="submit-auto-video" className="h-11 w-full bg-foreground text-background hover:bg-foreground/90" disabled={submitting || uploadingKind !== null || !formReady} onClick={requestSubmit}>{submitting ? <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" /> : <Sparkles className="size-4" />}{submitting ? "正在提交" : `${draft.mode === "replica" ? "生成复刻" : "生成"} ${draft.variantCount} 条 ${draft.duration}s 视频`}</Button>}
          {inline && submitError && <p role="alert" className="mt-2 text-xs text-destructive">{submitError}</p>}
          {(!compactGenerate || !formReady) && <p className="mt-2 text-center text-[10px] text-muted-foreground">{formReady ? draft.mode === "replica" ? "可直接生成，也可以先预览分镜" : "每条候选单独生成，可在审片区对比采用" : Object.values(formIssues).filter(Boolean).join("；")}</p>}
        </div>
      </section>

      {!inline && <AlertDialog open={submitConfirmOpen} onOpenChange={setSubmitConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认创建 {draft.variantCount} 条{draft.mode === "replica" ? "复刻" : "视频"}任务</AlertDialogTitle>
            <AlertDialogDescription>{submitDescription}</AlertDialogDescription>
            {draft.mode === "replica" && <ReplicaShotPlan analysis={visibleReplicaPlan} />}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>返回修改</AlertDialogCancel>
            <AlertDialogAction onClick={() => void submit()}>确认创建 {draft.variantCount} 条</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>}

      {!inline && <Dialog open={sourceLibraryKind !== null} onOpenChange={(open) => { if (!open) setSourceLibraryKind(null); }}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{sourceLibraryKind === "product" ? "选择项目产品图" : "选择项目参考视频"}</DialogTitle>
            <DialogDescription>选择本次任务要使用的项目素材。</DialogDescription>
          </DialogHeader>
          {sourceLibraryContents}
        </DialogContent>
      </Dialog>}

      <AlertDialog open={pendingVariantAction !== null} onOpenChange={(open) => { if (!open) setPendingVariantAction(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pendingVariantAction?.kind === "retry" ? `重新提交 ${pendingVariantAction.label}` : `停止跟踪 ${pendingVariantAction?.label || "候选"}`}</AlertDialogTitle>
            <AlertDialogDescription>{pendingVariantAction?.kind === "retry" ? "将创建一条新的供应商任务，可能产生新的费用；原失败候选会保留。" : "这会停止 MOYAG 对该候选的轮询并标记为已停止。供应商侧的生成和费用可能仍会继续。"}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>返回</AlertDialogCancel>
            <AlertDialogAction onClick={() => void executeVariantAction()}>{pendingVariantAction?.kind === "retry" ? "确认重新提交" : "确认停止跟踪"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={archiveConfirmBatchId !== null} onOpenChange={(open) => { if (!open && !archiving) setArchiveConfirmBatchId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>归档当前任务</AlertDialogTitle>
            <AlertDialogDescription>归档后，该任务只会从默认历史列表中隐藏。视频和任务记录仍会保留，不会取消供应商生成，也不会影响已经产生或可能产生的费用。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={archiving}>返回</AlertDialogCancel>
            <AlertDialogAction disabled={archiving} onClick={(event) => { event.preventDefault(); void archiveBatch(); }}>{archiving ? "正在归档" : "确认归档"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <section aria-label="生成结果" ref={resultRef} className={cn("min-w-0 bg-foreground/[0.018]", !inline && "moyag-scroll min-h-0 overflow-y-auto")}>
        <div className={inline ? "p-4" : "mx-auto min-h-full max-w-5xl px-7 py-7 xl:px-10"}>
          {pollError && <p role="status" className="mb-3 text-xs text-muted-foreground">任务状态读取失败，正在重试。{pollError}</p>}
          {compactGenerate && loadingHistory ? <p role="status" className="text-xs text-muted-foreground">正在读取成片…</p> : loadingHistory ? <StageMessage icon={<LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" />} title="正在读取项目记录" detail="从服务端同步自动成片任务。" /> : null}
          {!loadingHistory && loadError && !selectedBatch ? <StageMessage icon={<AlertCircle className="size-5" />} title="历史暂时不可用" detail={loadError} action={<Button variant="outline" size="sm" onClick={() => setHistoryRefresh((current) => current + 1)}><RefreshCw className="size-3.5" />重新读取</Button>} /> : null}
          {!compactGenerate && !loadingHistory && !loadError && !selectedBatch ? <StageMessage icon={<Play className="size-5" />} title={batches.length ? "新建自动成片任务" : "尚无自动成片任务"} detail={inline ? "确认生成后，可在这里查看进度和播放结果。" : batches.length ? "左侧正在编辑一条新任务。下方历史记录不会被这次编辑覆盖。" : "在左侧上传产品图并设置内容后，供应商任务状态会显示在这里。"} /> : null}
          {skillMode === "generate" && selectedBatch ? <div className="mb-4 space-y-3">
            {outputs.filter((output) => output.batchId === selectedBatch.id).map((output) => (
              <article key={output.id} className={cn("overflow-hidden rounded-lg border border-border", focusedOutput?.id === output.id && "border-primary")}>
                <button type="button" aria-pressed={focusedOutput?.id === output.id} onClick={() => onFocusOutput?.(output)} className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs">
                  <span>{output.label} · {output.title}</span><span className="text-muted-foreground">在画布定位</span>
                </button>
                <video aria-label={output.label + " 成片"} src={output.url} controls playsInline preload="metadata" className="max-h-64 w-full bg-black" onPlay={() => onFocusOutput?.(output)} />
              </article>
            ))}
          </div> : null}
          {selectedBatch ? <><div className="mb-5 flex items-center justify-between border-b border-border/60 pb-3"><p className="text-[11px] text-muted-foreground">{inline ? "当前视频任务" : "正在查看历史任务；左侧修改的是一条新任务，不会覆盖这里的结果。"}</p><Button size="sm" variant="outline" onClick={() => { setSelectedBatchId(null); setSelectedVariantId(null); setRevisionOpen(false); onFocusOutput?.(null); }}>新建任务</Button></div><ResultStage
            inline={inline}
            batch={selectedBatch}
            variant={selectedVariant}
            versions={visibleVersions}
            revisionOpen={revisionOpen}
            revisionInstruction={revisionInstruction}
            revising={revising}
            actingVariantId={variantActionId}
            onSelectVersion={(id) => {
              setSelectedVariantId(id);
              const output = outputs.find((item) => item.id === id);
              if (output) onFocusOutput?.(output);
            }}
            onToggleRevision={() => setRevisionOpen((open) => !open)}
            onRevisionInstruction={setRevisionInstruction}
            onRevise={() => void revise()}
            onRequestRetry={(candidate) => setPendingVariantAction({ kind: "retry", batchId: selectedBatch.id, variantId: candidate.id, label: variantLabel(candidate, selectedBatch.variants) })}
            onRequestStop={(candidate) => setPendingVariantAction({ kind: "stop", batchId: selectedBatch.id, variantId: candidate.id, label: variantLabel(candidate, selectedBatch.variants) })}
            onRequestArchive={() => setArchiveConfirmBatchId(selectedBatch.id)}
            archiving={archiving}
            storageActionId={inline && refreshingDelivery ? selectedVariant?.id ?? null : storageActionId}
            adoptingVariantId={adoptingVariantId}
            downloadingVariantId={downloadingVariantId}
            onRetryStorage={() => void (inline ? refreshDelivery() : retryStorage())}
            onAdopt={() => void adoptVariant()}
            onDownload={() => void downloadVariant()}
          /></> : null}

          {batches.length ? <section className="mt-9 border-t border-border/60 pt-5" aria-label="自动成片历史">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><History className="size-4 text-muted-foreground" /><h2 className="text-sm font-semibold">历史</h2></div><span className="text-[11px] text-muted-foreground">{batches.length} 个任务</span></div>
            <div className="moyag-scroll mt-3 flex gap-2 overflow-x-auto pb-2">
              {batches.map((batch) => {
                const status = batchStatus(batch);
                const active = batch.id === selectedBatch?.id;
                const latest = getLatestVariant(batch);
                return <button key={batch.id} type="button" data-studio-video-batch={batch.id} onClick={() => { setSelectedBatchId(batch.id); setSelectedVariantId(latest?.id || null); }} className={cn("min-w-60 border-l-2 px-3 py-2 text-left transition-colors duration-200 motion-reduce:transition-none", active ? "border-foreground bg-foreground/[0.06]" : "border-border hover:bg-foreground/[0.035]")}><span className="flex items-center justify-between gap-3"><span className="text-xs font-medium">{batch.mode === "replica" ? "爆款复刻" : "生成爆款"}</span><StatusDot status={status} /></span><span className="mt-1.5 block truncate text-[10px] text-muted-foreground">{compactGenerate && latest?.plan?.creative ? latest.plan.creative.title : candidateTypeSummary(batch) || "待配置候选"}</span><span className="mt-1 block text-[10px] text-muted-foreground">{formatDate(batch.createdAt)} · {candidateProgress(batch.variants)}{batch.adoptedVariantId ? " · 已采用" : ""}</span></button>;
              })}
            </div>
          </section> : null}
        </div>
      </section>
    </div>
  );
}

function ResultStage({
  inline,
  batch,
  variant,
  versions,
  revisionOpen,
  revisionInstruction,
  revising,
  actingVariantId,
  onSelectVersion,
  onToggleRevision,
  onRevisionInstruction,
  onRevise,
  onRequestRetry,
  onRequestStop,
  onRequestArchive,
  archiving,
  storageActionId,
  adoptingVariantId,
  downloadingVariantId,
  onRetryStorage,
  onAdopt,
  onDownload,
}: {
  inline: boolean;
  batch: AutoVideoBatch;
  variant?: AutoVideoVariant;
  versions: AutoVideoVariant[];
  revisionOpen: boolean;
  revisionInstruction: string;
  revising: boolean;
  actingVariantId: string | null;
  onSelectVersion: (id: string) => void;
  onToggleRevision: () => void;
  onRevisionInstruction: (value: string) => void;
  onRevise: () => void;
  onRequestRetry: (variant: AutoVideoVariant) => void;
  onRequestStop: (variant: AutoVideoVariant) => void;
  onRequestArchive: () => void;
  archiving: boolean;
  storageActionId: string | null;
  adoptingVariantId: string | null;
  downloadingVariantId: string | null;
  onRetryStorage: () => void;
  onAdopt: () => void;
  onDownload: () => void;
}) {
  const outputPlayerRef = useRef<HTMLVideoElement>(null);
  const referencePlayerRef = useRef<HTMLVideoElement>(null);
  const syncingPlayerRef = useRef(false);
  const invalidLegacyVideo = isInvalidLegacyAcceptanceVideo(variant?.videoUrl);
  const localAcceptancePreview = isLocalAcceptancePreview(variant?.videoUrl);
  const status = invalidLegacyVideo ? "failed" : variant?.status || batch.status;
  const storageStatus = variant?.storageStatus || "not_required";
  const videoUrl = invalidLegacyVideo || storageStatus !== "stored" ? null : variant?.playbackUrl || variant?.videoUrl;
  const displayStatus = variant ? variantDeliveryStatus(variant) : status;
  const canCompare = Boolean(batch.mode === "replica" && batch.referenceVideoUrl && videoUrl);
  const errorMessage = invalidLegacyVideo
    ? "本地验收桩此前返回了不可播放的示例地址；请重新提交任务。"
    : variant?.errorMessage;
  const plan = variant?.plan;
  const candidates = initialCandidates(versions);
  const selectedRoot = variant ? rootVariant(variant, versions) : candidates[0];
  const selectedLineage = selectedRoot ? candidateLineage(selectedRoot, versions) : [];
  const uncertainSubmission = status === "submitting" && !variant?.taskId && Boolean(variant?.errorMessage);
  const active = !uncertainSubmission && (ACTIVE_STATUSES.has(status) || (!isAutoVideoTerminal(status) && !isAutoVideoBatchTerminal(batch)));
  const syncPlayers = (source: "reference" | "output", playing = false) => {
    if (syncingPlayerRef.current) return;
    const from = source === "reference" ? referencePlayerRef.current : outputPlayerRef.current;
    const to = source === "reference" ? outputPlayerRef.current : referencePlayerRef.current;
    if (!from || !to || from.ended) return;
    if (!playing && (from.paused || to.paused || to.ended || from.duration - from.currentTime < 0.4 || to.duration - to.currentTime < 0.4)) return;
    if (playing && to.ended && from.duration - from.currentTime < 0.4) return;
    syncingPlayerRef.current = true;
    if (Math.abs(to.currentTime - from.currentTime) > 0.35) to.currentTime = from.currentTime;
    if (playing) void to.play().catch(() => undefined);
    window.setTimeout(() => { syncingPlayerRef.current = false; }, 0);
  };
  const pausePeer = (source: "reference" | "output") => {
    const player = source === "reference" ? referencePlayerRef.current : outputPlayerRef.current;
    const peer = source === "reference" ? outputPlayerRef.current : referencePlayerRef.current;
    if (!player || player.ended || player.duration - player.currentTime < 0.15) return;
    peer?.pause();
  };
  const storageLabel = storageStatus === "stored" ? STORAGE_LABEL.stored : STORAGE_LABEL[storageStatus] || STATUS_LABEL[status] || status;
  return <div data-testid="auto-video-result-stage">
    <header className={cn("flex gap-3 border-b border-border/60 pb-5", inline ? "flex-col" : "items-start justify-between")}>
      <div className="min-w-0"><p className="text-[11px] font-medium text-muted-foreground">审片与交付</p><div className="mt-2 flex items-center gap-3"><h1 className="truncate text-2xl font-semibold">{plan?.title || (batch.mode === "replica" ? "爆款复刻" : "自动成片")}</h1><StatusDot status={displayStatus} /></div><div className="mt-3 flex flex-wrap items-center gap-2 text-xs"><span className={cn("rounded-md border px-2 py-1", storageStatus === "stored" ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : storageStatus === "retryable_error" ? "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300" : "border-border bg-foreground/[0.035] text-muted-foreground")}>{storageLabel}</span><span className="text-muted-foreground">{formatDate(batch.createdAt)} · {candidateProgress(versions)}</span>{variant?.isAdopted ? <span className="text-emerald-700 dark:text-emerald-300">项目已采用</span> : null}{localAcceptancePreview ? <span className="text-muted-foreground">本地验收预览</span> : null}</div></div>
      <div className={cn("flex shrink-0 flex-wrap gap-2", !inline && "justify-end")}>{variant?.subtitleSrt ? <Button variant="outline" size="sm" onClick={() => downloadText(`moyag-${variant.id}-plan.srt`, variant.subtitleSrt)}><Download className="size-3.5" />计划 SRT</Button> : null}{variant && storageStatus === "stored" ? <><Button variant="outline" size="sm" disabled={downloadingVariantId === variant.id} onClick={onDownload}><Download className="size-3.5" />下载成片</Button>{!inline && <Button variant={variant.isAdopted ? "secondary" : "outline"} size="sm" disabled={adoptingVariantId === variant.id || variant.isAdopted} onClick={onAdopt}><Check className="size-3.5" />{variant.isAdopted ? "已采用" : "采用当前版本"}</Button>}</> : null}{variant && storageStatus === "retryable_error" ? <Button variant="outline" size="sm" disabled={storageActionId === variant.id} onClick={onRetryStorage}><RefreshCw className="size-3.5" />重新保存</Button> : null}{!inline && variant && ["submitted", "polling"].includes(status) ? <Button variant="outline" size="sm" disabled={actingVariantId === variant.id} onClick={() => onRequestStop(variant)}><X className="size-3.5" />停止跟踪</Button> : null}{!inline && variant && ["failed", "error", "cancelled"].includes(status) ? <Button variant="outline" size="sm" disabled={actingVariantId === variant.id} onClick={() => onRequestRetry(variant)}><RefreshCw className="size-3.5" />重新提交</Button> : null}{!inline && <><Button variant="outline" size="sm" disabled={!variant || active || !["succeeded", "failed"].includes(status)} onClick={onToggleRevision}><RefreshCw className="size-3.5" />微调新版本</Button><IconButton label="归档当前任务" disabled={archiving} onClick={onRequestArchive}><Archive className="size-4" /></IconButton></>}</div>
    </header>

    {candidates.length > 1 ? <div className="border-b border-border/60 py-4"><div className="mb-2 flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">候选审片</span><span className="text-[11px] text-muted-foreground">选择一条候选查看其全部版本</span></div><div className="flex gap-2 overflow-x-auto pb-1">{candidates.map((candidate, index) => { const latest = latestCandidateVariant(candidate, versions); const activeCandidate = candidate.id === selectedRoot?.id; const type = AUTO_VIDEO_TYPES.find((item) => item.id === candidate.videoType)?.label || "自定义脚本"; return <button key={candidate.id} type="button" aria-pressed={activeCandidate} onClick={() => onSelectVersion(latest.id)} className={cn("min-w-36 border px-3 py-2 text-left transition-colors duration-200 motion-reduce:transition-none", activeCandidate ? "border-foreground bg-foreground text-background" : "border-border bg-background hover:bg-foreground/[0.035]")}><span className="flex items-center justify-between gap-3"><span className="text-xs font-semibold">候选 {index + 1}</span><StatusDot status={variantDeliveryStatus(latest)} /></span><span className={cn("mt-1 block truncate text-[11px]", activeCandidate ? "text-background/65" : "text-muted-foreground")}>{type}</span></button>; })}</div></div> : null}

    {selectedLineage.length > 1 ? <div className="flex flex-wrap items-center gap-2 border-b border-border/60 py-3"><span className="mr-1 text-xs font-medium text-muted-foreground">{candidates.length > 1 ? `${variantLabel(selectedRoot!, versions)} 迭代` : "版本迭代"}</span>{selectedLineage.map((item, index) => <button key={item.id} type="button" aria-pressed={item.id === variant?.id} onClick={() => onSelectVersion(item.id)} className={cn("flex h-8 min-w-14 items-center justify-center gap-1.5 border px-2 text-xs font-medium transition-colors duration-200 motion-reduce:transition-none", item.id === variant?.id ? "border-foreground bg-foreground text-background" : "border-border hover:bg-foreground/[0.035]")}>版本 {index + 1}<StatusDot status={variantDeliveryStatus(item)} /></button>)}</div> : null}

    {revisionOpen && variant ? <section className="border-b border-border/60 py-5"><div className="flex items-start justify-between gap-5"><div><h2 className="text-sm font-semibold">基于 {variantLabel(variant, versions)} 微调</h2><p className="mt-1 text-[11px] text-muted-foreground">会追加新版本，不覆盖当前结果。</p></div><IconButton label="关闭微调" onClick={onToggleRevision}><X className="size-4" /></IconButton></div><div className="mt-3 flex gap-2"><Textarea value={revisionInstruction} onChange={(event) => onRevisionInstruction(event.target.value)} placeholder="例如：产品提前两秒出现，口播更克制，结尾 CTA 缩短..." className="min-h-20 flex-1 resize-none text-sm" /><Button className="h-20 w-28 bg-foreground text-background hover:bg-foreground/90" disabled={revising || !revisionInstruction.trim()} onClick={onRevise}>{revising ? <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" /> : <Sparkles className="size-4" />}{revising ? "提交中" : "生成新版本"}</Button></div></section> : null}

    <section className={cn("grid gap-8 py-7", !inline && "min-[1350px]:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.62fr)]")}>
      <div className="min-w-0">
        {batch.mode === "replica" && batch.referenceVideoUrl ? <div><div className="mb-3 flex items-center justify-between"><div><p className="text-sm font-semibold">{canCompare ? "参考与结果对照" : "参考结构与交付状态"}</p><p className="mt-1 text-xs text-muted-foreground">{canCompare ? "同步播放可比较脚本与动作，默认播放成片声音。" : "结果尚未可交付；参考视频保留用于核对本次复刻边界。"}</p></div><span className="text-[11px] text-muted-foreground">{canCompare ? "同步审片" : storageLabel}</span></div><div className={cn("grid gap-3", !inline && "md:grid-cols-2")}><VideoPanel label="参考结构" muted={canCompare} ratio={batch.input?.ratio} videoRef={referencePlayerRef} src={batch.referenceVideoUrl} onTimeUpdate={canCompare ? () => syncPlayers("reference") : undefined} onPlay={canCompare ? () => syncPlayers("reference", true) : undefined} onPause={canCompare ? () => pausePeer("reference") : undefined} /><VideoPanel label="复刻结果" ratio={batch.input?.ratio} videoRef={outputPlayerRef} src={videoUrl} placeholder={<VideoPlaceholder active={active} status={status} uncertainSubmission={uncertainSubmission} errorMessage={errorMessage} storageStatus={storageStatus} />} onTimeUpdate={canCompare ? () => syncPlayers("output") : undefined} onPlay={canCompare ? () => syncPlayers("output", true) : undefined} onPause={canCompare ? () => pausePeer("output") : undefined} /></div></div> : inline && batch.mode === "generate" && videoUrl ? null : <VideoPanel label="成片审片" ratio={batch.input?.ratio} videoRef={outputPlayerRef} src={videoUrl} placeholder={<VideoPlaceholder active={active} status={status} uncertainSubmission={uncertainSubmission} errorMessage={errorMessage} storageStatus={storageStatus} />} />}
        <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-[11px] text-muted-foreground"><span>{variant ? variantLabel(variant, versions) : "批次已创建"}{variant?.isAdopted ? " · 已采用" : ""}</span><span>{storageLabel}</span></div>
      </div>

      <div className="min-w-0">
        <div className="border-b border-border/60 pb-4"><p className="text-[10px] font-medium text-muted-foreground">剪辑蓝图</p><h2 className="mt-1 text-sm font-semibold">这条视频的控制项</h2><div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[11px]"><DeliveryFact label="比例" value={batch.input?.ratio || "待定"} /><DeliveryFact label="时长" value={batch.input?.duration ? `${batch.input.duration} 秒` : "待定"} /><DeliveryFact label="语言" value={batch.input?.language || "待定"} /><DeliveryFact label="字幕" value={batch.input?.subtitleMode === "provider" ? "模型生成" : "不烧录"} /></div></div>
        {batch.mode === "replica" ? <div className="border-b border-border/60 py-4"><p className="text-[10px] font-medium text-muted-foreground">复刻边界</p><ul className="mt-2 space-y-1.5 text-[11px] leading-5"><li>沿用参考片的叙事结构和节奏</li><li>按商品真实用途改拍并设计声音</li></ul></div> : null}
        {plan?.title ? <dl className="divide-y divide-border/60"><PlanRow label="开场钩子" value={plan.hook} /><PlanRow label="叙事结构" value={plan.structure} /><PlanRow label="画面方向" value={plan.visualDirection} /><details className="group border-b border-border/60 py-3"><summary className="cursor-pointer list-none text-[10px] font-medium text-muted-foreground">口播与行动引导</summary><p className="mt-2 text-xs leading-5">{plan.voiceover || "待生成"}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{plan.cta || "待生成"}</p></details></dl> : <div className="border-y border-border/60 py-6 text-xs leading-5 text-muted-foreground">结构化计划将在任务版本创建后显示。</div>}
        {plan?.subtitles?.length ? <details className="group border-b border-border/60 py-4"><summary className="flex cursor-pointer list-none items-center justify-between"><span><span className="block text-xs font-semibold">计划字幕</span><span className="mt-1 block text-[10px] text-muted-foreground">按计划导出，不是成片语音转写。</span></span><span className="text-[10px] text-muted-foreground">{plan.subtitles.length} 行</span></summary><ol className="mt-3 space-y-1.5">{plan.subtitles.map((line, index) => <li key={`${line}-${index}`} className="flex gap-3 border-l border-border pl-3 text-[11px] leading-5"><span className="text-muted-foreground">{String(index + 1).padStart(2, "0")}</span><span>{line}</span></li>)}</ol></details> : null}
      </div>
    </section>
  </div>;
}

function VideoPanel({
  label,
  muted = false,
  ratio,
  videoRef,
  src,
  placeholder,
  onTimeUpdate,
  onPlay,
  onPause,
}: {
  label: string;
  muted?: boolean;
  ratio?: string;
  videoRef: RefObject<HTMLVideoElement | null>;
  src?: string | null;
  placeholder?: ReactNode;
  onTimeUpdate?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
}) {
  const aspect = ratio === "16:9" ? "aspect-video" : ratio === "1:1" ? "aspect-square" : "aspect-[9/16]";
  return <div><div className="mb-2 flex items-center justify-between"><p className="text-[11px] font-medium text-muted-foreground">{label}</p>{src ? <span className="text-[10px] text-muted-foreground">可审片</span> : <span className="text-[10px] text-muted-foreground">等待交付</span>}</div><div className="overflow-hidden rounded-md border border-border/40 bg-black shadow-sm"><div className={cn("mx-auto grid max-h-[520px] min-h-[300px] place-items-center", aspect)}>{src ? <video ref={videoRef} key={src} src={src} controls muted={muted} preload="metadata" className="h-full w-full object-contain" onTimeUpdate={onTimeUpdate} onPlay={onPlay} onPause={onPause}>您的浏览器不支持视频播放</video> : placeholder || <div className="text-xs text-white/65">暂无视频</div>}</div></div></div>;
}

function VideoPlaceholder({ active, status, uncertainSubmission, errorMessage, storageStatus }: {
  active: boolean;
  status: string;
  uncertainSubmission: boolean;
  errorMessage?: string | null;
  storageStatus: string;
}) {
  const savingFailed = storageStatus === "retryable_error" || storageStatus === "permanent_error";
  const saving = storageStatus === "pending" || storageStatus === "archiving";
  const failed = uncertainSubmission || status === "failed" || status === "error" || savingFailed;
  const title = uncertainSubmission ? "提交结果待确认"
    : saving ? STORAGE_LABEL[storageStatus]
      : active ? STATUS_LABEL[status] || "正在生成"
        : failed ? savingFailed ? STORAGE_LABEL[storageStatus] : "本版本未生成成片"
          : "等待供应商视频结果";
  const detail = errorMessage || (uncertainSubmission
    ? "供应商未返回任务编号。为避免重复计费，系统不会自动重试。"
    : saving ? "供应商已完成生成，正在保存到项目服务器。"
      : savingFailed ? "生成不会重新收费；可直接重新保存这条已有成片。"
        : active ? "任务状态会自动更新。" : "服务返回可播放地址后会在此展示。");
  return <div className="flex max-w-xs flex-col items-center px-6 text-center text-white/65">{active || saving ? <LoaderCircle className="size-6 animate-spin motion-reduce:animate-none" /> : failed ? <AlertCircle className="size-6 text-amber-300" /> : <Film className="size-6" />}<p className="mt-4 text-sm font-medium text-white/85">{title}</p><p className="mt-2 text-xs leading-5">{detail}</p></div>;
}

function ReplicaShotPlan({ analysis }: { analysis?: ReferenceAnalysis }) {
  if (!analysis?.shots.length) return null;
  return <ol aria-label="改拍分镜和声音" className="max-h-64 space-y-3 overflow-y-auto text-xs leading-5">
    {analysis.shots.map((shot, index) => (
      <li key={index} className="border-l border-border pl-2">
        <p className="font-medium">{shot.timing} · {shot.purpose}</p>
        <p>{shot.adaptedAction}</p>
        <p className="text-muted-foreground">声音 · {shot.sound}</p>
      </li>
    ))}
  </ol>;
}

function ReplicaBriefPreview({
  referenceReady,
  replacementReady,
  referenceMetadata,
  referenceName,
  productName,
  productInfo,
  analysis,
}: {
  referenceReady: boolean;
  replacementReady: boolean;
  referenceMetadata: ReferenceVideoMetadata | null;
  referenceName?: string;
  productName?: string;
  productInfo: string;
  analysis: ReferenceAnalysis | null;
}) {
  const copyReady = Boolean(productInfo.trim());
  return <section aria-label="复刻预览" className="border-b border-border/60 py-5">
    <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-medium text-muted-foreground">复刻预览</p><h2 className="mt-1 text-sm font-semibold">提交前确认</h2></div><span className={cn("rounded-md border px-2 py-1 text-[10px]", referenceReady && replacementReady ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-border bg-foreground/[0.035] text-muted-foreground")}>{referenceReady && replacementReady ? "可生成" : "待补充"}</span></div>
    <ol className="mt-4 space-y-3 border-l border-border pl-3 text-[11px]">
      <li><p className="font-medium">参考结构</p><p className="mt-1 leading-5 text-muted-foreground">{referenceReady ? `${referenceName || "参考视频"} · ${referenceMetadata!.ratio} · ${referenceMetadata!.duration} 秒` : "等待可用的参考视频"}</p></li>
      <li><p className="font-medium">替换商品</p><p className="mt-1 leading-5 text-muted-foreground">{productName || "等待替换商品图"}</p></li>
      <li><p className="font-medium">商品表达</p><p className="mt-1 line-clamp-2 leading-5 text-muted-foreground">{copyReady ? productInfo.trim() : "根据商品图安排演示"}</p></li>
    </ol>
    <div className="mt-4 grid grid-cols-2 gap-2 border-y border-border/60 py-3 text-[10px] leading-4"><div><p className="font-medium text-foreground">保留</p><p className="mt-1 text-muted-foreground">开场、各段的叙事作用和节奏</p></div><div><p className="font-medium text-foreground">替换</p><p className="mt-1 text-muted-foreground">按新商品调整动作、画面和声音</p></div></div>
    {analysis ? <div className="mt-4 border-b border-border/60 pb-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-medium text-muted-foreground">真实视频拆解</p><p className="mt-1 text-xs font-medium">{referencePlatformLabel(analysis.platform)} · {analysis.creativeType}</p></div><span className="text-[10px] text-muted-foreground">{analysis.shots.length} 段镜头</span></div><p className="mt-3 text-[11px] leading-5 text-muted-foreground">{analysis.hook}</p>{analysis.shots.length ? <ol className="mt-3 space-y-2">{analysis.shots.map((shot, index) => <li key={`${shot.timing}-${index}`} className="grid grid-cols-[42px_minmax(0,1fr)] gap-2 border-l border-border pl-2 text-[10px] leading-4"><span className="font-medium text-muted-foreground">{shot.timing}</span><span><span className="block font-medium text-foreground">{shot.purpose}</span><span className="mt-0.5 block text-muted-foreground">{shot.composition} · {shot.action}</span></span></li>)}</ol> : null}<details className="mt-3"><summary className="cursor-pointer text-[10px] font-medium text-muted-foreground">平台执行与复刻限制</summary><ul className="mt-2 space-y-1 text-[10px] leading-4 text-muted-foreground">{[...analysis.platformGuidance, ...analysis.risks].map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></details></div> : <div className="mt-4 border-b border-border/60 pb-4 text-[11px] leading-5 text-muted-foreground">上传并完成视频拆解后，这里会显示镜头结构与平台执行建议。</div>}
  </section>;
}

function InputSection({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <section className="border-b border-border/60 py-5"><h2 className="text-sm font-semibold">{title}</h2><p className="mt-1 text-[11px] leading-5 text-muted-foreground">{description}</p><div className="mt-3">{children}</div></section>;
}

function SelectField({ label, value, onChange, options, suffix = "" }: { label: string; value: string; onChange: (value: string) => void; options: string[]; suffix?: string }) {
  return <label className="block"><span className="mb-1.5 block text-[10px] font-medium text-muted-foreground">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/30">{options.map((option) => <option key={option} value={option}>{option}{suffix}</option>)}</select></label>;
}

function ReferenceLock({ label, value }: { label: string; value: string }) {
  return <div><span className="mb-1.5 block text-[10px] font-medium text-muted-foreground">{label}</span><div className="flex h-9 items-center rounded-md border border-border bg-foreground/[0.035] px-2.5 text-xs font-medium">{value}</div></div>;
}

function UploadButton({ loading, label, detail, onClick }: { loading: boolean; label: string; detail: string; onClick: () => void }) {
  return <button type="button" disabled={loading} onClick={onClick} className="flex min-h-24 w-full flex-col items-center justify-center rounded-md border border-dashed border-border px-5 text-center transition-[background-color,border-color] duration-200 hover:border-foreground/25 hover:bg-foreground/[0.03] disabled:cursor-wait motion-reduce:transition-none">{loading ? <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" /> : <Upload className="size-4" />}<span className="mt-2 text-xs font-medium">{loading ? "正在上传" : label}</span><span className="mt-1 text-[10px] text-muted-foreground">{detail}</span></button>;
}

function IconButton({ label, onClick, children, disabled = false }: { label: string; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors duration-200 hover:bg-foreground/7 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none">{children}</button>;
}

function StatusDot({ status }: { status: string }) {
  const success = status === "succeeded";
  const failed = status === "failed" || status === "error" || status === "cancelled" || status === "delivery_failed";
  const label = STATUS_LABEL[status] || status;
  return <span role="img" aria-label={label} title={label} className={cn("grid size-5 shrink-0 place-items-center rounded-full", success ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" : failed ? "bg-red-500/15 text-red-600 dark:text-red-300" : "bg-amber-500/15 text-amber-600 dark:text-amber-300")}>{success ? <Check className="size-3" /> : failed ? <AlertCircle className="size-3" /> : <span className="size-1.5 rounded-full bg-current" />}</span>;
}

function PlanRow({ label, value }: { label: string; value?: string }) {
  return <div className="py-3"><dt className="text-[10px] font-medium text-muted-foreground">{label}</dt><dd className="mt-1 line-clamp-3 text-xs leading-5">{value || "待生成"}</dd></div>;
}

function DeliveryFact({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[10px] text-muted-foreground">{label}</p><p className="mt-1 truncate text-xs font-medium">{value}</p></div>;
}

function StageMessage({ icon, title, detail, action }: { icon: ReactNode; title: string; detail: string; action?: ReactNode }) {
  return <div className="grid min-h-[540px] place-items-center"><div className="max-w-sm text-center"><span className="mx-auto grid size-11 place-items-center rounded-md border border-border/60 bg-foreground/[0.035] text-muted-foreground">{icon}</span><p className="mt-5 text-[10px] font-medium text-muted-foreground">审片工作台</p><h1 className="mt-2 text-lg font-semibold">{title}</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">{detail}</p>{action ? <div className="mt-4">{action}</div> : null}</div></div>;
}
