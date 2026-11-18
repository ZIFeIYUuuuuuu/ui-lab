"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Captions,
  CheckCircle2,
  Crop,
  Download,
  Film,
  Layers3,
  LoaderCircle,
  Palette,
  Pause,
  Play,
  Plus,
  Scissors,
  SkipBack,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Redo2,
  RefreshCw,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MotionControlGroup } from "@/components/moyag/MotionControlGroup";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { runBoundedTasks } from "@/lib/concurrency/bounded";
import { reuseMutationAttempt, type MutationAttempt } from "@/lib/http/mutation-attempt";
import { cn } from "@/lib/utils";
import {
  applyTimelineCommand,
  branchManualTimelineWorkspace,
  createManualRenderJob,
  deleteProjectMediaItem,
  EditingApiError,
  getLatestTimelineRevision,
  getRenderJob,
  getSourceMediaFilmstrip,
  getTimelineRevision,
  listProjectMedia,
  listRenderJobs,
  listSourceMedia,
  resolveManualTimelineRevision,
  retrySourceMediaIndex,
  uploadSourceMedia,
  type ManualTimelineCommand,
  type ProjectMediaItem,
  type RenderJob,
  type SourceMedia,
  type SourceMediaFilmstrip,
  type TimelineRevision,
} from "@/lib/script-driven-editing/client";
import { TIMELINE_TICKS_PER_SECOND, sourcePtsToTimelineTicks, timelineTicksToSourcePts } from "@/lib/manual-video-editor/media-time";
import { findFirstVideoTarget, findNextVideoTarget, findVideoTargetAtPlayhead, type TimelineVideoTarget } from "@/lib/manual-video-editor/preview-target";
import type { SourceMedia as TimelineSourceMedia, TimelineClip, TimelineDocument, TimelineEffect, TimelineEffectPreset, TimelineSubtitleCue, TimelineTrack, TimelineTransition, TimelineTransitionPreset } from "@/lib/manual-video-editor/timeline-domain";
import { effectPresetLabel, TIMELINE_EFFECT_PRESETS } from "@/lib/manual-video-editor/effect-registry";
import { APPROVED_SUBTITLE_FONTS, DEFAULT_SUBTITLE_TEMPLATE_ID, type SubtitleAnimation, type SubtitleStyleOverrides } from "@/lib/subtitle-fx/contracts";
import { getSubtitleTemplate } from "@/lib/subtitle-fx/catalog";
import { authFetch, useAuth } from "@/store/auth";
import { livePollingSchedule } from "@/lib/script-driven-editing/live-polling";
import { useRenderOutputPlayback } from "@/components/moyag/use-render-output-playback";
import { useSourceMediaPlayback } from "@/components/moyag/use-source-media-playback";
import { SOURCE_MEDIA_UPLOAD_SURFACES } from "@/lib/media-index/source-media-surface";
import { editableProjectMediaItems } from "@/components/moyag/project-media-library";

const TIMELINE_PX_PER_SECOND = 74;
const MIN_TIMELINE_PX_PER_SECOND = 8;
const MAX_TIMELINE_PX_PER_SECOND = 4000;
/** 轨道标签列宽度（px），标尺点击换算与播放头定位必须与轨道网格保持一致 */
const TRACK_LABEL_WIDTH_PX = 108;
/**
 * 时间线帧带是用于定位的视觉抽样，而不是把每一帧都当成独立图片传给浏览器。
 * 0.5s 在常用缩放下已能形成连续画面；长素材则升高间隔，防止一次请求数百张缩略图。
 */
const FILMSTRIP_MIN_INTERVAL_SECONDS = 0.5;
const FILMSTRIP_MAX_FRAMES_PER_SOURCE = 120;
const LOCAL_FILMSTRIP_MAX_FRAMES = 12;
const PROJECT_MEDIA_RECONCILE_INTERVAL_MS = 2_000;
const MANUAL_RENDER_PROFILES = [
  { id: "portrait", label: "竖屏 1080×1920", width: 1080, height: 1920 },
  { id: "landscape", label: "横屏 1920×1080", width: 1920, height: 1080 },
  { id: "square", label: "方形 1080×1080", width: 1080, height: 1080 },
] as const;
type ManualRenderProfileId = (typeof MANUAL_RENDER_PROFILES)[number]["id"];

type CommandTimelineEditorProps = Readonly<{
  projectId: string;
  timelineRevisionId?: string | null;
  branchFromTimelineRevisionId?: string | null;
  onRevisionChange?: (timelineRevisionId: string) => void;
  onRenderJobChange?: (job: RenderJob | null) => void;
  onOpenProjects?: () => void;
  onRetry?: () => void;
}>;

type Selection = Readonly<{
  clipId?: string;
  cueId?: string;
  transitionId?: string;
  effectId?: string;
}>;

export function selectionKey(selection: Selection) {
  return [selection.clipId, selection.cueId, selection.transitionId, selection.effectId]
    .map((value) => value || "")
    .join("|");
}

type EditFeedback = Readonly<{ message: string; boundary?: number; failed?: boolean }>;

type FilmstripState = Readonly<{
  value: SourceMediaFilmstrip | null;
  loading: boolean;
  error: string | null;
}>;

type EditorTool = "library" | "captions" | "audio" | "effects" | "transitions";

function commandId(prefix: string) {
  return typeof crypto.randomUUID === "function" ? `${prefix}:${crypto.randomUUID()}` : `${prefix}:${Date.now()}`;
}

function errorText(error: unknown) {
  if (error instanceof EditingApiError) return `${error.message}${error.code ? ` · code=${error.code}` : ""}`;
  return error instanceof Error ? error.message : "未知后端错误";
}

export async function createAuthenticatedCoverUrl(thumbnailUrl: string) {
  const response = await authFetch(thumbnailUrl, { cache: "no-store" });
  if (!response.ok) throw new Error(`素材封面加载失败（${response.status}）`);
  const blob = await response.blob();
  if (!blob.size || !blob.type.toLowerCase().startsWith("image/")) throw new Error("素材封面响应无效");
  return URL.createObjectURL(blob);
}

function isRenderTerminal(status: string) {
  return ["succeeded", "failed", "blocked", "retryable_failed"].includes(status);
}

function clipEnd(clip: TimelineClip) {
  return clip.timelineStartTicks + clip.timelineDurationTicks;
}

function findSelectedClip(timeline: TimelineDocument | undefined, clipId: string | undefined) {
  if (!timeline || !clipId) return null;
  for (const track of timeline.tracks) {
    const clip = track.clips.find((candidate) => candidate.id === clipId);
    if (clip) return { clip, track };
  }
  return null;
}

function seconds(ticks: number, timeScale: number) {
  return ticks / timeScale;
}

function formatTime(ticks: number, timeScale: number) {
  const total = Math.max(0, seconds(ticks, timeScale));
  const minutes = Math.floor(total / 60);
  const remainder = total - minutes * 60;
  return `${String(minutes).padStart(2, "0")}:${remainder.toFixed(2).padStart(5, "0")}`;
}

function sourcePtsToSeconds(pts: number | undefined, media: TimelineSourceMedia | undefined) {
  if (pts === undefined || !media?.sourceTimeBase) return 0;
  return pts * media.sourceTimeBase.numerator / media.sourceTimeBase.denominator;
}

function sourceDurationPts(media: TimelineSourceMedia) {
  if (!media.sourceTimeBase) return 0;
  return timelineTicksToSourcePts(media.durationTicks, media.sourceTimeBase, "nearest");
}

function filmstripSamplingIntervalSeconds(source: TimelineSourceMedia | undefined) {
  if (!source) return 1;
  const sourceSeconds = Math.max(0.1, seconds(source.durationTicks, TIMELINE_TICKS_PER_SECOND));
  const interval = Math.max(FILMSTRIP_MIN_INTERVAL_SECONDS, sourceSeconds / FILMSTRIP_MAX_FRAMES_PER_SOURCE);
  // 缓存键必须稳定；以 0.25 秒为步长，避免缩放或浮点误差制造相近却不同的缓存。
  return Number((Math.ceil(interval * 4) / 4).toFixed(2));
}

/** 点击帧带时，播放头必须落在素材的实际帧边界上，VFR 视频也不能假定固定 FPS。 */
function snapTimelineTickToVideoFrame(clip: TimelineClip, source: TimelineSourceMedia | undefined, requestedTimelineTick: number) {
  const start = clip.timelineStartTicks;
  const end = clipEnd(clip);
  const requested = Math.max(start, Math.min(end, requestedTimelineTick));
  if (!source?.sourceTimeBase || clip.sourceInPts === undefined || clip.sourceOutPts === undefined || !source.frameBoundariesPts?.length) return requested;

  const rate = clip.playbackRate ?? 1;
  const requestedPts = clip.sourceInPts + timelineTicksToSourcePts(Math.round((requested - start) * rate), source.sourceTimeBase, "nearest");
  const boundaries = source.frameBoundariesPts;
  let low = 0;
  let high = boundaries.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (boundaries[middle]! < requestedPts) low = middle + 1;
    else high = middle;
  }
  const candidates = [boundaries[low], boundaries[Math.max(0, low - 1)]]
    .filter((pts): pts is number => pts !== undefined && pts >= clip.sourceInPts! && pts < clip.sourceOutPts!);
  const snappedPts = candidates.reduce((best, candidate) => (
    Math.abs(candidate - requestedPts) < Math.abs(best - requestedPts) ? candidate : best
  ), candidates[0] ?? clip.sourceInPts);
  const snappedOffsetTicks = Math.round(sourcePtsToTimelineTicks(snappedPts - clip.sourceInPts, source.sourceTimeBase, "nearest") / rate);
  return Math.max(start, Math.min(end, start + snappedOffsetTicks));
}

function mediaTitle(source: TimelineSourceMedia, serverMedia: SourceMedia | undefined) {
  return serverMedia?.originalName || source.id;
}

function sourceUrl(_source: TimelineSourceMedia, serverMedia: SourceMedia | undefined) {
  return serverMedia?.previewUrl || null;
}

function commandLabel(command: ManualTimelineCommand) {
  if (command.type === "AddProjectMedia") return "add-media";
  if (command.type === "SplitClip") return "split";
  if (command.type === "TrimClip") return "trim";
  if (command.type === "DeleteClip" || command.type === "RemoveClip") return "delete";
  if (command.type === "MoveClip" || command.type === "MoveClips") return "move";
  if (command.type === "AddSubtitleCue" || command.type === "UpdateSubtitleCue" || command.type === "RemoveSubtitleCue") return "subtitle";
  return command.type.toLowerCase();
}

