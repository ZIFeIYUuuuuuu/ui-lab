"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Play, Undo2, X } from "lucide-react";
import { applyTimelineCommand, branchManualTimelineWorkspace, createManualRenderJob, getRenderJob, getTimelineRevision, type TimelineRevision, type SourceMedia, type RenderJob } from "@/lib/script-driven-editing/client";
import { useRenderOutputPlayback } from "@/components/moyag/use-render-output-playback";
import { useSourceMediaPlayback } from "@/components/moyag/use-source-media-playback";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { outputShots, ShotStill, useCanvasShotRelations, representativeFrameTime, type CanvasShot } from "./canvas-shot-relations";

const MIME = "application/x-moyag-source";
const PAGE_SIZE = 4;
const pos = { sourceX:80, candidateX:650, outputX:1250, top:80, row:142 };
const ReviewContext = createContext<ReturnType<typeof useReview> | null>(null);
const useCutReview = () => useContext(ReviewContext);
const keyFor = (project:string, job:string) => `moyag:cut-review:${project}:${job}`;
const errorText = (e:unknown) => e instanceof Error ? e.message : "操作失败，请重试";
export const reviewClips = (revision:TimelineRevision) => revision.timeline.tracks.filter(t=>t.kind==="video").flatMap(t=>t.clips).sort((a,b)=>a.timelineStartTicks-b.timelineStartTicks);

