"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type Dispatch, type SetStateAction } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, ChevronLeft, ChevronRight, LocateFixed, Play, X } from "lucide-react";
import { getRallyCatalog, getRenderJob, getTimelineRevision, type AssemblyRevision, type RallyCatalogProjection, type TimelineRevision } from "@/lib/script-driven-editing/client";
import type { AutoCutWorkflowRenderProps } from "@/components/moyag/views/modern/script-driven-editing-mvp";
import { canConverseAgentExecution } from "@/components/moyag/views/modern/script-driven-editing-mvp";
import { useSourceMediaPlayback } from "@/components/moyag/use-source-media-playback";
import { sourceRangesOverlap } from "@/lib/assembly-planner/source-range-safety";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
const styles = {"candidates": "canvas-relations-candidates", "composition": "canvas-relations-composition", "compositionHeader": "canvas-relations-compositionHeader", "disclosure": "canvas-relations-disclosure", "duration": "canvas-relations-duration", "empty": "canvas-relations-empty", "error": "canvas-relations-error", "eyebrow": "canvas-relations-eyebrow", "generate": "canvas-relations-generate", "hint": "canvas-relations-hint", "muted": "canvas-relations-muted", "ordinal": "canvas-relations-ordinal", "output": "canvas-relations-output", "outputHeading": "canvas-relations-outputHeading", "outputSequence": "canvas-relations-outputSequence", "outputShot": "canvas-relations-outputShot", "play": "canvas-relations-play", "reason": "canvas-relations-reason", "reveal": "canvas-relations-reveal", "sequence": "canvas-relations-sequence", "sequenceCaption": "canvas-relations-sequenceCaption", "sequenceShot": "canvas-relations-sequenceShot", "shot": "canvas-relations-shot", "shotLabel": "canvas-relations-shotLabel", "source": "canvas-relations-source", "stillFallback": "canvas-relations-stillFallback", "thumbnail": "canvas-relations-thumbnail"};

