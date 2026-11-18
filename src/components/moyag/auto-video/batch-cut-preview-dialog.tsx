"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Film, Plus, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BatchCutPreview } from "@/lib/manual-video-editor/batch-cut-preview";
import type { BatchCutChatProposal } from "@/lib/video-studio/batch-cut-chat";
import { getTimelineRevision, type SourceMedia, type TimelineRevision } from "@/lib/script-driven-editing/client";
import { useRenderOutputPlayback } from "@/components/moyag/use-render-output-playback";
import { useSourceMediaPlayback } from "@/components/moyag/use-source-media-playback";
import { cn } from "@/lib/utils";
import { authFetch } from "@/store/auth";
import { outputShots } from "./canvas-shot-relations";

type Candidate = { sourceMediaId: string; start: string };
type Slot = { clipId: string; duration: string; candidates: Candidate[] };
type Base = { id: string; timelineRevisionId: string; createdAt: string; cutVersion: { title: string } | null };
type Job = { id: string; status: string; failureMessage: string | null; createdAt: string; variantId: string | null; versionNumber: number | null; retryOf: string | null };
type Preview = Omit<BatchCutPreview, "variants"> & {
  variants: readonly (BatchCutPreview["variants"][number] & { id: string })[];
  creditsPerRender: number;
};