function useReview(projectId:string, jobId:string|null, initialLoading:boolean, onReveal:()=>void, onReturn:()=>void) {
  const [loadedJobId,setLoadedJobId]=useState<string|null>(null);
  const [original,setOriginal]=useState<TimelineRevision|null>(null);
  const [draft,setDraft]=useState<TimelineRevision|null>(null);
  const [job,setJob]=useState<RenderJob|null>(null);
  const [ack,setAck]=useState(false);
  const observedCompletion=useRef<{projectId:string;jobId:string|null}|null>(null);
  const [completedNoticeId,setCompletedNoticeId]=useState<string|null>(null);
  useEffect(()=>{
    if(initialLoading)return;
    const previous=observedCompletion.current;
    if(previous?.projectId===projectId && jobId && previous.jobId!==jobId)setCompletedNoticeId(jobId);
    else if(previous?.projectId!==projectId)setCompletedNoticeId(null);
    observedCompletion.current={projectId,jobId};
  },[initialLoading,projectId,jobId]);
  const [visible,setVisible]=useState(false);
  const [fitRequest,setFitRequest]=useState(0);
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  const [error,setError]=useState<string|null>(null);
  const [retry,setRetry]=useState(0);
  const [history,setHistory]=useState<CanvasShot[]>([]);
  const [page,setPage]=useState(0);
  const [sourcePage,setSourcePage]=useState(0);
  const [hover,setHover]=useState<string|null>(null);
  const [picked,setPicked]=useState<string|null>(null);
  const [pending,setPending]=useState<{sourceId:string;shot:CanvasShot;start?:number}|null>(null);
  const [rendering,setRendering]=useState<RenderJob|null>(null);
  const [renderAttempt,setRenderAttempt]=useState("initial");
  const [notice,setNotice]=useState("");
  const video=useRef<HTMLVideoElement>(null);
  const draftRef=useRef<TimelineRevision|null>(null);
  // Keep the workspace mounted when a render arrives, but discard state from
  // the old review scope before the browser can paint it.
  const scope = `${projectId}:${jobId}`;
  const activeScope = useRef<string|null>(scope);
  useLayoutEffect(()=>{
    activeScope.current=scope;
    setLoadedJobId(null);setOriginal(null);setDraft(null);setJob(null);
    setAck(false);setVisible(false);setBusy(false);setError(null);setHistory([]);
    setPage(0);setSourcePage(0);setHover(null);setPicked(null);setPending(null);
    setRendering(null);setRenderAttempt("initial");setNotice("");
    draftRef.current=null;lock.current=false;
    return()=>{activeScope.current=null;};
  },[scope]);
  useEffect(()=>{
    let cancelled=false;
    if(!jobId)return;
    // Restore acknowledgement before async draft reads can paint a completion notice.
    try { const view=sessionStorage.getItem(keyFor(projectId,jobId));setAck(view==="confirmed" || view==="sources" || sessionStorage.getItem(keyFor(projectId,jobId)+":ack")==="true"); } catch { /* optional display persistence */ }
    void getRenderJob(projectId,jobId).then(async result=>{
      if(result.id!==jobId || result.status!=="succeeded")throw Error("成片尚未完成");
      const revision=await getTimelineRevision(result.timelineRevisionId);
      if(revision.id!==result.timelineRevisionId || revision.projectId!==projectId)throw Error("成片来源校验失败");
      if(cancelled)return;
      setOriginal(revision);setDraft(revision);draftRef.current=revision;setJob(result);setError(null);
      try {
        const stored=JSON.parse(sessionStorage.getItem(keyFor(projectId,jobId)+":draft") || "null") as {revisionId?:string;renderId?:string;pendingRenderId?:string;history?:CanvasShot[];renderAttempt?:string}|null;
        if(stored?.renderAttempt)setRenderAttempt(stored.renderAttempt);
        if(stored?.revisionId){
          const restored=await getTimelineRevision(stored.revisionId);
          if(cancelled)return;
          if(restored.projectId===projectId && restored.origin==="manual"){draftRef.current=restored;setDraft(restored);if(Array.isArray(stored.history))setHistory(stored.history.filter(h=>h && typeof h.id==="string" && typeof h.sourceId==="string" && Number.isFinite(h.start) && Number.isFinite(h.end)));}
        }
        if(stored?.pendingRenderId){const pendingJob=await getRenderJob(projectId,stored.pendingRenderId);if(cancelled)return;if(pendingJob.timelineRevisionId===draftRef.current?.id){setRendering(pendingJob);setBusy(true);lock.current=true;}}
        if(stored?.renderId){const finished=await getRenderJob(projectId,stored.renderId);if(cancelled)return;if(finished.status==="succeeded"&&finished.timelineRevisionId===draftRef.current?.id){setOriginal(draftRef.current);setJob(finished);}}
      }catch { /* The original server revision remains available if a saved draft was removed. */ }
      if(!cancelled)setLoadedJobId(jobId);
    }).catch(e=>{if(!cancelled)setError(errorText(e));});
    return()=>{cancelled=true;};
  },[projectId,jobId,retry]);
  useEffect(()=>{
    if(!rendering)return;
    let cancelled=false;
    const timer=setTimeout(()=>{void getRenderJob(projectId,rendering.id).then(async next=>{
      if(cancelled)return;
      if(next.status==="succeeded"){
        const revision=await getTimelineRevision(next.timelineRevisionId);
        if(revision.projectId!==projectId || revision.id!==draftRef.current?.id)throw Error("成片与当前草稿不一致");
        if(cancelled)return;
        setOriginal(revision);setJob(next);setHistory([]);setNotice("新版本已完成");try{sessionStorage.setItem(keyFor(projectId,jobId!)+":draft",JSON.stringify({revisionId:revision.id,renderId:next.id}));}catch{}setRendering(null);setBusy(false);lock.current=false;
      }else if(["failed","cancelled","blocked"].includes(next.status)){setRenderAttempt(next.id);try{sessionStorage.setItem(keyFor(projectId,jobId!)+":draft",JSON.stringify({revisionId:draftRef.current?.id,renderId:job?.id,history,renderAttempt:next.id}));}catch{}setError(next.failureMessage || (next.status==="blocked"?"生成受阻，请先解决素材或服务问题；修改已保留。":"生成未完成，修改已保留，可以重试"));setRendering(null);setBusy(false);lock.current=false;}
      else setRendering(next);
    }).catch(e=>{if(!cancelled){setError(errorText(e));setRendering(null);setBusy(false);lock.current=false;}});},1500);
    return()=>{cancelled=true;clearTimeout(timer);};
  },[rendering,projectId]);
  const leave=()=>{setVisible(false);setPicked(null);setHover(null);if(jobId)try{sessionStorage.setItem(keyFor(projectId,jobId),"sources");}catch{} onReturn();};
  const dismissNotice=()=>{setAck(true);if(jobId)try{sessionStorage.setItem(keyFor(projectId,jobId)+":ack","true");}catch{}};
  const reveal=()=>{setAck(true);setVisible(true);if(jobId)try{sessionStorage.setItem(keyFor(projectId,jobId),"confirmed");sessionStorage.setItem(keyFor(projectId,jobId)+":ack","true");}catch{} setFitRequest(value=>value+1);};
  const saveReplacement=async(sourceId:string,shot:CanvasShot,start:number,end:number,undo=false)=>{
    if(lock.current || !draftRef.current)return;
    lock.current=true;setBusy(true);setError(null);
    try{
      let current=draftRef.current;
      if(current.origin!=="manual"){
        const before=current;
        const id=await branchManualTimelineWorkspace(projectId,current.id);
        current=await getTimelineRevision(id);
        if(activeScope.current!==scope)return;
        if(current.projectId!==projectId)throw Error("草稿项目不匹配");
        draftRef.current=current;
        if(JSON.stringify(reviewClips(current))!==JSON.stringify(reviewClips(before))){setDraft(current);throw Error("已有更新的编辑草稿，已载入，请检查后重新选择替换位置");}
      }
      const result=await applyTimelineCommand({timelineRevisionId:current.id,baseRevision:current.sequence,commandId:`canvas-replace:${crypto.randomUUID()}`,command:{type:"ReplaceProjectMedia",clipId:shot.id,sourceMediaId:sourceId,startSeconds:start,endSeconds:end}});
      const next:TimelineRevision={...current,id:result.timelineRevisionId,sequence:result.revision,parentRevisionId:current.id,timeline:result.timeline,mediaCatalog:result.mediaCatalog,origin:"manual"};
      if(activeScope.current!==scope)return;
      draftRef.current=next;setDraft(next);try{sessionStorage.setItem(keyFor(projectId,jobId!)+":draft",JSON.stringify({revisionId:next.id,renderId:job?.id,history:undo?history.slice(0,-1):[...history,shot]}));}catch{} setHistory(previous=>undo?previous.slice(0,-1):[...previous,shot]);setPending(null);setPicked(null);setNotice(undo?"已撤销替换":"已替换候选 · 等待生成新版本");
    }catch(e){if(activeScope.current===scope)setError(errorText(e));}
    finally{if(activeScope.current===scope){lock.current=false;setBusy(false);}}
  };
  const dirty=Boolean(draft && original && JSON.stringify(reviewClips(draft))!==JSON.stringify(reviewClips(original)));
  const generate=async()=>{
    if(lock.current || !dirty || !draft)return;
    lock.current=true;setBusy(true);setError(null);
    try{
      const width=video.current?.videoWidth, height=video.current?.videoHeight;
      if(!width || !height)throw Error("请等待原成片载入，以保留正确画幅");
      const next=await createManualRenderJob(projectId,draft.id,`canvas-version:${draft.id}:${renderAttempt}`,{width,height,audioTrackCount:1});
      if(activeScope.current===scope){setRendering(next);try{sessionStorage.setItem(keyFor(projectId,jobId!)+":draft",JSON.stringify({revisionId:draft.id,renderId:job?.id,pendingRenderId:next.id,history}));}catch{}}
    }catch(e){if(activeScope.current===scope){lock.current=false;setBusy(false);setError(errorText(e));}}
  };
  const attachVideo=(element:HTMLVideoElement|null)=>{video.current=element;};
  const seekShot=(shot:CanvasShot)=>{const current=draftRef.current;if(!current)return;const clip=reviewClips(current).find(c=>c.id===shot.id);if(clip&&video.current){video.current.currentTime=clip.timelineStartTicks/current.timeline.timeScale;setHover(shot.id);}};
  return {fitRequest,fitViewport:onReveal,attachVideo,seekShot,projectId,jobId,original:loadedJobId===jobId?original:null,draft,job,ack,justCompleted:completedNoticeId===jobId,dismissNotice,visible:loadedJobId===jobId && visible,leave,busy,error,setError,retry:()=>setRetry(v=>v+1),reveal,history,page,setPage,sourcePage,setSourcePage,hover,setHover,picked,setPicked,pending,setPending,rendering,notice,dirty,saveReplacement,generate};
}