export function CommandTimelineEditor({ projectId, timelineRevisionId, branchFromTimelineRevisionId, onRevisionChange, onRenderJobChange, onOpenProjects, onRetry }: CommandTimelineEditorProps) {
  const token = useAuth((state) => state.token);
  const userId = useAuth((state) => state.user?.id);
  const renderRecoveryEpoch = useRef(0);
  const [revision, setRevision] = useState<TimelineRevision | null>(null);
  const revisionRef = useRef<TimelineRevision | null>(null);
  const [serverMedia, setServerMedia] = useState<readonly SourceMedia[]>([]);
  const [renderJob, setRenderJob] = useState<RenderJob | null>(null);
  const [projectMedia, setProjectMedia] = useState<readonly ProjectMediaItem[]>([]);
  const [deleteMediaTarget, setDeleteMediaTarget] = useState<ProjectMediaItem | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [libraryRefreshKey, setLibraryRefreshKey] = useState(0);
  const editableProjectMedia = useMemo(() => editableProjectMediaItems(projectMedia), [projectMedia]);
  const hasPendingProjectMedia = projectMedia.some((item) => item.readiness === "pending");
  const [editorTool, setEditorTool] = useState<EditorTool>("library");
  const [libraryOpen, setLibraryOpen] = useState(true);
  // 默认同时展示素材收集与属性检查器；用户可以按需收起任一面板。
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [selection, setSelection] = useState<Selection>({});
  const [playheadTicks, setPlayheadTicks] = useState(0);
  const [busy, setBusy] = useState<string | null>("loading");
  const [error, setError] = useState<string | null>(null);
  const [filmstrips, setFilmstrips] = useState<Record<string, FilmstripState>>({});
  const [outputReady, setOutputReady] = useState(false);
  const [outputFailed, setOutputFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [pxPerSecond, setPxPerSecond] = useState(TIMELINE_PX_PER_SECOND);
  const [renderProfileId, setRenderProfileId] = useState<ManualRenderProfileId>("portrait");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [editFeedback, setEditFeedback] = useState<EditFeedback | null>(null);
  const filmstripRequestedIdsRef = useRef(new Set<string>());
  const filmstripScopeRef = useRef("");
  const playheadPointerRef = useRef<number | null>(null);
  const timelineContentRef = useRef<HTMLDivElement>(null);
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const zoomAnchorRef = useRef<{ seconds: number; viewportX: number } | null>(null);
  const addedClipPositionRef = useRef<number | null>(null);
  const selectionRef = useRef<Selection>({});
  const mountedRef = useRef(false);
  const renderMutationAttemptRef = useRef<MutationAttempt | null>(null);

  const setCurrentRevision = (next: TimelineRevision | null) => {
    revisionRef.current = next;
    setRevision(next);
  };

  const publishSelection = (next: Selection) => {
    selectionRef.current = next;
    setSelection(next);
  };

  const selectTimelineItem = (next: Selection, playheadAt?: number) => {
    setPlaying(false);
    publishSelection(next);
    if (playheadAt !== undefined) {
      setPlayheadTicks(playheadAt);
      revealTimelinePosition(playheadAt);
    }
    // A user click is authoritative even when the preview has already picked
    // this same first clip. Opening here avoids making that click look inert.
    setInspectorOpen(true);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (editFeedback?.boundary === undefined) return;
    const timer = window.setTimeout(() => {
      setEditFeedback((active) => active === editFeedback ? { message: active.message } : active);
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [editFeedback]);

  useEffect(() => {
    // `runCommand` installs the authoritative response locally before the
    // parent persists that same revision id. Treat that echo as acknowledgement,
    // not as an external revision switch, otherwise every edit clears the
    // selected clip and playhead immediately after succeeding.
    if (!branchFromTimelineRevisionId && timelineRevisionId && revisionRef.current?.id === timelineRevisionId) return;
    let disposed = false;
    renderRecoveryEpoch.current += 1;
    const preferenceKey = `moyag:manual-render-profile:${userId || "anonymous"}:${projectId}`;
    let savedProfile: ManualRenderProfileId | undefined;
    try {
      const value = localStorage.getItem(preferenceKey);
      savedProfile = MANUAL_RENDER_PROFILES.find((profile) => profile.id === value)?.id;
    } catch { /* Storage may be unavailable; server job metadata remains usable. */ }
    queueMicrotask(() => {
      if (disposed) return;
      revisionRef.current = null;
      setRevision(null);
      setServerMedia([]);
      setProjectMedia([]);
      setLibraryError(null);
      setEditorTool("library");
      setPlayheadTicks(0);
      setPlaying(false);
      setUploadProgress(null);
      setBusy("loading");
      setError(null);
      publishSelection({});
      setEditFeedback(null);
      setIsScrubbing(false);
      playheadPointerRef.current = null;
      zoomAnchorRef.current = null;
      // Keep the desktop workspace panels in their current/default expanded
      // state while the selected project timeline is loading. Responsive
      // drawers are collapsed by the viewport effect above, not by data load.
      filmstripScopeRef.current = "";
      filmstripRequestedIdsRef.current.clear();
      setFilmstrips({});
      renderMutationAttemptRef.current = null;
      setRenderJob(null);
      setRenderProfileId(savedProfile || "portrait");
      setOutputReady(false);
      setOutputFailed(false);
    });
    const load = async () => {
      try {
        const next = branchFromTimelineRevisionId
          ? await getTimelineRevision(await branchManualTimelineWorkspace(projectId, branchFromTimelineRevisionId))
          : await resolveManualTimelineRevision(projectId, timelineRevisionId);
        if (disposed) return;
        setCurrentRevision(next);
        onRevisionChange?.(next.id);
      } catch (cause) {
        if (disposed) return;
        setCurrentRevision(null);
        setError(cause instanceof EditingApiError && cause.status === 401
          ? "登录状态已失效，请重新登录后继续手动剪辑。"
          : `手动剪辑数据读取失败：${errorText(cause)}`);
    } finally {
      if (!disposed) setBusy(null);
    }
    };
    void load();
    return () => { disposed = true; };
  }, [branchFromTimelineRevisionId, userId, onRevisionChange, projectId, timelineRevisionId, token]);

  const revisionLoaded = revision?.projectId === projectId;
  useEffect(() => {
    if (!revisionLoaded) return;
    let disposed = false;
    const recoveryEpoch = renderRecoveryEpoch.current;
    // Read-only recovery must not resubmit work or overwrite a newer export.
    void listRenderJobs(projectId, "manual").then((jobs) => {
      if (disposed || renderRecoveryEpoch.current !== recoveryEpoch) return;
      const latest = jobs[0];
      if (!latest) return;
      setRenderJob(latest);
      let savedProfile: string | null = null;
      try { savedProfile = localStorage.getItem(`moyag:manual-render-profile:${userId || "anonymous"}:${projectId}`); } catch { /* Server metadata can still restore the last output format. */ }
      const profile = MANUAL_RENDER_PROFILES.find((item) => item.width === latest.profile?.width && item.height === latest.profile?.height);
      if (!MANUAL_RENDER_PROFILES.some((item) => item.id === savedProfile) && profile) setRenderProfileId(profile.id);
    }).catch(() => {
      if (!disposed && renderRecoveryEpoch.current === recoveryEpoch) setError("导出记录暂时无法恢复，请刷新重试；已提交的任务不会因此重新创建。");
    });
    return () => { disposed = true; };
  }, [projectId, revisionLoaded, token, userId]);

  // Keep library failures visible instead of silently presenting an empty
  // project.  The editor can still open its saved revision, while the user
  // gets a scoped retry that does not discard unsaved selection state.
  useEffect(() => {
    let disposed = false;
    const loadLibraries = async () => {
      const results = await Promise.allSettled([listSourceMedia(projectId), listProjectMedia(projectId)]);
      if (disposed) return;
      const [sources, projectItems] = results;
      if (sources.status === "fulfilled") setServerMedia(sources.value);
      if (projectItems.status === "fulfilled") setProjectMedia(projectItems.value);
      const failedCount = results.filter((result) => result.status === "rejected").length;
      setLibraryError(failedCount === 0 ? null : failedCount === results.length
        ? "项目素材暂时无法读取，请重试。"
        : "部分项目资源暂时无法读取，请重试。");
    };
    void loadLibraries();
    return () => { disposed = true; };
  }, [libraryRefreshKey, projectId, token]);

  // Upload completion and technical indexing are separate commits. If the
  // user opens manual mode in between, the first library read legitimately
  // returns pending entries. Keep reconciling only while such entries exist,
  // so they become usable without forcing a mode switch or full refresh.
  useEffect(() => {
    if (!hasPendingProjectMedia) return;
    let disposed = false;
    let timer: number | undefined;
    const schedule = () => {
      if (!disposed) timer = window.setTimeout(() => void poll(), PROJECT_MEDIA_RECONCILE_INTERVAL_MS);
    };
    const poll = async () => {
      try {
        const [items, sources] = await Promise.all([listProjectMedia(projectId), listSourceMedia(projectId)]);
        if (disposed) return;
        setProjectMedia(items);
        setServerMedia(sources);
        setLibraryError(null);
        if (items.some((item) => item.readiness === "pending")) schedule();
      } catch {
        if (!disposed) setLibraryError("项目资源暂时无法读取，请重试。");
        schedule();
      }
    };
    schedule();
    return () => {
      disposed = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [hasPendingProjectMedia, projectId, token]);

  useEffect(() => {
    if (!renderJob || isRenderTerminal(renderJob.status)) return;
    const startedAt = Date.now();
    let disposed = false;
    let timer: number | undefined;
    const schedule = () => {
      const { intervalMs } = livePollingSchedule(Date.now() - startedAt);
      if (!disposed) timer = window.setTimeout(() => void poll(), intervalMs);
    };
    const poll = async () => {
      if (disposed) return;
      try {
        const next = await getRenderJob(projectId, renderJob.id);
        if (disposed) return;
        setRenderJob(next);
        onRenderJobChange?.(next);
        if (!isRenderTerminal(next.status)) schedule();
        else {
           void listProjectMedia(projectId).then((items) => { if (!disposed) setProjectMedia(items); }).catch(() => undefined);
        }
      } catch (cause) {
        if (!disposed) {
          setError(errorText(cause));
          schedule();
        }
      }
    };
    void poll();
    return () => {
      disposed = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [onRenderJobChange, projectId, renderJob?.id]);

  const timeline = revision?.timeline;
  const mediaCatalog = revision?.mediaCatalog;
  const timeScale = timeline?.timeScale || TIMELINE_TICKS_PER_SECOND;
  const hasRenderableVideo = useMemo(() => Boolean(timeline?.tracks.some((track) => (
    track.kind === "video" && track.clips.some((clip) => clip.timelineDurationTicks > 0)
  ))), [timeline]);
  const durationTicks = useMemo(() => {
    if (!timeline) return 0;
    return timeline.tracks.flatMap((track) => track.clips).reduce((end, clip) => Math.max(end, clipEnd(clip)), 0);
  }, [timeline]);
  const durationSeconds = Math.max(1, seconds(durationTicks, timeScale));
  const currentPlayhead = Math.min(playheadTicks, durationTicks || timeScale);
  const catalogById = useMemo(() => new Map((mediaCatalog?.sources || []).map((source) => [source.id, source])), [mediaCatalog]);
  const serverMediaById = useMemo(() => new Map(serverMedia.map((source) => [source.id, source])), [serverMedia]);
  const allVideoMediaIds = useMemo(() => [...new Set((timeline?.tracks || []).filter((track) => track.kind === "video").flatMap((track) => track.clips.map((clip) => clip.mediaId)))], [timeline]);
  const selectedClip = findSelectedClip(timeline, selection.clipId);
  const selectedCue = timeline?.subtitleCues?.find((cue) => cue.id === selection.cueId) || null;
  const selectedTransition = timeline?.transitions?.find((transition) => transition.id === selection.transitionId) || null;
  const selectedEffect = timeline?.effects?.find((effect) => effect.id === selection.effectId) || null;
  const previewTarget = useMemo<TimelineVideoTarget | null>(() => {
    const selectedVideo = selectedClip?.track.kind === "video" ? selectedClip : null;
    if (selectedVideo && currentPlayhead >= selectedVideo.clip.timelineStartTicks && currentPlayhead < clipEnd(selectedVideo.clip)) return selectedVideo;
    const atPlayhead = findVideoTargetAtPlayhead(timeline, currentPlayhead);
    if (atPlayhead) return atPlayhead;
    return currentPlayhead >= durationTicks && durationTicks > 0 ? findFirstVideoTarget(timeline) : null;
  }, [currentPlayhead, durationTicks, selectedClip, timeline]);
  const previewClipId = previewTarget?.clip.id;

  const playheadX = TRACK_LABEL_WIDTH_PX + seconds(currentPlayhead, timeScale) * pxPerSecond;

  const revealTimelinePosition = useCallback((ticks: number) => {
    const scroller = timelineScrollRef.current;
    if (!scroller) return;
    const position = TRACK_LABEL_WIDTH_PX + seconds(ticks, timeScale) * pxPerSecond;
    const visibleX = position - scroller.scrollLeft;
    if (visibleX < TRACK_LABEL_WIDTH_PX || visibleX > scroller.clientWidth - 18) {
      const context = Math.max(0, scroller.clientWidth - TRACK_LABEL_WIDTH_PX) * 0.18;
      scroller.scrollLeft = position - TRACK_LABEL_WIDTH_PX - context;
    }
  }, [pxPerSecond, timeScale]);

  const changeTimelineZoom = (value: number) => {
    const nextZoom = Math.min(MAX_TIMELINE_PX_PER_SECOND, Math.max(MIN_TIMELINE_PX_PER_SECOND, Math.round(value)));
    if (nextZoom === pxPerSecond) return;
    const scroller = timelineScrollRef.current;
    if (scroller) {
      const visibleX = playheadX - scroller.scrollLeft;
      const gutter = Math.min(TRACK_LABEL_WIDTH_PX, scroller.clientWidth);
      zoomAnchorRef.current = {
        seconds: seconds(currentPlayhead, timeScale),
        viewportX: visibleX >= gutter && visibleX <= scroller.clientWidth
          ? visibleX
          : (gutter + scroller.clientWidth) / 2,
      };
    }
    setPxPerSecond(nextZoom);
  };

  useLayoutEffect(() => {
    const scroller = timelineScrollRef.current;
    const anchor = zoomAnchorRef.current;
    zoomAnchorRef.current = null;
    if (scroller && anchor) {
      scroller.scrollLeft = TRACK_LABEL_WIDTH_PX + anchor.seconds * pxPerSecond - anchor.viewportX;
    }
  }, [pxPerSecond]);

  useLayoutEffect(() => {
    const ticks = addedClipPositionRef.current;
    addedClipPositionRef.current = null;
    if (ticks !== null) revealTimelinePosition(ticks);
  }, [revision, revealTimelinePosition]);

  useLayoutEffect(() => {
    if (!playing) return;
    const scroller = timelineScrollRef.current;
    if (!scroller) return;
    const visibleX = playheadX - scroller.scrollLeft;
    if (visibleX < TRACK_LABEL_WIDTH_PX || visibleX > scroller.clientWidth - 18) {
      const context = Math.max(0, scroller.clientWidth - TRACK_LABEL_WIDTH_PX) * 0.18;
      scroller.scrollLeft = playheadX - TRACK_LABEL_WIDTH_PX - context;
    }
  }, [playing, playheadX]);

  useEffect(() => {
    if (!timeline || !mediaCatalog || !revision) return;
    // Media IDs and sampled source frames are stable across timeline revisions.
    const scope = projectId;
    if (filmstripScopeRef.current !== scope) {
      filmstripScopeRef.current = scope;
      filmstripRequestedIdsRef.current.clear();
      setFilmstrips({});
    }
    const pending = allVideoMediaIds
      .filter((mediaId) => serverMediaById.has(mediaId))
      .map((mediaId) => ({ mediaId, sampleIntervalSeconds: filmstripSamplingIntervalSeconds(mediaCatalog.sources.find((source) => source.id === mediaId)) }))
      .filter(({ mediaId, sampleIntervalSeconds }) => !filmstripRequestedIdsRef.current.has(`${mediaId}:${sampleIntervalSeconds}`));
    if (!pending.length) return;
    pending.forEach(({ mediaId, sampleIntervalSeconds }) => filmstripRequestedIdsRef.current.add(`${mediaId}:${sampleIntervalSeconds}`));
    setFilmstrips((current) => {
      const next = { ...current };
      pending.forEach(({ mediaId }) => { next[mediaId] = { value: null, loading: true, error: null }; });
      return next;
    });
    void runBoundedTasks(pending, 3, ({ mediaId, sampleIntervalSeconds }) => (
      getSourceMediaFilmstrip(projectId, mediaId, { sampleIntervalSeconds, width: 96, height: 54 })
    )).then((outcomes) => {
      if (!mountedRef.current || filmstripScopeRef.current !== scope) return;
      setFilmstrips((current) => {
        const next = { ...current };
        outcomes.forEach((outcome, index) => {
          const mediaId = pending[index]!.mediaId;
          if (outcome.status === "fulfilled") {
            const value = outcome.value!;
            next[mediaId] = { value, loading: false, error: value.status === "unavailable" ? value.reason : null };
          } else {
            next[mediaId] = { value: null, loading: false, error: errorText(outcome.reason) };
          }
        });
        return next;
      });
    });
  }, [allVideoMediaIds, mediaCatalog, projectId, revision, serverMediaById, timeline]);

  const runCommand = async (command: ManualTimelineCommand) => {
    const current = revisionRef.current;
    if (!current || busy) return;
    const previousSelection = selectionRef.current;
    const label = commandLabel(command);
    setBusy(label);
    setError(null);
    setEditFeedback(null);
    setPlaying(false);
    try {
      const result = await applyTimelineCommand({ timelineRevisionId: current.id, baseRevision: current.sequence, commandId: commandId(`manual:${label}`), command });
      const next: TimelineRevision = { ...current, id: result.timelineRevisionId, sequence: result.revision, parentRevisionId: current.id, timeline: result.timeline, mediaCatalog: result.mediaCatalog, origin: "manual", actorKind: "user" };
      setCurrentRevision(next);
      onRevisionChange?.(next.id);
      if (command.type === "DeleteClip" || command.type === "RemoveClip") {
        if (selectionRef.current.clipId === command.clipId) publishSelection({});
        const track = findSelectedClip(current.timeline, command.clipId)?.track;
        const previousStarts = new Map(track?.clips.map((clip) => [clip.id, clip.timelineStartTicks]));
        const closedGap = next.timeline.tracks.find((item) => item.id === track?.id)?.clips.some(
          (clip) => (previousStarts.get(clip.id) ?? clip.timelineStartTicks) > clip.timelineStartTicks,
        );
        setEditFeedback({ message: closedGap ? "已删除片段 · 后续片段已补位" : "已删除片段" });
      } else if (command.type === "AddClip" || command.type === "AddProjectMedia") {
        const added = findSelectedClip(next.timeline, command.clipId);
        if (added) {
          if (selectionRef.current === previousSelection) {
            publishSelection({ clipId: added.clip.id });
            setInspectorOpen(true);
            setPlayheadTicks(added.clip.timelineStartTicks);
            addedClipPositionRef.current = added.clip.timelineStartTicks;
          }
          setEditFeedback({ message: added.track.kind === "audio" ? "已加入音频轨" : "已加入视频轨", boundary: added.clip.timelineStartTicks });
        }
      } else if (command.type === "SplitClip") {
        const right = findSelectedClip(next.timeline, command.rightClipId);
        if (right) {
          const keepEditingSplit = selectionRef.current.clipId === command.clipId;
          if (keepEditingSplit) {
            publishSelection({ clipId: command.rightClipId });
            setPlayheadTicks(right.clip.timelineStartTicks);
          }
          setEditFeedback({
            message: keepEditingSplit ? "已分割 · 已选中右侧片段" : "已分割片段",
            boundary: right.clip.timelineStartTicks,
          });
        }
      } else if (command.type === "TrimClip" || command.type === "MoveClip") {
        const updated = findSelectedClip(next.timeline, command.clipId)?.clip;
        if (updated) {
          const boundary = command.type === "TrimClip" && command.edge === "end" ? clipEnd(updated) : updated.timelineStartTicks;
          const message = command.type === "MoveClip" ? "已移动片段" : command.edge === "start" ? "已裁剪左边界" : "已裁剪右边界";
          setEditFeedback({ message, boundary });
          if (command.type === "MoveClip" && selectionRef.current.clipId === command.clipId) {
            const previous = findSelectedClip(current.timeline, command.clipId)?.clip;
            if (previous) {
              const offset = Math.max(0, Math.min(updated.timelineDurationTicks - 1, currentPlayhead - previous.timelineStartTicks));
              setPlayheadTicks(updated.timelineStartTicks + offset);
            }
          }
        }
      } else if (command.type === "Undo" || command.type === "Redo") {
        const active = selectionRef.current;
        if (active.clipId && !findSelectedClip(next.timeline, active.clipId)) {
          const restored = findVideoTargetAtPlayhead(next.timeline, currentPlayhead);
          publishSelection(restored ? { clipId: restored.clip.id } : {});
        } else if ((active.cueId && !next.timeline.subtitleCues?.some(({ id }) => id === active.cueId))
          || (active.transitionId && !next.timeline.transitions?.some(({ id }) => id === active.transitionId))
          || (active.effectId && !next.timeline.effects?.some(({ id }) => id === active.effectId))) {
          publishSelection({});
        }
        setEditFeedback({ message: command.type === "Undo" ? "已撤销" : "已重做" });
      } else if (command.type === "AddSubtitleCue") {
        if (selectionRef.current === previousSelection) publishSelection({ cueId: command.cue.id });
        setEditFeedback({ message: "已添加字幕" });
      } else if (command.type === "SetEffect" || command.type === "SetTransition") {
        if (selectionRef.current === previousSelection) {
          publishSelection(command.type === "SetEffect" ? { effectId: command.effectId } : { transitionId: command.transitionId });
        }
        setEditFeedback({ message: command.type === "SetEffect" ? "已应用特效" : "已保存转场" });
      } else if (command.type === "RemoveSubtitleCue" || command.type === "RemoveTransition" || command.type === "RemoveEffect") {
        const active = selectionRef.current;
        if ((command.type === "RemoveSubtitleCue" && active.cueId === command.cueId)
          || (command.type === "RemoveTransition" && active.transitionId === command.transitionId)
          || (command.type === "RemoveEffect" && active.effectId === command.effectId)) publishSelection({});
        setEditFeedback({ message: command.type === "RemoveSubtitleCue" ? "已删除字幕" : command.type === "RemoveTransition" ? "已移除转场" : "已移除特效" });
      }
      setRenderJob(null);
      setOutputReady(false);
      setOutputFailed(false);
      onRenderJobChange?.(null);
    } catch (cause) {
      if (cause instanceof EditingApiError && cause.status === 409) {
        const latest = await getLatestTimelineRevision(projectId).catch(() => null);
        if (latest) {
          setCurrentRevision(latest);
          onRevisionChange?.(latest.id);
          setEditFeedback({ failed: true, message: `${errorText(cause)}。已读取最新时间线，请重试。` });
        } else setEditFeedback({ failed: true, message: errorText(cause) });
      } else setEditFeedback({ failed: true, message: errorText(cause) });
    } finally {
      setBusy(null);
    }
  };

  const submitRender = async () => {
    const current = revisionRef.current;
    if (!current || busy) return;
    if (!hasRenderableVideo) {
      setError("请先把至少一个视频素材加入时间线，再导出手动成片");
      return;
    }
    const renderProfile = MANUAL_RENDER_PROFILES.find((profile) => profile.id === renderProfileId) || MANUAL_RENDER_PROFILES[0];
    renderRecoveryEpoch.current += 1;
    setBusy("render");
    setError(null);
    try {
      const requestSignature = JSON.stringify({ projectId, timelineRevisionId: current.id, profile: renderProfile.id });
      const attempt = reuseMutationAttempt(renderMutationAttemptRef.current, requestSignature, () => commandId("manual-render"));
      renderMutationAttemptRef.current = attempt;
      const created = await createManualRenderJob(projectId, current.id, attempt.key, { width: renderProfile.width, height: renderProfile.height, audioTrackCount: 1 });
      renderMutationAttemptRef.current = null;
      setRenderJob(created);
      onRenderJobChange?.(created);
      setOutputReady(false);
      setOutputFailed(false);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(null);
    }
  };


  const seekPlayhead = (ticks: number, snapToSource = true) => {
    const next = Math.max(0, Math.min(ticks, durationTicks));
    const target = snapToSource ? findVideoTargetAtPlayhead(timeline, next) : null;
    setPlaying(false);
    setPlayheadTicks(target ? snapTimelineTickToVideoFrame(target.clip, catalogById.get(target.clip.mediaId), next) : next);
  };

  const seekAtPointer = (clientX: number) => {
    const left = timelineContentRef.current?.getBoundingClientRect().left;
    if (left === undefined) return;
    seekPlayhead(Math.round((clientX - left - TRACK_LABEL_WIDTH_PX) * timeScale / pxPerSecond));
  };

  const beginPlayheadDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0 || playheadPointerRef.current !== null) return;
    const target = event.target as Element | null;
    const onRuler = Boolean(target?.closest(".manual-timeline-ruler, [data-playhead-handle]"));
    if (target?.closest("button, input, select, textarea, .manual-track-label, .manual-ruler-gutter")) return;
    if (event.pointerType === "touch" && !onRuler) return;
    const onHandle = Boolean(target?.closest("[data-playhead-handle]"));
    if (!onHandle) event.preventDefault();
    playheadPointerRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsScrubbing(true);
    if (onHandle) setPlaying(false);
    else seekAtPointer(event.clientX);
  };

  const movePlayheadDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (playheadPointerRef.current === event.pointerId) seekAtPointer(event.clientX);
  };

  const endPlayheadDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (playheadPointerRef.current !== event.pointerId) return;
    playheadPointerRef.current = null;
    setIsScrubbing(false);
  };

  const selectClip = (clip: TimelineClip, playheadAt: number = clip.timelineStartTicks) => {
    selectTimelineItem({ clipId: clip.id }, playheadAt);
  };

  const handlePreviewProgress = useCallback((ticks: number) => setPlayheadTicks(ticks), []);
  const handlePreviewFailure = useCallback(() => {
    setPlaying(false);
    setError("预览播放失败，请重试");
  }, []);
  const handlePreviewEnded = useCallback(() => {
    const next = previewClipId ? findNextVideoTarget(timeline, previewClipId) : null;
    if (next) {
      setPlayheadTicks(next.clip.timelineStartTicks);
      return;
    }
    setPlaying(false);
    setPlayheadTicks(durationTicks);
  }, [durationTicks, previewClipId, timeline]);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    const target = previewTarget;
    if (!target) {
      setError("时间线上没有可播放的视频片段");
      return;
    }
    setError(null);
    if (currentPlayhead < target.clip.timelineStartTicks || currentPlayhead >= clipEnd(target.clip)) setPlayheadTicks(target.clip.timelineStartTicks);
    setPlaying(true);
  };

  const splitSelected = () => {
    if (!selectedClip || currentPlayhead <= selectedClip.clip.timelineStartTicks || currentPlayhead >= clipEnd(selectedClip.clip)) return;
    void runCommand({ type: "SplitClip", clipId: selectedClip.clip.id, rightClipId: commandId(`split:${selectedClip.clip.id}`), timelineTick: currentPlayhead });
  };

  const deleteSelected = () => {
    if (selectedClip) void runCommand({ type: "DeleteClip", clipId: selectedClip.clip.id, ripple: true });
    else if (selectedCue) void runCommand({ type: "RemoveSubtitleCue", cueId: selectedCue.id });
    else if (selectedTransition) void runCommand({ type: "RemoveTransition", transitionId: selectedTransition.id });
    else if (selectedEffect) void runCommand({ type: "RemoveEffect", effectId: selectedEffect.id });
  };

  const addEffect = (preset: TimelineEffectPreset) => {
    if (!selectedClip || selectedClip.track.kind !== "video") return setError("请先选择一个视频片段");
    const requiresDuration = TIMELINE_EFFECT_PRESETS[preset].requiresDuration;
    const durationTicks = requiresDuration ? Math.min(Math.round(timeScale * 0.35), selectedClip.clip.timelineDurationTicks - 1) : 0;
    if (durationTicks < 1 && requiresDuration) return setError("片段过短，不能添加淡入淡出特效");
    const effectId = `effect:${selectedClip.clip.id}:${preset}`;
    void runCommand({ type: "SetEffect", effectId, clipId: selectedClip.clip.id, preset, durationTicks, origin: "manual" });
  };

  const addTransition = (preset: TimelineTransitionPreset = "fade", durationSeconds = 0.4) => {
    if (!selectedClip || selectedClip.track.kind !== "video" || !timeline) return setError("请先选择一个视频片段");
    const clips = [...selectedClip.track.clips].sort((left, right) => left.timelineStartTicks - right.timelineStartTicks);
    const index = clips.findIndex((clip) => clip.id === selectedClip.clip.id);
    const nextClip = index >= 0 ? clips[index + 1] : undefined;
    if (!nextClip) return setError("最后一个视频片段后不能添加转场");
    const existing = timeline.transitions?.find((transition) => transition.trackId === selectedClip.track.id && transition.fromClipId === selectedClip.clip.id && transition.toClipId === nextClip.id);
    const transitionId = existing?.id || commandId(`transition:${selectedClip.clip.id}`);
    const nextPreset = existing?.preset || preset;
    const durationTicks = existing?.durationTicks ?? (nextPreset === "hard_cut" ? 0 : Math.round(timeScale * durationSeconds));
    void runCommand({ type: "SetTransition", transitionId, trackId: selectedClip.track.id, fromClipId: selectedClip.clip.id, toClipId: nextClip.id, preset: nextPreset, durationTicks, origin: "manual" });
  };

  const trimSelected = (edge: "start" | "end") => {
    if (!selectedClip || selectedClip.track.kind !== "video") return;
    if (currentPlayhead <= selectedClip.clip.timelineStartTicks || currentPlayhead >= clipEnd(selectedClip.clip)) return;
    void runCommand({ type: "TrimClip", clipId: selectedClip.clip.id, edge, timelineTick: currentPlayhead });
  };

  const moveSelected = (deltaSeconds: number) => {
    if (!selectedClip || selectedClip.track.locked) return;
    const target = Math.max(0, selectedClip.clip.timelineStartTicks + Math.round(deltaSeconds * timeScale));
    if (target === selectedClip.clip.timelineStartTicks) {
      setError("当前片段已经位于时间线起点，不能继续向左移动");
      return;
    }
    void runCommand({ type: "MoveClip", clipId: selectedClip.clip.id, targetTrackId: selectedClip.track.id, timelineStartTicks: target });
  };

  const addSubtitle = () => {
    if (!timeline) return;
    if (!hasRenderableVideo) return setError("请先把视频素材加入时间线，再添加字幕");
    const track = timeline.tracks.find((candidate) => candidate.kind === "caption");
    if (!track) return setError("当前 revision 没有字幕轨道");
    const clip = timeline.tracks.flatMap((candidate) => candidate.clips).find((candidate) => currentPlayhead >= candidate.timelineStartTicks && currentPlayhead < clipEnd(candidate));
    const start = clip ? Math.max(clip.timelineStartTicks, currentPlayhead) : currentPlayhead;
    const duration = Math.min(3 * timeScale, Math.max(timeScale, durationTicks - start));
    const cue: TimelineSubtitleCue = { id: commandId("cue"), trackId: track.id, timelineStartTicks: start, timelineDurationTicks: duration, text: "输入字幕", templateId: DEFAULT_SUBTITLE_TEMPLATE_ID, styleOverrides: {}, origin: "manual", ...(clip ? { linkedToClipId: clip.id } : {}) };
    void runCommand({ type: "AddSubtitleCue", cue });
  };

  const addSourceToTimeline = (source: TimelineSourceMedia) => {
    if (!timeline || !mediaCatalog) return;
    const track = timeline.tracks.find((candidate) => candidate.kind === source.kind && !candidate.locked);
    if (!track || !source.sourceTimeBase) return setError("没有与素材兼容的空闲轨道");
    const start = track.clips.reduce((end, clip) => Math.max(end, clipEnd(clip)), 0);
    const sourceOutPts = source.frameBoundariesPts?.at(-1) ?? sourceDurationPts(source);
    void runCommand({ type: "AddClip", clipId: commandId(`add:${source.id}`), trackId: track.id, mediaId: source.id, timelineStartTicks: start, sourceInPts: 0, sourceOutPts });
  };

  const addProjectMediaToTimeline = (mediaItem: ProjectMediaItem) => {
    if (!timeline) return;
    const trackKind = mediaItem.kind === "video" || mediaItem.kind === "render_output" ? "video" : mediaItem.kind === "audio" ? "audio" : null;
    if (!trackKind || (!mediaItem.sourceMediaId && mediaItem.kind !== "render_output") || mediaItem.readiness !== "ready" || !mediaItem.capabilities.includes("timeline")) {
      return setError(mediaItem.kind === "image"
        ? "图片目前只作为视觉参考素材使用，尚不能直接加入视频时间线"
        : "该素材尚未完成可编辑时间线准备");
    }
    const track = timeline.tracks.find((candidate) => candidate.kind === trackKind && !candidate.locked);
    if (!track) return setError(`当前 revision 没有可写入的${trackKind === "audio" ? "音频" : "视频"}轨道`);
    const start = track.clips.reduce((end, clip) => Math.max(end, clipEnd(clip)), 0);
    void runCommand({ type: "AddProjectMedia", mediaItemId: mediaItem.id, clipId: commandId(`project-media:${mediaItem.id}`), trackId: track.id, timelineStartTicks: start });
  };

  const uploadProjectFiles = async (files: readonly File[]) => {
    const accepted = files.filter((file) => file.type.startsWith("video/") || file.type.startsWith("audio/"));
    if (!accepted.length) return setError("请选择视频或音频文件");
    if (busy) return setError("当前操作尚未完成，请稍后再上传素材");
    setBusy("upload");
    setError(null);
    setUploadProgress(0);
    const failures: string[] = [];
    try {
      for (let index = 0; index < accepted.length; index += 1) {
        const file = accepted[index];
        try {
          await uploadSourceMedia(projectId, file, {
            surface: SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio,
            prepareAudioIndex: true,
            onProgress: (percent) => setUploadProgress(Math.round(((index + percent / 100) / accepted.length) * 100)),
          });
        } catch (cause) {
          failures.push(`${file.name}：${errorText(cause)}`);
        }
      }
      const [sources, items] = await Promise.all([listSourceMedia(projectId), listProjectMedia(projectId)]);
      setServerMedia(sources);
      setProjectMedia(items);
      setLibraryError(null);
      if (failures.length) setError(`${accepted.length - failures.length}/${accepted.length} 个素材上传成功；${failures.join("；")}`);
    } finally {
      setUploadProgress(null);
      setBusy(null);
    }
  };

  const retryProjectMediaPreparation = async (item: ProjectMediaItem) => {
    if (!item.sourceMediaId) return setError("该项目素材缺少可重试的来源记录");
    if (busy) return setError("当前操作尚未完成，请稍后再重试");
    setBusy("retry-media");
    setError(null);
    try {
      await retrySourceMediaIndex(projectId, item.sourceMediaId);
      const [sources, items] = await Promise.all([listSourceMedia(projectId), listProjectMedia(projectId)]);
      setServerMedia(sources);
      setProjectMedia(items);
    } catch (cause) {
      setError(`重新准备素材失败：${errorText(cause)}`);
    } finally {
      setBusy(null);
    }
  };

  const deleteProjectMedia = async () => {
    const target = deleteMediaTarget;
    if (!target || busy) return;
    setBusy("delete-media");
    setError(null);
    try {
      await deleteProjectMediaItem(projectId, target.id);
      setDeleteMediaTarget(null);
      toast.success("项目素材已永久删除", {
        description: "只删除当前项目中的副本；源视频和其他项目的副本不受影响。",
      });
      try {
        const [sources, items] = await Promise.all([listSourceMedia(projectId), listProjectMedia(projectId)]);
        setServerMedia(sources);
        setProjectMedia(items);
      } catch {
        setLibraryError("素材已永久删除，但项目列表刷新失败，请点击重试。");
      }
    } catch (cause) {
      setError(`永久删除素材失败：${errorText(cause)}`);
    } finally {
      setBusy(null);
    }
  };

  const outputPlayback = useRenderOutputPlayback(projectId, renderJob?.id || null, renderJob?.status === "succeeded");
  const outputPlaybackUrl = outputPlayback.url;

  if (busy === "loading" && !revision) {
    return <section className="grid min-h-[520px] place-items-center border border-border/70 bg-background/70 text-sm text-muted-foreground"><LoaderCircle className="mr-2 size-4 animate-spin" />正在读取 TimelineRevision…</section>;
  }
  if (!revision || !timeline || !mediaCatalog) {
    const projectUnavailable = /项目不存在|无权访问/.test(error || "");
    return <section data-testid="manual-timeline-load-error" role="alert" className="manual-editor-load-error border border-orange-500/30 bg-orange-500/10 p-5 text-sm text-orange-800 dark:text-orange-200"><div><AlertTriangle className="mr-2 inline-block size-4" />无法打开手动剪辑。</div><p className="mt-2 leading-5">{projectUnavailable ? "当前项目已不存在或当前账号无权编辑，请返回项目库重新选择你有权限的项目。" : error || "当前项目还没有可编辑的时间线。"}</p><div className="mt-4 flex flex-wrap gap-2">{onOpenProjects ? <Button type="button" variant="outline" size="sm" onClick={onOpenProjects}>返回项目库 / 重新选择项目</Button> : null}{onRetry ? <Button type="button" variant="outline" size="sm" onClick={onRetry}>重试</Button> : null}</div></section>;
  }

  return <section data-testid="command-timeline-editor" data-library-open={libraryOpen} data-inspector-open={inspectorOpen} className="manual-editor-shell min-w-0 text-foreground">
    {error ? <p role="alert" className="manual-editor-alert manual-editor-alert-error"><AlertTriangle className="mt-0.5 size-3.5 shrink-0" />{error}</p> : null}
    {libraryError ? <div role="alert" className="manual-editor-alert manual-editor-alert-error items-center justify-between"><span className="flex items-center gap-2"><AlertTriangle className="size-3.5 shrink-0" />{libraryError}</span><Button type="button" variant="outline" size="sm" className="h-7 shrink-0 rounded-full px-2.5 text-xs" onClick={() => setLibraryRefreshKey((current) => current + 1)} disabled={Boolean(busy)}>重试</Button></div> : null}
    <div className="manual-editor-board">
      <aside className="manual-editor-media-column" aria-label="素材库">
        <div className="manual-tool-layout">
          <nav className="manual-tool-rail" aria-label="手动剪辑工具">
            <EditorToolButton active={editorTool === "library"} label="收藏品" icon={<Layers3 className="size-4" />} onClick={() => setEditorTool("library")} />
            <EditorToolButton active={editorTool === "captions"} label="字幕" icon={<Captions className="size-4" />} onClick={() => setEditorTool("captions")} />
            <EditorToolButton active={editorTool === "audio"} label="音频" icon={<AudioLines className="size-4" />} onClick={() => setEditorTool("audio")} />
            <EditorToolButton active={editorTool === "effects"} label="特效" icon={<Palette className="size-4" />} onClick={() => setEditorTool("effects")} />
            <EditorToolButton active={editorTool === "transitions"} label="转场" icon={<Sparkles className="size-4" />} onClick={() => setEditorTool("transitions")} />
          </nav>
          <div key={editorTool} className="manual-tool-panel">
            <div className="manual-tool-panel-content">
            {editorTool === "library" ? <><div className="manual-column-heading"><span>剪辑素材</span><span className="manual-column-heading-meta">上传 + 画布副本 · {editableProjectMedia.length}</span></div><ProjectMediaLibrary projectId={projectId} items={editableProjectMedia} serverMediaById={serverMediaById} busy={Boolean(busy)} deletingMediaId={busy === "delete-media" ? deleteMediaTarget?.id || null : null} uploadProgress={uploadProgress} onUpload={uploadProjectFiles} onRetry={retryProjectMediaPreparation} onAdd={addProjectMediaToTimeline} onDelete={setDeleteMediaTarget} /></> : null}
            {editorTool === "captions" ? <CaptionToolPanel cues={timeline.subtitleCues || []} busy={Boolean(busy) || !hasRenderableVideo} onAdd={addSubtitle} onSelect={(cue) => selectTimelineItem({ cueId: cue.id }, cue.timelineStartTicks)} /> : null}
            {editorTool === "audio" ? <AudioToolPanel track={timeline.tracks.find((track) => track.kind === "audio")} catalog={catalogById} serverMediaById={serverMediaById} selectedClipId={selectedClip?.track.kind === "audio" ? selectedClip.clip.id : null} onSelect={(clip) => selectTimelineItem({ clipId: clip.id }, clip.timelineStartTicks)} /> : null}
            {editorTool === "effects" ? <EffectToolPanel busy={Boolean(busy)} hasSelectedVideo={Boolean(selectedClip?.track.kind === "video")} onAddEffect={addEffect} /> : null}
            {editorTool === "transitions" ? <TransitionToolPanel transitions={timeline.transitions || []} busy={Boolean(busy)} hasSelectedVideo={Boolean(selectedClip?.track.kind === "video")} onAdd={addTransition} onSelect={(transition) => selectTimelineItem({ transitionId: transition.id }, transitionBoundary(transition, timeline))} /> : null}
            </div>
          </div>
        </div>
      </aside>

      <div className="manual-editor-preview-column" role="region" aria-label="成片预览">
        <div className="manual-column-heading">
          <span>成片预览</span>
          <label className="manual-preview-profile">
            <span>画幅</span>
            <select aria-label="手动成片输出画幅" value={renderProfileId} onChange={(event) => {
              const profile = MANUAL_RENDER_PROFILES.find((item) => item.id === event.target.value);
              if (!profile) return;
              setRenderProfileId(profile.id);
              try { localStorage.setItem(`moyag:manual-render-profile:${userId || "anonymous"}:${projectId}`, profile.id); } catch { /* The selection still applies for this session. */ }
            }} disabled={Boolean(busy)}>
              {MANUAL_RENDER_PROFILES.map((profile) => <option key={profile.id} value={profile.id}>{profile.label}</option>)}
            </select>
          </label>
        </div>
        <PreviewPlayer clip={previewTarget?.clip} source={previewTarget ? catalogById.get(previewTarget.clip.mediaId) : undefined} serverMedia={previewTarget ? serverMediaById.get(previewTarget.clip.mediaId) : undefined} playheadTicks={currentPlayhead} totalTicks={durationTicks} timeScale={timeScale} playing={playing} renderProfileId={renderProfileId} onTogglePlay={togglePlay} onSeek={seekPlayhead} onProgress={handlePreviewProgress} onEnded={handlePreviewEnded} onPlaybackFailure={handlePreviewFailure} />
      </div>

      <aside className="manual-editor-properties-column" aria-label="属性面板">
        <div className="manual-column-heading">
          <span>检查器</span>
          <span className="manual-column-heading-meta">{selectedCue ? "字幕" : selectedTransition ? "转场" : selectedEffect ? "特效" : selectedClip ? selectedClip.track.kind === "audio" ? "音频" : "视频" : "未选中"}</span>
        </div>
        <div className="manual-inspector-selection" key={selectionKey(selection)}>
        {selectedCue ? <SubtitleInspector key={`${selectedCue.id}:${revision.sequence}`} cue={selectedCue} busy={Boolean(busy)} onSave={(changes) => void runCommand({ type: "UpdateSubtitleCue", cueId: selectedCue.id, changes })} onDelete={() => void runCommand({ type: "RemoveSubtitleCue", cueId: selectedCue.id })} /> : selectedTransition ? <TransitionInspector key={`${selectedTransition.id}:${revision.sequence}`} transition={selectedTransition} busy={Boolean(busy)} timeScale={timeScale} onSave={(changes) => void runCommand({ type: "SetTransition", transitionId: selectedTransition.id, ...selectedTransition, ...changes })} onDelete={() => void runCommand({ type: "RemoveTransition", transitionId: selectedTransition.id })} /> : selectedEffect ? <EffectInspector effect={selectedEffect} busy={Boolean(busy)} timeScale={timeScale} onDelete={() => void runCommand({ type: "RemoveEffect", effectId: selectedEffect.id })} /> : selectedClip ? <ClipInspector key={`${selectedClip.clip.id}:${revision.sequence}`} clip={selectedClip.clip} track={selectedClip.track} media={catalogById.get(selectedClip.clip.mediaId)} serverMedia={serverMediaById.get(selectedClip.clip.mediaId)} timeScale={timeScale} playheadTicks={currentPlayhead} busy={Boolean(busy)} onAddEffect={addEffect} onSaveAudio={(changes) => void runCommand({ type: "SetAudioClipTreatment", clipId: selectedClip.clip.id, ...changes })} onMoveLeft={() => moveSelected(-1)} onMoveRight={() => moveSelected(1)} onTrimStart={() => trimSelected("start")} onTrimEnd={() => trimSelected("end")} onDelete={deleteSelected} /> : <EmptyInspector onAddSubtitle={addSubtitle} disabled={!hasRenderableVideo} />}
        </div>
      </aside>

      <div className="manual-editor-timeline-column">
        <TimelineToolbar selectedClip={selectedClip?.clip || null} selectedTrack={selectedClip?.track || null} selectedCue={selectedCue} selectedTransition={selectedTransition} selectedEffect={selectedEffect} playheadTicks={currentPlayhead} durationTicks={durationTicks} timeScale={timeScale} zoom={pxPerSecond} onZoomChange={changeTimelineZoom} busy={Boolean(busy)} exporting={busy === "render"} canRender={hasRenderableVideo} onUndo={() => void runCommand({ type: "Undo" })} onRedo={() => void runCommand({ type: "Redo" })} onRender={() => void submitRender()} onSplit={splitSelected} onTrimStart={() => trimSelected("start")} onTrimEnd={() => trimSelected("end")} onMoveLeft={() => moveSelected(-1)} onMoveRight={() => moveSelected(1)} onDelete={deleteSelected} />
        <div className="manual-edit-status" data-failed={editFeedback?.failed || undefined} role="status" aria-live="polite">
          {busy ? <><LoaderCircle aria-hidden="true" className="size-3 animate-spin motion-reduce:animate-none" />{busy === "add-media" || busy === "addclip" ? "正在加入时间线…" : busy === "delete" ? "正在删除片段…" : busy === "render" ? "正在提交导出…" : "正在提交编辑…"}</>
            : editFeedback ? <>{editFeedback.failed ? <AlertTriangle aria-hidden="true" className="size-3.5" /> : <CheckCircle2 aria-hidden="true" className="size-3.5" />}<span title={editFeedback.message}>{editFeedback.message}</span></>
              : <span>时间线</span>}
        </div>
        <section className="manual-timeline-panel" data-testid="manual-timeline-surface">
          <motion.div layoutScroll ref={timelineScrollRef} className="manual-timeline-scroll moyag-scroll" tabIndex={0} aria-label="滚动时间线">
            <div
              ref={timelineContentRef}
              className="manual-timeline-content relative min-w-full"
              data-scrubbing={isScrubbing || undefined}
              style={{ width: `${TRACK_LABEL_WIDTH_PX + durationSeconds * pxPerSecond + 24}px` }}
              onPointerDown={beginPlayheadDrag}
              onPointerMove={movePlayheadDrag}
              onPointerUp={endPlayheadDrag}
              onPointerCancel={endPlayheadDrag}
              onLostPointerCapture={endPlayheadDrag}
            >
              <TimelineRuler durationTicks={durationTicks} timeScale={timeScale} pxPerSecond={pxPerSecond}>
                <div className="manual-playhead-grip" style={{ left: playheadX }}>
                  <span
                    data-playhead-handle
                    className="manual-playhead-handle"
                    role="slider"
                    tabIndex={0}
                    aria-label="播放头"
                    aria-valuemin={0}
                    aria-valuemax={seconds(durationTicks, timeScale)}
                    aria-valuenow={seconds(currentPlayhead, timeScale)}
                    aria-valuetext={formatTime(currentPlayhead, timeScale)}
                    onKeyDown={(event) => {
                      const step = Math.round(timeScale * timeline.outputFps.denominator / timeline.outputFps.numerator);
                      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                      event.preventDefault();
                      const next = event.key === "Home" ? 0 : event.key === "End" ? durationTicks
                        : currentPlayhead + (event.key === "ArrowLeft" ? -step : step);
                      seekPlayhead(next, false);
                      revealTimelinePosition(Math.max(0, Math.min(next, durationTicks)));
                    }}
                  />
                  {isScrubbing ? <output className="manual-playhead-readout">{formatTime(currentPlayhead, timeScale)}</output> : null}
                </div>
              </TimelineRuler>
              <div className="relative" key={projectId}>
                {timeline.tracks.filter((track) => track.kind === "video" || track.kind === "audio").map((track) => <TimelineTrackRow key={track.id} track={track} catalog={catalogById} serverMediaById={serverMediaById} filmstrips={filmstrips} timeScale={timeScale} pxPerSecond={pxPerSecond} revisionId={revision.id} selection={selection} onSelectClip={selectClip} />)}
                <SubtitleTrackRow cues={timeline.subtitleCues || []} track={timeline.tracks.find((track) => track.kind === "caption")} timeScale={timeScale} pxPerSecond={pxPerSecond} revisionId={revision.id} selection={selection} onSelectCue={(cue) => selectTimelineItem({ cueId: cue.id }, cue.timelineStartTicks)} />
                <TransitionTrackRow transitions={timeline.transitions || []} timeline={timeline} timeScale={timeScale} pxPerSecond={pxPerSecond} revisionId={revision.id} selection={selection} onSelect={(transition) => selectTimelineItem({ transitionId: transition.id }, transitionBoundary(transition, timeline))} />
                <EffectTrackRow effects={timeline.effects || []} timeline={timeline} timeScale={timeScale} pxPerSecond={pxPerSecond} revisionId={revision.id} selection={selection} onSelect={(effect) => { const clip = timeline.tracks.flatMap((track) => track.clips).find((item) => item.id === effect.clipId); selectTimelineItem({ effectId: effect.id }, clip?.timelineStartTicks || 0); }} />
              </div>
              {editFeedback?.boundary !== undefined ? <div key={revision.id} aria-hidden="true" className="manual-edit-boundary" style={{ left: TRACK_LABEL_WIDTH_PX + seconds(editFeedback.boundary, timeScale) * pxPerSecond }} /> : null}
              <div className="manual-playhead-line pointer-events-none absolute inset-y-0 z-30 w-px" style={{ left: playheadX }} />
            </div>
          </motion.div>
        </section>
        {renderJob ? <RenderStatus job={renderJob} outputPlaybackUrl={outputPlaybackUrl} outputReady={outputReady} outputFailed={outputFailed || Boolean(outputPlayback.error)} onReady={() => setOutputReady(true)} onError={() => { setOutputFailed(true); setOutputReady(false); }} onRetry={() => void submitRender()} /> : null}
      </div>
    </div>
    <AlertDialog open={deleteMediaTarget !== null} onOpenChange={(open) => { if (!open && busy !== "delete-media") setDeleteMediaTarget(null); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>永久删除「{deleteMediaTarget?.title || "项目素材"}」？</AlertDialogTitle>
          <AlertDialogDescription>删除后不可恢复，只删除当前项目中的这份素材及文件。源视频和其他项目里的独立副本不受影响。</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy === "delete-media"}>取消</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy === "delete-media"}
            onClick={(event) => { event.preventDefault(); void deleteProjectMedia(); }}
          >
            {busy === "delete-media" ? "正在删除" : "永久删除"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>;
}

/** 剪映式标尺：主刻度间隔随缩放自适应（像素密度驱动），次刻度为主刻度的 1/5，标签用 mm:ss。 */
function rulerIntervals(pxPerSecond: number): { major: number; minor: number } {
  if (pxPerSecond >= 100) return { major: 1, minor: 0.2 };
  if (pxPerSecond >= 50) return { major: 2, minor: 0.5 };
  if (pxPerSecond >= 25) return { major: 5, minor: 1 };
  return { major: 10, minor: 2 };
}

function rulerTimecode(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const secs = totalSeconds - minutes * 60;
  return `${String(minutes).padStart(2, "0")}:${secs < 10 ? "0" : ""}${secs % 1 === 0 ? secs : secs.toFixed(1)}`;
}

function TimelineRuler({ durationTicks, timeScale, pxPerSecond, children }: { durationTicks: number; timeScale: number; pxPerSecond: number; children: ReactNode }) {
  const duration = Math.max(1, seconds(durationTicks, timeScale));
  const { major, minor } = rulerIntervals(pxPerSecond);
  const minorMarks: number[] = [];
  for (let value = 0; value <= duration + 1e-6; value += minor) minorMarks.push(Number(value.toFixed(2)));
  const majorMarks: number[] = [];
  for (let value = 0; value <= duration + 1e-6; value += major) majorMarks.push(Number(value.toFixed(2)));
  const majorSet = new Set(majorMarks);
  return <div className="manual-timeline-ruler grid h-8 grid-cols-[108px_minmax(0,1fr)] border-b border-border/60 bg-muted/20"><div className="manual-ruler-gutter flex items-center border-r border-border/50 px-2 text-[9px] uppercase tracking-[0.12em] text-muted-foreground">time</div><div className="manual-ruler-track relative min-w-0">{minorMarks.filter((mark) => !majorSet.has(mark)).map((mark) => <span key={`m-${mark}`} className="manual-ruler-minor-mark absolute bottom-0 h-2 border-l border-border/40" style={{ left: `${mark * pxPerSecond}px` }} />)}{majorMarks.map((mark) => <span key={mark} className="manual-ruler-mark absolute bottom-0 h-3.5 border-l border-border/70 text-[9px] text-muted-foreground" style={{ left: `${mark * pxPerSecond}px` }}><span className="manual-ruler-mark-label absolute bottom-3 left-0.5 font-mono">{rulerTimecode(mark)}</span></span>)}</div>{children}</div>;
}

function TimelineItemMotion({ revisionId, ...props }: HTMLMotionProps<"button"> & { revisionId: string }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return <motion.button
    {...props}
    type="button"
    data-timeline-item
    data-timeline-exiting={!present || undefined}
    aria-hidden={!present || undefined}
    disabled={!present || props.disabled}
    layout={reduced ? false : "position"}
    layoutDependency={revisionId}
    initial={reduced ? false : { opacity: 0, y: 4, scaleX: 0.96 }}
    animate={{ opacity: 1, y: 0, scaleX: 1 }}
    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4, scaleX: 0.95, transition: { duration: 0.14, ease: "easeIn" } }}
    transition={reduced ? { duration: 0 } : {
      duration: 0.24,
      ease: [0.22, 1, 0.36, 1],
      layout: { duration: 0.23, delay: 0.055, ease: [0.22, 1, 0.36, 1] },
    }}
  />;
}

function TimelineTrackRow({ track, catalog, serverMediaById, filmstrips, timeScale, pxPerSecond, revisionId, selection, onSelectClip }: { track: TimelineTrack; catalog: Map<string, TimelineSourceMedia>; serverMediaById: Map<string, SourceMedia>; filmstrips: Record<string, FilmstripState>; timeScale: number; pxPerSecond: number; revisionId: string; selection: Selection; onSelectClip: (clip: TimelineClip, playheadAt?: number) => void }) {
  return <div data-track-kind={track.kind} className="manual-track-row grid min-h-[76px] grid-cols-[108px_minmax(0,1fr)] border-b border-border/50"><div className="manual-track-label flex items-start gap-1.5 border-r border-border/50 px-2 py-3 text-[10px] text-muted-foreground"><TrackKindIcon kind={track.kind} /><span className="truncate">{track.name}</span></div><div className="manual-track-content relative min-w-0 px-1 py-2"><AnimatePresence initial={false}>{track.clips.map((clip) => <TimelineClipBlock key={clip.id} revisionId={revisionId} clip={clip} track={track} source={catalog.get(clip.mediaId)} serverMedia={serverMediaById.get(clip.mediaId)} filmstrip={filmstrips[clip.mediaId]} timeScale={timeScale} pxPerSecond={pxPerSecond} selected={selection.clipId === clip.id} onSelect={onSelectClip} />)}</AnimatePresence>{!track.clips.length ? <span className="px-2 text-[10px] text-muted-foreground">{track.kind === "audio" ? "音频片段会跟随关联视频同步拆分" : "空轨道"}</span> : null}</div></div>;
}

function TimelineClipBlock({ clip, track, source, serverMedia, filmstrip, timeScale, pxPerSecond, revisionId, selected, onSelect }: { clip: TimelineClip; track: TimelineTrack; source: TimelineSourceMedia | undefined; serverMedia: SourceMedia | undefined; filmstrip: FilmstripState | undefined; timeScale: number; pxPerSecond: number; revisionId: string; selected: boolean; onSelect: (clip: TimelineClip, playheadAt?: number) => void }) {
  const left = (clip.timelineStartTicks / timeScale) * pxPerSecond;
  const width = Math.max((clip.timelineDurationTicks / timeScale) * pxPerSecond, 36);
  const style: CSSProperties = { left: `${left}px`, width: `${width}px` };
  return <TimelineItemMotion revisionId={revisionId} data-testid={`timeline-clip-${clip.id}`} aria-pressed={selected} title={track.kind === "video" ? "点击帧带定位到对应画面" : undefined} onClick={(event) => {
    event.stopPropagation();
    if (track.kind !== "video" || event.detail === 0) return onSelect(clip);
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)));
    const requested = clip.timelineStartTicks + Math.round(clip.timelineDurationTicks * ratio);
    onSelect(clip, snapTimelineTickToVideoFrame(clip, source, requested));
  }} style={style} className={cn("manual-clip-block absolute top-1 h-14 min-w-9 overflow-hidden rounded-sm border text-left shadow-sm transition-[border-color,box-shadow]", selected && "z-20 manual-clip-selected", track.kind === "video" ? "manual-video-clip bg-slate-900" : "manual-audio-clip bg-emerald-700/80")}>
    {track.kind === "video" ? <FilmstripPreview source={source} serverMedia={serverMedia} filmstrip={filmstrip} clip={clip} timeScale={timeScale} /> : <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.09)_0,rgba(255,255,255,0.09)_2px,transparent_2px,transparent_7px)]" />}
    {track.kind !== "video" ? <><span className="absolute inset-0 bg-black/25" /><span className="relative z-10 block truncate px-1.5 pt-1 text-[10px] font-medium text-white">音频片段</span><span className="relative z-10 block truncate px-1.5 text-[9px] text-white/75">{seconds(clip.timelineDurationTicks, timeScale).toFixed(1)}s · {clip.linkedToClipId ? "已关联" : "全局"}</span></> : null}
  </TimelineItemMotion>;
}