export function BatchCutSkillPanel({ projectId, preferredRenderJobId, sources, proposal, onClose, onUpload, onPrepare }: {
  projectId: string;
  preferredRenderJobId: string | null;
  sources: readonly SourceMedia[];
  proposal?: BatchCutChatProposal;
  onClose: () => void;
  onUpload: (files: FileList) => void;
  onPrepare: (sourceIds: readonly string[]) => Promise<void>;
}) {
  const endpoint = `/api/video/editing/projects/${encodeURIComponent(projectId)}/batch-cuts`;
  const [bases, setBases] = useState<Base[] | null>(null);
  const [baseId, setBaseId] = useState("");
  const [timeline, setTimeline] = useState<TimelineRevision | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [readError, setReadError] = useState("");
  const [jobError, setJobError] = useState("");
  const [retrying, setRetrying] = useState<string | null>(null);
  const [retryCredits, setRetryCredits] = useState<number | null>(null);
  const [reload, setReload] = useState(0);
  const [jobsReload, setJobsReload] = useState(0);
  const [showJobs, setShowJobs] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const jobsHeadingRef = useRef<HTMLHeadingElement>(null);
  const base = bases?.find((entry) => entry.id === baseId);

  useEffect(() => {
    if (!proposal) titleRef.current?.scrollIntoView({ block: "nearest" });
  }, [proposal]);

  const loadJobs = useCallback(async (signal?: AbortSignal) => {
    const payload = await readJson<{ jobs: Job[]; creditsPerRender: number }>(`${endpoint}?scope=jobs`, { signal });
    if (!signal?.aborted) {
      setJobs(payload.jobs);
      setRetryCredits(payload.creditsPerRender);
      setJobError("");
    }
  }, [endpoint]);

  useEffect(() => {
    const controller = new AbortController();
    void readJson<{ bases: Base[] }>(endpoint, { signal: controller.signal }).then(({ bases: available }) => {
      if (controller.signal.aborted) return;
      setBases(available);
      setBaseId((previous) => available.some(({ id }) => id === previous) ? previous : "");
    }).catch((error) => { if (!controller.signal.aborted) setReadError(errorMessage(error)); });
    return () => controller.abort();
  }, [endpoint, reload]);

  const revisionId = base?.timelineRevisionId;
  useEffect(() => {
    if (!revisionId) return;
    let cancelled = false;
    void getTimelineRevision(revisionId).then((revision) => {
      if (!cancelled) setTimeline(revision);
    }).catch((error) => { if (!cancelled) setReadError(errorMessage(error)); });
    return () => { cancelled = true; };
  }, [revisionId, reload]);

  const active = jobs.some((job) => !["succeeded", "failed", "blocked"].includes(job.status));
  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    const refresh = async () => {
      try {
        await loadJobs(controller.signal);
      } catch (error) {
        if (!controller.signal.aborted) setJobError(errorMessage(error));
      }
      if (active && !controller.signal.aborted) timer = window.setTimeout(() => void refresh(), 2000);
    };
    void refresh();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [active, loadJobs, jobsReload]);

  function acceptJobs(next: Job[]) {
    setJobs((current) => [...next, ...current.filter((job) => !next.some((item) => item.id === job.id))]);
    setJobsReload((value) => value + 1);
  }

  async function retry(jobId: string) {
    setRetrying(jobId);
    setJobError("");
    try {
      const response = await postJson<{ jobs: Job[] }>(endpoint, { retryJobId: jobId });
      acceptJobs(response.jobs);
    } catch (error) {
      setJobError(errorMessage(error));
    } finally {
      setRetrying(null);
    }
  }

  function openJobs() {
    setShowJobs(true);
    requestAnimationFrame(() => jobsHeadingRef.current?.focus());
  }

  const videoSources = sources.filter((source) => source.kind === "video" && source.storageStatus !== "missing" && source.storageStatus !== "unavailable");
  const readySources = videoSources.filter((source) => source.readabilityStatus === "ready" && source.frameIndexStatus === "ready");
  const pendingSources = videoSources.filter((source) => source.readabilityStatus !== "failed" && source.frameIndexStatus !== "failed" && !readySources.includes(source));
  const unpreparedSources = pendingSources.filter((source) => source.deferAnalysis && !source.activeIndexJobId);
  const waiting = pendingSources.length > unpreparedSources.length;
  const [preparing, setPreparing] = useState(false);
  const currentTimeline = timeline?.id === revisionId ? timeline : null;
  const clips = currentTimeline ? outputShots(currentTimeline).map((shot) => ({ id: shot.id, label: shot.title })) : [];
  const uploadControl = <label className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm hover:bg-accent focus-within:ring-2 focus-within:ring-ring">
    <Upload className="size-4" aria-hidden="true" />上传视频
    <input type="file" multiple accept="video/*" className="sr-only" onChange={(event) => {
      if (event.currentTarget.files?.length) onUpload(event.currentTarget.files);
      event.currentTarget.value = "";
    }} />
  </label>;
  const sourceSetup = <>
    {unpreparedSources.length > 0 && <Button type="button" variant="outline" size="sm" disabled={preparing} onClick={async () => {
      setPreparing(true);
      try {
        await onPrepare(unpreparedSources.map((source) => source.id));
      } catch (error) {
        setReadError(errorMessage(error));
      } finally {
        setPreparing(false);
      }
    }}>{preparing ? "正在准备视频…" : "准备视频以手动选段"}</Button>}
    {Boolean(bases?.length) && <label className="block text-sm">剪辑起点
      <select className="mt-1 block w-full rounded-md border bg-background p-2" value={baseId} onChange={(event) => { setReadError(""); setBaseId(event.target.value); }}>
        <option value="">从素材开始</option>
        {[...(bases || [])].sort((left, right) => Number(right.id === preferredRenderJobId) - Number(left.id === preferredRenderJobId)).map((entry) =>
          <option key={entry.id} value={entry.id}>沿用母版 · {entry.cutVersion?.title || "项目成片"} · {new Date(entry.createdAt).toLocaleString("zh-CN")}</option>)}
      </select>
    </label>}
    {readError && <div role="alert" className="flex items-center justify-between gap-2 text-sm text-destructive">
      {readError}<Button variant="outline" size="sm" onClick={() => { setReadError(""); setReload((current) => current + 1); }}>重试</Button>
    </div>}
  </>;
  return (
    <section aria-label="批量混剪" className="min-w-0 overflow-hidden rounded-xl border border-border bg-muted/20">
        <header className="flex flex-wrap items-center justify-between gap-1 border-b px-3 py-2">
          <h3 ref={titleRef} tabIndex={-1} className="text-sm font-semibold outline-none">批量混剪</h3>
          <div className="flex items-center gap-1">
            {jobs.length > 0 && !showJobs && <Button type="button" variant="ghost" size="sm" onClick={openJobs}>成片记录</Button>}
            <Button type="button" variant="ghost" size="icon" className="size-7" aria-label="收起批量混剪" onClick={onClose}><X aria-hidden="true" /></Button>
          </div>
        </header>
        <div className={cn("min-h-0 flex-col", showJobs ? "hidden" : "flex")}>
        {base && !currentTimeline && <div className="space-y-3 px-5 py-4 sm:px-6">{sourceSetup}{!readError && <p role="status" className="text-sm">正在读取分镜…</p>}</div>}
        {(!base || (currentTimeline && clips.length > 0)) && <BatchCutPreviewForm
          key={base?.id ?? "sources"} projectId={projectId} base={base} clips={clips} sources={readySources} jobs={jobs} onJobs={(next) => { acceptJobs(next); openJobs(); }}
          proposal={base ? undefined : proposal} sourceSetup={sourceSetup} uploadControl={uploadControl} waiting={waiting} unpreparedCount={unpreparedSources.length} sourceCount={videoSources.length}
        />}
        {currentTimeline && clips.length === 0 && <div className="space-y-3 px-5 py-4 sm:px-6">{sourceSetup}<p className="text-sm text-muted-foreground">这条成片没有可替换的分镜。</p></div>}
        </div>
        {showJobs && <section className="moyag-scroll min-h-0 space-y-3 overflow-y-auto px-5 py-4 sm:px-6" aria-label="批量混剪渲染任务">
          <div className="flex items-center justify-between gap-3">
            <h3 ref={jobsHeadingRef} tabIndex={-1} className="text-base font-medium outline-none">成片记录</h3>
            <Button type="button" variant="ghost" size="sm" onClick={() => { setShowJobs(false); titleRef.current?.focus(); }}><ArrowLeft aria-hidden="true" />返回混剪</Button>
          </div>
          <ul className="divide-y">{jobs.filter((job) => !jobs.some((entry) => entry.retryOf === job.id)).map((job) => <BatchJobRow key={job.id} projectId={projectId} job={job}
            title={job.versionNumber ? `成片 ${job.versionNumber}` : "混剪成片"} retrying={retrying} retryCredits={retryCredits} onRetry={() => void retry(job.id)} />)}</ul>
          {jobError && <div role="alert" className="flex items-center justify-between gap-2 text-sm text-destructive">
            {jobError}<Button variant="outline" size="sm" onClick={() => setJobsReload((value) => value + 1)}>刷新任务</Button>
          </div>}
        </section>}
        {!showJobs && jobError && <p role="status" className="px-5 py-2 text-xs text-muted-foreground">{jobError}</p>}
    </section>
  );
}

