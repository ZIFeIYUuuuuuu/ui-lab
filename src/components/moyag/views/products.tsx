"use client";
import { isEnterKey, isImeCompositionKey } from "@/lib/ime-composition";

/**
 * 产品库(车 3)—— 形状照搬 BrandsView:左列表 + 右详情,authFetch 带身份,身份纪元重拉。
 *
 * 它是卖点线的"看得见"那一半:卖点轮(车 2a)把六类卖点写进 Product,这里把它们摆出来。
 * (取图清单卡 2026-09-04 应用户要求下线:UI 删除,shots 数据与
 * `PATCH /api/products/[id]/shots` 路由保留,要复活时按 git 历史拿回这段 JSX。)
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Box, CheckCircle2, Loader2, Package, Search, Table2, Trash2, X } from "@/components/moyag/icons";
import { authFetch, useAuth } from "@/store/auth";
import { CONFLICT_LABEL, type ConflictCode } from "@/lib/catalog/cross-check";
import { AUTO_CONFIRM_REASON_LABEL, type AutoConfirmReason } from "@/lib/catalog/auto-confirm";
import type { VariantDraft } from "@/lib/catalog/extract";
import { variantColumns } from "@/lib/catalog/variant-columns";
import { buildPointView } from "@/lib/catalog/point-view";

interface ProductRow {
  id: string;
  name: string;
  category: string | null;
  coreFeatures: string | null;
  specifications: string | null;
  ingenuity: string | null;
  usageScenarios: string | null;
  materials: string | null;
  styleTone: string | null;
  constraints: string | null;
  shotRequests: string | null;
  updatedAt: string;
  /** 型号变体(JSON 数组)。目录导入落的,或用户在本页逐行编辑过的。 */
  variants: string | null;
  /** null=正式;"catalog"=目录解析落的待确认草稿 */
  draftFrom: string | null;
  /** { jobId, sourcePage, pageImageUrl, conflicts } —— 审阅时并排原页图靠它 */
  draftMeta: string | null;
  /** 官方实拍图 URL 数组 */
  photos: string | null;
  /** 弹性分组卖点(目录自有栏目)。JSON [{label,items[]}]。 */
  extraPoints: string | null;
}

interface DraftMeta {
  jobId: string;
  sourcePage: number;
  pageImageUrl: string;
  conflicts: Record<string, ConflictCode[]>;
  /** 本页无文字层可交叉校验(扫描页/纯图页) */
  noTextSource?: boolean;
  /** 被线稿闸滤除、可一键恢复为实拍图的 URL */
  lineArtUrls?: string[];
}

/** 检测未命中时服务端回传的诊断,驱动手动选页 / OCR 面板 */
interface DetectDetail {
  scanLike: boolean;
  scannedPages: number;
  fileUrl?: string;
  fileName?: string;
  ocrAvailable?: boolean;
  nearMisses?: Array<{ page: number; dimensionHits: number; modelTokenCount: number; specLabelKinds: number }>;
}

interface ImportJob {
  id: string;
  status: string;
  donePages: number;
  pagePlan: string | null;
  errorMessage: string | null;
  updatedAt: string;
}

/** 卖点卡的展示准备(六类分栏/空态收拢/弹性分组/型号表指向)在 @/lib/catalog/point-view 里,
 *  纯函数单测覆盖。这里只渲染它的产物。 */

/** 下面两个解析放在组件外:body 里带 try/catch 的 useMemo 会让 React Compiler 报
 *  「Existing memoization could not be preserved」并整份跳过编译。抽成模块级函数后,
 *  useMemo 的 body 只剩一次调用,编译器保得住。 */
function parseDraftMeta(raw: string | null | undefined): DraftMeta | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DraftMeta;
  } catch {
    return null;
  }
}

function countPlannedPages(pagePlan: string | null | undefined): number {
  try {
    const v = JSON.parse(pagePlan || "[]");
    // legacy 数组(auto+text)与 v2 对象(manual/scan/ocr 的 {v,pages,mode,source})两种形态都要认,
    // 否则手动选页 / OCR 建的 job 进度条会显示「/0 页」。
    if (Array.isArray(v)) return v.length;
    if (v && typeof v === "object" && Array.isArray((v as { pages?: unknown }).pages)) {
      return ((v as { pages: unknown[] }).pages).length;
    }
    return 0;
  } catch {
    return 0;
  }
}

function parseVariants(raw: string | null | undefined): VariantDraft[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? (v as VariantDraft[]) : [];
  } catch {
    return [];
  }
}

/** 按系列分组。系列在这份数据里是**标签不是实体**(它除了名字没有任何自己的属性),
 *  所以分组是纯前端的 groupBy,不建表也不查库。没有 category 的落到「未分系列」。
 *  组内草稿排最前:它们才是需要动作的那些。 */
function groupBySeries(rows: ProductRow[]): [string, ProductRow[]][] {
  const map = new Map<string, ProductRow[]>();
  for (const r of rows) {
    const k = r.category?.trim() || "未分系列";
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(r);
  }
  for (const list of map.values()) {
    list.sort((a, b) => Number(!!b.draftFrom) - Number(!!a.draftFrom));
  }
  return [...map.entries()];
}