export type CanvasShot = { id: string; sourceId: string; title: string; start: number | null; end: number | null; beatId?: string; selectable: boolean; reason: string };
export function sourceIdentity(nodeId: string) { return nodeId.replace(/^(project-source-|source-media-)/, ""); }
export function assemblyShots(assembly: AssemblyRevision | null): CanvasShot[] {
  if (!assembly) return [];
  const selected = assembly.selections.filter(s => s.status === "selected").flatMap(s => assembly.candidates.filter(c => c.candidateId === s.candidateId && c.beatId === s.beatId));
  return assembly.candidates.map(c => {
    const tb = c.provenance?.sourceTimeBase as { numerator?: number; denominator?: number } | undefined;
    const validTime = Number.isFinite(tb?.numerator) && Number.isFinite(tb?.denominator) && tb!.numerator! > 0 && tb!.denominator! > 0;
    const factor = validTime ? tb!.numerator! / tb!.denominator! : null;
    const conflict = selected.some(s => s.beatId !== c.beatId && sourceRangesOverlap(c, s));
    const verified = c.finalDecision === "accept" && Boolean(c.evidenceSpanId);
    return { id: c.candidateId, sourceId: c.sourceMediaId, beatId: c.beatId, title: `候选 ${c.rank}`, start: factor === null || c.sourceInPts === undefined ? null : c.sourceInPts * factor, end: factor === null || c.sourceOutPts === undefined ? null : c.sourceOutPts * factor, selectable: verified && !conflict, reason: conflict ? "与其他已选镜头区间重叠" : !verified ? "待验证，暂不能选用" : c.semanticReason || c.deterministicReason || "可选用" };
  });
}
export function outputShots(revision: TimelineRevision): CanvasShot[] {
  return revision.timeline.tracks.filter(t => t.kind === "video").flatMap(t => t.clips).sort((a, b) => a.timelineStartTicks - b.timelineStartTicks).map((c, i) => {
    const source = revision.mediaCatalog.sources.find(s => s.id === c.mediaId);
    const tb = source?.sourceTimeBase;
    const factor = tb && tb.denominator > 0 && tb.numerator > 0 ? tb.numerator / tb.denominator : null;
    return { id: c.id, sourceId: c.mediaId, title: `镜头 ${String(i + 1).padStart(2, "0")}`, start: factor === null || c.sourceInPts === undefined ? null : c.sourceInPts * factor, end: factor === null || c.sourceOutPts === undefined ? null : c.sourceOutPts * factor, selectable: false, reason: "本版实际使用的片段" };
  });
}
const time = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toFixed(1).padStart(4, "0")}`;
const range = (shot: CanvasShot) => shot.start === null || shot.end === null ? "时间范围待确认" : `${time(shot.start)}–${time(shot.end)}`;

type Relations = {
  projectId: string; workflow: AutoCutWorkflowRenderProps; shots: CanvasShot[]; chosen: CanvasShot[];
  expanded: string | null; setExpanded: (id: string | null) => void;
  highlighted: string | null; linkedSource: string | null; highlight: (id: string | null) => void; locate: (id: string) => void;
  selectedRallyIds: string[]; setSelectedRallyIds: Dispatch<SetStateAction<string[]>>;
  locked: boolean; busy: boolean; error: string | null; rallyMode: boolean;
  choose: (shot: CanvasShot) => void; generate: () => void;
  canGenerate: boolean; preview: (shot: CanvasShot) => void;
};
const Context = createContext<Relations | null>(null);
export const useCanvasShotRelations = () => useContext(Context);
export function CanvasShotRelationsProvider({ projectId, workflow, assembly, onLocate, onSubmitRallies, children }: {
  projectId: string; workflow: AutoCutWorkflowRenderProps; assembly: AssemblyRevision | null;
  onLocate: (sourceId: string) => void; onSubmitRallies: (ids: readonly string[]) => Promise<void>; children: ReactNode;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [linkedSource, setLinkedSource] = useState<string | null>(null);
  const highlight = (id: string | null) => { setHighlighted(id); setLinkedSource(id); };
  const [previewShot, setPreviewShot] = useState<CanvasShot | null>(null);
  const [catalog, setCatalog] = useState<RallyCatalogProjection | null>(null);
  const [selectedRallyIds, setSelectedRallyIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const execution = workflow.agentExecution;
  const identity = execution?.tableTennis?.catalog;
  const identityKey = JSON.stringify(identity ?? null);
  const rallyMode = execution?.skillBinding?.id === "table-tennis-rally" && Boolean(identity && execution.skillLoadEvidence && execution.skillRoute);
  const persisted = execution?.tableTennis?.selection;
  const persistedKey = JSON.stringify(persisted ?? null);
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) { setCatalog(null); setSelectedRallyIds([]); setError(null); } });
    if (rallyMode && execution && identity) void getRallyCatalog(projectId, execution.id).then(result => {
      if (cancelled) return;
      if (result.operationId !== identity.operationId || result.catalogDigest !== identity.catalogDigest || result.directoryDigest !== identity.directoryDigest || result.sourceSnapshotDigest !== identity.sourceSnapshotDigest) throw Error("候选目录已更新，请刷新后重新选择");
      setCatalog(result);
    }).catch(e => { if (!cancelled) setError(e.message || "读取候选失败"); });
    return () => { cancelled = true; };
  // Identity, not changing polling object references, scopes this request.
  }, [projectId, execution?.id, rallyMode, identityKey]);
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled && persisted && persisted.catalogOperationId === identity?.operationId) setSelectedRallyIds([...persisted.rallyIds]); });
    return () => { cancelled = true; };
  }, [persistedKey, identityKey]);
  useEffect(() => {
    if (!highlighted) return;
    const timer = window.setTimeout(() => { setHighlighted(null); setLinkedSource(null); }, 1500);
    return () => window.clearTimeout(timer);
  }, [highlighted]);
  const shots = useMemo(() => rallyMode ? (catalog?.rallyCatalog || []).map((c, i): CanvasShot => ({ id: c.rallyId, sourceId: c.sourceMediaId, title: c.title || `回合 ${i + 1}`, start: Number.isFinite(c.startSeconds) ? c.startSeconds! : null, end: Number.isFinite(c.endSeconds) ? c.endSeconds! : null, selectable: true, reason: c.status === "eligible" ? "可选用" : "待复核，请先预览" })) : assemblyShots(assembly), [assembly, catalog, rallyMode]);
  const chosen = rallyMode ? selectedRallyIds.flatMap(id => shots.filter(s => s.id === id)) : [...(assembly?.selections || [])].filter(s => s.status === "selected").sort((a,b) => a.ordinal-b.ordinal).flatMap(selection => shots.filter(s => s.id === selection.candidateId && s.beatId === selection.beatId));
  const legacyEditable = !execution && workflow.autoCutRun?.status === "awaiting_user_selection" && workflow.autoCutRun?.assemblyRevisionId === assembly?.id;
  const locked = busy || workflow.busyAction !== null || (rallyMode ? !catalog || Boolean(persisted) || !canConverseAgentExecution(execution) : !legacyEditable);
  const choose = async (shot: CanvasShot) => {
    if (locked || busyRef.current || !shot.selectable) return;
    highlight(shot.sourceId);
    if (rallyMode) { setSelectedRallyIds(ids => ids.includes(shot.id) ? ids.filter(id => id !== shot.id) : [...ids, shot.id]); return; }
    if (!shot.beatId) return;
    busyRef.current = true; setBusy(true); setError(null);
    try { await workflow.replaceCandidate({ beatId: shot.beatId, candidateId: shot.id }); }
    catch(e) { setError(e instanceof Error ? e.message : "保存选择失败，请重试"); }
    finally { busyRef.current = false; setBusy(false); }
  };
  const canGenerate = !locked && chosen.length > 0 && chosen.every(s => s.selectable) && (rallyMode || (assembly?.selections.every(s => s.status === "selected" && s.candidateId) && !workflow.autoCutRun?.secondPassUnmatchedRequirements.length)) === true;
  const generate = async () => {
    if (!canGenerate || busyRef.current) return;
    busyRef.current = true; setBusy(true); setError(null);
    try { if (rallyMode) await onSubmitRallies(selectedRallyIds); else await workflow.approveCandidateDraft(); }
    catch(e) { setError(e instanceof Error ? e.message : "提交失败，请重试"); }
    finally { busyRef.current = false; setBusy(false); }
  };
  const locate = (sourceId: string) => { setLinkedSource(null); setExpanded(sourceId); setHighlighted(sourceId); onLocate(sourceId); };
  return <Context.Provider value={{ projectId, workflow, shots, chosen, expanded, setExpanded, highlighted, linkedSource, highlight, locate, selectedRallyIds, setSelectedRallyIds, locked, busy, error: error || workflow.phaseErrors.assembly?.message || null, rallyMode, choose, generate, canGenerate, preview: setPreviewShot }}>{children}{previewShot ? <ShotPreview shot={previewShot} projectId={projectId} onClose={() => setPreviewShot(null)} /> : null}</Context.Provider>;
}

export function SourceCandidates({ sourceId }: { sourceId: string }) {
  const ctx = useCanvasShotRelations();
  const reduce = useReducedMotion();
  if (!ctx) return null;
  const shots = ctx.shots.filter(s => s.sourceId === sourceId);
  const chosen = ctx.chosen.filter(s => s.sourceId === sourceId);
  const open = ctx.expanded === sourceId;
  const finishedWithoutCandidates = !shots.length && (ctx.workflow.renderJob?.status === "succeeded" || ctx.workflow.autoCutRun?.status === "succeeded" || ctx.workflow.agentExecution?.status === "succeeded");
  return <div data-no-pan className={styles.source} onMouseEnter={() => ctx.highlight(sourceId)} onMouseLeave={() => ctx.highlight(null)} onPointerDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
    <button className={styles.disclosure} aria-expanded={open} aria-label={`展开候选 · ${ctx.workflow.sources.find(s => s.id === sourceId)?.originalName || sourceId}`} onClick={() => ctx.setExpanded(open ? null : sourceId)}><span>{shots.length ? `${shots.length} 个候选镜头` : "候选镜头"}<span className={styles.muted}> · {chosen.length ? `已选 ${chosen.length}` : shots.length ? "展开挑选" : finishedWithoutCandidates ? "本次未提供" : "等待分析"}</span></span><ChevronDown size={15} style={{ transform: open ? "rotate(180deg)" : undefined }} /></button>
    <AnimatePresence initial={false}>{open ? <motion.div key="candidates" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 200 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: reduce ? 0 : .18 }} className={styles.reveal}>
      {shots.length ? <div className={styles.candidates} aria-label="该素材的候选镜头" onWheel={e => e.stopPropagation()}>{shots.map(shot => { const selected = ctx.chosen.some(c => c.id === shot.id && c.beatId === shot.beatId); return <div key={`${shot.beatId || "rally"}:${shot.id}`} className={styles.shot} data-selected={selected || undefined}>
        <button className={styles.thumbnail} onClick={() => ctx.preview(shot)} aria-label={`预览${shot.title} ${range(shot)}`}><ShotStill projectId={ctx.projectId} shot={shot} /><span className={styles.play}><Play size={16}/></span><span className={styles.duration}>{range(shot)}</span></button>
        <div className={styles.shotLabel}><span title={shot.reason}>{shot.title}</span><button disabled={ctx.locked || !shot.selectable || (!ctx.rallyMode && selected)} aria-label={`${selected ? "已选" : "选用"}${shot.title} ${range(shot)}`} aria-pressed={selected} title={shot.reason} onClick={() => ctx.choose(shot)}>{selected ? <Check size={15}/> : "+"}</button></div>
        <p title={shot.reason} className={styles.reason}>{shot.beatId ? `镜头 ${String(ctx.workflow.scriptCompilation?.storySpec?.beats.find(b => b.id === shot.beatId)?.ordinal || "—").padStart(2,"0")} · ` : ""}{shot.reason}</p>
      </div>; })}</div> : <p className={styles.empty}>{ctx.error || (finishedWithoutCandidates ? "这次任务没有返回可选择的候选片段，可在对话中要求提供候选。" : "分析完成后，候选片段会出现在这里。")}</p>}
    </motion.div> : null}</AnimatePresence>
  </div>;
}
export function ShotStill({ projectId, shot }: { projectId: string; shot: CanvasShot }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => setVisible(entries.some(entry => entry.isIntersecting)), { rootMargin: "120px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const playback = useSourceMediaPlayback(!visible || shot.start === null ? null : `/api/video/editing/projects/${encodeURIComponent(projectId)}/source-media/${encodeURIComponent(shot.sourceId)}/preview`);
  return <div ref={host} style={{width:"100%",height:"100%"}}>{playback.url ? <video muted playsInline preload="metadata" src={playback.url} onLoadedMetadata={e => { e.currentTarget.currentTime = representativeFrameTime(shot.start ?? 0, shot.end ?? e.currentTarget.duration); }} aria-hidden="true" /> : <span className={styles.stillFallback}>{playback.error ? "预览不可用" : "片段"}</span>}</div>;
}
function ShotPreview({ shot, projectId, onClose }: { shot: CanvasShot; projectId: string; onClose: () => void }) {
  const playback = useSourceMediaPlayback(`/api/video/editing/projects/${encodeURIComponent(projectId)}/source-media/${encodeURIComponent(shot.sourceId)}/preview`);
  const video = useRef<HTMLVideoElement>(null);
  // Radix restores focus and handles Escape, keyboard trapping and overlay dismissal.
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="!max-w-3xl bg-neutral-950 text-neutral-100"><DialogHeader><DialogTitle>{shot.title}</DialogTitle><DialogDescription>{range(shot)} · {shot.reason}</DialogDescription></DialogHeader>{playback.url && shot.start !== null && shot.end !== null ? <video ref={video} src={playback.url} controls autoPlay playsInline className="aspect-video w-full bg-black" onLoadedMetadata={e => { e.currentTarget.currentTime = shot.start!; }} onPlay={e => { if (e.currentTarget.currentTime >= shot.end! || e.currentTarget.currentTime < shot.start!) e.currentTarget.currentTime = shot.start!; }} onSeeking={e => { if (e.currentTarget.currentTime < shot.start!) e.currentTarget.currentTime = shot.start!; if (e.currentTarget.currentTime > shot.end!) e.currentTarget.currentTime = shot.end!; }} onTimeUpdate={e => { if (e.currentTarget.currentTime >= shot.end!) e.currentTarget.pause(); }}/> : <p role="status">{playback.error || (shot.start === null ? "缺少片段时间范围，暂不能预览" : "正在载入片段…")}</p>}</DialogContent></Dialog>;
}


export function CanvasSelectionStrip({ position, scale, onMove, canMove }: { canMove: boolean; position: {x:number;y:number}; scale: number; onMove: (p:{x:number;y:number})=>void }) {
  const ctx = useCanvasShotRelations();
  const drag = useRef<{x:number;y:number;origin: typeof position} | null>(null);
  if (!ctx || !ctx.shots.length) return null;
  return <section data-no-pan data-testid="canvas-selection-strip" aria-label="我的镜头组合" className={styles.composition} style={{left:position.x,top:position.y}} onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
    <div className={styles.compositionHeader} onPointerDown={e=>{ if (!canMove || e.button!==0 || (e.target as HTMLElement).closest("button")) return; drag.current={x:e.clientX,y:e.clientY,origin:position};e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e=>{if(drag.current)onMove({x:drag.current.origin.x+(e.clientX-drag.current.x)/scale,y:drag.current.origin.y+(e.clientY-drag.current.y)/scale});}} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
      <div><p className={styles.eyebrow}>MY CUT / 我的选择</p><h3>{ctx.chosen.length ? `${ctx.chosen.length} 个镜头，组成我的版本` : "从候选中挑选你的镜头"}</h3></div>
      <button className={styles.generate} disabled={!ctx.canGenerate} onClick={ctx.generate}>{ctx.busy ? "正在提交…" : ctx.locked ? (ctx.workflow.autoCutRun?.status === "succeeded" || ctx.workflow.agentExecution?.tableTennis?.lineages.userSelected?.renderJobId ? "已生成我的版本" : "已提交 / 等待处理") : "生成我的版本"}<ChevronRight size={16}/></button>
    </div>
    <p className={styles.hint}>{ctx.rallyMode ? "按下方顺序生成 · 推荐成片单独保留" : "按分镜顺序组合 · 在素材候选中替换镜头"}</p>
    <ol className={styles.sequence} onWheel={e=>e.stopPropagation()}>{ctx.chosen.map((shot,i)=><li key={`${shot.beatId || "rally"}:${shot.id}`}><button className={styles.sequenceShot} onMouseEnter={()=>ctx.highlight(shot.sourceId)} onMouseLeave={()=>ctx.highlight(null)} onFocus={()=>ctx.highlight(shot.sourceId)} onClick={()=>ctx.locate(shot.sourceId)} title={`定位来源 · ${range(shot)}`}><ShotStill projectId={ctx.projectId} shot={shot}/><span>{String(i+1).padStart(2,"0")}</span></button><div className={styles.sequenceCaption}><span>{range(shot)}</span>{ctx.rallyMode && !ctx.locked ? <><button aria-label={`镜头 ${i+1} 前移`} disabled={i===0} onClick={()=>ctx.setSelectedRallyIds(ids=>{const next=[...ids];[next[i-1],next[i]]=[next[i],next[i-1]];return next;})}><ChevronLeft size={14}/></button><button aria-label={`移除镜头 ${i+1}`} onClick={()=>ctx.choose(shot)}><X size={14}/></button></> : null}</div></li>)}</ol>
    {!ctx.chosen.length ? <p className={styles.empty}>展开素材下方的候选，点 + 选用。</p> : null}
    {ctx.error ? <p className={styles.error} role="alert">{ctx.error}</p> : null}
    {!ctx.locked && !ctx.canGenerate && ctx.chosen.length ? <p className={styles.hint}>请补齐分镜，并处理待验证或重叠的片段后生成。</p> : null}
  </section>;
}

export function OutputSourceStrip({ projectId, jobId }: { projectId: string; jobId?: string | null }) {
  const ctx = useCanvasShotRelations();
  const [result,setResult] = useState<{jobId:string;shots:CanvasShot[];error?:string} | null>(null);
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    let cancelled=false;
    if (!jobId) return;
    void getRenderJob(projectId,jobId).then(async job=>{
      if(job.id!==jobId || !job.timelineRevisionId) throw Error("成片来源暂不可用");
      const revision=await getTimelineRevision(job.timelineRevisionId);
      if(revision.id!==job.timelineRevisionId || revision.projectId!==projectId) throw Error("成片来源暂不可用");
      if(!cancelled)setResult({jobId,shots:outputShots(revision)});
    }).catch(()=>{if(!cancelled)setResult({jobId,shots:[],error:"成片来源暂不可用"});});
    return ()=>{cancelled=true;};
  },[projectId,jobId,retry]);
  if (!ctx || !jobId) return null;
  const current=result?.jobId===jobId?result:null;
  return <div data-no-pan className={styles.output} onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()} data-testid="output-source-strip"><div className={styles.outputHeading}><span>本版镜头</span><span>{current?.shots.length ? `${current.shots.length} 段 · 点按追溯素材` : current?.error ? <button onClick={()=>setRetry(v=>v+1)}>来源暂不可用 · 重试</button> : current ? "此版本没有视频片段" : "读取来源…"}</span></div><ol className={styles.outputSequence}>{current?.shots.map((shot,i)=>{
    const source=ctx.workflow.sources.find(s=>s.id===shot.sourceId);
    return <li key={shot.id}><button disabled={!source} onClick={()=>ctx.locate(shot.sourceId)} title={`${source?.originalName || "素材已不可用"} · ${range(shot)}`} className={styles.outputShot}><span className={styles.ordinal}>{String(i+1).padStart(2,"0")}</span><span><strong>{source?.originalName || "素材已不可用"}</strong><small>{range(shot)}</small></span><LocateFixed size={14}/></button></li>;
  })}</ol></div>;
}

/** Only the active source-to-selection relationship is drawn, never a permanent mesh. */
export function CanvasRelationLinks({ sources, target }: { sources: readonly {id:string;x:number;y:number}[]; target:{x:number;y:number} }) {
  const ctx=useCanvasShotRelations();
  if(!ctx?.linkedSource || !ctx.chosen.some(s=>s.sourceId===ctx.linkedSource))return null;
  const source=sources.find(s=>sourceIdentity(s.id)===ctx.linkedSource);
  if(!source)return null;
  const x=source.x+480,y=source.y+382,tx=target.x,ty=target.y+100;
  return <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] h-full w-full overflow-visible"><path d={`M ${x} ${y} C ${x+100} ${y}, ${tx-100} ${ty}, ${tx} ${ty}`} stroke="#d28b80" strokeWidth="1" strokeOpacity=".6" fill="none" vectorEffect="non-scaling-stroke"/><circle cx={tx} cy={ty} r="3" fill="#d28b80"/></svg>;
}

/** An interior frame avoids fade-in black without changing the actual edit range. */
export function representativeFrameTime(start: number, end: number) {
  if (!Number.isFinite(start) || start < 0) return 0;
  if (!Number.isFinite(end) || end <= start) return start;
  return start + Math.min(2.5, (end - start) * .35);
}

export function CanvasSourceIndex({ sources, onUpload, uploadDisabled }: { sources: readonly {id:string;title:string}[]; onUpload:()=>void; uploadDisabled:boolean }) {
  const ctx = useCanvasShotRelations();
  if (!ctx || sources.length <= 4) return null;
  return <section data-no-pan data-testid="canvas-source-index" className="canvas-source-index" onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
    <header><span>素材 / {sources.length}</span><button type="button" disabled={uploadDisabled} onClick={onUpload}>＋ 上传素材</button></header>
    <div onWheel={e=>e.stopPropagation()}>{sources.map((source,i)=>{
      const id=sourceIdentity(source.id), shots=ctx.shots.filter(s=>s.sourceId===id), chosen=ctx.chosen.filter(s=>s.sourceId===id);
      const shot=shots.find(s=>s.start!==null) || {id,sourceId:id,title:source.title,start:0,end:null,selectable:false,reason:""};
      return <button key={id} title={source.title} aria-label={`查看素材 ${i+1} · ${source.title}`} onClick={()=>ctx.locate(id)}>
        <span className="canvas-source-index-frame"><ShotStill projectId={ctx.projectId} shot={shot}/><b>{String(i+1).padStart(2,"0")}</b></span>
        <strong>{source.title}</strong><small>{shots.length} 个候选{chosen.length ? ` · 已选 ${chosen.length}` : ""}</small>
      </button>;
    })}</div>
  </section>;
}