function BatchCutPreviewForm({ projectId, base, clips, sources, jobs, onJobs, proposal, sourceSetup, uploadControl, waiting, unpreparedCount, sourceCount }: {
  projectId: string;
  base?: Base;
  clips: readonly { id: string; label: string }[];
  sources: readonly SourceMedia[];
  jobs: readonly Job[];
  onJobs: (jobs: Job[]) => void;
  proposal?: BatchCutChatProposal;
  sourceSetup: ReactNode;
  uploadControl: ReactNode;
  waiting: boolean;
  unpreparedCount: number;
  sourceCount: number;
}) {
  const newCandidate = () => ({ sourceMediaId: "", start: "0" });
  const [slots, setSlots] = useState<Slot[]>(() => proposal?.plan.slots.map((slot, index) => ({
    clipId: `batch-shot-${index + 1}`,
    duration: String(slot.durationSeconds),
    candidates: slot.candidates.map(({ sourceMediaId, startSeconds }) => ({ sourceMediaId, start: String(startSeconds) })),
  })) ?? [{ clipId: clips[0]?.id ?? "batch-shot-1", duration: "2", candidates: [newCandidate()] }]);
  const [limit, setLimit] = useState(String(proposal?.plan.limit ?? 3));
  const [aspectRatio, setAspectRatio] = useState<string>(proposal?.plan.aspectRatio ?? "9:16");
  const [audio, setAudio] = useState<string>(proposal?.plan.audio ?? "keep");
  const [step, setStep] = useState<"sources" | "arrange" | "review">(proposal ? "review" : base ? "arrange" : "sources");
  const [chosenIds, setChosenIds] = useState<string[] | null>(null);
  const lastArrangementSources = useRef("");
  const [result, setResult] = useState<Preview | null>(proposal?.preview ?? null);
  const [selected, setSelected] = useState<string[]>([]);
  const [playingVariantId, setPlayingVariantId] = useState<string | null>(null);
  const submitted = new Set(jobs.map((job) => job.variantId));
  const pendingSelection = selected.filter((id) => !submitted.has(id));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const clipNames = new Map(base ? clips.map((clip) => [clip.id, clip.label]) : slots.map((_, index) => [`batch-shot-${index + 1}`, `分镜 ${index + 1}`]));
  const sourceNames = new Map(sources.map((source) => [source.id, source.originalName]));
  const request = (currentSlots = slots) => {
    const candidates = (slot: Slot) => slot.candidates.map(({ sourceMediaId, start }) => ({ sourceMediaId, startSeconds: Number(start) }));
    return base ? {
      timelineRevisionId: base.timelineRevisionId, baseRenderJobId: base.id, limit: Number(limit),
      slots: currentSlots.map((slot) => ({ clipId: slot.clipId, candidates: candidates(slot) })),
    } : {
      mode: "sources", aspectRatio, audio, limit: Number(limit),
      slots: currentSlots.map((slot) => ({ durationSeconds: Number(slot.duration), candidates: candidates(slot) })),
    };
  };
  const chosen = sources.filter((source) => chosenIds?.includes(source.id) ?? sources.length === 1);
  const canSuggest = chosen.some((source) => (source.durationSeconds ?? 0) >= 0.2);

  function goTo(next: typeof step) {
    if (next !== "review") setPlayingVariantId(null);
    setStep(next);
    requestAnimationFrame(() => {
      stepTitleRef.current?.focus();
    });
  }

  function starterSlots(): Slot[] {
    const measured = chosen.filter((source) => (source.durationSeconds ?? 0) >= 0.2);
    const shortest = Math.min(...measured.map((source) => source.durationSeconds!));
    const length = measured.length ? Math.max(0.1, Math.floor(Math.min(3, shortest / 2) * 1000) / 1000) : 2;
    const candidates = measured.slice(0, 5).map((source) => ({ sourceMediaId: source.id, start: "0" }));
    for (const fraction of [0.5, 1]) {
      for (const source of measured) {
        if (candidates.length >= Math.max(Number(limit), measured.slice(0, 5).length)) break;
        const start = Math.floor((source.durationSeconds! - length) * fraction * 1000) / 1000;
        candidates.push({ sourceMediaId: source.id, start: String(start) });
      }
    }
    return [{ clipId: "batch-shot-1", duration: String(length), candidates: candidates.length ? candidates : [newCandidate()] }];
  }

  function edit(next: Slot[]) {
    setSlots(next);
    setResult(null);
    setSelected([]);
    setError("");
  }

  function updateSlot(index: number, next: Slot) {
    edit(slots.map((slot, i) => i === index ? next : slot));
  }

  async function preview(currentSlots = slots) {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const body = await postJson<Preview>(`/api/video/editing/projects/${encodeURIComponent(projectId)}/batch-cut-preview`, request(currentSlots));
      setSelected([]);
      setResult(body);
      goTo("review");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "无法生成组合预览");
    } finally {
      setBusy(false);
    }
  }

  async function renderSelected() {
    if (pendingSelection.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const response = await postJson<{ jobs: Job[] }>(`/api/video/editing/projects/${encodeURIComponent(projectId)}/batch-cuts`, {
        ...request(), variantIds: pendingSelection,
      });
      setPlayingVariantId(null);
      setSelected([]);
      onJobs(response.jobs);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  const nextClip = clips.find((clip) => !slots.some((slot) => slot.clipId === clip.id));
  const configured = slots.every((slot) => slot.candidates.every((candidate) => sources.some((source) => source.id === candidate.sourceMediaId)));
  const moveSlot = (index: number, offset: number) => {
    const next = [...slots];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    edit(next);
  };
  function startFromSources(suggest: boolean) {
    const sourceKey = JSON.stringify(chosen.map((source) => source.id));
    const next = !suggest && sourceKey === lastArrangementSources.current ? slots : starterSlots();
    lastArrangementSources.current = sourceKey;
    if (next !== slots) edit(next);
    if (suggest) void preview(next);
    else goTo("arrange");
  }

  const stepIndex = step === "sources" ? 0 : step === "arrange" ? 1 : 2;
  return (
    <form className="flex min-h-0 flex-col" onSubmit={(event) => { event.preventDefault(); if (step === "arrange" && configured && !busy) void preview(); }}>
      <div className="min-h-0 space-y-3 px-3 py-3">
      {!proposal && <ol aria-label="混剪步骤" className="flex items-center gap-2 text-xs text-muted-foreground">
        {["选视频", "安排片段", "选版本"].map((label, index) => <li key={label} aria-current={stepIndex === index ? "step" : undefined} className={cn("flex items-center gap-2", stepIndex === index && "font-semibold text-foreground")}>
          {index > 0 && <ArrowRight className="size-3 opacity-50" aria-hidden="true" />}{label}
        </li>)}
      </ol>}
      {step === "sources" && <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 ref={stepTitleRef} tabIndex={-1} className="text-base font-semibold outline-none">选这次要用的视频</h3>
            <p role="status" className="mt-1 text-sm text-muted-foreground">{sources.length ? `已选 ${chosen.length} 条视频${waiting ? " · 还有素材在准备中" : ""}` : waiting ? "正在准备素材，完成后会显示在这里。" : unpreparedCount ? `已上传 ${unpreparedCount} 条视频。要手动选段，请先准备视频。` : sourceCount ? "这些视频暂时无法使用，请上传其他视频。" : "请先上传用于混剪的视频。"}</p>
          </div>
          {uploadControl}
        </div>
        {sources.length > 0 && <ul className="grid gap-2">
          {sources.map((source) => {
            const picked = chosen.some((item) => item.id === source.id);
            return <li key={source.id} className="min-w-0">
              <button type="button" aria-pressed={picked} onClick={() => setChosenIds(picked ? chosen.filter((item) => item.id !== source.id).map((item) => item.id) : [...chosen.map((item) => item.id), source.id])}
                className={cn("flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none", picked ? "border-primary/60 bg-primary/10" : "border-border bg-muted/20 hover:bg-muted/50")}>
                <SourceThumbnail source={source} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium" title={source.originalName}>{source.originalName}</span>
                  {source.durationSeconds && <span className="block text-xs tabular-nums text-muted-foreground">{source.durationSeconds.toFixed(1)} 秒</span>}
                </span>
                <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border", picked && "border-primary bg-primary text-primary-foreground")}>{picked && <Check className="size-3.5" aria-hidden="true" />}</span>
              </button>
            </li>;
          })}
        </ul>}
        {canSuggest && <p className="text-xs leading-5 text-muted-foreground">先看从所选视频里截出的短片段。想把多段接成一条，可以自己安排片段。</p>}
        {sourceSetup}
      </section>}
      {step === "arrange" && <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 ref={stepTitleRef} tabIndex={-1} className="text-base font-semibold outline-none">安排片段</h3><p className="mt-1 text-sm text-muted-foreground">成片按下面的顺序播放，每个位置挑一个备选片段。</p></div>
          {uploadControl}
        </div>
        {base && sourceSetup}
        <fieldset disabled={busy} className="space-y-3">
          <legend className="sr-only">分镜与候选素材</legend>
          {slots.map((slot, index) => (
            <div key={index} className="space-y-2 rounded-lg border p-3">
              <div className="flex flex-wrap items-center gap-2">
                {base ? <select aria-label={`分镜 ${index + 1}`} className="min-w-0 flex-1 rounded border bg-background p-2 text-sm" value={slot.clipId} onChange={(event) => updateSlot(index, { ...slot, clipId: event.target.value })}>
                  {clips.filter((clip) => clip.id === slot.clipId || !slots.some((other) => other.clipId === clip.id)).map((clip) => <option key={clip.id} value={clip.id}>{clip.label}</option>)}
                </select> : <>
                  <p className="flex-1 text-sm font-medium">分镜 {index + 1}</p>
                  {slots.length > 1 && <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="sm" aria-label={`上移分镜 ${index + 1}`} disabled={index === 0} onClick={() => moveSlot(index, -1)}>上移</Button>
                    <Button type="button" variant="ghost" size="sm" aria-label={`下移分镜 ${index + 1}`} disabled={index === slots.length - 1} onClick={() => moveSlot(index, 1)}>下移</Button>
                  </div>}
                </>}
                {slots.length > 1 && <Button type="button" variant="ghost" size="sm" onClick={() => edit(slots.filter((_, i) => i !== index))}>移除分镜</Button>}
              </div>
              {!base && <label className="block w-32 text-xs text-muted-foreground">这一段保留（秒）
                <Input required className="mt-1 text-foreground" type="number" min="0.1" max="120" step="any" value={slot.duration} onChange={(event) => updateSlot(index, { ...slot, duration: event.target.value })} />
              </label>}
              {slot.candidates.map((candidate, row) => {
                const change = (next: Candidate) => updateSlot(index, { ...slot, candidates: slot.candidates.map((item, i) => i === row ? next : item) });
                return (
                  <div key={row} className="flex flex-wrap items-end gap-2">
                    <label className="min-w-32 flex-1 text-xs">用哪个视频
                      <select required className="mt-1 block w-full rounded border bg-background p-2 text-sm" value={candidate.sourceMediaId} onChange={(event) => change({ ...candidate, sourceMediaId: event.target.value })}>
                        <option value="">{sources.length ? "选择视频" : "等待可用素材"}</option>
                        {sources.map((source) => <option key={source.id} value={source.id}>{source.originalName}{source.durationSeconds ? ` · ${source.durationSeconds.toFixed(2)} 秒` : ""}</option>)}
                      </select>
                    </label>
                    <label className="w-28 text-xs">从第几秒开始
                      <Input required className="mt-1" type="number" min="0" max="86400" step="any" value={candidate.start} onChange={(event) => change({ ...candidate, start: event.target.value })} />
                    </label>
                    {slot.candidates.length > 1 && <Button type="button" variant="ghost" size="sm" onClick={() => updateSlot(index, { ...slot, candidates: slot.candidates.filter((_, i) => i !== row) })}>移除</Button>}
                  </div>
                );
              })}
              <Button type="button" variant="ghost" size="sm" disabled={slot.candidates.length >= 5} onClick={() => updateSlot(index, { ...slot, candidates: [...slot.candidates, newCandidate()] })}><Plus aria-hidden="true" />添加备选片段</Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" disabled={Boolean(base && !nextClip) || slots.length >= 5} onClick={() => {
            edit([...slots, { clipId: nextClip?.id ?? "", duration: "2", candidates: [newCandidate()] }]);
          }}>接上下一段</Button>
        </fieldset>
      </>}
      {step !== "review" && <details className="rounded-xl border border-border bg-muted/20">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <span>成片设置</span><span className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">最多 {limit} 条{!base && ` · ${aspectRatio}`}<ChevronDown className="size-3.5" aria-hidden="true" /></span>
        </summary>
        <fieldset disabled={busy} className="grid grid-cols-1 gap-3 px-3 pb-3">
          <label className="text-xs text-muted-foreground">版本数量
            <select value={limit} className="mt-1 block w-full rounded-md border bg-background p-2 text-sm text-foreground" onChange={(event) => { setLimit(event.target.value); edit(slots); }}>
              {[1, 2, 3, 4, 5].map((count) => <option key={count} value={count}>{count} 条</option>)}
            </select>
          </label>
          {!base && <>
            <label className="text-xs text-muted-foreground">画幅
              <select value={aspectRatio} className="mt-1 block w-full rounded-md border bg-background p-2 text-sm text-foreground" onChange={(event) => { setAspectRatio(event.target.value); edit(slots); }}>
                <option value="9:16">竖屏 9:16</option><option value="16:9">横屏 16:9</option><option value="1:1">方形 1:1</option>
              </select>
            </label>
            <label className="text-xs text-muted-foreground">声音
              <select value={audio} className="mt-1 block w-full rounded-md border bg-background p-2 text-sm text-foreground" onChange={(event) => { setAudio(event.target.value); edit(slots); }}>
                <option value="keep">保留素材原声</option><option value="mute">静音</option>
              </select>
            </label>
          </>}
        </fieldset>
      </details>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {step === "review" && result && <section className="space-y-3 text-sm">
        <div>
          <h3 ref={stepTitleRef} tabIndex={-1} className="text-base font-semibold outline-none">选要生成的版本</h3>
          <p className="mt-1 text-muted-foreground">{result.available === 0 ? "当前没有可用组合。返回安排片段，调整下面标出的时间。" : `找到 ${result.available} 种组合，已列出 ${result.variants.length} 条。勾选后可生成 MP4。`}</p>
        </div>
        <ol className="space-y-2">
          {result.variants.map((variant, index) => <li key={variant.id} className="rounded-xl border bg-muted/20 has-checked:border-primary/60 has-checked:bg-primary/10">
            <label className="flex items-start gap-3 p-3">
              <input type="checkbox" className="mt-1 size-4 accent-primary" disabled={busy || submitted.has(variant.id)} checked={selected.includes(variant.id) || submitted.has(variant.id)}
                onChange={(event) => setSelected((current) => event.target.checked ? [...current, variant.id] : current.filter((id) => id !== variant.id))} />
              <span className="min-w-0">
                <span className="block font-medium">版本 {index + 1}{submitted.has(variant.id) ? " · 已提交" : ""}</span>
                {variant.replacements.map((replacement) => <span key={replacement.clipId} className="mt-1 block break-words text-xs leading-5 text-muted-foreground">
                  {clipNames.get(replacement.clipId)} · {sourceNames.get(replacement.sourceMediaId)} · {replacement.startSeconds.toFixed(2)}–{replacement.endSeconds.toFixed(2)} 秒
                </span>)}
              </span>
            </label>
            <div className="space-y-2 px-3 pb-3">
              <Button type="button" variant="outline" size="sm" aria-expanded={playingVariantId === variant.id}
                aria-label={playingVariantId === variant.id ? `收起版本 ${index + 1} 的预览` : `播放版本 ${index + 1} 的整条预览`}
                onClick={() => setPlayingVariantId(playingVariantId === variant.id ? null : variant.id)}>
                {playingVariantId === variant.id ? "收起预览" : "播放整条预览"}
              </Button>
              {playingVariantId === variant.id && <BatchCutPlayback
                endpoint={`/api/video/editing/projects/${encodeURIComponent(projectId)}/batch-cut-preview/playback`}
                payload={JSON.stringify({ plan: request(), variantId: variant.id })} version={index + 1} />}
            </div>
          </li>)}
        </ol>
        {result.rejected.length > 0 && <ul className="space-y-1 text-destructive">{result.rejected.map((item, index) => <li key={index}>{clipNames.get(item.clipId)} · {sourceNames.get(item.sourceMediaId)} · {item.startSeconds} 秒 · {item.reason}</li>)}</ul>}
      </section>}
      </div>
      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-3">
        {step === "sources" ? <>
          <Button type="button" variant="ghost" size="sm" disabled={busy || chosen.length === 0} onClick={() => startFromSources(false)}>自己安排片段</Button>
          <Button type="button" disabled={busy || !canSuggest} onClick={() => startFromSources(true)}>{busy ? "正在生成组合…" : "先看混剪方案"}<ArrowRight aria-hidden="true" /></Button>
        </> : step === "arrange" ? <>
          {base ? <span /> : <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => goTo("sources")}><ArrowLeft aria-hidden="true" />返回选视频</Button>}
          <Button type="submit" disabled={busy || !configured}>{busy ? "正在生成组合…" : "查看版本组合"}<ArrowRight aria-hidden="true" /></Button>
        </> : <>
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => goTo("arrange")}><ArrowLeft aria-hidden="true" />调整片段</Button>
          <div className="flex flex-wrap items-center gap-3">
            {result && pendingSelection.length > 0 && <span className="text-xs text-muted-foreground">预计 {pendingSelection.length * result.creditsPerRender} 积分</span>}
            <Button type="button" disabled={busy || pendingSelection.length === 0} onClick={() => void renderSelected()}>
              {busy ? "正在提交…" : pendingSelection.length ? `生成 ${pendingSelection.length} 条视频` : "生成所选视频"}
            </Button>
          </div>
        </>}
      </footer>
    </form>
  );
}

function SourceThumbnail({ source }: { source: SourceMedia }) {
  const { url } = useSourceMediaPlayback(source.thumbnailUrl ?? null);
  return <span className="grid h-12 w-16 shrink-0 place-items-center overflow-hidden rounded-md bg-muted text-muted-foreground">
    {url ? <img src={url} alt="" className="size-full object-cover" /> : <Film className="size-4" aria-hidden="true" />}
  </span>;
}

function BatchCutPlayback({ endpoint, payload, version }: { endpoint: string; payload: string; version: number }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (url) videoRef.current?.scrollIntoView({ block: "nearest" });
  }, [url]);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;
    const load = async () => {
      if (controller.signal.aborted) return;
      try {
        const response = await authFetch(endpoint, {
          method: "POST", headers: { "content-type": "application/json" }, body: payload, signal: controller.signal,
        });
        if (!response.ok) {
          const detail = await response.json().catch(() => ({}));
          throw new Error(detail.error || "整条预览暂时无法播放。");
        }
        const video = await response.blob();
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(video);
        setUrl(objectUrl);
      } catch (failure) {
        if (!controller.signal.aborted) setError(errorMessage(failure));
      }
    };
    queueMicrotask(() => void load());
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [endpoint, payload, attempt]);

  if (error) return <div className="flex flex-wrap items-center gap-2 text-sm" role="alert">
    <span className="text-destructive">{error}</span>
    <Button type="button" variant="outline" size="sm" onClick={() => { setError(""); setUrl(null); setAttempt((value) => value + 1); }}>重试预览</Button>
  </div>;
  if (!url) return <p role="status" className="text-sm text-muted-foreground">正在准备整条预览…</p>;
  return <video ref={videoRef} aria-label={`版本 ${version} 的整条预览`} data-testid="batch-cut-playback"
    controls controlsList="nodownload" autoPlay playsInline className="max-h-80 w-full rounded-lg bg-black" src={url}
    onError={() => setError("播放器无法读取这条预览。")} />;
}