function FilmstripPreview({ source, serverMedia, filmstrip, clip, timeScale }: { source: TimelineSourceMedia | undefined; serverMedia: SourceMedia | undefined; filmstrip: FilmstripState | undefined; clip: TimelineClip; timeScale: number }) {
  const sourceStart = sourcePtsToSeconds(clip.sourceInPts, source);
  const sourceEnd = sourcePtsToSeconds(clip.sourceOutPts, source);
  const sourceDuration = Math.max(0.1, sourceEnd - sourceStart);
  if (filmstrip?.loading) return <div className="absolute inset-0 grid place-items-center bg-slate-800 text-[9px] text-slate-300"><LoaderCircle className="size-3 animate-spin" />加载帧</div>;
  if (filmstrip?.value?.status === "ready") {
    const ready = filmstrip.value;
    const frames = ready.frames.filter((frame) => frame.timeSeconds >= sourceStart - ready.sampleIntervalSeconds / 2 && frame.timeSeconds <= sourceEnd + ready.sampleIntervalSeconds / 2);
    return <div className="manual-video-filmstrip absolute inset-0 flex overflow-hidden">{(frames.length ? frames : ready.frames.slice(0, 1)).map((frame) => <img key={frame.index} src={frame.url} alt="" loading="lazy" draggable={false} className="h-full min-w-0 flex-1 object-cover" />)}</div>;
  }
  const url = sourceUrl(source || ({ id: "", kind: "video" } as TimelineSourceMedia), serverMedia);
  return url ? <LocalVideoFrames url={url} sourceStart={sourceStart} sourceDuration={sourceDuration} /> : <div className="absolute inset-0 grid place-items-center bg-slate-800 text-[9px] text-slate-300">预览不可用</div>;
}