export function CutReviewProvider({projectId,jobId,initialLoading,onReveal,onReturn,children}:{projectId:string;jobId:string|null;initialLoading:boolean;onReveal:()=>void;onReturn:()=>void;children:ReactNode}) {
  const value=useReview(projectId,jobId,initialLoading,onReveal,onReturn);
  return <ReviewContext.Provider value={value}><div className="cut-review-scope contents" onClickCapture={e=>{if(value.visible && (e.target as HTMLElement).closest('button[aria-label="适应窗口"]')){e.stopPropagation();value.reveal();}}} data-phase={!jobId?"none":value.visible?"ready":"pending"}>{children}</div></ReviewContext.Provider>;
}
export function CutReviewNotice(){
  const ctx=useCutReview();
  // A job identifier alone is not completion. Wait for the succeeded render
  // and its matching revision before offering a result to view.
  if(!ctx?.jobId || (!ctx.original && !ctx.error))return null;
  return <div data-no-pan className="cut-review-notice" onPointerDown={e=>e.stopPropagation()}>
    {ctx.original && ctx.justCompleted && !ctx.ack && !ctx.visible ? <span role="status" className="cut-review-complete"><Check size={14}/> 剪辑已完成<button className="cut-review-dismiss" aria-label="关闭剪辑完成提示" onClick={ctx.dismissNotice}><X size={12}/></button></span> : null}
    {ctx.original ? <button className="cut-review-view" onClick={ctx.visible?ctx.leave:ctx.reveal} aria-label={ctx.visible?"查看素材":"查看剪辑结果"}>{ctx.visible?<Undo2 size={14}/>:<Play size={14}/>}<span>{ctx.visible?"查看素材":"查看剪辑结果"}</span></button> : null}
    {ctx.error && !ctx.original?<button className="cut-review-view" onClick={ctx.retry}>读取失败 · 重试</button>:null}
  </div>;
}
export function CutReviewCanvas(props:{canMove:boolean;scale:number;onDragStart:()=>void;onUpload:()=>void;uploadDisabled:boolean}){
  const ctx=useCutReview();
  return ctx?.visible ? <CutReviewSurface key={ctx.jobId} {...props} /> : null;
}
function CutReviewSurface({canMove,scale,onDragStart,onUpload,uploadDisabled}:{canMove:boolean;scale:number;onDragStart:()=>void;onUpload:()=>void;uploadDisabled:boolean}){
  const ctx=useCutReview(), relations=useCanvasShotRelations();
  const reduce=useReducedMotion();
  const fitViewportRef=useRef(ctx?.fitViewport);
  fitViewportRef.current=ctx?.fitViewport;
  // Wait for the real sections to commit, including async draft restoration.
  // Measuring in the reveal click can run before those sections exist.
  useLayoutEffect(()=>{
    if(ctx?.visible && ctx.draft && relations)fitViewportRef.current?.();
  },[ctx?.visible,ctx?.fitRequest,ctx?.draft?.id,Boolean(relations)]);
  const playback=useRenderOutputPlayback(ctx?.projectId || "",ctx?.job?.id || null,Boolean(ctx?.visible));
  const [expanded,setExpanded]=useState<string|null>(null);
  const [positions,setPositions]=useState(()=>{
    const defaults={sources:{x:pos.sourceX,y:pos.top},candidates:{x:pos.candidateX,y:pos.top},output:{x:pos.outputX,y:pos.top}};
    if(typeof window==="undefined" || !ctx?.jobId)return defaults;
    try{const saved=JSON.parse(sessionStorage.getItem(keyFor(ctx.projectId,ctx.jobId)+":positions")||"null");if(saved && Object.values(saved).length===3 && Object.values(saved).every(p=>typeof p==="object" && p!==null && Number.isFinite((p as {x:number}).x) && Number.isFinite((p as {y:number}).y)))return saved as typeof defaults;}catch{}
    return defaults;
  });
  const drag=useRef<{key:keyof typeof positions;pointerId:number;x:number;y:number;scale:number;origin:{x:number;y:number};target:HTMLElement}|null>(null);
  const beginHeadingDrag=(e:React.PointerEvent<HTMLElement>,key:keyof typeof positions)=>{
    if(!canMove || e.button!==0 || !e.isPrimary || drag.current)return;
    e.preventDefault();e.stopPropagation();onDragStart();
    drag.current={key,pointerId:e.pointerId,x:e.clientX,y:e.clientY,scale,origin:positions[key],target:e.currentTarget};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moveHeadingDrag=(e:React.PointerEvent<HTMLElement>)=>{
    const d=drag.current;if(!d || d.pointerId!==e.pointerId)return;
    e.stopPropagation();setPositions(previous=>({...previous,[d.key]:{x:d.origin.x+(e.clientX-d.x)/d.scale,y:d.origin.y+(e.clientY-d.y)/d.scale}}));
  };
  const finishHeadingDrag=(e:Pick<PointerEvent,"pointerId"|"clientX"|"clientY"|"type">)=>{
    const d=drag.current;if(!d || d.pointerId!==e.pointerId)return;
    drag.current=null;
    // The release can carry a newer coordinate than the last pointermove.
    const point=e.type==="pointerup"?{x:d.origin.x+(e.clientX-d.x)/d.scale,y:d.origin.y+(e.clientY-d.y)/d.scale}:d.origin;
    const next={...positions,[d.key]:point};setPositions(next);
    if(d.target.hasPointerCapture(e.pointerId))d.target.releasePointerCapture(e.pointerId);
    if(ctx?.jobId)try{sessionStorage.setItem(keyFor(ctx.projectId,ctx.jobId)+":positions",JSON.stringify(next));}catch{}
  };
  const finishHeadingDragRef=useRef(finishHeadingDrag);
  useLayoutEffect(()=>{finishHeadingDragRef.current=finishHeadingDrag;});
  useEffect(()=>{
    // Losing capture is not cancellation; the subsequent release may target
    // something outside this header, so finish at the window capture phase.
    const finish=(event:PointerEvent)=>finishHeadingDragRef.current(event);
    const cancelOnBlur=()=>{const d=drag.current;if(d)finishHeadingDragRef.current({pointerId:d.pointerId,clientX:d.x,clientY:d.y,type:"pointercancel"});};
    window.addEventListener("pointerup",finish,true);
    window.addEventListener("pointercancel",finish,true);
    window.addEventListener("blur",cancelOnBlur);
    return()=>{window.removeEventListener("pointerup",finish,true);window.removeEventListener("pointercancel",finish,true);window.removeEventListener("blur",cancelOnBlur);};
  },[]);
  if(!ctx?.visible || !ctx.draft || !relations)return null;
  const shots=outputShots(ctx.draft), visible=shots.slice(ctx.page*PAGE_SIZE,(ctx.page+1)*PAGE_SIZE);
  const sources=relations.workflow.sources.filter(s=>s.kind==="video"), sourceSlice=sources.slice(ctx.sourcePage*6,(ctx.sourcePage+1)*6);
  const seek=(shot:CanvasShot)=>ctx.dirty?relations.preview(shot):ctx.seekShot(shot);
  return <motion.div data-testid="cut-review-canvas" className="cut-review-canvas" data-no-pan data-can-move={canMove} initial={{opacity:0}} animate={{opacity:1}} transition={{duration:reduce?0:.16}} onPointerDown={e=>{if((e.target as HTMLElement).closest("button,input,video,[data-testid=candidate-slot]"))e.stopPropagation();}} onClick={e=>{if((e.target as HTMLElement).closest("button,input,video,[data-testid=candidate-slot]"))e.stopPropagation();}} onDragOver={e=>{if(e.dataTransfer.types.includes(MIME))e.preventDefault();}}>
    <section className="cut-review-sources" style={{left:positions.sources.x,top:positions.sources.y}}><header onPointerDown={e=>beginHeadingDrag(e,"sources")} onPointerMove={moveHeadingDrag} onPointerUp={finishHeadingDrag} onPointerCancel={finishHeadingDrag}><h2>素材</h2><span>{sources.length} 段</span><button className="cut-review-upload" disabled={uploadDisabled || ctx.busy} onPointerDown={e=>e.stopPropagation()} onClick={onUpload}>＋ 上传素材</button></header>
      <p className="cut-review-source-hint">新增素材不会改变当前成片，可拖入镜头位置替换。</p><div className="cut-review-source-grid">{sourceSlice.map((source,i)=><button key={source.id} draggable={!ctx.busy} disabled={ctx.busy} data-linked={shots.some(s=>s.id===ctx.hover && s.sourceId===source.id) || undefined} aria-pressed={ctx.picked===source.id} aria-label={`选取素材 ${source.originalName}`} onDragStart={e=>{e.stopPropagation();e.dataTransfer.setData(MIME,source.id);e.dataTransfer.effectAllowed="copy";ctx.setPicked(source.id);}} onDragEnd={()=>ctx.setPicked(null)} onClick={()=>ctx.setPicked(ctx.picked===source.id?null:source.id)}><span className="cut-review-source-image"><ShotStill projectId={ctx.projectId} shot={{id:source.id,sourceId:source.id,title:source.originalName,start:0,end:source.durationSeconds??null,reason:"",selectable:true}}/><b>{String(ctx.sourcePage*6+i+1).padStart(2,"0")}</b></span><strong title={source.originalName}>{source.originalName}</strong><small>{source.durationSeconds?.toFixed(1) || "—"} 秒{ctx.picked===source.id?" · 点选右侧镜头位置":""}</small></button>)}</div>
      <Pager page={ctx.sourcePage} total={sources.length} size={6} setPage={ctx.setSourcePage} label="素材"/>
    </section>
    <section className="cut-review-candidates" style={{left:positions.candidates.x,top:positions.candidates.y}}><header onPointerDown={e=>beginHeadingDrag(e,"candidates")} onPointerMove={moveHeadingDrag} onPointerUp={finishHeadingDrag} onPointerCancel={finishHeadingDrag}><h2>候选组合</h2><span>{shots.length} 个镜头 · {ctx.dirty?"有修改，待生成":"本版实际采用"}</span></header>
      {visible.map((shot,i)=>{
        const source=sources.find(s=>s.id===shot.sourceId), baseline=ctx.original ? outputShots(ctx.original).find(s=>s.id===shot.id) : undefined;
        const matching=baseline?relations.shots.filter(s=>s.sourceId===baseline.sourceId && s.start===baseline.start && s.end===baseline.end):[];
        const beats=new Set(matching.map(s=>s.beatId).filter(Boolean));
        const alternatives=beats.size===1?relations.shots.filter(s=>s.beatId && beats.has(s.beatId) && s.selectable):[];
        const old=[...(baseline?[baseline]:[]),...ctx.history.filter(h=>h.id===shot.id)];
        return <div key={shot.id} data-testid="candidate-slot" data-clip-id={shot.id} className="cut-review-slot" data-active={ctx.hover===shot.id || undefined} data-droppable={Boolean(ctx.picked) || undefined} style={{top:58+i*pos.row}} onDragOver={e=>{if(e.dataTransfer.types.includes(MIME)&&!ctx.busy){e.preventDefault();e.dataTransfer.dropEffect="copy";ctx.setHover(shot.id);}}} onDragLeave={()=>ctx.setHover(null)} onDrop={e=>{e.preventDefault();e.stopPropagation();const id=e.dataTransfer.getData(MIME);if(!ctx.busy&&sources.some(s=>s.id===id))ctx.setPending({sourceId:id,shot});ctx.setHover(null);}} onMouseEnter={()=>ctx.setHover(shot.id)} onMouseLeave={()=>ctx.setHover(null)}>
          <button className="cut-review-slot-image" disabled={ctx.busy} aria-label={`镜头 ${ctx.page*PAGE_SIZE+i+1}${ctx.picked?" · 替换":" · 定位播放"}`} onClick={()=>ctx.picked?ctx.setPending({sourceId:ctx.picked,shot}):seek(shot)}><motion.span key={`${shot.sourceId}:${shot.start}`} className="block h-full w-full" initial={{opacity:reduce?1:0}} animate={{opacity:1}} transition={{duration:reduce?0:.2}}><ShotStill projectId={ctx.projectId} shot={shot}/></motion.span><span>{String(ctx.page*PAGE_SIZE+i+1).padStart(2,"0")}</span><Play size={15}/></button>
          <div className="cut-review-slot-text"><strong>镜头 {String(ctx.page*PAGE_SIZE+i+1).padStart(2,"0")}</strong><span title={source?.originalName}>{source?.originalName || "来源暂不可用"}</span><small>{shot.start?.toFixed(2)}–{shot.end?.toFixed(2)} 秒</small><button onClick={()=>setExpanded(expanded===shot.id?null:shot.id)}>候选与替换 <ChevronDown size={12}/></button></div>
          {ctx.picked && ctx.hover===shot.id?<span className="cut-review-drop-hint">松开以替换此镜头</span>:null}
          {expanded===shot.id?<div className="cut-review-alternatives"><button aria-label="关闭候选" onClick={()=>setExpanded(null)}><X size={14}/></button><p>从左侧拖入素材，或点击素材后点此镜头。</p>{[...old,...alternatives].filter(s=>s.sourceId!==shot.sourceId || s.start!==shot.start).map((s,j)=><button key={`${s.id}:${j}`} disabled={ctx.busy} onClick={()=>{ctx.setPending({sourceId:s.sourceId,shot,start:s.start??0});setExpanded(null);}}>使用 {sources.find(v=>v.id===s.sourceId)?.originalName || "原候选"}</button>)}</div>:null}
        </div>;
      })}
      <div className="cut-review-candidate-footer"><Pager page={ctx.page} total={shots.length} size={PAGE_SIZE} setPage={p=>{setExpanded(null);ctx.setPage(p);}} label="镜头"/>{ctx.history.length?<button disabled={ctx.busy} onClick={()=>{const h=ctx.history.at(-1)!;if(h.start!==null&&h.end!==null)void ctx.saveReplacement(h.sourceId,h,h.start,h.end,true);}}><Undo2 size={14}/> 撤销替换</button>:null}</div>
    </section>
    <svg className="cut-review-lines" aria-label={ctx.dirty?"待生成镜头关系":"成片镜头关系"}>{visible.map((s,i)=>{const y=positions.candidates.y+58+i*pos.row+51,x=positions.candidates.x+420,tx=positions.output.x,ty=positions.output.y+250,mid=(x+tx)/2;return <path key={s.id} d={`M ${x} ${y} C ${mid} ${y}, ${mid} ${ty}, ${tx} ${ty}`} fill="none" stroke={ctx.hover===s.id?"#e6a095":"#8c8279"} strokeOpacity={ctx.hover && ctx.hover!==s.id? .16 : .65} strokeWidth={ctx.hover===s.id?2:1} strokeDasharray={ctx.dirty?"5 6":undefined}/>;})}</svg>
    <section className="cut-review-output" style={{left:positions.output.x,top:positions.output.y}}><header onPointerDown={e=>beginHeadingDrag(e,"output")} onPointerMove={moveHeadingDrag} onPointerUp={finishHeadingDrag} onPointerCancel={finishHeadingDrag}><h2>成片</h2><span>{ctx.dirty?"上一版本 · 新组合待生成":"已完成"}</span></header><video ref={element=>ctx.attachVideo(element)} src={playback.url || undefined} controls playsInline preload="metadata" onLoadedMetadata={e=>{const v=e.currentTarget;v.dataset.coverTime=String(representativeFrameTime(0,v.duration));v.currentTime=Number(v.dataset.coverTime);}} onPlay={e=>{const v=e.currentTarget;if(v.dataset.coverTime){if(Math.abs(v.currentTime-Number(v.dataset.coverTime))<.15)v.currentTime=0;delete v.dataset.coverTime;}}}/>{playback.error?<p role="alert">{playback.error}</p>:null}
      <div className="cut-review-output-actions"><span>{ctx.dirty?"虚线表示待生成的组合":"实线连接本版实际采用的镜头"}</span><button disabled={!ctx.dirty || ctx.busy} onClick={()=>void ctx.generate()}>{ctx.rendering?"正在生成…":ctx.busy?"正在保存…":ctx.dirty?"生成新版本":"已完成"}</button></div>
      <div className="cut-review-file-actions">{playback.url?<><a href={playback.url} target="_blank" rel="noopener noreferrer">打开成片 ↗</a><a href={playback.url} download="我的剪辑.mp4">下载成片 ↓</a></>:null}</div>
      <p role="status" className="cut-review-status">{ctx.notice}</p>{ctx.error?<p role="alert" className="cut-review-error">{ctx.error}</p>:null}
    </section>
    {ctx.pending && sources.some(s=>s.id===ctx.pending!.sourceId)?<ReplaceDialog key={`${ctx.pending.shot.id}:${ctx.pending.sourceId}`} source={sources.find(s=>s.id===ctx.pending!.sourceId)!} shot={ctx.pending.shot}/>:null}
  </motion.div>;
}
function Pager({page,total,size,setPage,label}:{page:number;total:number;size:number;setPage:(p:number)=>void;label:string}){return <div className="cut-review-pager"><button aria-label={`上一页${label}`} disabled={page===0} onClick={()=>setPage(page-1)}>←</button><span>{Math.min(page*size+1,total)}–{Math.min((page+1)*size,total)} / {total}</span><button aria-label={`下一页${label}`} disabled={(page+1)*size>=total} onClick={()=>setPage(page+1)}>→</button></div>;}
function ReplaceDialog({source,shot}:{source:SourceMedia;shot:CanvasShot}){
  const ctx=useCutReview()!;
  const [start,setStart]=useState(ctx.pending?.start??0);
  const preview=useRef<HTMLVideoElement>(null);
  const clip=reviewClips(ctx.draft!).find(c=>c.id===shot.id)!;
  const duration=clip.timelineDurationTicks/ctx.draft!.timeline.timeScale*(clip.playbackRate??1),end=start+duration;
  const playback=useSourceMediaPlayback(`/api/video/editing/projects/${encodeURIComponent(ctx.projectId)}/source-media/${encodeURIComponent(source.id)}/preview`);
  const [actualDuration,setActualDuration]=useState<number|null>(source.durationSeconds??null);
  const valid=Number.isFinite(start)&&start>=0&&actualDuration!==null&&end<=actualDuration+.001;
  return <Dialog open onOpenChange={open=>{if(!open&&!ctx.busy){ctx.setPending(null);ctx.setError(null);}}}><DialogContent className="cut-review-replace-dialog"><DialogHeader><DialogTitle>替换候选镜头？</DialogTitle><DialogDescription>使用「{source.originalName}」替换 {shot.title}。镜头位置、顺序和时长保持不变，旧成片仍然保留。</DialogDescription></DialogHeader><video ref={preview} src={playback.url||undefined} controls playsInline onLoadedMetadata={e=>{setActualDuration(e.currentTarget.duration);e.currentTarget.currentTime=start;}} onPlay={e=>{if(e.currentTarget.currentTime<start || e.currentTarget.currentTime>=end)e.currentTarget.currentTime=start;}} onTimeUpdate={e=>{if(e.currentTarget.currentTime>=end)e.currentTarget.pause();}}/><div className="cut-review-range"><label>入点（秒）<input aria-label="替换片段入点" type="number" min="0" max={Math.max(0,(actualDuration??0)-duration)} step="0.01" value={Number.isFinite(start)?start:""} onChange={e=>{const value=e.target.valueAsNumber;setStart(value);if(preview.current && Number.isFinite(value) && value>=0)preview.current.currentTime=value;}}/></label><label>出点（秒）<output>{Number.isFinite(end)?end.toFixed(2):"—"}</output></label><span>保留 {duration.toFixed(2)} 秒 · 按素材帧边界对齐</span></div>{!valid?<p role="alert">该范围超出素材时长，请调整入点或选择更长的素材。</p>:null}{ctx.error?<p role="alert">{ctx.error}</p>:null}<footer><button disabled={ctx.busy} onClick={()=>{ctx.setPending(null);ctx.setError(null);}}>取消</button><button disabled={!valid || ctx.busy} onClick={()=>void ctx.saveReplacement(source.id,shot,start,end)}>{ctx.busy?"正在保存…":"确认替换"}</button></footer></DialogContent></Dialog>;
}
