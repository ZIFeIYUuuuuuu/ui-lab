"use client";

/**
 * 3D 模型预览(model-viewer 承载)+ 全局单例查看弹窗。
 *
 * model-viewer 是 Google 的 Web Component,每个实例吃一个 WebGL 上下文(浏览器约 16 个上限)。
 * 画布可能有很多 3D 节点,故节点本身只显示渲染图缩略,点「360°」派发 moyag:view-3d 事件,
 * 由全局唯一的 Model3dViewerModal 拉起单个交互实例——同一时刻只有一个 WebGL 上下文。
 *
 * 脚本从我方同源 /vendor/model-viewer.min.js 懒加载(禁第三方 CDN:国内网络+自包含),
 * 加载一次注册 <model-viewer> 自定义元素,失败回退渲染图静态展示。
 */

import { useEffect, useRef, useState } from "react";
import { Box, Download, Loader2, X } from "@/components/moyag/icons";
import { authFetch } from "@/store/auth";
import { guessUnit, realSizeMm, formatSizeMm, type ModelUnit } from "@/lib/model3d/units";

const SCRIPT_SRC = "/vendor/model-viewer.min.js";
/**
 * 解码器自托管路径。
 *
 * ⚠️ model-viewer 内部把解码器地址**硬编码**成 `https://www.gstatic.com/draco/versioned/decoders/1.5.6/`
 * 与 `https://www.gstatic.com/basis-universal/versioned/2021-04-15-ba1c3e4/`(在 vendor 包里可直接搜到)。
 * gstatic 在国内不可靠,一旦模型是 draco 压缩的,解码器拉不到 = 360° 预览白屏,
 * 而且失败点在浏览器里、我们服务端什么都看不见。脚本本身早已自托管,解码器却漏了。
 * 好在它同时暴露了静态 setter,自托管一份、启动时钉一次即可,顺带也让 draco 压缩变得可用
 * (实测同一模型 draco 后体积约 1/30)。
 */
const DRACO_PATH = "/vendor/draco/";
const KTX2_PATH = "/vendor/ktx2/";
export const VIEW_3D_EVENT = "moyag:view-3d";

/** model-viewer 读的全局配置对象(`self.ModelViewerElement`)。 */
type ModelViewerGlobalConfig = {
  dracoDecoderLocation?: string;
  ktx2TranscoderLocation?: string;
};

/**
 * 钉解码器路径 —— **必须在 model-viewer 脚本求值之前设好全局配置对象**。
 *
 * ⚠️ 别用元素类上的静态 setter(`ModelViewerElement.dracoDecoderLocation = ...`)。
 * 它看起来能用:赋完立刻读回就是你设的值。但 vendor 包里有这么一段:
 *   const c = self.ModelViewerElement || {};
 *   const h = c.dracoDecoderLocation || "https://www.gstatic.com/draco/versioned/decoders/1.5.6/";
 *   Pg.setDRACODecoderLocation(h);
 * 它在元素初始化时**按全局配置重设一遍**,于是静态 setter 设的值被悄悄覆盖回 gstatic 默认。
 * 真机实测证据:静态 setter 设完读回 `/vendor/draco/`,模型也照常 LOADED,
 * 但 `performance.getEntriesByType('resource')` 显示解码器仍是从 gstatic 拉的 ——
 * 在能连 gstatic 的机器上完全看不出问题,到了国内就是白屏。
 * 所以唯一可靠的钩子是这个全局对象,而且要赶在脚本注入之前。
 */
export function configureDecoderLocations(
  scope: { ModelViewerElement?: ModelViewerGlobalConfig } | undefined = typeof window === "undefined"
    ? undefined
    : (window as unknown as { ModelViewerElement?: ModelViewerGlobalConfig }),
): boolean {
  if (!scope) return false;
  try {
    const cfg: ModelViewerGlobalConfig = scope.ModelViewerElement || {};
    cfg.dracoDecoderLocation = DRACO_PATH;
    cfg.ktx2TranscoderLocation = KTX2_PATH;
    scope.ModelViewerElement = cfg;
    return true;
  } catch {
    return false;
  }
}

export interface View3dDetail {
  /** 进 model-viewer 的那一份。用户上传件给的是 preview(减面 + draco,约 1/30 体积)。 */
  url: string;
  /**
   * 全分辨率**未压缩**件,用于 STL/OBJ 导出与 GLB 下载;缺省回落 `url`。
   *
   * ⚠️ 为什么必须分成两个地址:导出走 trimesh,而 **trimesh 不解 draco**。
   * 实测把 draco 件喂给它会拿到 `faces=81920 / vertices=1 / extents=[0,0,0]` 的空壳
   * (现已被 model3d_convert.py 的退化网格闸门显式拦下)。所以"看的那份"可以压,
   * "打样的那份"绝不能压。AI 图生 3D 只有一份产物,不传本字段即保持原行为。
   */
  exportUrl?: string;
  label?: string;
  /**
   * 源文件里的裸包围盒尺寸(没有单位的一串数字)。有它才谈得上让用户确认单位。
   * AI 图生 3D 不带这个字段 —— 那类模型本来就没有真实世界尺寸,不问单位、按原样导出。
   */
  extents?: number[];
}