function LocalVideoFrames({ url, sourceStart, sourceDuration }: { url: string; sourceStart: number; sourceDuration: number }) {
  const playback = useSourceMediaPlayback(url);
  // 这是没有后端缩略图缓存时的降级路径：足够密集以校验剪辑，但绝不并行解码整段视频的全部帧。
  const count = Math.max(4, Math.min(LOCAL_FILMSTRIP_MAX_FRAMES, Math.ceil(sourceDuration / FILMSTRIP_MIN_INTERVAL_SECONDS)));
  const frameTimes = Array.from({ length: count }, (_, index) => (
    Math.min(sourceDuration - 0.02, Math.max(0, ((index + 0.5) / count) * sourceDuration)) + sourceStart
  ));
  if (!playback.url) return <div className="absolute inset-0 grid place-items-center bg-slate-800 text-[9px] text-slate-300">{playback.error || "加载帧"}</div>;
  return <div className="manual-video-filmstrip absolute inset-0 flex overflow-hidden">{frameTimes.map((time, index) => <VideoFrame key={`${time}-${index}`} playbackUrl={playback.url!} time={time} onError={playback.retry} />)}</div>;
}

function VideoFrame({ playbackUrl, time, onError }: { playbackUrl: string; time: number; onError: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  return <video ref={ref} src={playbackUrl} muted preload="metadata" className="h-full min-w-0 flex-1 object-cover" onLoadedMetadata={() => { if (ref.current) ref.current.currentTime = time; }} onError={onError} />;
}

function SubtitleTrackRow({ cues, track, timeScale, pxPerSecond, revisionId, selection, onSelectCue }: { cues: readonly TimelineSubtitleCue[]; track: TimelineTrack | undefined; timeScale: number; pxPerSecond: number; revisionId: string; selection: Selection; onSelectCue: (cue: TimelineSubtitleCue) => void }) {
  return <div className="manual-track-row manual-subtitle-row grid min-h-[66px] grid-cols-[108px_minmax(0,1fr)] border-b border-border/50"><div className="manual-track-label flex items-start gap-1.5 border-r border-border/50 px-2 py-3 text-[10px] text-muted-foreground"><Captions className="size-3" /><span className="truncate">{track?.name || "字幕"}</span></div><div className="manual-track-content relative min-w-0 px-1 py-2"><AnimatePresence initial={false}>{cues.map((cue) => <TimelineItemMotion revisionId={revisionId} key={cue.id} aria-pressed={selection.cueId === cue.id} onClick={(event) => { event.stopPropagation(); onSelectCue(cue); }} style={{ left: `${(cue.timelineStartTicks / timeScale) * pxPerSecond}px`, width: `${Math.max((cue.timelineDurationTicks / timeScale) * pxPerSecond, 48)}px` }} className={cn("manual-subtitle-clip absolute top-2 h-10 min-w-12 overflow-hidden rounded-sm border px-1.5 py-1 text-left text-[10px] text-white", selection.cueId === cue.id && "z-20 manual-clip-selected")}><span className="block truncate font-medium">{cue.text}</span><span className="mt-0.5 block truncate text-[9px] text-white/70">{cue.templateId} · {seconds(cue.timelineDurationTicks, timeScale).toFixed(1)}s</span></TimelineItemMotion>)}</AnimatePresence>{!cues.length ? <span className="px-2 text-[10px] text-muted-foreground">字幕 cue 会独立保存，点击片段编辑</span> : null}</div></div>;
}

function TransitionTrackRow({ transitions, timeline, timeScale, pxPerSecond, revisionId, selection, onSelect }: { transitions: readonly TimelineTransition[]; timeline: TimelineDocument; timeScale: number; pxPerSecond: number; revisionId: string; selection: Selection; onSelect: (transition: TimelineTransition) => void }) {
  return <div className="manual-track-row manual-transition-row grid min-h-[52px] grid-cols-[108px_minmax(0,1fr)] border-b border-border/50"><div className="manual-track-label flex items-start gap-1.5 border-r border-border/50 px-2 py-3 text-[10px] text-muted-foreground"><Sparkles className="size-3" /><span>转场</span></div><div className="manual-track-content relative min-w-0 px-1 py-2"><AnimatePresence initial={false}>{transitions.map((transition) => { const boundary = transitionBoundary(transition, timeline); const label = transition.preset === "fade_white" ? "闪白" : transition.preset === "fade" ? "淡黑" : "硬切"; return <TimelineItemMotion revisionId={revisionId} key={transition.id} aria-pressed={selection.transitionId === transition.id} onClick={(event) => { event.stopPropagation(); onSelect(transition); }} style={{ left: `${(boundary / timeScale) * pxPerSecond}px` }} className={cn("manual-transition-clip absolute top-2 grid h-7 min-w-14 -translate-x-1/2 place-items-center rounded border px-1 text-[9px]", selection.transitionId === transition.id && "z-20 manual-clip-selected")}>{label} · {Math.round(transition.durationTicks / timeScale * 1000)}ms</TimelineItemMotion>; })}</AnimatePresence>{!transitions.length ? <span className="px-2 text-[10px] text-muted-foreground">自动转场会保留在相邻片段边界</span> : null}</div></div>;
}

function EffectTrackRow({ effects, timeline, timeScale, pxPerSecond, revisionId, selection, onSelect }: { effects: readonly TimelineEffect[]; timeline: TimelineDocument; timeScale: number; pxPerSecond: number; revisionId: string; selection: Selection; onSelect: (effect: TimelineEffect) => void }) {
  const clips = new Map(timeline.tracks.flatMap((track) => track.clips.map((clip) => [clip.id, clip] as const)));
  return <div className="manual-track-row manual-transition-row grid min-h-[52px] grid-cols-[108px_minmax(0,1fr)] border-b border-border/50"><div className="manual-track-label flex items-start gap-1.5 border-r border-border/50 px-2 py-3 text-[10px] text-muted-foreground"><Palette className="size-3" /><span>特效</span></div><div className="manual-track-content relative min-w-0 px-1 py-2"><AnimatePresence initial={false}>{effects.map((effect) => { const clip = clips.get(effect.clipId); if (!clip) return null; const width = effect.preset === "monochrome" ? clip.timelineDurationTicks : effect.durationTicks; const left = effect.preset === "fade_out" ? clip.timelineStartTicks + clip.timelineDurationTicks - width : clip.timelineStartTicks; return <TimelineItemMotion revisionId={revisionId} key={effect.id} aria-pressed={selection.effectId === effect.id} onClick={(event) => { event.stopPropagation(); onSelect(effect); }} style={{ left: `${(left / timeScale) * pxPerSecond}px`, width: `${Math.max((width / timeScale) * pxPerSecond, 48)}px` }} className={cn("manual-transition-clip absolute top-2 grid h-7 min-w-14 place-items-center rounded border px-1 text-[9px]", selection.effectId === effect.id && "z-20 manual-clip-selected")}>{effectPresetLabel(effect.preset)}{effect.durationTicks ? ` · ${seconds(effect.durationTicks, timeScale).toFixed(2)}s` : ""}</TimelineItemMotion>; })}</AnimatePresence>{!effects.length ? <span className="px-2 text-[10px] text-muted-foreground">选择视频片段后，可添加淡入、淡出或黑白特效</span> : null}</div></div>;
}

function transitionBoundary(transition: TimelineTransition, timeline?: TimelineDocument) {
  if (!timeline) return 0;
  const from = timeline.tracks.flatMap((track) => track.clips).find((clip) => clip.id === transition.fromClipId);
  return from ? clipEnd(from) : 0;
}

function TimelineToolbar({ selectedClip, selectedTrack, selectedCue, selectedTransition, selectedEffect, playheadTicks, durationTicks, timeScale, zoom, onZoomChange, busy, exporting, canRender, onUndo, onRedo, onRender, onSplit, onTrimStart, onTrimEnd, onMoveLeft, onMoveRight, onDelete }: { selectedClip: TimelineClip | null; selectedTrack: TimelineTrack | null; selectedCue: TimelineSubtitleCue | null; selectedTransition: TimelineTransition | null; selectedEffect: TimelineEffect | null; playheadTicks: number; durationTicks: number; timeScale: number; zoom: number; onZoomChange: (value: number) => void; busy: boolean; exporting: boolean; canRender: boolean; onUndo: () => void; onRedo: () => void; onRender: () => void; onSplit: () => void; onTrimStart: () => void; onTrimEnd: () => void; onMoveLeft: () => void; onMoveRight: () => void; onDelete: () => void }) {
  const inVideo = Boolean(selectedClip && selectedTrack?.kind === "video");
  const canSplit = Boolean(inVideo && selectedClip && playheadTicks > selectedClip.timelineStartTicks && playheadTicks < clipEnd(selectedClip));
  return <div className="manual-timeline-toolbar flex flex-wrap items-center gap-1.5">
    <MotionControlGroup className="manual-timeline-command-group" role="group" aria-label="编辑历史">
      <IconButton label="撤销" onClick={onUndo} disabled={busy}><Undo2 className="size-3.5" /></IconButton>
      <IconButton label="重做" onClick={onRedo} disabled={busy}><Redo2 className="size-3.5" /></IconButton>
    </MotionControlGroup>
    <span className="manual-toolbar-divider" aria-hidden="true" />
    <MotionControlGroup className="manual-timeline-command-group" role="group" aria-label="片段编辑">
      <IconButton label="在播放头分割视频" onClick={onSplit} disabled={busy || !canSplit}><Scissors className="size-3.5" /></IconButton>
      <IconButton label="裁剪左边界到播放头" onClick={onTrimStart} disabled={busy || !inVideo || !canSplit}><Crop className="size-3.5" /></IconButton>
      <IconButton label="裁剪右边界到播放头" onClick={onTrimEnd} disabled={busy || !inVideo || !canSplit}><Crop className="size-3.5 rotate-180" /></IconButton>
      <IconButton label="向左移动 1 秒" onClick={onMoveLeft} disabled={busy || !selectedClip || Boolean(selectedTrack?.locked)}><ArrowLeft className="size-3.5" /></IconButton>
      <IconButton label="向右移动 1 秒" onClick={onMoveRight} disabled={busy || !selectedClip || Boolean(selectedTrack?.locked)}><ArrowRight className="size-3.5" /></IconButton>
      <IconButton label={selectedCue ? "删除字幕" : selectedTransition ? "删除转场" : selectedEffect ? "删除特效" : "波纹删除片段"} onClick={onDelete} disabled={busy || (!selectedClip && !selectedCue && !selectedTransition && !selectedEffect)}><Trash2 className="size-3.5" /></IconButton>
    </MotionControlGroup>
    <span className="manual-toolbar-right">
      <Button size="sm" variant="ghost" className="manual-export-button" onClick={onRender} disabled={busy || !canRender} title={canRender ? "按当前时间线和输出画幅导出 MP4" : "请先把视频素材加入时间线"}>{exporting ? <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" /> : <Download className="size-3.5" />}{exporting ? "正在提交导出…" : "导出手动成片"}</Button>
      <span className="manual-toolbar-timecode">{formatTime(playheadTicks, timeScale)}<em>/</em>{formatTime(durationTicks, timeScale)}</span>
      <button type="button" className="manual-zoom-button" aria-label="缩小时间线" title="缩小时间线" onClick={() => onZoomChange(Math.max(MIN_TIMELINE_PX_PER_SECOND, Math.round(zoom / 1.25)))}><ZoomOut className="size-3.5 text-muted-foreground" /></button>
      <input aria-label="时间轴缩放（每秒像素）" type="range" min={MIN_TIMELINE_PX_PER_SECOND} max={MAX_TIMELINE_PX_PER_SECOND} step={2} value={zoom} onChange={(event) => onZoomChange(Number(event.target.value))} className="manual-zoom-slider" />
      <button type="button" className="manual-zoom-button" aria-label="放大时间线" title="放大时间线" onClick={() => onZoomChange(Math.min(MAX_TIMELINE_PX_PER_SECOND, Math.round(zoom * 1.25)))}><ZoomIn className="size-3.5 text-muted-foreground" /></button>
    </span>
  </div>;
}

const LIBRARY_TABS = [
  { value: "all", label: "全部", icon: Layers3 },
  { value: "video", label: "视频", icon: Film },
  { value: "audio", label: "音频", icon: AudioLines },
  { value: "auto", label: "成片", icon: Sparkles },
] as const;

function EditorToolButton({ active, icon, label, onClick }: { active: boolean; icon: ReactNode; label: string; onClick: () => void }) {
  return <button type="button" className="manual-tool-rail-button" aria-pressed={active} onClick={onClick}>{icon}<span>{label}</span></button>;
}

function CaptionToolPanel({ cues, busy, onAdd, onSelect }: { cues: readonly TimelineSubtitleCue[]; busy: boolean; onAdd: () => void; onSelect: (cue: TimelineSubtitleCue) => void }) {
  return <section className="manual-tool-content" data-testid="manual-caption-tool"><div className="manual-column-heading"><span>字幕</span><span className="manual-column-heading-meta">字幕轨</span></div><div className="manual-tool-content-body"><Button size="sm" variant="ghost" className="manual-tool-primary-action" onClick={onAdd} disabled={busy}><Plus className="size-3.5" />添加字幕</Button><p className="manual-tool-hint">选中时间线片段后添加，字幕会作为独立轨道保存。</p><div className="manual-tool-list">{cues.map((cue) => <button key={cue.id} type="button" className="manual-tool-list-item" onClick={() => onSelect(cue)}><span className="manual-tool-list-time">{formatTime(cue.timelineStartTicks, TIMELINE_TICKS_PER_SECOND)}</span><span className="line-clamp-2 text-left">{cue.text}</span></button>)}{!cues.length ? <p className="manual-tool-empty">还没有字幕。添加后可在时间线上选择并精修。</p> : null}</div></div></section>;
}

function AudioToolPanel({ track, catalog, serverMediaById, selectedClipId, onSelect }: { track: TimelineTrack | undefined; catalog: Map<string, TimelineSourceMedia>; serverMediaById: Map<string, SourceMedia>; selectedClipId: string | null; onSelect: (clip: TimelineClip) => void }) {
  const clips = track?.clips || [];
  return <section className="manual-tool-content" data-testid="manual-audio-tool"><div className="manual-column-heading"><span>音频</span><span className="manual-column-heading-meta">独立音轨</span></div><div className="manual-tool-content-body"><div className="manual-tool-audio-card"><AudioLines className="size-4" /><div><p>{track?.name || "音频轨"}</p><span>{clips.length ? `${clips.length} 个音频片段` : "尚未添加音频"}</span></div></div><p className="manual-tool-hint">从素材库的“音频”分类加入背景音乐或配音；选择片段后可调整音量、淡入和淡出。</p><div className="manual-tool-list">{clips.map((clip) => { const source = catalog.get(clip.mediaId); return <button key={clip.id} type="button" className={cn("manual-tool-list-item", selectedClipId === clip.id && "ring-1 ring-primary/50")} aria-pressed={selectedClipId === clip.id} onClick={() => onSelect(clip)}><span className="manual-tool-list-time">{formatTime(clip.timelineStartTicks, TIMELINE_TICKS_PER_SECOND)}</span><span className="min-w-0 text-left"><span className="block truncate">{source ? mediaTitle(source, serverMediaById.get(source.id)) : clip.mediaId}</span><span className="block text-[9px] text-muted-foreground">{(clip.gainDb ?? 0).toFixed(1)} dB · {seconds(clip.timelineDurationTicks, TIMELINE_TICKS_PER_SECOND).toFixed(1)}s</span></span></button>; })}{!clips.length ? <p className="manual-tool-empty">还没有独立音频。去素材库选择音频并点击“＋”。</p> : null}</div></div></section>;
}

function EffectToolPanel({ busy, hasSelectedVideo, onAddEffect }: { busy: boolean; hasSelectedVideo: boolean; onAddEffect: (preset: TimelineEffectPreset) => void }) {
  const presets = Object.entries(TIMELINE_EFFECT_PRESETS) as [TimelineEffectPreset, (typeof TIMELINE_EFFECT_PRESETS)[TimelineEffectPreset]][];
  return <section className="manual-tool-content" data-testid="manual-effect-tool"><div className="manual-column-heading"><span>特效</span><span className="manual-column-heading-meta">{presets.length} 个预设</span></div><div className="manual-tool-content-body"><p className="manual-tool-hint">先选中一个视频片段，再把效果应用到该片段。效果会保存到时间线，并在导出时编译为 FFmpeg 滤镜。</p><MotionControlGroup className="manual-effect-grid manual-preset-group" role="group" aria-label="特效预设">{presets.map(([preset, definition]) => <button type="button" key={preset} className="manual-effect-preset" disabled={busy || !hasSelectedVideo} onClick={() => onAddEffect(preset)}><span className="manual-effect-preset-label">{definition.label}</span><span className="manual-effect-preset-description">{definition.description}</span></button>)}</MotionControlGroup></div></section>;
}

function TransitionToolPanel({ transitions, busy, hasSelectedVideo, onAdd, onSelect }: { transitions: readonly TimelineTransition[]; busy: boolean; hasSelectedVideo: boolean; onAdd: (preset: TimelineTransitionPreset, durationSeconds: number) => void; onSelect: (transition: TimelineTransition) => void }) {
  const choices: readonly { preset: TimelineTransitionPreset; label: string; note: string; durationSeconds: number }[] = [
    { preset: "hard_cut", label: "硬切", note: "瞬间切换", durationSeconds: 0 },
    { preset: "fade", label: "淡黑", note: "经典过渡", durationSeconds: 0.4 },
    { preset: "fade", label: "柔和淡黑", note: "更长缓入缓出", durationSeconds: 0.7 },
    { preset: "fade_white", label: "闪白", note: "明亮节奏切换", durationSeconds: 0.28 },
  ];
  return <section className="manual-tool-content" data-testid="manual-transition-tool"><div className="manual-column-heading"><span>转场</span><span className="manual-column-heading-meta">{choices.length} 个预设</span></div><div className="manual-tool-content-body"><p className="manual-tool-hint">选中前一个视频片段，转场会添加到它与下一个片段之间。每个预设都会写入时间线并参与导出。</p><MotionControlGroup className="manual-transition-grid manual-preset-group" role="group" aria-label="转场预设">{choices.map((choice) => <button type="button" key={`${choice.preset}:${choice.label}`} className="manual-transition-preset" disabled={busy || !hasSelectedVideo} onClick={() => onAdd(choice.preset, choice.durationSeconds)}><span className="manual-transition-preset-label">{choice.label}</span><span className="manual-transition-preset-note">{choice.note}</span></button>)}</MotionControlGroup><div className="manual-tool-list">{transitions.map((transition) => <button type="button" key={transition.id} className="manual-tool-list-item" onClick={() => onSelect(transition)}><span className="manual-tool-list-time">{transition.preset === "fade_white" ? "闪白" : transition.preset === "fade" ? "淡黑" : "硬切"}</span><span className="text-left">{(transition.durationTicks / TIMELINE_TICKS_PER_SECOND).toFixed(2)} 秒</span></button>)}{!transitions.length ? <p className="manual-tool-empty">还没有手动或自动转场。</p> : null}</div></div></section>;
}

function ProjectMediaLibrary({ projectId, items, serverMediaById, busy, deletingMediaId, uploadProgress, onUpload, onRetry, onAdd, onDelete }: { projectId: string; items: readonly ProjectMediaItem[]; serverMediaById: Map<string, SourceMedia>; busy: boolean; deletingMediaId: string | null; uploadProgress: number | null; onUpload: (files: readonly File[]) => void; onRetry: (item: ProjectMediaItem) => void; onAdd: (item: ProjectMediaItem) => void; onDelete: (item: ProjectMediaItem) => void }) {
  const [query, setQuery] = useState("");
  const filtered = items.filter((item) => !query.trim() || item.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const coverTargets = items.flatMap((item) => {
    const sourceCover = item.sourceMediaId ? serverMediaById.get(item.sourceMediaId)?.thumbnailUrl : undefined;
    const metadata = item.metadata as Record<string, unknown>;
    const metadataCover = (item.kind === "image" ? [metadata.thumbnailUrl, metadata.previewUrl] : [metadata.thumbnailUrl, metadata.posterUrl]).find((value): value is string => typeof value === "string" && value.length > 0);
    const coverUrl = item.kind === "video" ? sourceCover || metadataCover : metadataCover;
    return coverUrl ? [{ id: item.id, url: coverUrl }] : [];
  });
  const coverScopeKey = coverTargets.map((target) => `${target.id}:${target.url}`).join("|");
  const [coverState, setCoverState] = useState<{ scopeKey: string; urls: Record<string, string> }>({ scopeKey: "", urls: {} });
  useEffect(() => {
    let disposed = false;
    const objectUrls = new Set<string>();
    if (!coverTargets.length) {
      setCoverState({ scopeKey: coverScopeKey, urls: {} });
      return () => { disposed = true; };
    }
    void runBoundedTasks(coverTargets, 4, async ({ id, url }) => {
      try {
        const objectUrl = await createAuthenticatedCoverUrl(url);
        if (disposed) { URL.revokeObjectURL(objectUrl); return null; }
        objectUrls.add(objectUrl);
        return { id, objectUrl };
      } catch {
        return null;
      }
    }).then((results) => {
      if (disposed) return;
      const urls: Record<string, string> = {};
      results.forEach((result) => { if (result.status === "fulfilled" && result.value) urls[result.value.id] = result.value.objectUrl; });
      setCoverState({ scopeKey: coverScopeKey, urls });
    });
    return () => { disposed = true; objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl)); };
  }, [coverScopeKey, serverMediaById, items]);
  const coverUrls = coverState.scopeKey === coverScopeKey ? coverState.urls : {};
  const kindLabel = (item: ProjectMediaItem) => item.kind === "render_output" ? "MP4 成片" : item.kind === "image" ? "生成图片" : item.kind === "audio" ? "音频" : "视频";
  const originLabel = (item: ProjectMediaItem) => item.origin === "auto_cut" ? "自动剪辑" : item.origin === "manual_render" ? "手动导出" : item.origin === "video_generation" ? "生成视频" : item.origin === "image_generation" ? "生成图片" : "导入素材";
  return <section className="manual-library-panel border border-border/70 bg-card/70 p-3" data-testid="project-media-library">
    <label className={cn("manual-upload-action mt-2 flex min-h-9 items-center justify-center gap-1.5 rounded-md border border-dashed border-border px-2 text-[10px] font-medium", busy ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-foreground/40 hover:bg-muted/30")}><Upload className="size-3.5" />{uploadProgress === null ? "上传视频或音频" : `上传中 ${uploadProgress}%`}<input className="sr-only" type="file" accept="video/*,audio/*" multiple disabled={busy} onChange={(event) => { const files = Array.from(event.target.files || []); if (files.length) onUpload(files); event.target.value = ""; }} /></label>
    <Input aria-label="搜索项目素材" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索素材名称…" className="mt-2 h-8 text-[10px]" />
    <div className="manual-library-body manual-library-body-flat">
      <div className="manual-library-list space-y-1.5">{filtered.map((item) => {
        const canAdd = (item.kind === "video" || item.kind === "render_output" || item.kind === "audio") && (Boolean(item.sourceMediaId) || item.kind === "render_output") && item.readiness === "ready" && item.capabilities.includes("timeline");
        const waiting = item.readiness === "pending" || item.readiness === "blocked";
        const readinessLabel = item.readiness !== "ready" ? item.readiness === "failed" ? "准备失败" : waiting ? "正在准备可编辑媒体" : "已归档" : canAdd ? `可入${item.kind === "audio" ? "音频" : "视频"}时间线` : item.kind === "image" ? "视觉参考素材（暂不可上轨）" : "暂不支持该轨道类型";
        const metadata = item.metadata as Record<string, unknown>;
        const fallbackCoverUrl = item.kind === "image" || item.kind === "render_output"
          ? [metadata.thumbnailUrl, metadata.posterUrl, item.kind === "image" ? metadata.previewUrl : undefined].find((value): value is string => typeof value === "string" && value.length > 0)
          : undefined;
        const coverUrl = coverUrls[item.id] || fallbackCoverUrl;
        const deleting = deletingMediaId === item.id;
        const canDelete = item.kind === "video" || item.kind === "render_output";
        return <article key={item.id} className="manual-library-item relative flex min-h-16 items-center gap-2 border border-border/50 bg-muted/20 p-1.5 pr-11">
          <ProjectMediaThumb projectId={projectId} item={item} sourceMedia={item.sourceMediaId ? serverMediaById.get(item.sourceMediaId) : undefined} coverUrl={coverUrl} />
          <div className="manual-library-copy min-w-0 flex-1"><p className="truncate text-[11px] font-medium">{item.title}</p><p className="truncate text-[10px] text-muted-foreground">{originLabel(item)} · {kindLabel(item)}</p><p className={cn("truncate text-[9px]", item.readiness === "ready" ? "text-emerald-700 dark:text-emerald-300" : item.readiness === "failed" ? "text-destructive" : "text-muted-foreground")}>{readinessLabel}</p></div>
          {canDelete ? <button type="button" aria-label={`永久删除 ${item.title}`} title="永久删除" disabled={busy} onClick={() => onDelete(item)} className="manual-library-delete absolute right-1.5 top-1.5 z-10 grid size-6 place-items-center rounded border border-border/60 bg-background/80 text-muted-foreground transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-35">{deleting ? <LoaderCircle className="size-3 animate-spin" /> : <Trash2 className="size-3" />}</button> : null}
          <div className="absolute bottom-1.5 right-1.5 z-10">{item.readiness === "failed" && item.sourceMediaId ? <IconButton label={`重新准备 ${item.title}`} disabled={busy} onClick={() => onRetry(item)}><RefreshCw className="size-3.5" /></IconButton> : <IconButton label={`将 ${item.title} 加入时间线`} disabled={busy || !canAdd} onClick={() => onAdd(item)}><Plus className="size-3.5" /></IconButton>}</div>
        </article>;
      })}{!filtered.length ? <p className="px-1 py-4 text-center text-[10px] text-muted-foreground">{query.trim() ? "没有匹配的素材" : "还没有上传视频或音频"}</p> : null}</div>
    </div>
    <p className="manual-library-note mt-2 text-[10px] leading-4 text-muted-foreground">删除只清理当前项目中的这份素材；源视频和其他项目的独立副本不会受影响。</p>
  </section>;
}

function ProjectMediaThumb({ projectId, item, sourceMedia, coverUrl }: { projectId: string; item: ProjectMediaItem; sourceMedia: SourceMedia | undefined; coverUrl: string | undefined }) {
  // Source videos can fall back to their authenticated preview URL. Render
  // outputs are already project artifacts, but their media record may not yet
  // carry a poster; do not mislabel that missing optional poster as a missing
  // file.
  const renderJobId = item.kind === "render_output" && typeof (item.metadata as Record<string, unknown>).renderJobId === "string"
    ? String((item.metadata as Record<string, unknown>).renderJobId)
    : null;
  const renderPlayback = useRenderOutputPlayback(projectId, renderJobId, Boolean(renderJobId && !coverUrl));
  const canReadFirstFrame = item.kind === "video";
  const playback = useSourceMediaPlayback(canReadFirstFrame && !coverUrl ? sourceMedia?.previewUrl || null : null);
  const resolvedPlayback = renderJobId ? renderPlayback : playback;
  const missingPreview = (canReadFirstFrame || Boolean(renderJobId)) && !coverUrl && !resolvedPlayback.loading && !resolvedPlayback.url;
  const outputWithoutPoster = item.kind === "render_output" && !coverUrl && !renderJobId;
  return <div className="manual-library-thumb grid shrink-0 place-items-center overflow-hidden bg-black/80">
    {coverUrl ? <img src={coverUrl} alt={`${item.title} 缩略图`} className="h-full w-full object-cover" /> : resolvedPlayback.url ? <video muted playsInline preload="metadata" src={resolvedPlayback.url} className="h-full w-full object-cover" onLoadedMetadata={(event) => { event.currentTarget.currentTime = 0.01; }} /> : resolvedPlayback.loading ? <div className="manual-library-thumb-status"><LoaderCircle className="size-4 animate-spin" /><span>读取首帧</span></div> : missingPreview ? <div className="manual-library-thumb-status"><strong>暂无首帧</strong><small>预览不可用</small></div> : outputWithoutPoster ? <div className="manual-library-thumb-status"><strong>MP4 成片</strong><small>暂无封面</small></div> : item.kind === "image" ? <Palette className="size-4 text-violet-300" /> : item.kind === "audio" ? <AudioLines className="size-4 text-emerald-400" /> : <Film className="size-4 text-white/65" />}
  </div>;
}

function MediaLibrary({ sources, serverMediaById, onAdd }: { sources: readonly TimelineSourceMedia[]; serverMediaById: Map<string, SourceMedia>; onAdd: (source: TimelineSourceMedia) => void }) {
  const [tab, setTab] = useState<(typeof LIBRARY_TABS)[number]["value"]>("all");
  const coverScopeKey = sources
    .map((source) => `${source.id}:${serverMediaById.get(source.id)?.thumbnailUrl || ""}`)
    .join("|");
  const [authenticatedCoverState, setAuthenticatedCoverState] = useState<{
    scopeKey: string;
    urls: Record<string, string>;
  }>(() => ({ scopeKey: coverScopeKey, urls: {} }));
  const authenticatedCoverUrls = authenticatedCoverState.scopeKey === coverScopeKey
    ? authenticatedCoverState.urls
    : {};
  useEffect(() => {
    let disposed = false;
    const objectUrls = new Set<string>();
    const loadCover = async (source: TimelineSourceMedia) => {
      const thumbnailUrl = serverMediaById.get(source.id)?.thumbnailUrl;
      if (source.kind !== "video" || !thumbnailUrl) return;
      try {
        const objectUrl = await createAuthenticatedCoverUrl(thumbnailUrl);
        if (disposed) return URL.revokeObjectURL(objectUrl);
        objectUrls.add(objectUrl);
        setAuthenticatedCoverState((current) => ({
          scopeKey: coverScopeKey,
          urls: {
            ...(current.scopeKey === coverScopeKey ? current.urls : {}),
            [source.id]: objectUrl,
          },
        }));
      } catch {
        // Keep the media usable even when its optional cover cannot be loaded.
      }
    };
    void runBoundedTasks(sources, 4, loadCover);
    return () => {
      disposed = true;
      objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
    };
  }, [coverScopeKey, serverMediaById, sources]);
  const filtered = sources.filter((source) => {
    if (tab === "all") return true;
    if (tab === "auto") return Boolean(source.isAutomatic);
    if (tab === "video") return source.kind === "video" && !source.isAutomatic;
    return source.kind === "audio";
  });
  return <section className="manual-library-panel border border-border/70 bg-card/70 p-3" data-testid="manual-media-library"><div className="manual-library-header flex items-center justify-between gap-2"><div className="flex items-center gap-1.5 text-xs font-semibold"><Film className="size-3.5" />素材库</div><span className="text-[10px] text-muted-foreground">{filtered.length} / {sources.length} 个来源</span></div><div className="manual-library-body"><div className="manual-library-rail" role="tablist" aria-label="素材分类">{LIBRARY_TABS.map((item) => { const Icon = item.icon; return <button key={item.value} type="button" role="tab" aria-selected={tab === item.value} onClick={() => setTab(item.value)}><Icon className="size-4" /><span>{item.label}</span></button>; })}</div><div className="manual-library-list space-y-1.5">{filtered.map((source) => { const coverUrl = authenticatedCoverUrls[source.id]; return <div key={source.id} className="manual-library-item flex items-center gap-2 border border-border/50 bg-muted/20 p-1.5"><div className="manual-library-thumb grid size-10 shrink-0 place-items-center overflow-hidden bg-black/80">{source.kind === "video" ? coverUrl ? <img src={coverUrl} alt={`${mediaTitle(source, serverMediaById.get(source.id))} 封面`} className="h-full w-full object-cover" onError={() => { if (coverUrl.startsWith("blob:")) URL.revokeObjectURL(coverUrl); setAuthenticatedCoverState((current) => { if (current.scopeKey !== coverScopeKey || current.urls[source.id] !== coverUrl) return current; const urls = { ...current.urls }; delete urls[source.id]; return { scopeKey: coverScopeKey, urls }; }); }} /> : <Film className="size-4 text-white/55" /> : <AudioLines className="size-4 text-emerald-500" />}</div><div className="manual-library-copy min-w-0 flex-1"><p className="truncate text-[11px] font-medium">{mediaTitle(source, serverMediaById.get(source.id))}</p><p className="truncate text-[10px] text-muted-foreground">{source.isAutomatic ? "自动剪辑成片 / 工具来源" : "项目原始素材"}</p></div><IconButton label={`添加 ${mediaTitle(source, serverMediaById.get(source.id))}`} onClick={() => onAdd(source)}><Plus className="size-3.5" /></IconButton></div>; })}{!filtered.length ? <p className="px-1 py-4 text-center text-[10px] text-muted-foreground">该分类下暂无素材</p> : null}</div></div><p className="manual-library-note mt-2 text-[10px] leading-4 text-muted-foreground">自动成片作为独立素材保留；添加只创建新的非破坏性时间线片段。</p></section>;
}

function ClipInspector({ clip, track, media, serverMedia, timeScale, playheadTicks, busy, onAddEffect, onSaveAudio, onMoveLeft, onMoveRight, onTrimStart, onTrimEnd, onDelete }: { clip: TimelineClip; track: TimelineTrack; media: TimelineSourceMedia | undefined; serverMedia: SourceMedia | undefined; timeScale: number; playheadTicks: number; busy: boolean; onAddEffect: (preset: TimelineEffectPreset) => void; onSaveAudio: (changes: { gainDb: number; fadeInTicks: number; fadeOutTicks: number }) => void; onMoveLeft: () => void; onMoveRight: () => void; onTrimStart: () => void; onTrimEnd: () => void; onDelete: () => void }) {
  const [gainDb, setGainDb] = useState(String(clip.gainDb ?? 0));
  const [fadeInSeconds, setFadeInSeconds] = useState((seconds(clip.fadeInTicks ?? 0, timeScale)).toFixed(2));
  const [fadeOutSeconds, setFadeOutSeconds] = useState((seconds(clip.fadeOutTicks ?? 0, timeScale)).toFixed(2));
  const gain = Number(gainDb);
  const fadeIn = Number(fadeInSeconds);
  const fadeOut = Number(fadeOutSeconds);
  const clipSeconds = seconds(clip.timelineDurationTicks, timeScale);
  const audioValuesValid = Number.isFinite(gain) && gain >= -60 && gain <= 12
    && Number.isFinite(fadeIn) && fadeIn >= 0
    && Number.isFinite(fadeOut) && fadeOut >= 0
    && fadeIn + fadeOut <= clipSeconds;
  const saveAudio = () => {
    if (!audioValuesValid) return;
    onSaveAudio({ gainDb: gain, fadeInTicks: Math.round(fadeIn * timeScale), fadeOutTicks: Math.round(fadeOut * timeScale) });
  };
  const isAudio = track.kind === "audio";
  return <section className="manual-inspector-card manual-clip-inspector border border-border/70 bg-card/70 p-3" data-testid="clip-inspector"><div className="manual-inspector-title flex items-center gap-1.5 text-xs font-semibold">{isAudio ? <AudioLines className="size-3.5 text-emerald-600" /> : <Film className="size-3.5 text-sky-600" />}{isAudio ? "音频参数" : "镜头参数"}</div><ShotInspectorPreview clip={clip} media={media} serverMedia={serverMedia} timeScale={timeScale} /><div className="mt-3 space-y-2 text-[11px]"><Property label="素材" value={media ? mediaTitle(media, serverMedia) : clip.mediaId} /><Property label="时间线" value={`${formatTime(clip.timelineStartTicks, timeScale)} – ${formatTime(clipEnd(clip), timeScale)}`} /><Property label="源入点 / 出点" value={`${clip.sourceInPts ?? "—"} / ${clip.sourceOutPts ?? "—"} PTS`} /><Property label="持续时间" value={`${clipSeconds.toFixed(2)}s`} /><Property label="关联" value={clip.linkedToClipId ? `跟随 ${clip.linkedToClipId}` : "全局素材"} /></div>{track.kind === "video" ? <div className="mt-3"><p className="text-[10px] font-medium text-muted-foreground">快速特效</p><MotionControlGroup className="manual-inspector-action-group grid grid-cols-3" role="group" aria-label="快速特效"><Button size="sm" variant="ghost" disabled={busy} onClick={() => onAddEffect("fade_in")}>淡入</Button><Button size="sm" variant="ghost" disabled={busy} onClick={() => onAddEffect("fade_out")}>淡出</Button><Button size="sm" variant="ghost" disabled={busy} onClick={() => onAddEffect("monochrome")}>黑白</Button></MotionControlGroup></div> : null}{isAudio ? <div className="mt-3 border-t border-border/50 pt-3"><p className="text-[10px] font-medium text-muted-foreground">混音</p><label className="mt-2 block text-[10px] text-muted-foreground">音量增益（dB）<Input type="number" min={-60} max={12} step={0.5} value={gainDb} onChange={(event) => setGainDb(event.target.value)} aria-invalid={!Number.isFinite(gain) || gain < -60 || gain > 12} className="mt-1 h-8 text-xs" /></label><div className="mt-2 grid grid-cols-2 gap-2"><label className="text-[10px] text-muted-foreground">淡入（秒）<Input type="number" min={0} max={clipSeconds} step={0.05} value={fadeInSeconds} onChange={(event) => setFadeInSeconds(event.target.value)} className="mt-1 h-8 text-xs" /></label><label className="text-[10px] text-muted-foreground">淡出（秒）<Input type="number" min={0} max={clipSeconds} step={0.05} value={fadeOutSeconds} onChange={(event) => setFadeOutSeconds(event.target.value)} className="mt-1 h-8 text-xs" /></label></div>{!audioValuesValid ? <p className="mt-1 text-[10px] text-destructive">增益需在 -60–12 dB；淡入与淡出之和不能超过片段时长</p> : null}<Button size="sm" className="mt-2 w-full" onClick={saveAudio} disabled={busy || !audioValuesValid} title={!audioValuesValid ? "请先修正音频参数" : "保存音频参数"}><CheckCircle2 className="size-3.5" />保存音频参数</Button></div> : null}<div className="manual-inspector-editing"><p className="text-[10px] font-medium text-muted-foreground">片段操作</p><MotionControlGroup className="manual-inspector-action-group grid grid-cols-2" role="group" aria-label="片段操作"><Button size="sm" variant="ghost" onClick={onMoveLeft} disabled={busy || track.locked}><ArrowLeft className="size-3.5" />左移 1s</Button><Button size="sm" variant="ghost" onClick={onMoveRight} disabled={busy || track.locked}><ArrowRight className="size-3.5" />右移 1s</Button><Button size="sm" variant="ghost" onClick={onTrimStart} disabled={busy || track.kind !== "video" || playheadTicks <= clip.timelineStartTicks || playheadTicks >= clipEnd(clip)}>裁左边</Button><Button size="sm" variant="ghost" onClick={onTrimEnd} disabled={busy || track.kind !== "video" || playheadTicks <= clip.timelineStartTicks || playheadTicks >= clipEnd(clip)}>裁右边</Button></MotionControlGroup><Button size="sm" variant="ghost" className="manual-inspector-delete text-destructive" onClick={onDelete} disabled={busy}><Trash2 className="size-3.5" />波纹删除</Button></div></section>;
}

function ShotInspectorPreview({ clip, media, serverMedia, timeScale }: { clip: TimelineClip; media: TimelineSourceMedia | undefined; serverMedia: SourceMedia | undefined; timeScale: number }) {
  const playback = useSourceMediaPlayback(media?.kind === "audio" ? "" : sourceUrl(media || ({ id: "", kind: "video" } as TimelineSourceMedia), serverMedia));
  if (media?.kind === "audio") return <div className="manual-inspector-shot-preview"><div className="manual-inspector-shot-thumbnail"><AudioLines className="size-4 text-emerald-500" /></div><div className="min-w-0"><p className="truncate text-[11px] font-semibold">当前音频</p><span>{formatTime(clip.timelineStartTicks, timeScale)} · {seconds(clip.timelineDurationTicks, timeScale).toFixed(2)} 秒</span></div></div>;
  const frameTime = sourcePtsToSeconds(clip.sourceInPts, media);
  return <div className="manual-inspector-shot-preview"><div className="manual-inspector-shot-thumbnail">{playback.url ? <video muted preload="metadata" src={playback.url} onLoadedMetadata={(event) => { event.currentTarget.currentTime = frameTime; }} /> : <Film className="size-4" />}</div><div className="min-w-0"><p className="truncate text-[11px] font-semibold">当前镜头</p><span>{formatTime(clip.timelineStartTicks, timeScale)} · {seconds(clip.timelineDurationTicks, timeScale).toFixed(2)} 秒</span></div></div>;
}

function EffectInspector({ effect, busy, timeScale, onDelete }: { effect: TimelineEffect; busy: boolean; timeScale: number; onDelete: () => void }) {
  return <section className="manual-inspector-card border border-border/70 bg-card/70 p-3" data-testid="effect-inspector"><div className="manual-inspector-title flex items-center gap-1.5 text-xs font-semibold"><Palette className="size-3.5 text-primary" />特效属性</div><div className="mt-3 space-y-2 text-[11px]"><Property label="预设" value={effectPresetLabel(effect.preset)} /><Property label="目标片段" value={effect.clipId} /><Property label="时长" value={effect.durationTicks ? `${seconds(effect.durationTicks, timeScale).toFixed(2)}s` : "整段"} /><Property label="来源" value={effect.origin === "manual" ? "手动" : "自动"} /></div><Button size="sm" variant="outline" className="mt-3 w-full text-destructive" onClick={onDelete} disabled={busy}><Trash2 className="size-3.5" />移除特效</Button><p className="mt-2 text-[10px] leading-4 text-muted-foreground">预设会以结构化数据保存；渲染端只编译已注册的效果。</p></section>;
}

function SubtitleInspector({ cue, busy, onSave, onDelete }: { cue: TimelineSubtitleCue; busy: boolean; onSave: (changes: { text?: string; templateId?: string; styleOverrides?: SubtitleStyleOverrides }) => void; onDelete: () => void }) {
  const template = getSubtitleTemplate(cue.templateId) || getSubtitleTemplate(DEFAULT_SUBTITLE_TEMPLATE_ID)!;
  const [text, setText] = useState(cue.text);
  const [templateId, setTemplateId] = useState(cue.templateId);
  const [fontFamily, setFontFamily] = useState(String(cue.styleOverrides.fontFamily || template.defaultStyle.fontFamily));
  const [fontSize, setFontSize] = useState(Number(cue.styleOverrides.fontSize || template.defaultStyle.fontSize));
  const [textColor, setTextColor] = useState(String(cue.styleOverrides.textColor || template.defaultStyle.textColor));
  const [animation, setAnimation] = useState<SubtitleAnimation>((cue.styleOverrides.animation || template.defaultStyle.animation) as SubtitleAnimation);
  const trimmedText = text.trim();
  const fontSizeValid = Number.isFinite(fontSize) && fontSize >= 12 && fontSize <= 160;
  const canSave = Boolean(trimmedText) && fontSizeValid;
  const save = () => { if (canSave) onSave({ text: trimmedText, templateId, styleOverrides: { ...cue.styleOverrides, fontFamily, fontSize, textColor, animation } }); };
  return <section className="manual-inspector-card manual-subtitle-inspector border border-border/70 bg-card/70 p-3" data-testid="subtitle-inspector"><div className="manual-inspector-title flex items-center gap-1.5 text-xs font-semibold"><Captions className="size-3.5 text-primary" />字幕属性</div><label className="mt-3 block text-[10px] font-medium text-muted-foreground">文字<Textarea value={text} onChange={(event) => setText(event.target.value)} className="mt-1 min-h-20 text-xs" maxLength={500} aria-invalid={!trimmedText} /></label>{!trimmedText ? <p className="mt-1 text-[10px] text-destructive">字幕文字不能为空</p> : null}<label className="mt-2 block text-[10px] font-medium text-muted-foreground">模板<select value={templateId} onChange={(event) => { setTemplateId(event.target.value); const next = getSubtitleTemplate(event.target.value); if (next) { setFontFamily(next.defaultStyle.fontFamily); setFontSize(next.defaultStyle.fontSize); setTextColor(next.defaultStyle.textColor); setAnimation(next.defaultStyle.animation); } }} className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs">{["clean-impact-v1", "bold-hook-v1", "keyword-pop-v1"].map((id) => <option key={id} value={id}>{getSubtitleTemplate(id)?.name || id}</option>)}</select></label><label className="mt-2 block text-[10px] font-medium text-muted-foreground">字体<select value={fontFamily} onChange={(event) => setFontFamily(event.target.value)} className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs">{APPROVED_SUBTITLE_FONTS.map((font) => <option key={font} value={font}>{font}</option>)}</select></label><div className="mt-2 grid grid-cols-2 gap-2"><label className="text-[10px] font-medium text-muted-foreground">字号<Input type="number" min={12} max={160} value={Number.isFinite(fontSize) ? fontSize : ""} onChange={(event) => setFontSize(event.target.value === "" ? Number.NaN : Number(event.target.value))} aria-invalid={!fontSizeValid} className="mt-1 h-8 text-xs" /></label><label className="text-[10px] font-medium text-muted-foreground">颜色<div className="mt-1 flex h-8 items-center gap-1 rounded-md border border-input bg-background px-1"><input type="color" value={/^#[0-9A-Fa-f]{6}$/.test(textColor) ? textColor : "#ffffff"} onChange={(event) => setTextColor(event.target.value)} className="size-6 cursor-pointer border-0 bg-transparent p-0" /><span className="truncate text-[10px]">{textColor}</span></div></label></div>{!fontSizeValid ? <p className="mt-1 text-[10px] text-destructive">字号需在 12–160 之间</p> : null}<label className="mt-2 block text-[10px] font-medium text-muted-foreground">动画<select value={animation} onChange={(event) => setAnimation(event.target.value as SubtitleAnimation)} className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs">{["none", "fade-in", "pop", "slide-up", "keyword-pop"].map((item) => <option key={item} value={item}>{item}</option>)}</select></label><div className="mt-3 flex gap-1.5"><Button size="sm" onClick={save} disabled={busy || !canSave} title={!canSave ? "请先修正字幕文字和字号" : "保存字幕"}><CheckCircle2 className="size-3.5" />保存字幕</Button><Button size="sm" variant="outline" className="text-destructive" onClick={onDelete} disabled={busy}><Trash2 className="size-3.5" /></Button></div><p className="mt-2 text-[10px] leading-4 text-muted-foreground">修改会保存为独立字幕 cue，不会改变原始视频像素。</p></section>;
}

function TransitionInspector({ transition, busy, timeScale, onSave, onDelete }: { transition: TimelineTransition; busy: boolean; timeScale: number; onSave: (changes: { preset: TimelineTransitionPreset; durationTicks: number }) => void; onDelete: () => void }) {
  const [preset, setPreset] = useState<TimelineTransitionPreset>(transition.preset);
  const [duration, setDuration] = useState((transition.durationTicks / timeScale).toFixed(2));
  const durationSeconds = Number(duration);
  const durationValid = Number.isFinite(durationSeconds) && durationSeconds >= 0 && durationSeconds <= 5;
  return <section className="manual-inspector-card manual-transition-inspector border border-border/70 bg-card/70 p-3"><div className="manual-inspector-title flex items-center gap-1.5 text-xs font-semibold"><Sparkles className="size-3.5 text-amber-600" />转场属性</div><label className="mt-3 block text-[10px] font-medium text-muted-foreground">预设<select value={preset} onChange={(event) => setPreset(event.target.value as TimelineTransitionPreset)} className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs"><option value="hard_cut">硬切</option><option value="fade">淡黑</option><option value="fade_white">闪白</option></select></label><label className="mt-2 block text-[10px] font-medium text-muted-foreground">时长（秒）<Input type="number" min={0} max={5} step={0.05} value={duration} onChange={(event) => setDuration(event.target.value)} aria-invalid={!durationValid} className="mt-1 h-8 text-xs" /></label>{!durationValid ? <p className="mt-1 text-[10px] text-destructive">转场时长需在 0–5 秒之间</p> : null}<div className="mt-3 flex gap-1.5"><Button size="sm" onClick={() => { if (durationValid) onSave({ preset, durationTicks: Math.round(durationSeconds * timeScale) }); }} disabled={busy || !durationValid} title={!durationValid ? "请先修正转场时长" : "保存转场"}>保存转场</Button><Button size="sm" variant="outline" className="text-destructive" onClick={onDelete} disabled={busy}><Trash2 className="size-3.5" /></Button></div></section>;
}

function EmptyInspector({ onAddSubtitle, disabled }: { onAddSubtitle: () => void; disabled: boolean }) {
  return <section className="manual-inspector-card manual-empty-inspector border border-dashed border-border/70 bg-card/50 p-4 text-xs text-muted-foreground"><Type className="size-4 text-primary" /><p className="mt-2 font-medium text-foreground">选择时间线片段</p><p className="mt-1 leading-5">视频、音频、字幕和转场都有独立属性。点击字幕 cue 后可编辑文字与样式。</p><Button size="sm" variant="outline" className="mt-3" onClick={onAddSubtitle} disabled={disabled} title={disabled ? "请先把视频素材加入时间线" : "新增字幕 cue"}><Plus className="size-3.5" />新增字幕 cue</Button></section>;
}

function PreviewPlayer({ clip, source, serverMedia, playheadTicks, totalTicks, timeScale, playing, renderProfileId, onTogglePlay, onSeek, onProgress, onEnded, onPlaybackFailure }: { clip: TimelineClip | undefined; source: TimelineSourceMedia | undefined; serverMedia: SourceMedia | undefined; playheadTicks: number; totalTicks: number; timeScale: number; playing: boolean; renderProfileId: ManualRenderProfileId; onTogglePlay: () => void; onSeek: (ticks: number) => void; onProgress: (ticks: number) => void; onEnded: () => void; onPlaybackFailure: () => void }) {
  const url = sourceUrl(source || ({ id: "", kind: "video" } as TimelineSourceMedia), serverMedia);
  const playback = useSourceMediaPlayback(url);
  const playbackUrl = playback.url;
  const ref = useRef<HTMLVideoElement>(null);
  const sourceInSeconds = sourcePtsToSeconds(clip?.sourceInPts, source);
  const sourceOutSeconds = clip ? sourcePtsToSeconds(clip.sourceOutPts, source) : 0;
  const clipId = clip?.id;
  const clipStartTicks = clip?.timelineStartTicks ?? 0;
  const renderProfile = MANUAL_RENDER_PROFILES.find((profile) => profile.id === renderProfileId) || MANUAL_RENDER_PROFILES[0];
  // Read the live player clock without restarting playback on each React update.
  const playbackRate = clip?.playbackRate ?? 1;
  const requestedTime = sourceInSeconds + Math.max(0, seconds(playheadTicks - clipStartTicks, timeScale)) * playbackRate;
  const liveRef = useRef({ requestedTime, clipStartTicks, sourceInSeconds, sourceOutSeconds, timeScale, playbackRate, onProgress, onEnded });
  useLayoutEffect(() => {
    liveRef.current = { requestedTime, clipStartTicks, sourceInSeconds, sourceOutSeconds, timeScale, playbackRate, onProgress, onEnded };
  });

  useEffect(() => {
    const video = ref.current;
    if (!video || playing || video.readyState < 1) return;
    if (Math.abs(video.currentTime - requestedTime) > 0.001) video.currentTime = requestedTime;
  }, [playing, playbackUrl, requestedTime]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !playbackUrl) return;
    if (!playing) {
      video.pause();
      return;
    }
    let cancelled = false;
    const start = () => {
      const live = liveRef.current;
      video.playbackRate = live.playbackRate;
      if (Math.abs(video.currentTime - live.requestedTime) > 0.001) video.currentTime = live.requestedTime;
      void video.play().catch(() => {
        if (!cancelled) onPlaybackFailure();
      });
    };
    if (video.readyState >= 1) start();
    else video.addEventListener("loadedmetadata", start, { once: true });
    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", start);
    };
  }, [playing, playbackUrl, clipId, onPlaybackFailure]);

  useEffect(() => {
    if (!playing || !playbackUrl) return;
    let raf = 0;
    const step = () => {
      const video = ref.current;
      if (!video) return;
      const live = liveRef.current;
      const out = live.sourceOutSeconds || video.duration || 0;
      if (!video.seeking && video.readyState >= 2) {
        if (video.ended || (out > 0 && video.currentTime >= out - 0.002)) {
          live.onEnded();
          return;
        }
        if (!video.paused) {
          const elapsed = Math.max(0, video.currentTime - live.sourceInSeconds) / live.playbackRate;
          live.onProgress(live.clipStartTicks + Math.round(elapsed * live.timeScale));
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [clipId, playbackUrl, playing]);

  return <section className="manual-preview-surface" data-testid="manual-preview-player">
    <div className="manual-preview-stage">
      <div className="manual-preview-frame" data-output-profile={renderProfile.id}>
        {playbackUrl ? <video
          key={playbackUrl}
          ref={ref}
          src={playbackUrl}
          muted
          preload="metadata"
          className="h-full w-full object-contain"
          onLoadedMetadata={(event) => {
            if (!playing) event.currentTarget.currentTime = liveRef.current.requestedTime;
          }}
          onError={playback.retry}
        /> : null}
        <div className="manual-preview-safe-frame" data-output-profile={renderProfile.id} aria-hidden="true" />
        {!playbackUrl || !clip ? <div className="manual-preview-empty"><Play className="size-6" /><strong>{!clip ? "播放头所在位置没有视频片段" : !url ? "当前片段的素材暂不可用" : playback.error || "预览载入中"}</strong><span>{!clip ? "从左侧素材库点击「＋」添加视频到主视频轨道" : !url ? "时间线已保留，请从素材库重新上传原始素材后恢复片段" : playback.error ? "请检查网络或素材是否仍然存在，稍后会自动重试" : "正在准备当前镜头"}</span></div> : null}
      </div>
    </div>
    <div className="manual-preview-transport">
      <button type="button" aria-label="回到片段开头" title="回到片段开头" className="manual-transport-button" onClick={() => onSeek(clipStartTicks)} disabled={!clip}><SkipBack className="size-3.5" /></button>
      <button type="button" aria-label={playing ? "暂停" : "播放"} title={playing ? "暂停" : "播放"} className="manual-transport-button manual-transport-play" onClick={onTogglePlay} disabled={!playbackUrl || !clip}>{playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}</button>
      <span className="manual-preview-timecode">{formatTime(playheadTicks, timeScale)}<em>/</em>{formatTime(totalTicks, timeScale)}</span>
      <span className="manual-preview-clip-name">{clip ? "播放头所在视频片段" : "未选择片段"}</span>
    </div>
  </section>;
}

function RenderStatus({ job, outputPlaybackUrl, outputReady, outputFailed, onReady, onError, onRetry }: { job: RenderJob; outputPlaybackUrl: string | null; outputReady: boolean; outputFailed: boolean; onReady: () => void; onError: () => void; onRetry: () => void }) {
  const retryable = ["failed", "blocked", "retryable_failed"].includes(job.status);
  const statusLabel = job.status === "retryable_failed" ? "可重试" : job.status === "blocked" ? "已阻断" : job.status === "failed" ? "失败" : job.status === "succeeded" ? "已完成" : job.status === "queued" ? "排队中" : job.status;
  return <section className="manual-render-card border border-border/70 bg-card/70 p-3" data-testid="manual-render-status"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-1.5 text-xs font-semibold"><Film className="size-3.5" />手动成片导出</div><span className={cn("rounded-full border px-2 py-0.5 text-[10px]", job.status === "succeeded" ? "border-emerald-500/30 text-emerald-700 dark:text-emerald-300" : job.status === "queued" ? "border-amber-500/30 text-amber-700 dark:text-amber-300" : retryable ? "border-red-500/30 text-red-700 dark:text-red-300" : "border-border text-muted-foreground")}>{statusLabel}</span></div><p className="mt-2 break-all text-[10px] text-muted-foreground">{job.id} · timelineRevisionId={job.timelineRevisionId}</p>{job.status === "queued" ? <p className="mt-2 border border-amber-500/20 bg-amber-500/10 p-2 text-[10px] text-amber-800 dark:text-amber-200">已提交手动成片导出；自动成片仍会保留。导出完成后可在这里预览并下载 MP4。</p> : null}{job.failureMessage ? <p className="mt-2 border border-red-500/20 bg-red-500/10 p-2 text-[10px] text-red-700 dark:text-red-300">{job.failureMessage}</p> : null}{outputPlaybackUrl && !outputFailed ? <><video controls preload="metadata" src={outputPlaybackUrl} className={cn("mt-3 max-h-64 w-full rounded bg-black", !outputReady && "opacity-0")} onLoadedMetadata={onReady} onCanPlay={onReady} onError={onError} />{outputReady ? <a href={outputPlaybackUrl} download={`moyag-${job.id}.mp4`} className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium hover:bg-accent"><Download className="size-3.5" />下载 MP4</a> : null}</> : null}{outputFailed ? <p className="mt-2 flex items-center gap-1 text-[10px] text-red-700 dark:text-red-300"><X className="size-3" />手动输出暂不可用，已保留当前 revision。</p> : null}{retryable ? <Button type="button" variant="outline" size="sm" className="mt-3 h-8 rounded-full text-xs" onClick={onRetry}>重新渲染</Button> : null}</section>;
}

function Property({ label, value }: { label: string; value: string }) {
  return <div className="manual-property flex items-start justify-between gap-2 border-b border-border/40 pb-1.5"><span className="text-muted-foreground">{label}</span><span className="max-w-[68%] break-all text-right font-mono text-[10px]">{value}</span></div>;
}

function TrackKindIcon({ kind }: { kind: TimelineTrack["kind"] }) {
  return kind === "audio" ? <AudioLines className="size-3" /> : kind === "caption" ? <Captions className="size-3" /> : <Film className="size-3" />;
}

function IconButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className="manual-icon-button grid size-8 place-items-center rounded border border-border/60 text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-foreground/[0.05] hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35">{children}</button>;
}