/** 卖点行标签 → PATCH 字段。弹性分组行不在此表 = 不开编辑口(原样保留的证据,路由白名单也不收)。 */
const POINT_FIELD_BY_LABEL: Record<string, string> = {
  "核心功能 / 结构": "coreFeatures",
  "性能指标": "specifications",
  "巧思 / 一物多用": "ingenuity",
  "使用场景": "usageScenarios",
  "材质": "materials",
  "限制 / 兼容性": "constraints",
};

export function ProductsView() {
  const identityId = useAuth((s) => s.user?.id);
  const [items, setItems] = useState<ProductRow[]>([]);
  const [drafts, setDrafts] = useState<ProductRow[]>([]);
  const [job, setJob] = useState<ImportJob | null>(null);
  // 进度条只看最新一个 job,但「重整图片」要覆盖**全部**目录 ——
  // 只重整 jobs[0] 的话,用户传过的上一份目录在界面上根本够不着。
  const [allJobs, setAllJobs] = useState<ImportJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** 正在单击编辑的卖点 chip。回车保存(清空=删除)、Esc/失焦取消 —— 失焦不保存,防误存。 */
  const [chipEdit, setChipEdit] = useState<{ field: string; index: number; value: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [photoReport, setPhotoReport] = useState<number | null>(null);
  const [autoReport, setAutoReport] = useState<{ confirmed: number; skipped: Record<string, number> } | null>(null);
  const [query, setQuery] = useState("");
  // 检测未命中后的手动兜底:记住刚传的文件,展示手动选页 / OCR 面板
  const lastCatalogFileRef = useRef<File | null>(null);
  const [detectDetail, setDetectDetail] = useState<DetectDetail | null>(null);
  const [manualPagesInput, setManualPagesInput] = useState("");

  /** silent=true 用于后台轮询:**不碰 loading**。
   *  最初每次轮询都 setLoading(true),于是整个列表被「加载中…」整片替换再画回来 ——
   *  4 秒一次全量重绘,肉眼就是持续闪烁,而且正在编辑的型号表输入框会失焦。
   *  首帧仍要 loading(那时确实没内容可显示)。 */
  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      // 三路并发:正式产品 / 待确认草稿 / 导入任务进度。
      // 草稿单独取而不是一次拉回来自己分:接口的默认分支就是「排除草稿」,
      // 那道闸在查询条件上(见 /api/products),前端不该有能力绕过它。
      const [okRes, draftRes, jobRes] = await Promise.all([
        authFetch("/api/products"),
        authFetch("/api/products?draft=only"),
        authFetch("/api/catalog-imports"),
      ]);
      const data = (await okRes.json().catch(() => ({}))) as { products?: ProductRow[]; error?: string };
      const dd = (await draftRes.json().catch(() => ({}))) as { products?: ProductRow[] };
      const jd = (await jobRes.json().catch(() => ({}))) as { jobs?: ImportJob[] };
      if (okRes.ok) {
        const list = data.products || [];
        const draftList = draftRes.ok ? dd.products || [] : [];
        setItems(list);
        setDrafts(draftList);
        // 未登录时 /api/catalog-imports 返 401,这里就当没有任务,不报错打扰用户
        const jobList = jobRes.ok ? jd.jobs || [] : [];
        setAllJobs(jobList);
        setJob(jobList[0] ?? null);
        const all = [...draftList, ...list];
        setSelectedId((cur) => (cur && all.some((p) => p.id === cur) ? cur : (all[0]?.id ?? null)));
      } else setError(data.error || "加载失败");
    } catch {
      if (!silent) setError("加载失败");
    } finally {
      if (!silent) setLoading(false);
    }
    // 身份变化即重拉(identityId 仅作重跑信号,load 体内不直接消费)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identityId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // 只在后台真的在跑时轮询。跑完就停 —— 常开轮询会让这一页在没事干的时候还在打接口。
  // ⚠️必须传 silent:否则每 4 秒把整页替换成「加载中…」再画回来(见 load 的注释)。
  const jobRunning = job?.status === "running" || job?.status === "queued";
  useEffect(() => {
    if (!jobRunning) return;
    const t = window.setInterval(() => {
      void load(true);
    }, 4000);
    return () => window.clearInterval(t);
  }, [jobRunning, load]);

  // 草稿排在前:它们才是需要动作的那些
  const allRows = useMemo(() => [...drafts, ...items], [drafts, items]);
  // 搜产品名。系列名(category)一起纳进匹配:重名产品(两条「厨房柜系列」)光看名字分不开。
  const q = query.trim().toLowerCase();
  const filtered = q ? allRows.filter((p) => `${p.name} ${p.category ?? ""}`.toLowerCase().includes(q)) : allRows;
  // 详情跟着「此刻列表里看得见的东西」走(与画布产品库面板同款):搜索把选中项筛掉时
  // 落到第一条命中,不让右边停在一个左边已经找不到的产品上。纯派生不进 state:
  // 清空搜索后 selectedId 还在,原来选的那条自己回来。
  const selected = filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  const draftMeta = useMemo(() => parseDraftMeta(selected?.draftMeta), [selected?.draftMeta]);

  /** 已确认产品的型号表是**纯派生**的只读值 —— 不进 state。
   *  草稿的可编辑缓冲住在 DraftReviewCard 里,靠 key 随产品重置(见那个组件的注释)。 */
  const variants = useMemo(() => parseVariants(selected?.variants), [selected?.variants]);

  /** 被线稿闸误滤、仍可一键恢复的实拍图。**确认入库只清 draftFrom,不动 draftMeta**,
   *  所以这份数据在确认后依旧在 —— 误杀的暴露不该因为确认而消失(spec S32)。
   *  草稿态的恢复入口在 DraftReviewCard 内;这里给已确认产品补上同一个入口。 */
  const restorableLineArt = draftMeta?.lineArtUrls ?? [];

  /** 卖点卡的展示形状(六类分栏/空态收拢/弹性分组/型号表指向),纯函数派生。 */
  const pointView = useMemo(() => (selected ? buildPointView(selected) : null), [selected]);

  /** 「停住了」= 状态还没到 done,但已经超过 90 秒没有任何进度更新。
   *  用时间判而不是只看状态:进程被 kill 时没人来得及把 status 改成 failed,
   *  那种 job 会永远显示成 running —— 只看状态的话,最需要续跑的那类恰恰看不到按钮。 */
  const stalled = useMemo(() => {
    if (!job || job.status === "done") return false;
    const t = Date.parse(job.updatedAt);
    return Number.isFinite(t) && Date.now() - t > 90_000;
  }, [job]);

  const plannedPages = useMemo(() => countPlannedPages(job?.pagePlan), [job?.pagePlan]);

  const resumeJob = useCallback(
    async (id: string, silent = false) => {
      if (!silent) setBusy(true);
      try {
        const res = await authFetch("/api/catalog-imports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        if (!res.ok) {
          if (!silent) setError("继续解析失败，请重试");
          return;
        }
        await load(silent);
      } catch {
        if (!silent) setError("继续解析失败，请重试");
      } finally {
        if (!silent) setBusy(false);
      }
    },
    [load],
  );

  /**
   * 停住的任务**自动续一次**。
   *
   * 原设计写「不自动重启,怕崩溃循环烧视觉额度」—— 那个顾虑站不住,重新推演:
   *  ① pagesToRun 跳过已完成页,续跑**绝不会重烧已跑过的页**;
   *  ② 触发点是「人打开了产品库页」,由人的动作封顶,根本不构成循环;
   *  ③ 每次挂载只放一枪(ref 守卫),最坏情况是某页稳定崩进程时每次开页多烧一页。
   *
   * 实际打断源不是崩溃,是**别的会话发车时 systemctl restart 把进程内任务 SIGTERM 掉**
   * (2026-08-19 12:36:39 实证,NRestarts=0 说明应用自身没异常退出)。
   * 那种打断要求用户手点按钮才恢复,是把运维细节推给用户。
   */
  const autoResumedRef = useRef(false);
  const uploadRef = useRef<HTMLInputElement | null>(null);

  /** 产品库直接上传目录(PDF/Word/PPT)。服务端存文件→(转 PDF)→按页检测→建导入 job;
   *  没检测到规格页会拿到 422 的明白话,而不是一个永远 0/0 的进度条。 */
  const submitCatalog = async (f: File, pages?: string) => {
    setBusy(true);
    setError(null);
    lastCatalogFileRef.current = f;
    try {
      const fd = new FormData();
      fd.append("file", f);
      if (pages) fd.append("pages", pages);
      const res = await authFetch("/api/catalog-imports", { method: "POST", body: fd });
      const d = (await res.json().catch(() => ({}))) as {
        job?: { id: string; pages: number };
        reused?: boolean;
        error?: string;
        detail?: DetectDetail;
      };
      if (!res.ok) {
        setError(d.error || "上传失败,请重试");
        if (d.detail) setDetectDetail(d.detail); // 打开手动选页 / OCR 面板
        return;
      }
      setError(null);
      setDetectDetail(null);
      setManualPagesInput("");
      await load();
    } catch {
      setError("上传失败,请重试");
    } finally {
      setBusy(false);
    }
  };
  const uploadCatalog = (f: File) => submitCatalog(f);

  /** 扫描版目录:让 DocMind OCR 全书识别文字再自动检测规格页(消耗当日额度)。 */
  const runOcrDetect = async (fileUrl: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch("/api/catalog-imports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ocr-detect", fileUrl }),
      });
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(d.error || "OCR 识别失败,请手动指定页码");
        return;
      }
      setError(null);
      setDetectDetail(null);
      await load();
    } catch {
      setError("OCR 识别失败,请手动指定页码");
    } finally {
      setBusy(false);
    }
  };

  /** 把被线稿闸误滤的图恢复为实拍图(只接受该草稿 lineArtUrls 内的 URL,服务端二次校验)。 */
  const restorePhoto = async (id: string, url: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restorePhotoUrl: url }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error || "恢复失败,请重试");
        return;
      }
      await load();
    } catch {
      setError("恢复失败,请重试");
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    if (!stalled || !job || autoResumedRef.current) return;
    autoResumedRef.current = true;
    void resumeJob(job.id, true);
  }, [stalled, job, resumeJob]);

  /** 确认入库。**把用户改过的型号表连同 confirm 一起发** —— 分两次发的话,
   *  「改了没点保存就点确认」会把编辑静默丢掉。 */
  const confirmDraft = async (id: string, edited: VariantDraft[]) => {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variants: edited, confirm: true }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error || "确认失败，请重试");
        return;
      }
      await load();
    } catch {
      setError("确认失败，请重试");
    } finally {
      setBusy(false);
    }
  };

  /** 自动确认「证据充分」的草稿。判据在服务端(lib/catalog/auto-confirm,有单测),
   *  这里只负责发起与展示结果 —— 把判据放前端等于给它开一个可以被绕过的后门。 */
  const autoConfirm = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch("/api/catalog-imports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "auto-confirm" }),
      });
      const d = (await res.json().catch(() => ({}))) as {
        confirmed?: number;
        skipped?: Record<string, number>;
        error?: string;
      };
      if (!res.ok) {
        setError(d.error || "自动确认失败，请重试");
        return;
      }
      setAutoReport({ confirmed: d.confirmed ?? 0, skipped: d.skipped ?? {} });
      await load();
    } catch {
      setError("自动确认失败，请重试");
    } finally {
      setBusy(false);
    }
  };

  /** 只按新判据重抠产品图,不重跑视觉(所以不烧额度)。
   *  给的是「已经落库但图选错了」的补救 —— 判据修好之前入库的产品,
   *  photos 里混着掩膜(黑白剪影/灰糊)和品牌 logo。 */
  const refreshPhotos = async (ids: string[]) => {
    if (!ids.length) return;
    setBusy(true);
    setError(null);
    try {
      let total = 0;
      let failed = 0;
      // 逐个目录发 —— 接口按 job 归属鉴权,合并成一发就得在服务端再造一套归属判定。
      // 目录数是个位数,串行几个请求比多一套判定便宜得多。
      for (const id of ids) {
        const res = await authFetch("/api/catalog-imports", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, action: "refresh-photos" }),
        });
        const d = (await res.json().catch(() => ({}))) as { updated?: number };
        if (!res.ok) {
          failed += 1;
          continue;
        }
        total += d.updated ?? 0;
      }
      // 有失败也照报已成功的条数 —— 不能因为一份目录出错就让用户以为一条都没改
      if (failed) setError(`有 ${failed} 份目录重整失败，其余已完成`);
      setPhotoReport(total);
      await load();
    } catch {
      setError("重整图片失败，请重试");
    } finally {
      setBusy(false);
    }
  };

  const discardDraft = async (id: string) => {
    if (!window.confirm("丢弃这个产品草稿？丢弃后要重新解析目录才能拿回来。")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch(`/api/products/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error || "丢弃失败，请重试");
        return;
      }
      setSelectedId(null);
      await load();
    } catch {
      setError("丢弃失败，请重试");
    } finally {
      setBusy(false);
    }
  };
  /** 单击校对保存:把该行**当前展示**的条目替换/删除后整字段 PATCH(路由 packPoints 校验)。
   *  展示条目是跨类去重后的;写回展示态会把被去重掉的重复项从本字段清掉,
   *  但那些条目仍存在并显示在更高优先序的类目里 —— 页面呈现不变,属顺手清洁。 */
  const savePointChip = async (field: string, items: string[], index: number, value: string) => {
    setChipEdit(null);
    if (!selected) return;
    const v = value.trim();
    if (v === items[index]) return;
    const next = v ? items.map((x, j) => (j === index ? v : x)) : items.filter((_, j) => j !== index);
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch(`/api/products/${encodeURIComponent(selected.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: next }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error || "修改失败，请重试");
        return;
      }
      await load(true);
    } catch {
      setError("修改失败，请重试");
    } finally {
      setBusy(false);
    }
  };

  /** 卖点卡抽成一个值:草稿态塞进审阅卡左列(填表格底下的空档),已确认时照旧独立成卡。 */
  const pointsCard = selected && pointView ? (
    <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[oklch(0.19_0.015_260)]">
      <div className="mb-3 text-sm font-semibold">
        卖点<span className="ml-2 text-[11px] font-normal text-muted-foreground">单击可校对修改，回车保存</span>
      </div>
      <div className="flex flex-col gap-3">
        {pointView.rows.map((r, ri) => (
          <div key={`${ri}-${r.label}`}>
            <div className="mb-1 flex items-center gap-2 text-[12px] text-muted-foreground">
              <span>{r.label}</span>
              {r.note && <span className="text-[11px] opacity-70">· {r.note}</span>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {r.items.map((v, i) => {
                const field = POINT_FIELD_BY_LABEL[r.label];
                if (!field) {
                  return <span key={`${r.label}-${i}`} className="rounded-md bg-accent px-2 py-1 text-[13px]">{v}</span>;
                }
                if (chipEdit && chipEdit.field === field && chipEdit.index === i) {
                  return (
                    <input
                      key={`${r.label}-${i}`}
                      autoFocus
                      value={chipEdit.value}
                      onChange={(e) => setChipEdit({ field, index: i, value: e.target.value })}
                      onKeyDown={(e) => {
                        if (isImeCompositionKey(e)) return;
                        if (isEnterKey(e)) void savePointChip(field, r.items, i, chipEdit.value);
                        if (e.key === "Escape") setChipEdit(null);
                      }}
                      onBlur={() => setChipEdit(null)}
                      style={{ width: `${Math.min(60, Math.max(6, chipEdit.value.length + 3))}ch` }}
                      className="rounded-md border border-primary/60 bg-accent px-2 py-1 text-[13px] outline-none"
                    />
                  );
                }
                return (
                  <button
                    key={`${r.label}-${i}`}
                    type="button"
                    disabled={busy}
                    title="单击修改；回车保存，清空后回车即删除"
                    onClick={() => setChipEdit({ field, index: i, value: v })}
                    className="rounded-md bg-accent px-2 py-1 text-left text-[13px] transition-shadow hover:ring-1 hover:ring-primary/40 disabled:opacity-50"
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {pointView.specsManual && (
          <div className="text-[12px] text-muted-foreground/70">
            性能指标：带数字的指标只收你手填，AI 不会猜。
          </div>
        )}
        {selected.styleTone && (
          <div>
            <div className="mb-1 text-[12px] text-muted-foreground">风格调性</div>
            <span className="rounded-md bg-accent px-2 py-1 text-[13px]">{selected.styleTone}</span>
          </div>
        )}
      </div>
    </div>
  ) : null;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 md:px-8 lg:overflow-hidden">
      <div className="mb-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[22px] font-bold tracking-tight md:text-2xl">产品库</h2>
          <div className="ml-auto">
            <input
              ref={uploadRef}
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadCatalog(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => uploadRef.current?.click()}
              title="传产品目录(PDF / Word / PPT),自动按页解析成产品档;Word/PPT 会先转成 PDF"
              className="rounded-md border border-[#C94E58]/50 bg-[#C94E58]/10 px-3 py-1.5 text-[13px] font-medium text-[#E87D70] transition-colors hover:bg-[#C94E58]/15 disabled:opacity-50"
            >
              {busy ? "处理中…" : "上传产品目录"}
            </button>
          </div>
        </div>
        <p className="mt-1.5 text-[13px] text-muted-foreground">
          直接上传产品目录（PDF / Word / PPT）自动按页解析建档；在画布里跟 AI 过一轮「卖点确认」也会自动建档，这里可以回看卖点
        </p>
      </div>

      {error && (
        <div className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</div>
      )}

      {/* 检测未命中的兜底面板:手动指定页码,扫描版还可用 OCR 自动识别 */}
      {detectDetail && lastCatalogFileRef.current && (
        <div className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2.5 text-[13px]">
          <div className="mb-2 text-muted-foreground">
            没自动识别到产品页?如果你知道哪几页有产品,直接指定页码导入。
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={manualPagesInput}
              onChange={(e) => setManualPagesInput(e.target.value)}
              placeholder="产品页页码(如 14-40,44)"
              className="min-w-[180px] flex-1 rounded-md border border-border bg-background px-2 py-1.5 text-[13px] focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              disabled={busy || !manualPagesInput.trim()}
              onClick={() => {
                const f = lastCatalogFileRef.current;
                if (f) void submitCatalog(f, manualPagesInput.trim());
              }}
              className="rounded-md border border-[#C94E58]/50 bg-[#C94E58]/10 px-3 py-1.5 text-[13px] font-medium text-[#E87D70] transition-colors hover:bg-[#C94E58]/15 disabled:opacity-50"
            >
              按指定页导入
            </button>
            {detectDetail.scanLike && detectDetail.ocrAvailable && detectDetail.fileUrl && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void runOcrDetect(detectDetail.fileUrl!)}
                title="调用 OCR 全书识别文字再自动检测规格页,消耗当日额度"
                className="rounded-md border border-border px-3 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
              >
                OCR 自动识别规格页(消耗当日额度)
              </button>
            )}
          </div>
        </div>
      )}

      {/* 目录解析进度。跑完(done)就不再显示 —— 一条永远挂在那儿的"已完成"横幅只是噪音。 */}
      {job && job.status !== "done" && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-[13px]">
          <span>
            {job.status === "failed" ? "目录解析中断了。" : "正在解析产品目录…… "}
            已完成 {job.donePages} / {plannedPages} 页
            {job.errorMessage && <span className="ml-2 text-amber-600">{job.errorMessage}</span>}
          </span>
          {/* 续跑按钮只在真停住时给:服务重启会把 job 停在 running,而它不会自己重来 ——
              自动重跑会在崩溃循环里烧光与口播 / 3D 共用的视觉额度。 */}
          {stalled && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void resumeJob(job.id)}
              className="shrink-0 rounded-md bg-primary px-2.5 py-1 text-[12px] text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
            >
              继续解析
            </button>
          )}
        </div>
      )}

      {/* 只留计数。原文那段「为什么要核对」的解释已经写在右侧审阅卡的标题上
          (「待确认 · 对照原页核对」),顶部再说一遍是重复,而且它每次轮询都在视野里,
          读第二遍之后就只剩噪音。 */}
      {drafts.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[13px]">
          <span>有 <b>{drafts.length}</b> 个产品等你确认</span>
          {job && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void autoConfirm(job.id)}
              title="只确认「型号与尺寸都被文件文本独立印证过」的那些；对不上的、以及那一页型号列没抽出来的，一律留给你看"
              className="shrink-0 rounded-md border border-amber-500/40 px-2.5 py-1 text-[12px] transition-colors hover:bg-amber-500/10 disabled:opacity-50"
            >
              {busy ? "核验中…" : "自动确认可信的"}
            </button>
          )}
        </div>
      )}

      {/* 重整图片:与草稿是否还在**无关** —— 要修的恰恰是已经确认、正在被使用的那批产品。 */}
      {allJobs.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 px-3 py-2 text-[13px] text-muted-foreground">
          <span>重新提取每份目录的产品照片，自动过滤 logo、三视图等非产品图片。</span>
          <button
            type="button"
            disabled={busy}
            onClick={() => void refreshPhotos(allJobs.map((j) => j.id))}
            title="把你传过的每一份目录都重挑一遍图片，不重跑视觉识别，文字内容不受影响"
            className="shrink-0 rounded-md border border-border px-2.5 py-1 text-[12px] transition-colors hover:bg-muted disabled:opacity-50"
          >
            {busy ? "重整中…" : `重整全部目录的图片（${allJobs.length} 份）`}
          </button>
        </div>
      )}
      {photoReport !== null && (
        <div className="mb-3 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-[13px]">
          已重整 <b>{photoReport}</b> 个产品的图片，仅保留了产品照片。
        </div>
      )}

      {/* 自动确认的结果:确认了几个、留下几个、每种留下的理由各几个。
          只报总数不报理由的话,用户看不出「留下的」是危险还是仅仅缺信源。 */}
      {autoReport && (
        <div className="mb-3 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-[13px]">
          已自动确认 <b>{autoReport.confirmed}</b> 个（型号与尺寸都被文件文本独立印证过）。
          {Object.keys(autoReport.skipped).length > 0 && (
            <> 留给你人工看的：
              {Object.entries(autoReport.skipped)
                .map(([k, n]) => `${AUTO_CONFIRM_REASON_LABEL[k as AutoConfirmReason] ?? k} ${n} 个`)
                .join("；")}
              。
            </>
          )}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col">
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> 加载中…
        </div>
      ) : allRows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          还没有产品。到画布里挂一张产品主图、点电商技能，AI 会先跟你确认卖点；
          或者去品牌库传一份产品目录 PDF，解析完的产品会出现在这里等你确认。
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[274px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
          {/* 左:产品列表,按系列分组。lg 下整列跟右栏占满剩余高度,列表自己滚:
              产品一多(64 个待确认起步)时翻到列表下半段,右边正在核对的详情仍原地不动。
              274 = 卡片原本的 260 + 滚动条 8 + pr 6,加条不挤窄卡片。 */}
          <div className="flex min-h-0 flex-col gap-3">
            {/* 搜索产品名。系列名一起纳入匹配。放在列表头而不是页头:
                sticky 让它随列表常驻,翻到哪儿都够得着;Esc 清词。 */}
            <div className="relative shrink-0">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && query) setQuery("");
                }}
                placeholder="搜索产品名…"
                aria-label="搜索产品"
                className="h-8 w-full rounded-lg border border-black/[0.06] bg-white pl-8 pr-7 text-[13px] text-foreground shadow-sm outline-none focus:border-primary/40 dark:border-white/10 dark:bg-[oklch(0.19_0.015_260)]"
              />
              {query && (
                <button
                  type="button"
                  aria-label="清除搜索"
                  onClick={() => setQuery("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
            {/* 滚动容器用块级子项(space-y)不用 flex-col:flex 子项在滚动容器里会被压扁。 */}
            <div className="moyag-scroll min-h-0 flex-1 space-y-3 overflow-y-auto lg:pr-1.5">
              {filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-4 text-center text-[12px] text-muted-foreground">
                  没有名字含「{query.trim()}」的产品
                </div>
              ) : (
                groupBySeries(filtered).map(([series, rows]) => (
                  <div key={series} className="flex flex-col gap-1.5">
                    <div className="px-1 text-[11px] font-medium text-muted-foreground">{series}</div>
                    {rows.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedId(p.id)}
                        className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                          p.id === selected?.id
                            ? "border-primary/40 bg-primary/5"
                            : "border-black/[0.06] bg-white hover:bg-accent dark:border-white/10 dark:bg-[oklch(0.19_0.015_260)]"
                        }`}
                      >
                        <Box className="size-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium" title={p.name}>{p.name}</div>
                          {p.draftFrom && <div className="text-[11px] font-medium text-amber-600">待确认</div>}
                        </div>
                      </button>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 右:详情 */}
          {selected && (
            <div className="mb-2.5 flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto">
              {/* 草稿审阅:左边可改的型号表,右边这一页的原图。并排是这个功能的核心 ——
                  规格数字是从图上读的,不给用户看原图就等于让他凭空签字。 */}
              {/* 草稿审阅按产品 id 加 key:编辑缓冲随之重建,不用 effect 把服务端状态
                  镜像成本地 state(那会触发级联渲染,也是 React 明令的反模式)。
                  同款做法见 BrandExtractDialog 的 key={brand.id + file.name}。 */}
              {selected.draftFrom && (
                <DraftReviewCard
                  key={selected.id}
                  productId={selected.id}
                  initialVariants={variants}
                  meta={draftMeta}
                  busy={busy}
                  onConfirm={confirmDraft}
                  onDiscard={discardDraft}
                  onRestore={restorePhoto}
                  pointsSlot={pointsCard}
                />
              )}

              {/* 草稿态卖点已随 pointsSlot 进了审阅卡左列,这里只给已确认产品出独立卡 */}
              {!selected.draftFrom && pointsCard}

              {/* 已确认产品的型号表:只读。要改就得回到草稿态才有意义 —— 这里给可编辑输入框
                  会让人以为改了就生效,而确认过的产品没有「再确认」那一步。 */}
              {!selected.draftFrom && variants.length > 0 && (
                <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[oklch(0.19_0.015_260)]">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <Table2 className="size-4 text-muted-foreground" /> 型号（{variants.length}）
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full table-fixed text-[13px]">
                      <thead>
                        <tr className="text-left text-muted-foreground">
                          {variantColumns(variants).map((c) => (
                            <th key={c.label} className="truncate py-1 pr-3 font-normal">{c.label}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {variants.map((v) => (
                          <tr key={v.model} className="border-t border-border/50">
                            {variantColumns(variants).map((c, ci) => (
                              <td
                                key={c.label}
                                title={c.get(v)}
                                className={`truncate py-1 pr-3 ${ci === 0 ? "font-medium" : ""}`}
                              >
                                {c.get(v)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 已确认产品的线稿误杀恢复:草稿卡消失后,这个入口把恢复窗口继续留着(spec S32)。
                  刻意做小 —— 平时它不该占视觉重量,只有真被误滤过才出现、展开才见缩略图。 */}
              {!selected.draftFrom && restorableLineArt.length > 0 && (
                <div className="rounded-lg border border-border/60 px-3 py-2">
                  <LineArtRestore
                    key={selected.id}
                    urls={restorableLineArt}
                    productId={selected.id}
                    busy={busy}
                    onRestore={restorePhoto}
                  />
                </div>
              )}

            </div>
          )}
        </div>
      )}
    </div>
    </div>
  );
}

/**
 * 草稿审阅卡:左边可改的型号表,右边这一页的原图。
 *
 * **并排是这个功能的核心**——规格数字是 AI 从页面图上读出来的,不给用户看原图,
 * 就等于让他凭空签字。所以原图取不到时要明说,不能悄悄只剩左半边。
 *
 * 编辑缓冲用 useState 从 props 初始化,**由父组件加 key={product.id} 来重置**,
 * 不用 effect 镜像服务端状态 —— 那会触发级联渲染(React 明令的反模式),
 * 而且换产品时容易把上一个产品改了一半的表带过来,再被「确认入库」原样写进库。
 */
function DraftReviewCard({
  productId,
  initialVariants,
  meta,
  busy,
  onConfirm,
  onDiscard,
  onRestore,
  pointsSlot,
}: {
  productId: string;
  initialVariants: VariantDraft[];
  meta: DraftMeta | null;
  busy: boolean;
  /** 卖点卡。放进左列表格底下 —— 原页竖图撑高卡片时,这片空档用真内容填,不留黑。 */
  pointsSlot?: ReactNode;
  onConfirm: (id: string, edited: VariantDraft[]) => Promise<void>;
  onDiscard: (id: string) => Promise<void>;
  onRestore: (id: string, url: string) => Promise<void>;
}) {
  const [rows, setRows] = useState<VariantDraft[]>(initialVariants);
  const conflicts = meta?.conflicts ?? {};
  const lineArtUrls = meta?.lineArtUrls ?? [];

  const edit = (i: number, k: keyof VariantDraft, val: string) =>
    setRows((prev) => prev.map((v, j) => (j === i ? { ...v, [k]: val } : v)));
  const remove = (i: number) => setRows((prev) => prev.filter((_, j) => j !== i));

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-amber-500/30 bg-white shadow-sm dark:bg-[oklch(0.19_0.015_260)]">
      <div className="shrink-0 p-4 pb-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold">
            待确认 · 对照原页核对
            {meta && (
              <span className="ml-2 text-[11px] font-normal text-muted-foreground">
                来自目录第 {meta.sourcePage} 页
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void onConfirm(productId, rows)}
              className="flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-[12px] text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
            >
              {busy ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
              确认入库
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onDiscard(productId)}
              className="flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-[12px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
            >
              <Trash2 className="size-3.5" /> 丢弃
            </button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden px-4 pb-5 pt-0">
      {/* 3:2 不对称:原来 50/50 对分,右边整页 A4 竖图把卡片撑到一千多像素,
          几行的表格底下剩一大片留白;而表格那半反而窄到型号列要横向滚才看得见。 */}
      <div className="grid min-h-0 grid-cols-1 gap-4 lg:h-full lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[minmax(0,1fr)]">
        <div className="min-h-0 min-w-0 overflow-y-auto">
          <div className="mb-1.5 text-[12px] text-muted-foreground">型号（单击可校对修改）</div>
          {rows.length === 0 ? (
            <div className="text-[13px] text-muted-foreground/70">（这一页没读出型号表）</div>
          ) : (
            <div className="overflow-x-auto">
              {/* 表格随右侧内容区自适应宽度。单元格仍保留完整值作为 title,
                  窄屏优先保证整张表不越过浏览器边界。 */}
              <table className="w-full table-fixed text-[13px]">
                <thead>
                    <tr className="text-left text-muted-foreground">
                      {variantColumns(rows).map((c) => (
                        <th key={c.label} className="truncate py-1 pr-2 font-normal">{c.label}</th>
                      ))}
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((v, i) => {
                      const bad = (conflicts[v.model] || []).length > 0;
                      return (
                        <tr key={`${v.model}-${i}`} className={bad ? "bg-amber-500/10" : ""}>
                          {variantColumns(rows).map((c) =>
                            c.field ? (
                              <td key={c.label} className="py-0.5 pr-2">
                                {/* 常显淡边框:原来 border-transparent 只在 hover 才现形,
                                    「可直接改」全靠标题一句话,输入框本身看不出能编辑。
                                    min-w-0 让输入框跟随表格列宽收缩,避免把内容区横向撑开。 */}
                                <input
                                  value={c.get(v)}
                                  onChange={(e) => edit(i, c.field as keyof VariantDraft, e.target.value)}
                                  className="w-full min-w-0 rounded border border-border/50 bg-transparent px-1.5 py-1 hover:border-border focus:border-primary focus:outline-none"
                                />
                              </td>
                            ) : (
                              // 额外列只读:它是原样保留的证据,而交叉校验只覆盖型号与尺寸 ——
                              // 给一个没有第二信源可校验的值开编辑口,等于请用户凭印象改。
                              <td key={c.label} className="truncate py-0.5 pr-2 text-muted-foreground" title={c.get(v)}>
                                {c.get(v)}
                              </td>
                            ),
                          )}
                          <td className="py-0.5">
                            <button
                              type="button"
                              title="删掉这一行"
                              onClick={() => remove(i)}
                              className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
              </table>
            </div>
          )}
          {Object.entries(conflicts).map(([model, codes]) => (
            <p key={model} className="mt-1 text-[11px] text-amber-600">
              {model}：{codes.map((c) => CONFLICT_LABEL[c]).join("；")}
            </p>
          ))}
          {meta?.noTextSource && (
            <p className="mt-1 text-[11px] text-muted-foreground">
              本页无文字层可交叉校验,请对照原页确认关键数字。
            </p>
          )}
          {pointsSlot && <div className="mt-4">{pointsSlot}</div>}
        </div>

        {/* 原页始终和表格同屏；图片只吃剩余高度，按自身宽高比缩放，不再反向撑高卡片。 */}
        <div className="flex min-h-0 min-w-0 flex-col overflow-hidden">
          <div className="mb-1.5 shrink-0 text-[12px] text-muted-foreground">原页（点开看大图）</div>
          {meta?.pageImageUrl ? (
            <a
              href={meta.pageImageUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-0 flex-1 items-center justify-center overflow-hidden"
            >
              <img
                src={meta.pageImageUrl}
                alt={`目录第 ${meta.sourcePage} 页`}
                className="max-h-full max-w-full rounded-lg border border-border object-contain"
              />
            </a>
          ) : (
            <div className="rounded-lg border border-dashed border-border py-8 text-center text-[12px] text-muted-foreground">
              （这一页的原图没存下来，改动请谨慎）
            </div>
          )}
          {lineArtUrls.length > 0 && (
            <div className="mt-2 shrink-0">
              <LineArtRestore urls={lineArtUrls} productId={productId} busy={busy} onRestore={onRestore} />
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}

/**
 * 线稿误杀的恢复入口:一个折叠开关 +（展开后）逐张缩略图「恢复为实拍图」。
 *
 * 草稿审阅(DraftReviewCard)和已确认产品复用这一段 —— 恢复本身与草稿态无关:
 * 服务端只校验 URL ∈ draftMeta.lineArtUrls、按归属鉴权,不看 draftFrom
 * (见 /api/products/[id] route.ts)。所以确认后同样给得出这个入口。
 *
 * 折叠状态是本组件自己的 useState;两处调用都靠 key 随产品重置,换产品时不会
 * 把上一个产品的展开态带过来。
 */
function LineArtRestore({
  urls,
  productId,
  busy,
  onRestore,
}: {
  urls: string[];
  productId: string;
  busy: boolean;
  onRestore: (id: string, url: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  if (urls.length === 0) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-[11px] text-muted-foreground underline-offset-2 hover:underline"
      >
        已按线稿滤除 {urls.length} 张{open ? "（收起）" : "（展开恢复）"}
      </button>
      {open && (
        <div className="mt-1.5 flex flex-wrap gap-2">
          {urls.map((url) => (
            <div key={url} className="w-20">
              <img src={url} alt="被滤除的图" className="h-20 w-20 rounded border border-border object-cover" />
              <button
                type="button"
                disabled={busy}
                onClick={() => void onRestore(productId, url)}
                className="mt-0.5 w-full rounded border border-border px-1 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
              >
                恢复为实拍图
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
