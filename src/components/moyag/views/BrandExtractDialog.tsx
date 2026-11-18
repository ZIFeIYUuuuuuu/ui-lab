"use client";

/**
 * 品牌套件「从 PDF 智能填充」审阅面板。
 * 上传的 PDF/文档 → POST /api/brands/extract(文本+视觉+内嵌图三路)→ 本面板逐项审阅/编辑 →
 * 确认后 PATCH /api/brands/[id] 落库。自动抽取不可能 100% 准,一律人工确认再入库。
 * 预填=既有值 ∪ 抽取值(默认非破坏,用户可删),图像候选点选设为 Logo / 加入图像。
 */

import { useEffect, useRef, useState } from "react";
import { Loader2, Sparkles, X, ImagePlus, Check, AlertTriangle, Package } from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { authFetch } from "@/store/auth";
import { requestResourcesTab } from "./resources-nav";
import { toast } from "sonner";

interface BrandLite {
  id: string;
  name: string;
  logo: string | null;
  colorPalette: string;
  fontStyle: string | null;
  keywords: string;
  designGuide: string | null;
  productImages: string;
  memorySummary: string | null;
  tagline: string | null;
  brandStory: string | null;
  /** JSON 数组串(与 keywords 同形) */
  sellingPoints: string | null;
  targetAudience: string | null;
  toneOfVoice: string | null;
}

/** 解析任务四阶段(顺序固定,与 lib/brand/extract-job 的 STAGES 一致) */
const STAGE_LIST = [
  { key: "text", label: "文字层与品牌文案" },
  { key: "vision", label: "视觉识别(色板/字体/风格)" },
  { key: "images", label: "图片与 Logo 候选" },
  { key: "catalog", label: "产品目录检测" },
] as const;

interface JobView {
  id: string;
  status: string;
  stage: string | null;
  done: string[];
  failed: string[];
}

/** 任务 result JSON 的形状(服务端 lib/brand/extract-start 各阶段的切片合集) */
interface JobResult {
  tagline?: string;
  brandStory?: string;
  sellingPoints?: string[];
  targetAudience?: string;
  toneOfVoice?: string;
  /** 视觉路认出来的标语/故事:文本路为空时的兜底(文字层是逐字原文,两路都有时信文本) */
  visionTagline?: string;
  visionBrandStory?: string;
  colors?: string[];
  keywords?: string[];
  fonts?: string;
  visualStyle?: string;
  designGuide?: string;
  imageCandidates?: string[];
  logoCandidates?: string[];
  catalogJob?: { id: string; pages: number } | null;
  warnings?: string[];
  doneStages?: string[];
  failedStages?: string[];
}

/** 渲染用的聚合视图(上传响应 + 任务结果拼出来,字段随阶段完成逐步填充) */
interface ExtractResult {
  ok: boolean;
  imageCandidates: string[];
  logoCandidates?: string[];
  viManualUrl: string;
  viManualName: string;
  catalogJob: { id: string; pages: number } | null;
  warnings: string[];
}