let loaderPromise: Promise<void> | null = null;

/** 幂等注入 model-viewer 脚本;已注册直接 resolve。加载失败清空 promise 允许重试。 */
function ensureModelViewer(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  // ⭐ 必须在脚本注入**之前**设好:vendor 包求值时就会读这个全局对象决定解码器地址,
  //    晚一步就锁死成 gstatic 默认了(详见 configureDecoderLocations 的说明)。
  configureDecoderLocations();
  const registry = window.customElements;
  if (registry?.get("model-viewer")) return Promise.resolve();
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise<void>((resolve, reject) => {
    const done = () => resolve();
    const existing = document.querySelector<HTMLScriptElement>("script[data-model-viewer]");
    if (existing) {
      if (registry?.get("model-viewer")) return resolve();
      existing.addEventListener("load", done, { once: true });
      existing.addEventListener("error", () => reject(new Error("model-viewer 脚本加载失败")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = SCRIPT_SRC;
    script.dataset.modelViewer = "1";
    script.addEventListener("load", done, { once: true });
    script.addEventListener("error", () => {
      // 必须连尸体脚本一起移除:否则下次进来 querySelector 命中这具已 fire 过 error 的脚本,
      // 给它挂 load/error 永不触发 → Promise 永挂 → 空白框卡死(重试形同虚设)
      script.remove();
      loaderPromise = null;
      reject(new Error("model-viewer 脚本加载失败"));
    }, { once: true });
    document.head.appendChild(script);
  });
  return loaderPromise;
}

/** 交互式 3D 预览:懒加载脚本,命令式挂 <model-viewer>(避开自定义元素的 JSX 类型摩擦)。 */
export function Model3dViewer({ src, poster, className }: { src: string; poster?: string | null; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    ensureModelViewer().then(() => alive && setReady(true)).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!ready || !hostRef.current) return;
    const el = document.createElement("model-viewer");
    el.setAttribute("src", src);
    if (poster) el.setAttribute("poster", poster);
    el.setAttribute("camera-controls", "");
    el.setAttribute("auto-rotate", "");
    el.setAttribute("shadow-intensity", "1");
    el.setAttribute("touch-action", "none");
    el.setAttribute("min-camera-orbit", "0.1m 0deg 0deg");
    // 轨道半径+视场角双重限制缩小:扩到极大+120° 视场角确保能缩成小图
    el.setAttribute("max-camera-orbit", "10000000m 90deg 360deg");
    el.setAttribute("max-field-of-view", "120deg");
    el.setAttribute("exposure", "1");
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.backgroundColor = "transparent";
    hostRef.current.replaceChildren(el);
    return () => { el.remove(); };
  }, [ready, src, poster]);

  if (failed) {
    return poster
      ? <img src={poster} alt="" className={className} />
      : <div className={`grid place-items-center text-xs text-muted-foreground ${className ?? ""}`}>3D 预览加载失败</div>;
  }
  return <div ref={hostRef} className={className} />;
}

/** 触发同源文件下载(asset-files 走 Cookie 兜票,<a download> 即可)。 */
function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

interface ExportState {
  status: "idle" | "loading" | "done" | "error";
  stlUrl?: string;
  objUrl?: string;
  watertight?: boolean;
  error?: string;
}

/** 全局唯一的 3D 查看弹窗:监听 moyag:view-3d 打开,Esc/点遮罩/关闭按钮关闭。 */
export function Model3dViewerModal() {
  const [detail, setDetail] = useState<View3dDetail | null>(null);
  const [exp, setExp] = useState<ExportState>({ status: "idle" });
  // 用户明确点过的单位。**故意不预选** —— 预选等于允许一路点过去,
  // 而单位选错正是这个功能要防的那个静默失败(打样差 10/1000 倍)。
  const [unit, setUnit] = useState<ModelUnit | null>(null);

  useEffect(() => {
    const onView = (event: Event) => {
      const d = (event as CustomEvent<View3dDetail>).detail;
      if (d?.url) {
        setDetail(d);
        setExp({ status: "idle" }); // 换模型时重置导出态
        setUnit(null); // 单位确认不跨模型继承:上一个模型选的米不代表这个也是米
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDetail(null);
    };
    window.addEventListener(VIEW_3D_EVENT, onView as EventListener);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(VIEW_3D_EVENT, onView as EventListener);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!detail) return null;
  const base = (detail.label || "3D模型").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 40) || "model";

  // 有裸尺寸才谈得上问单位;AI 图生 3D 没有真实世界尺寸,不问,按原样导出。
  const needsUnit = Array.isArray(detail.extents) && detail.extents.length > 0;
  const guessed = needsUnit ? guessUnit(Math.max(...(detail.extents as number[]))) : null;
  // 需要确认单位却还没确认时,导出按钮锁住 —— 这一步就是本功能的全部意义
  const exportBlocked = needsUnit && !unit;

  const runExport = async () => {
    if (!detail) return;
    setExp({ status: "loading" });
    try {
      const res = await authFetch("/api/model3d/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // 导出必须用未压缩的全分辨率件(见 View3dDetail.exportUrl 的说明)
        body: JSON.stringify({ glbUrl: detail.exportUrl || detail.url, ...(unit ? { unit } : {}) }),
      });
      const data = (await res.json().catch(() => ({}))) as ExportState & { error?: string };
      if (!res.ok) {
        setExp({ status: "error", error: data.error || "转换失败,请稍后重试" });
        return;
      }
      setExp({ status: "done", stlUrl: data.stlUrl, objUrl: data.objUrl, watertight: data.watertight });
    } catch (error) {
      setExp({ status: "error", error: error instanceof Error ? error.message : "转换失败" });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-black/70 backdrop-blur-sm"
      onMouseDown={() => setDetail(null)}
    >
      <div
        className="relative flex h-[80vh] w-[86vw] max-w-4xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-border px-4">
          <div className="min-w-0 truncate text-[13px] font-semibold">{detail.label || "3D 模型"}</div>
          <button
            type="button"
            title="关闭"
            onClick={() => setDetail(null)}
            className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
        <Model3dViewer src={detail.url} className="min-h-0 flex-1" />
        {needsUnit ? (
          <div className="shrink-0 border-t border-border bg-muted/30 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px]">
              <span className="font-medium">导出打印文件前,先确认尺寸单位</span>
              <span className="text-muted-foreground">
                文件里写的是 {detail.extents!.map((v) => Math.round(v * 100) / 100).join(" × ")}(无单位)
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
              {(["mm", "cm", "m"] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`rounded-md px-2 py-1 transition-colors ${unit === u ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                >
                  {u === "mm" ? "毫米" : u === "cm" ? "厘米" : "米"}
                  {u === guessed ? <span className="ml-1 opacity-70">推测</span> : null}
                </button>
              ))}
              {unit ? (
                <span className="ml-1 text-emerald-600">
                  实际尺寸 {formatSizeMm(realSizeMm(detail.extents!, unit))}
                </span>
              ) : (
                <span className="ml-1 text-muted-foreground">选错单位会让打样件差 10 倍或 1000 倍</span>
              )}
            </div>
          </div>
        ) : null}
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-4 py-2.5">
          <span className="mr-auto text-[11px] text-muted-foreground">拖动旋转 · 滚轮缩放 · 双指平移</span>
          <button
            type="button"
            onClick={() => triggerDownload(detail.exportUrl || detail.url, `${base}.glb`)}
            className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[12px] hover:bg-accent"
          >
            <Download className="size-3.5" /> GLB
          </button>
          {exp.status === "done" ? (
            <>
              <button
                type="button"
                onClick={() => exp.stlUrl && triggerDownload(exp.stlUrl, `${base}.stl`)}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[12px] hover:bg-accent"
              >
                <Download className="size-3.5" /> STL
                <span className={`ml-1 rounded px-1 py-0.5 text-[10px] ${exp.watertight ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600"}`}>
                  {exp.watertight ? "可打印" : "需修复"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => exp.objUrl && triggerDownload(exp.objUrl, `${base}.obj`)}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[12px] hover:bg-accent"
              >
                <Download className="size-3.5" /> OBJ
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void runExport()}
              disabled={exp.status === "loading" || exportBlocked}
              title={exportBlocked ? "请先确认尺寸单位" : undefined}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-[12px] font-medium text-primary-foreground disabled:opacity-50"
            >
              {exp.status === "loading" ? <Loader2 className="size-3.5 animate-spin" /> : <Box className="size-3.5" />}
              {exportBlocked ? "请先确认单位" : "导出可打印文件"}
            </button>
          )}
        </div>
        {exp.status === "error" ? (
          <p className="shrink-0 border-t border-border bg-destructive/5 px-4 py-1.5 text-center text-[11px] text-destructive">{exp.error}</p>
        ) : null}
      </div>
    </div>
  );
}

/** 派发查看事件(节点上的 360° 按钮调用)。 */
export function openModel3dViewer(detail: View3dDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<View3dDetail>(VIEW_3D_EVENT, { detail }));
}