function BatchJobRow({ projectId, job, title, retrying, retryCredits, onRetry }: {
  projectId: string;
  job: Job;
  title: string;
  retrying: string | null;
  retryCredits: number | null;
  onRetry: () => void;
}) {
  const [showVideo, setShowVideo] = useState(false);
  const playback = useRenderOutputPlayback(projectId, job.status === "succeeded" ? job.id : null, showVideo);
  const failed = job.status === "failed" || job.status === "blocked";
  const label = job.status === "succeeded" ? "已完成" : failed ? "渲染失败" : job.status === "queued" ? "排队中" : "处理中";
  return <li className="space-y-2 py-2 text-sm">
    <div className="flex items-center justify-between gap-3">
      <span>{title} · {label} · {new Date(job.createdAt).toLocaleTimeString("zh-CN")}{job.failureMessage && failed ? ` · ${job.failureMessage}` : ""}</span>
      {failed && <Button variant="outline" size="sm" disabled={retrying !== null} onClick={onRetry}>
        {retrying === job.id ? "正在提交…" : `重试${retryCredits === null ? "" : `（${retryCredits} 积分）`}`}
      </Button>}
      {job.status === "succeeded" && <Button variant="outline" size="sm" onClick={() => setShowVideo((show) => !show)}>{showVideo ? "收起成片" : "查看成片"}</Button>}
    </div>
    {showVideo && playback.loading && !playback.url && <p role="status">正在读取成片…</p>}
    {showVideo && playback.error && <p role="alert" className="text-destructive">{playback.error}</p>}
    {showVideo && playback.url && <div className="space-y-2">
      <video controls playsInline className="max-h-80 w-full rounded bg-black" src={playback.url} />
      <a className="underline" href={playback.url} download={`${title}-${job.id}.mp4`}>下载成片</a>
    </div>}
  </li>;
}

async function readJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await authFetch(url, init);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "批量混剪请求失败");
  return body as T;
}

function postJson<T>(url: string, body: unknown) {
  return readJson<T>(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "批量混剪请求失败";
}