function arr(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const dedup = (xs: string[]) => Array.from(new Set(xs.map((s) => s.trim()).filter(Boolean)));

export function BrandExtractDialog({
  brand,
  file,
  onClose,
  onSaved,
}: {
  brand: BrandLite | null;
  file: File | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const open = !!brand && !!file;
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="canvas-floating-chrome max-w-2xl max-h-[88vh] overflow-y-auto moyag-scroll">
        {open && <ExtractBody key={brand!.id + file!.name} brand={brand!} file={file!} onClose={onClose} onSaved={onSaved} />}
      </DialogContent>
    </Dialog>
  );
}

function ExtractBody({ brand, file, onClose, onSaved }: { brand: BrandLite; file: File; onClose: () => void; onSaved: () => void }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<ExtractResult | null>(null);
  const [saving, setSaving] = useState(false);

  // 可编辑草稿(预填=既有 ∪ 抽取)
  const [colors, setColors] = useState<string[]>([]);
  const [fontStyle, setFontStyle] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [designGuide, setDesignGuide] = useState("");
  const [memory, setMemory] = useState("");
  const [tagline, setTagline] = useState("");
  const [story, setStory] = useState("");
  /** 一行一条,存 textarea 原文;保存时再拆行 —— 编辑期不打断用户敲回车 */
  const [pointsText, setPointsText] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [addedImages, setAddedImages] = useState<Set<string>>(() => new Set());
  const [jobView, setJobView] = useState<JobView | null>(null);
  const ranRef = useRef(false);
  /** 每个阶段的字段只在它**首次完成**时填一次 —— 轮询会一直来,不能反复覆盖用户已编辑的内容 */
  const filledRef = useRef<Set<string>>(new Set());
  /** 组件还活着才继续轮询。StrictMode 假卸载会立刻重挂,效应体每次先把它拨回 true;
   *  真卸载后没有下一次效应,保持 false —— 轮询循环据此退出。 */
  const aliveRef = useRef(true);

  /** 任务快照 → 界面:进度 + 各阶段字段的一次性填充。轮询每 1.5s 来一次,
   *  已填过的阶段跳过 —— 用户可能正在编辑,反复 set 会把人打断。 */
  const applyJob = (id: string, status: string, stage: string | null, r: JobResult) => {
    const done = (r.doneStages || []).filter((x): x is string => typeof x === "string");
    const failed = (r.failedStages || []).filter((x): x is string => typeof x === "string");
    setJobView({ id, status, stage, done, failed });
    setRes((prev) =>
      prev
        ? {
            ...prev,
            warnings: r.warnings || [],
            catalogJob: r.catalogJob ?? null,
            imageCandidates: r.imageCandidates || [],
            logoCandidates: r.logoCandidates || [],
          }
        : prev,
    );
    const once = (k: string): boolean => {
      if (!done.includes(k) || filledRef.current.has(k)) return false;
      filledRef.current.add(k);
      return true;
    };
    if (once("text")) {
      setTagline(r.tagline || brand.tagline || "");
      setStory(r.brandStory || brand.brandStory || "");
      const pts = r.sellingPoints?.length ? r.sellingPoints : arr(brand.sellingPoints);
      setPointsText(pts.join("\n"));
      setAudience(r.targetAudience || brand.targetAudience || "");
      setTone(r.toneOfVoice || brand.toneOfVoice || "");
    }
    if (once("vision")) {
      setColors(dedup([...arr(brand.colorPalette), ...(r.colors || [])]));
      setFontStyle(brand.fontStyle || r.fonts || "");
      setKeywords(dedup([...arr(brand.keywords), ...(r.keywords || [])]));
      // 非破坏:既有内容在前、抽取内容在后拼接,用户可再删,绝不静默覆盖既有文本
      setDesignGuide([brand.designGuide, r.designGuide].filter(Boolean).join("\n\n"));
      setMemory(
        [brand.memorySummary, r.brandStory || r.visionBrandStory, r.visualStyle, r.tagline || r.visionTagline]
          .filter(Boolean)
          .join(" · "),
      );
      // 文本路没抽到标语/故事时,拿视觉认的兜底(只补空,不覆盖)
      setTagline((t) => t || r.visionTagline || "");
      setStory((v) => v || r.visionBrandStory || "");
    }
    if (once("images")) {
      // 默认选中排名第一的 logo 候选 —— 它在两份真目录上都是正确答案。
      // ⚠️只是默认值,那一栏每个候选都可点改选:判据在两份样本上完美,
      //    但"拿一两个样本归纳规律"这件事今天已经栽过四次,不留改选口是不诚实的。
      if (!brand.logo && r.logoCandidates?.length) setLogoUrl(r.logoCandidates[0]);
    }
  };

  /** 轮询到终态为止;重试后可再次调用。连续 3 次网络失败才判死 —— 单次抖动不该毁掉整个面板。 */
  const pollJob = async (id: string) => {
    let misses = 0;
    while (aliveRef.current) {
      try {
        const g = await authFetch(`/api/brand-extracts?id=${encodeURIComponent(id)}`);
        const j = (await g.json().catch(() => ({}))) as {
          status?: string;
          stage?: string | null;
          result?: JobResult;
          error?: string;
        };
        if (!g.ok) throw new Error(j.error || "查询任务失败");
        misses = 0;
        applyJob(id, j.status || "running", j.stage ?? null, j.result || {});
        if (j.status === "done" || j.status === "failed") return;
      } catch (e) {
        misses += 1;
        if (misses >= 3) throw e;
      }
      await new Promise((ok) => setTimeout(ok, 1500));
    }
  };

  useEffect(() => {
    aliveRef.current = true; // StrictMode 假卸载会拨成 false,重挂时拨回来
    if (ranRef.current) return; // StrictMode 双跑防重复上传(计费)
    ranRef.current = true;
    (async () => {
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("brandId", brand.id);
        const r = await authFetch("/api/brands/extract", { method: "POST", body: fd });
        const d = (await r.json().catch(() => ({}))) as {
          ok?: boolean;
          jobId?: string;
          viManualUrl?: string;
          viManualName?: string;
          error?: string;
        };
        if (!r.ok || !d.ok || !d.jobId) throw new Error(d.error || "解析失败");
        // 秒回:骨架先出,字段随阶段完成逐个亮起
        setRes({
          ok: true,
          imageCandidates: [],
          logoCandidates: [],
          viManualUrl: d.viManualUrl || "",
          viManualName: d.viManualName || file.name,
          catalogJob: null,
          warnings: [],
        });
        setLoading(false);
        await pollJob(d.jobId);
      } catch (e) {
        setError(e instanceof Error ? e.message : "解析失败");
        setLoading(false);
      }
    })();
    return () => {
      aliveRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brand, file]);

  /** 只重跑失败/没跑到的阶段(服务端 stagesToRun 决定),已完成阶段的产出与用户编辑都保留 */
  const retryFailed = async () => {
    if (!jobView) return;
    try {
      const r = await authFetch("/api/brand-extracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: jobView.id }),
      });
      if (!r.ok) {
        const d = (await r.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error || "重试失败");
      }
      setJobView((v) => (v ? { ...v, status: "running" } : v));
      await pollJob(jobView.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "重试失败");
    }
  };

  const save = async () => {
    if (!res) return;
    setSaving(true);
    try {
      const productImages = dedup([...arr(brand.productImages), ...Array.from(addedImages)]);
      const payload: Record<string, unknown> = {
        colorPalette: colors,
        fontStyle: fontStyle.trim() || null,
        keywords,
        designGuide: designGuide.trim() || null,
        memorySummary: memory.trim() || null,
        productImages,
        viManualUrl: res.viManualUrl,
        viManualName: res.viManualName,
        tagline: tagline.trim() || null,
        brandStory: story.trim() || null,
        sellingPoints: pointsText.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 10),
        targetAudience: audience.trim() || null,
        toneOfVoice: tone.trim() || null,
      };
      if (logoUrl) payload.logo = logoUrl;
      const r = await authFetch(`/api/brands/${brand.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(d.error || "保存失败");
      toast.success("已填充到品牌套件");
      onSaved();
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">从「{file.name}」智能填充</DialogTitle>
        <DialogDescription>抽取结果请逐项确认/编辑,自动识别不保证 100% 准确,确认后写入「{brand.name}」的品牌套件。</DialogDescription>
      </DialogHeader>

      {loading ? (
        <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> 正在上传文件…
        </div>
      ) : error ? (
        <div className="py-8 text-center text-sm text-destructive">{error}</div>
      ) : res ? (
        <div className="space-y-4">
          {/* 分步进度:四阶段各自亮灯。不再让用户对着一个总圈猜"到底卡在哪一步"——
              哪步在跑、哪步挂了、挂了能不能单独重试,一眼可见。 */}
          {jobView && (jobView.status === "running" || jobView.status === "queued" || jobView.failed.length > 0) && (
            <div className="rounded-lg border border-border/60 px-3 py-2 text-[12px]">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-medium">
                  {jobView.status === "running" || jobView.status === "queued"
                    ? "正在分步解析,完成的字段会先亮出来…"
                    : "解析完成,但有步骤失败"}
                </span>
                {jobView.status !== "running" && jobView.status !== "queued" && jobView.failed.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void retryFailed()}
                    className="rounded-md border border-border px-2 py-0.5 text-[11px] transition-colors hover:bg-muted"
                  >
                    重试失败步骤
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {STAGE_LIST.map((st) => {
                  const state = jobView.done.includes(st.key)
                    ? "done"
                    : jobView.failed.includes(st.key)
                      ? "failed"
                      : jobView.stage === st.key
                        ? "running"
                        : "pending";
                  return (
                    <div key={st.key} className="flex items-center gap-1.5">
                      {state === "done" ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : state === "failed" ? (
                        <X className="size-3.5 text-destructive" />
                      ) : state === "running" ? (
                        <Loader2 className="size-3.5 animate-spin text-[#E87D70]" />
                      ) : (
                        <span className="inline-block size-3.5 rounded-full border border-border" />
                      )}
                      <span className={state === "pending" ? "text-muted-foreground" : ""}>{st.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {res.warnings.length > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              <div>{res.warnings.join(" ")}</div>
            </div>
          )}

          {/* 这份文件同时是产品目录 —— 后台已在逐页解析,与本面板的品牌确认互不影响。
              明说「不受影响」是有必要的:用户不知道后台在跑什么,不说就会以为该等它。 */}
          {res.catalogJob && (
            <div className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-[11px] text-foreground">
              <Package className="mt-0.5 size-3.5 shrink-0 text-[#E87D70]" />
              <div>
                另检测到 <b>{res.catalogJob.pages}</b> 页产品页，正在后台解析成产品档，
                <button
                  type="button"
                  className="underline underline-offset-2 hover:text-[#E87D70]"
                  onClick={() => {
                    onClose();
                    requestResourcesTab("products");
                  }}
                >
                  去产品库查看
                </button>
                。品牌信息的确认不受影响，可以照常继续。
              </div>
            </div>
          )}

          {/* 颜色 */}
          <Field label="品牌色板(点色块移除)">
            {colors.length ? (
              <div className="flex flex-wrap gap-1.5">
                {colors.map((c) => (
                  <button key={c} type="button" onClick={() => setColors((cs) => cs.filter((x) => x !== c))} title={`移除 ${c}`}
                    className="group relative size-8 rounded-md border border-border" style={{ background: c }}>
                    <X className="absolute inset-0 m-auto size-3.5 text-white opacity-0 drop-shadow group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            ) : <Empty text="未识别到颜色" />}
          </Field>

          {/* 字体 */}
          <Field label="字体规范"><Input value={fontStyle} onChange={(e) => setFontStyle(e.target.value)} placeholder="如:思源黑体 Heavy + Montserrat SemiBold" /></Field>

          {/* 关键词 */}
          <Field label="品牌关键词(点移除)">
            {keywords.length ? (
              <div className="flex flex-wrap gap-1.5">
                {keywords.map((k) => (
                  <Badge key={k} variant="secondary" className="gap-1">{k}
                    <button type="button" onClick={() => setKeywords((ks) => ks.filter((x) => x !== k))}><X className="size-3" /></button>
                  </Badge>
                ))}
              </div>
            ) : <Empty text="未识别到关键词" />}
          </Field>

          {/* Logo 候选:按「跨页重复」排序,第一个已默认选中,但每个都可点改选 */}
          {(res.logoCandidates?.length ?? 0) > 0 && (
            <Field label="Logo 候选(按「每页都出现」排出来,已选中最可能的那个;不对就点别的)">
              <div className="flex flex-wrap gap-2">
                {res.logoCandidates!.map((u, i) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setLogoUrl(logoUrl === u ? null : u)}
                    title={i === 0 ? "出现页数最多的那个" : "备选"}
                    className={`relative size-16 overflow-hidden rounded-lg border-2 ${logoUrl === u ? "border-primary" : "border-border"}`}
                  >
                    <img src={u} alt="Logo 候选" className="size-full bg-white object-contain p-1" />
                    {logoUrl === u && (
                      <span className="absolute bottom-0.5 right-0.5 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </Field>
          )}

          {/* 图像候选 */}
          {res.imageCandidates.length > 0 && (
            <Field label="图像候选(点「Logo」设为标识,点图加入图像库)">
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {res.imageCandidates.map((u) => {
                  const isLogo = logoUrl === u;
                  const added = addedImages.has(u);
                  return (
                    <div key={u} className="group relative">
                      <button type="button" onClick={() => setAddedImages((s) => { const n = new Set(s); if (n.has(u)) n.delete(u); else n.add(u); return n; })}
                        className={`block aspect-square w-full overflow-hidden rounded-lg border-2 ${added ? "border-primary" : "border-border"}`}>
                        <img src={u} alt="候选" className="size-full bg-white object-contain" />
                        {added && <span className="absolute bottom-1 right-1 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-3" /></span>}
                      </button>
                      <button type="button" onClick={() => setLogoUrl(isLogo ? null : u)}
                        className={`absolute left-1 top-1 rounded px-1 py-0.5 text-[9px] font-medium ${isLogo ? "bg-primary text-primary-foreground" : "bg-black/55 text-white opacity-0 hover:opacity-100 group-hover:opacity-100"}`}
                        style={{ opacity: isLogo ? 1 : undefined }}>
                        {isLogo ? "✓Logo" : "Logo"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </Field>
          )}

          {/* 设计指南 */}
          <Field label="品牌标语"><Input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="封面那句 slogan,中英都可" /></Field>

          <Field label="品牌故事 / 公司介绍"><Textarea value={story} onChange={(e) => setStory(e.target.value)} className="min-h-20" placeholder="从文件文字层提取;没抽到就手动补" /></Field>

          <Field label="产品卖点(一行一条)"><Textarea value={pointsText} onChange={(e) => setPointsText(e.target.value)} className="min-h-20" placeholder={"如:热镀锌钢结构,抗风抗震 9 级以上\n270° 全景落地窗,双层 Low-e 玻璃"} /></Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="目标受众"><Input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="如:文旅项目开发商、民宿运营方" /></Field>
            <Field label="品牌口吻"><Input value={tone} onChange={(e) => setTone(e.target.value)} placeholder="如:现代、科技感、B2B" /></Field>
          </div>

          <Field label="设计指南 / 规范要点"><Textarea value={designGuide} onChange={(e) => setDesignGuide(e.target.value)} className="min-h-20" placeholder="版式、用色、Logo 用法等" /></Field>

          {/* 品牌记忆 */}
          <Field label="品牌记忆摘要"><Textarea value={memory} onChange={(e) => setMemory(e.target.value)} className="min-h-16" placeholder="品牌故事 / 风格 / 标语" /></Field>

          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ImagePlus className="size-3.5" /> 上传的文件将同时存为该品牌的品牌手册。
          </div>
        </div>
      ) : null}

      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={saving}>取消</Button>
        <Button
          onClick={save}
          disabled={loading || !!error || saving || !jobView || jobView.status === "running" || jobView.status === "queued"}
          title={jobView && (jobView.status === "running" || jobView.status === "queued") ? "解析还在进行,字段会陆续亮出来" : undefined}
          className="gap-1.5"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} 保存到品牌套件
        </Button>
      </DialogFooter>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <span className="text-[11px] text-muted-foreground/80">{text}</span>;
}
