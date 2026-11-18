"use client";

/**
 * 「3D入口」工作台:项目维度的 3D 建模台面(布局参照剪辑中心:左栏清单 + 主区台面)。
 *
 * 与画布的关系(拆分后的分工):
 * - 创建(图生 3D / 上传模型)只在这里;画布不再有 3D 技能席位。
 * - 资产是项目共享的:这里生成的模型进 Asset 表,画布打开时照旧收编成节点(generation.ts 的
 *   model3d 分支原样保留),老项目画布上的 3D 节点也不受影响——拆的是入口,不动数据。
 * - 后端契约零改动:/api/model3d/* 全家都要 canvasId(归属由画布写门裁决)。画布 id **懒解析**:
 *   第一次提交时才解析项目默认画布(没有就建,与画布视图同一套 /api/canvas 流程)——
 *   只是进来看看不产生任何画布副作用。
 *
 * 上传件的 preview(减面+draco)与 extents(单位确认门的燃料)不在 Asset 行上,持久面在
 * Model3dImportTask;列表每次都并行拉 /api/model3d/import/enrich 找回,刷新/换端也不丢
 * ——extents 一丢,导出就会跳过单位确认,那是差 10/1000 倍的静默打样事故,不可降级。
 *
 * 查看/导出全走既有 Model3dViewerModal(单位确认门、STL/OBJ 导出、GLB 下载都在里面),
 * 不复制导出逻辑;主区在选中模型后直接挂载 WebGL 预览,不再让用户多点一步。
 */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Box, Loader2, PanelRightClose, PanelRightOpen, PenTool, RefreshCw, Rotate3d, Sparkles, X } from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { authFetch, useAuth } from "@/store/auth";
import { normalizeRemoteMediaUrl } from "@/lib/client/media-url";
import { useMoyag } from "@/store/moyag";
import { Model3dViewer, Model3dViewerModal, openModel3dViewer } from "./Model3dViewer";
import { Model3dGeneratePanel } from "./Model3dGeneratePanel";
import { Model3dUploadPanel } from "./Model3dUploadPanel";
import { ModelingInputRouterPanel, type ModelingRouteRequest } from "./ModelingInputRouterPanel";
import CadChatPanel from "./CadChatPanel";
import { RoadmapChip, roadmapSlot } from "./model3d-roadmap";
import { cadDownloadFilename, classifyModelLine, describeExportScale } from "@/lib/model3d/model-line";
import { MODEL3D_DEV_GATE, MODEL3D_DEV_NOTICE } from "@/lib/model3d/dev-gate";
import { createBlankProject } from "@/components/moyag/blank-project";
import type { CadModelStatus } from "@/lib/cad/service";
import {
  clampModel3dChatPanelWidth,
  model3dChatPanelWidthBounds,
} from "@/components/moyag/chat/chat-panel-layout";
import {
  MODEL3D_MODES,
  fetchModel3dImportTask,
  fetchModel3dTask,
  submitModel3dGenerate,
  submitModel3dImport,
  type Model3dGenerate,
  type Model3dImport,
} from "@/lib/model3d/task-flow";

/** 列表里的一个模型(资产行 + enrich/本会话富信息合并后的形态)。 */
interface StudioModel {
  key: string;
  title: string;
  posterUrl: string;
  /** 看的那份:上传件优先 preview(减面+draco),否则 master。 */
  viewUrl: string;
  /** 打样/下载的那份:恒为未压缩 master(trimesh 不解 draco)。 */
  exportUrl: string;
  extents?: number[];
  createdAt?: string;
  sourceModel?: string;
}

/** 在飞任务卡(提交成功到出模之间的占位;失败原地转成可关闭的错误卡)。 */
interface PendingJob {
  key: string;
  kind: "generate" | "import";
  label: string;
  error?: string;
}

type ModelingMode = "router" | "generate" | "upload";

type RouterSeed =
  | { key: number; kind: "text"; text: string }
  | { key: number; kind: "generate"; file: File }
  | { key: number; kind: "upload"; file: File };

interface AssetRow {
  id: string;
  type: string;
  title?: string | null;
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
  fileUrl?: string | null;
  sourceModel?: string | null;
  createdAt?: string;
}

type EnrichMap = Record<string, { previewUrl?: string; extents?: number[] }>;

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
const MODEL3D_RAIL_WIDTH_KEY = "moyag:model3d-chat-panel-width";

/**
 * AI 建模对话**当前是不是真的看得见**。抽成纯函数是因为这条规则测不到就等于没有:
 * 它有三个来源(浮层开关 / 桌面收起 / 断点),错一个就会把用户那句话发进看不见的面板。
 *
 * 三种形态:①浮层开着 → 看得见(窄屏唯一入口);②xl 及以上且没收起 → 看得见;
 * ③xl 以下且浮层没开 → aside 虽然挂载,但 `hidden xl:flex` 让它对用户不存在。
 */
export function cadRailVisible(input: { overlayOpen: boolean; railCollapsed: boolean; xlUp: boolean }): boolean {
  if (input.overlayOpen) return true;
  return !input.railCollapsed && input.xlUp;
}

/**
 * Tailwind `xl` 断点(1280px)的 JS 侧读数。右栏的可见性由 CSS 决定,而首页交接的自动发送
 * 需要在 JS 里知道同一件事 —— 两边写同一个数字是刻意的,改 `xl:flex` 时必须一起改。
 * SSR 首帧按「看不见」起手:宁可晚发一帧,也不能对着一块看不见的面板发出去。
 */
function useXlUp(): boolean {
  const [xlUp, setXlUp] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    const sync = () => setXlUp(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return xlUp;
}

export function Model3dWorkspace({ projectId }: { projectId: string }) {
  const go = useMoyag((s) => s.go);
  const [boot, setBoot] = useState<
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "ready"; projectTitle: string }
  >({ status: "loading" });
  const [retryNonce, setRetryNonce] = useState(0);
  const [models, setModels] = useState<StudioModel[]>([]);
  /** 任务已成功、但 Asset 还没认领完成的临时列表行;与正式 Asset 按 GLB 地址去重。 */
  const [taskModels, setTaskModels] = useState<{ projectId: string; items: StudioModel[] }>(() => ({
    projectId,
    items: [],
  }));
  const [pending, setPending] = useState<PendingJob[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [mode, setMode] = useState<ModelingMode>("router");
  const [routerSeed, setRouterSeed] = useState<RouterSeed | null>(null);
  const routerSeedSeqRef = useRef(0);
  const [genBusy, setGenBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  // 参数化线:本项目的 CAD 建模行,按 assetId 与清单对号(判据见 model-line.ts,不看 Asset.type)
  const [cadModels, setCadModels] = useState<CadModelStatus[]>([]);
  // 出件单价:**服务端下发的真值**,拿不到就保持 null(前端绝不抄一个默认价,见 CadChatPanel 头注)
  const [cadCostTicks, setCadCostTicks] = useState<number | null>(null);
  // 右栏两个独立的可见性开关,不是一个:
  //  · `railCollapsed` 是 xl 及以上的「收起/展开」——用户主动腾地方给预览;
  //  · `overlayOpen` 是 xl 以下的浮层开关,默认关(三栏在 1280 以下挤不开,进门就盖住预览是打扰)。
  // 合成一个布尔会互相打架:桌面收起过一次,窄屏就再也点不开了。
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [railWidth, setRailWidth] = useState<number | null>(null);
  const [railWidthBounds, setRailWidthBounds] = useState(() => model3dChatPanelWidthBounds(0));
  const railResizeRef = useRef<{ pointerId: number; startX: number; startWidth: number } | null>(null);
  const railAsideRef = useRef<HTMLElement>(null);
  // 右栏在 xl 以下是 `hidden xl:flex` —— **挂载但看不见**(见下方 aside 处的注释)。
  // 首页交接的自动发送必须知道这个事实,否则那句话会被发进一块用户看不到的面板,
  // 而他一开浮层这一栏就被卸载、在飞的 SSE 被掐断,话就没了。这里是唯一算得出这件事的地方。
  const xlUp = useXlUp();
  const chatVisible = cadRailVisible({ overlayOpen, railCollapsed, xlUp });
  // 在飞的那次出图(`${modelId}:${fmt}`),用来禁掉链接防连点。
  // ⚠️必须待在这里、在下面 `boot.status` 的两个 early return **之上**:hook 排到 return
  // 之后,就绪那一帧会比上一帧多调一个 hook,React 直接废掉整棵树 —— 这个文件为此
  // 把整个 3D 入口打死过一整天,而三道健康门全绿。`npm run build` 现在有 lint 闸钉着这条。
  const [drawingBusy, setDrawingBusy] = useState<string | null>(null);

  // 卸载后在飞轮询全部哑火(不 setState);busy ref 保持「一次一个」的既有节流语义
  const disposedRef = useRef(false);
  const generateBusyRef = useRef(false);
  const importBusyRef = useRef(false);
  // 本会话刚完成的上传件富信息(preview/extents),按 master fileUrl 归位;
  // 持久面靠 enrich 路由,这份只兜「任务刚成、enrich 查询窗口内」的间隙
  const sessionRichRef = useRef(new Map<string, { previewUrl?: string; extents?: number[] }>());
  // 画布 id 懒解析的记忆(失败不缓存,下次提交重试)
  const canvasPromiseRef = useRef<Promise<string> | null>(null);

  useEffect(() => {
    disposedRef.current = false;
    return () => {
      disposedRef.current = true;
    };
  }, []);

  const beginRailResize = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const railElement = railAsideRef.current;
    if (!railElement || !railWidthBounds.min) return;
    event.preventDefault();
    event.stopPropagation();
    railResizeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startWidth: railElement.getBoundingClientRect().width,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, [railWidthBounds.min]);

  const updateRailResize = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const resize = railResizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    const nextWidth = clampModel3dChatPanelWidth(
      resize.startWidth + resize.startX - event.clientX,
      window.innerWidth,
    );
    if (nextWidth) setRailWidth(nextWidth);
  }, []);

  const finishRailResize = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const resize = railResizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;
    railResizeRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    const finalWidth = railAsideRef.current
      ? Math.round(railAsideRef.current.getBoundingClientRect().width)
      : railWidth;
    if (finalWidth !== null) {
      try {
        window.localStorage.setItem(MODEL3D_RAIL_WIDTH_KEY, String(finalWidth));
      } catch {
        // Width persistence is optional.
      }
    }
  }, [railWidth]);

  const resetRailWidth = useCallback(() => {
    setRailWidth(null);
    try {
      window.localStorage.removeItem(MODEL3D_RAIL_WIDTH_KEY);
    } catch {
      // Width persistence is optional.
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = Number(window.localStorage.getItem(MODEL3D_RAIL_WIDTH_KEY));
        if (Number.isFinite(stored) && stored > 0) {
          const width = clampModel3dChatPanelWidth(stored, window.innerWidth);
          if (width) setRailWidth(width);
        }
      } catch {
        // Width persistence is optional.
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const syncBounds = () => {
      setRailWidthBounds(model3dChatPanelWidthBounds(window.innerWidth));
      setRailWidth((current) =>
        current === null ? null : clampModel3dChatPanelWidth(current, window.innerWidth)
      );
    };
    syncBounds();
    window.addEventListener("resize", syncBounds);
    return () => {
      window.removeEventListener("resize", syncBounds);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, []);
  const railInlineStyle = railWidthBounds.min > 0 && railWidth !== null
    ? ({
        "--model3d-rail-width": `${railWidth}px`,
        "--model3d-rail-min-width": `${railWidthBounds.min}px`,
      } as CSSProperties)
    : undefined;

  /** 首次提交时才解析项目默认画布;并发提交共享同一个在飞 promise,不会双建。 */
  const ensureCanvasId = useCallback((): Promise<string> => {
    if (!canvasPromiseRef.current) {
      canvasPromiseRef.current = (async () => {
        const listRes = await authFetch(`/api/canvas?projectId=${encodeURIComponent(projectId)}`);
        const listData = (await listRes.json().catch(() => ({}))) as { canvases?: Array<{ id: string }>; error?: string };
        if (!listRes.ok) {
          if (listRes.status === 404 && listData.error === "项目不存在") {
            useAuth.getState().openLoginPrompt("登录已过期，请重新登录后继续生成 3D 模型");
            throw new Error("项目不存在或登录已过期，请重新登录后重试");
          }
          throw new Error(listData.error || "画布列表加载失败");
        }
        let canvas = (listData.canvases || [])[0];
        if (!canvas) {
          const createRes = await authFetch("/api/canvas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ projectId }),
          });
          const createData = (await createRes.json().catch(() => ({}))) as { canvas?: { id: string }; error?: string };
          if (!createRes.ok || !createData.canvas) {
            if (createRes.status === 404 && createData.error === "项目不存在") {
              useAuth.getState().openLoginPrompt("登录已过期，请重新登录后继续生成 3D 模型");
              throw new Error("项目不存在或登录已过期，请重新登录后重试");
            }
            throw new Error(createData.error || "创建画布失败");
          }
          // 两个窗口同时首开同项目会各建一张:建完重拉列表收敛,不会各看各的(与画布视图同法)
          const recheck = (await authFetch(`/api/canvas?projectId=${encodeURIComponent(projectId)}`)
            .then((r) => r.json())
            .catch(() => null)) as { canvases?: Array<{ id: string }> } | null;
          const list = recheck?.canvases?.length ? recheck.canvases : [createData.canvas];
          canvas = list.find((c) => c.id === createData.canvas!.id) || list[0];
        }
        return canvas.id;
      })().catch((error) => {
        canvasPromiseRef.current = null;
        throw error;
      });
    }
    return canvasPromiseRef.current;
  }, [projectId]);

  /**
   * 拉项目 model3d 资产 + 上传件富信息(并行)→ 合并 → 最新在前。
   * enrich 失败只降级(丢 preview/extents 的持久恢复),不拖垮列表本身;
   * sessionRich(刚出模,还没进 enrich 查询窗口)优先于 enrich。
   * 返回合并后的列表,供「出模后等 Asset 落库」的重试判断用。
   */
  const refreshModels = useCallback(
    async (selectFileUrl?: string): Promise<StudioModel[]> => {
      const [assetsRes, enrichRes] = await Promise.all([
        authFetch(`/api/assets?projectId=${encodeURIComponent(projectId)}`),
        authFetch(`/api/model3d/import/enrich?projectId=${encodeURIComponent(projectId)}`).catch(() => null),
      ]);
      const data = (await assetsRes.json().catch(() => ({}))) as { assets?: AssetRow[]; error?: string };
      if (!assetsRes.ok) throw new Error(data.error || "模型列表加载失败");
      let enrich: EnrichMap = {};
      if (enrichRes?.ok) {
        const enrichData = (await enrichRes.json().catch(() => null)) as { enrich?: EnrichMap } | null;
        if (enrichData?.enrich) enrich = enrichData.enrich;
      }
      const rows = (data.assets || []).filter((a) => a.type === "model3d" && a.fileUrl);
      const mapped: StudioModel[] = rows.map((a) => {
        const master = a.fileUrl as string;
        const rich = sessionRichRef.current.get(master) || enrich[a.id] || {};
        return {
          key: a.id,
          title: a.title || "3D 模型",
          posterUrl: a.imageUrl || a.thumbnailUrl || "",
          viewUrl: rich.previewUrl || master,
          exportUrl: master,
          extents: rich.extents,
          createdAt: a.createdAt,
          sourceModel: a.sourceModel || undefined,
        };
      });
      // 生成线/导入线偶尔会出现「任务已经有 GLB,但 Asset 认领还没完成」。
      // 项目卡片直接读项目预览时能看见模型,工作台只读 Asset 却会显示空列表。
      // 资产为空时用同一份预览兜底,等 Asset 补建成功后上面的正式行会自然接管。
      if (mapped.length === 0) {
        const previewRes = await authFetch("/api/projects?withPreviews=1").catch(() => null);
        if (previewRes?.ok) {
          const previewData = (await previewRes.json().catch(() => ({}))) as {
            projects?: Array<{
              id: string;
              title?: string | null;
              updatedAt?: string;
              previews?: Array<{ url?: string; kind?: string; posterUrl?: string; exportUrl?: string; extents?: number[] }>;
            }>;
          };
          const project = previewData.projects?.find((row) => row.id === projectId);
          for (const [index, preview] of (project?.previews || []).entries()) {
            if (preview.kind !== "model3d" || typeof preview.url !== "string" || !preview.url) continue;
            // 预览可能经过 Draco 压缩。没有正式文件地址时不能把预览冒充打印输入。
            if (typeof preview.exportUrl !== "string" || !preview.exportUrl.trim()) continue;
            const viewUrl = normalizeRemoteMediaUrl(preview.url) || preview.url;
            const exportUrl = normalizeRemoteMediaUrl(preview.exportUrl) || preview.exportUrl;
            mapped.push({
              key: `preview:${projectId}:${index}`,
              title: project?.title || "3D 模型",
              posterUrl: normalizeRemoteMediaUrl(preview.posterUrl) || "",
              viewUrl,
              exportUrl,
              extents: preview.extents,
              createdAt: project?.updatedAt,
            });
          }
        }
      }
      mapped.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
      if (disposedRef.current) return mapped;
      setModels(mapped);
      setTaskModels((current) => current.projectId === projectId
        ? {
            ...current,
            items: current.items.filter((task) =>
              !mapped.some((model) => model.exportUrl === task.exportUrl)
            ),
          }
        : current);
      if (selectFileUrl) {
        const hit = mapped.find((m) => m.exportUrl === selectFileUrl);
        if (hit) setSelectedKey(hit.key);
      }
      return mapped;
    },
    [projectId]
  );

  /**
   * 拉本项目的参数化建模行。**失败只降级不抛**:拿不到这份清单,界面退成「全是网格线」
   * ——少一个「导出 STEP」按钮是遗憾,凭空多一个才是事故(见 model-line.ts)。
   */
  const refreshCadModels = useCallback(async (): Promise<CadModelStatus[]> => {
    const res = await authFetch(`/api/cad/models?projectId=${encodeURIComponent(projectId)}`).catch(() => null);
    if (!res?.ok) return [];
    const data = (await res.json().catch(() => null)) as { models?: CadModelStatus[]; costTicks?: number } | null;
    if (!data?.models || disposedRef.current) return [];
    setCadModels(data.models);
    if (typeof data.costTicks === "number") setCadCostTicks(data.costTicks);
    // 回传而不只是塞进 state:调用方要在**同一轮**里拿 cadModelId 换 assetId,
    // 而 setState 后当轮读不到新值(读到的还是上一次渲染的闭包)。
    return data.models;
  }, [projectId]);

  /**
   * CAD 出件后按 **assetId** 等清单:与 refreshUntilFound 同一条纪律(Asset 是异步落库的),
   * 只是 CAD 那条链手上有的是 assetId 而不是 fileUrl。等不到就算了 —— 用户手动刷新照样能看到,
   * 而这里多转几圈会把刚建好的模型卡在「还在生成」的假象里。
   */
  const refreshUntilFoundById = useCallback(
    async (assetIds: string[]): Promise<void> => {
      const want = assetIds.filter(Boolean);
      if (!want.length) return;
      for (let i = 0; i < 4; i += 1) {
        try {
          const list = await refreshModels();
          const hit = list.find((m) => want.includes(m.key));
          if (hit) {
            if (!disposedRef.current) setSelectedKey(hit.key);
            return;
          }
        } catch {
          // 单轮失败不放弃
        }
        if (disposedRef.current) return;
        await sleep(1500);
      }
    },
    [refreshModels]
  );

  /** 出模后 Asset 是异步落库的(服务端先置终态后建行):短重试等它出现,等不到给可自救的话术。 */
  const refreshUntilFound = useCallback(
    async (fileUrl: string): Promise<boolean> => {
      for (let i = 0; i < 4; i += 1) {
        try {
          const list = await refreshModels(fileUrl);
          if (list.some((m) => m.exportUrl === fileUrl)) return true;
        } catch {
          // 单轮列表失败不放弃,下一轮再试
        }
        if (disposedRef.current) return false;
        await sleep(1500);
      }
      return false;
    },
    [refreshModels]
  );

  // 引导加载:项目名 + 模型列表(画布 id 懒到首次提交才解析,浏览不产生副作用)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const projRes = await authFetch(`/api/projects/${projectId}?view=canvas`);
      const projData = (await projRes.json().catch(() => ({}))) as { project?: { title?: string }; error?: string };
      if (!projRes.ok || !projData.project) throw new Error(projData.error || "项目加载失败");
      await refreshModels();
      await refreshCadModels(); // 降级安全:它自己吞错,不会把工作台拖进 error 态
      if (!cancelled && !disposedRef.current) {
        setBoot({ status: "ready", projectTitle: projData.project.title || "未命名项目" });
      }
    })().catch((e) => {
      if (!cancelled && !disposedRef.current) {
        setBoot({ status: "error", message: e instanceof Error ? e.message : "工作台加载失败" });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [projectId, refreshModels, refreshCadModels, retryNonce]);

  const patchPending = useCallback((key: string, patch: Partial<PendingJob> | null) => {
    if (disposedRef.current) return;
    setPending((prev) => (patch === null ? prev.filter((p) => p.key !== key) : prev.map((p) => (p.key === key ? { ...p, ...patch } : p))));
  }, []);

  const manualRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await Promise.all([refreshModels(), refreshCadModels()]);
    } catch {
      // 手动刷新失败静默:列表保持原样,可再点
    } finally {
      if (!disposedRef.current) setRefreshing(false);
    }
  }, [refreshing, refreshModels, refreshCadModels]);

  const consumeRouterSeed = useCallback((key: number) => {
    setRouterSeed((current) => (current?.key === key ? null : current));
  }, []);

  /** 智能识别只负责把已确认的输入送到既有链路;生成、计费和校验仍各自负责。 */
  const handleRouteRequest = useCallback(
    (request: ModelingRouteRequest) => {
      const key = (routerSeedSeqRef.current += 1);
      if (request.kind === "text") {
        setRouterSeed({ key, kind: "text", text: request.text });
        if (xlUp) setRailCollapsed(false);
        else setOverlayOpen(true);
        return;
      }
      setRouterSeed({ key, kind: request.kind, file: request.file });
      setMode(request.kind);
    },
    [xlUp]
  );

  /** 图生 3D:提交即返回;出模轮询在后台(6s×50=300s 预算),超时不丢任务(DB 有记录,worker 兜底)。 */
  const handleGenerate = useCallback<Model3dGenerate>(
    async (params) => {
      if (MODEL3D_DEV_GATE) return { ok: false, error: MODEL3D_DEV_NOTICE }; // 临时总闸,见 dev-gate.ts
      if (boot.status !== "ready") return { ok: false, error: "工作台尚未就绪,稍后再试" };
      if (generateBusyRef.current) return { ok: false, error: "上一个 3D 模型还在生成中,请稍候" };
      generateBusyRef.current = true;
      setGenBusy(true);
      const release = () => {
        generateBusyRef.current = false;
        if (!disposedRef.current) setGenBusy(false);
      };
      let canvasId: string;
      try {
        canvasId = await ensureCanvasId();
      } catch (error) {
        release();
        return { ok: false, error: error instanceof Error ? error.message : "画布上下文解析失败" };
      }
      const submitted = await submitModel3dGenerate(authFetch, canvasId, params);
      if (!submitted.ok || !submitted.taskId) {
        release();
        return { ok: false, error: submitted.error };
      }
      const taskId = submitted.taskId;
      const jobKey = `gen:${taskId}`;
      if (!disposedRef.current) {
        setPending((prev) => [{ key: jobKey, kind: "generate", label: "AI 生成中,约 1-2 分钟…" }, ...prev]);
      }
      void (async () => {
        try {
          for (let i = 0; i < 50; i += 1) {
            await sleep(6000);
            if (disposedRef.current) return;
            const snap = await fetchModel3dTask(authFetch, taskId);
            if (snap.state === "succeeded" && snap.fileUrl) {
              const taskModel: StudioModel = {
                key: `task:${taskId}`,
                title: "AI 生成的 3D 模型",
                posterUrl: snap.posterUrl || "",
                viewUrl: snap.fileUrl,
                exportUrl: snap.fileUrl,
                createdAt: new Date().toISOString(),
                sourceModel: params.model,
              };
              if (!disposedRef.current) {
                setTaskModels((current) => {
                  const items = current.projectId === projectId ? current.items : [];
                  return {
                    projectId,
                    items: items.some((model) => model.exportUrl === taskModel.exportUrl)
                      ? items
                      : [taskModel, ...items],
                  };
                });
                setSelectedKey(taskModel.key);
                patchPending(jobKey, null);
              }
              void refreshUntilFound(snap.fileUrl);
              return;
            }
            if (snap.state === "failed") {
              patchPending(jobKey, { error: snap.errorMessage || "3D 生成失败" });
              return;
            }
          }
          patchPending(jobKey, { error: "生成超出等待窗口,稍后点「刷新」查看结果" });
        } finally {
          release();
        }
      })();
      return { ok: true };
    },
    [boot, ensureCanvasId, patchPending, refreshUntilFound]
  );

  /** 上传摄取:multipart 提交;parked(.c4d 存档)不进队列;转换轮询 3s×60。 */
  const handleImport = useCallback<Model3dImport>(
    async ({ file, onProgress, onSettled }) => {
      if (MODEL3D_DEV_GATE) return { ok: false, error: MODEL3D_DEV_NOTICE }; // 临时总闸,见 dev-gate.ts
      if (boot.status !== "ready") return { ok: false, error: "工作台尚未就绪,稍后再试" };
      if (importBusyRef.current) return { ok: false, error: "上一个模型还在处理中,请稍候" };
      importBusyRef.current = true;
      const release = () => {
        importBusyRef.current = false;
      };
      onProgress?.("uploading");
      let canvasId: string;
      try {
        canvasId = await ensureCanvasId();
      } catch (error) {
        release();
        return { ok: false, error: error instanceof Error ? error.message : "画布上下文解析失败" };
      }
      const submitted = await submitModel3dImport(authFetch, canvasId, file);
      if (!submitted.ok || !submitted.taskId) {
        release();
        return { ok: false, error: submitted.error };
      }
      if (submitted.status === "parked") {
        release();
        return { ok: true, status: "parked" };
      }
      const taskId = submitted.taskId;
      const jobKey = `imp:${taskId}`;
      if (!disposedRef.current) {
        setPending((prev) => [{ key: jobKey, kind: "import", label: `转换中:${file.name}` }, ...prev]);
      }
      void (async () => {
        try {
          for (let i = 0; i < 60; i += 1) {
            await sleep(3000);
            if (disposedRef.current) return;
            const snap = await fetchModel3dImportTask(authFetch, taskId);
            if (snap.state === "succeeded" && snap.fileUrl) {
              // preview/extents 先按 master 归位兜住 enrich 查询窗口(持久恢复靠 enrich 路由)
              sessionRichRef.current.set(snap.fileUrl, {
                previewUrl: snap.previewUrl || undefined,
                extents: snap.stats?.extents,
              });
              const taskModel: StudioModel = {
                key: `task:${taskId}`,
                title: file.name.replace(/\.[^.]+$/, "") || "上传的 3D 模型",
                posterUrl: snap.posterUrl || "",
                viewUrl: snap.previewUrl || snap.fileUrl,
                exportUrl: snap.fileUrl,
                extents: snap.stats?.extents,
                createdAt: new Date().toISOString(),
              };
              if (!disposedRef.current) {
                setTaskModels((current) => {
                  const items = current.projectId === projectId ? current.items : [];
                  return {
                    projectId,
                    items: items.some((model) => model.exportUrl === taskModel.exportUrl)
                      ? items
                      : [taskModel, ...items],
                  };
                });
                setSelectedKey(taskModel.key);
                patchPending(jobKey, null);
              }
              void refreshUntilFound(snap.fileUrl);
              onSettled?.({ status: "succeeded" });
              return;
            }
            if (snap.state === "failed") {
              patchPending(jobKey, { error: snap.errorMessage || "模型转换失败" });
              onSettled?.({ status: "failed", error: snap.errorMessage || "模型转换失败" });
              return;
            }
            if (snap.state === "parked") {
              patchPending(jobKey, null);
              onSettled?.({ status: "parked" });
              return;
            }
            // phase 只有认得出的排队/转换才回吐;网络抖动的空快照不去乱翻面板话术
            if (snap.phase) onProgress?.(snap.phase);
          }
          patchPending(jobKey, { error: "转换超出等待窗口,稍后点「刷新」查看结果" });
          onSettled?.({ status: "pending" });
        } finally {
          release();
        }
      })();
      return { ok: true, status: submitted.status };
    },
    [boot, ensureCanvasId, patchPending, refreshUntilFound]
  );

  /** assetId → CadModel id。清单每行据此判线(判据只认血统,不认 Asset.type)。 */
  // ⚠️MUST stay above the early returns below. It reads only `cadModels`, so it is tempting to
  // move it down next to its use site -- and that is exactly the bug this line is paying off:
  // the loading/error branches return before it, so the ready render would call one hook MORE
  // than the render before it, and React aborts the whole tree with a client-side exception.
  // The 3D entry was dead on every successful boot until this moved up. `eslint react-hooks/
  // rules-of-hooks` names it precisely -- run `npm run lint`, do not rely on `next build`.
  const cadIdByModelKey = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of cadModels) map.set(c.assetId || `cad:${c.id}`, c.id);
    return map;
  }, [cadModels]);

  /**
   * CAD 模型有时已经具备 GLB,但 Asset 认领/补建尚未完成。左侧列表不能只信 Asset,
   * 否则右侧已经报“建好了”,画布仍是一块空列表。这里直接用 CadModel.glbUrl 补一行,
   * 等 Asset 恢复后自然去重到正式行。
   */
  const visibleModels = useMemo(() => {
    const assetIds = new Set(models.map((model) => model.key));
    const fallback = cadModels
      .filter((model) => model.glbUrl && (!model.assetId || !assetIds.has(model.assetId)))
      .map<StudioModel>((model) => ({
        key: `cad:${model.id}`,
        title: model.name || "参数化模型",
        posterUrl: "",
        viewUrl: model.glbUrl as string,
        exportUrl: model.glbUrl as string,
        extents: model.extents ?? undefined,
        createdAt: model.createdAt,
      }));
    const taskRows = taskModels.projectId === projectId ? taskModels.items : [];
    const merged: StudioModel[] = [];
    const seen = new Set<string>();
    for (const model of [...models, ...taskRows, ...fallback]) {
      const identity = model.exportUrl || model.viewUrl || model.key;
      if (seen.has(identity)) continue;
      seen.add(identity);
      merged.push(model);
    }
    return merged.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }, [models, taskModels, cadModels, projectId]);

  /**
   * CAD 首建会先落一条 building 行，之后才产生 GLB/Asset。左栏必须把这类行显示出来，
   * 否则用户在构建期间只会看到“还没有模型”，误以为确认动作已经被丢掉。
   */
  const cadJobs = useMemo(() => {
    const visibleKeys = new Set(visibleModels.map((model) => model.key));
    return cadModels.filter((model) => {
      if (model.status === "ready" && model.glbUrl) return false;
      return !visibleKeys.has(model.assetId || "") && !visibleKeys.has(`cad:${model.id}`);
    });
  }, [cadModels, visibleModels]);

  if (boot.status === "loading") {
    return (
      <section className="flex min-h-0 flex-1 items-center justify-center bg-background text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" /> 正在打开 3D入口...
      </section>
    );
  }

  if (boot.status === "error") {
    return (
      <section className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-background px-6 text-center">
        <p className="text-sm text-destructive">{boot.message}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setBoot({ status: "loading" });
            setRetryNonce((n) => n + 1);
          }}
        >
          <RefreshCw className="size-4" /> 重试
        </Button>
      </section>
    );
  }

  const selected = visibleModels.find((m) => m.key === selectedKey) || visibleModels[0] || null;
  // 选中行对应的参数化建模(有就给参数表,没有就不给)。对号只认 CadModel.assetId。
  const selectedCad = selected
    ? cadModels.find((c) => c.assetId === selected.key || `cad:${c.id}` === selected.key) || null
    : null;
  const selectedVerdict = classifyModelLine({
    assetId: selected?.key,
    cadModelId: selected ? cadIdByModelKey.get(selected.key) : null,
  });
  // 当前生效的缩放口径。**必须说出来** —— 静默按错误单位导出正是 10 倍/1000 倍打样事故的形态。
  /**
   * 缩放口径这句话**只对参数线说**:CAD 的 extents 是内核按毫米建出来的,天然为真。
   *
   * 网格线**故意不说** —— 它的真值在 `Asset.realSizeMm`(服务端 `export-scale.ts` 唯一判决处,
   * 那个模块 import 了 Prisma,客户端够不着)。在这里凭手上没有的数据补一句「未确认真实尺寸」,
   * 会对一个**已经确认过**的模型说反话,正好是这条规矩要防的那类静默错。网格线的确认门在查看
   * 弹窗里,数据在那边,判决也留在那边:一条规矩只许有一个地方做决定。
   */
  const selectedScale =
    selectedVerdict.line === "parametric" ? describeExportScale({ realSizeMm: selectedCad?.extents ?? null }) : null;

  /** 右栏内容:xl 及以上是常驻栏,xl 以下是浮层,两处渲染同一份,不许各写一遍。 */
  const rail = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-border/60 px-3 py-2">
        <span className="text-[12px] font-medium">AI 建模助手</span>
        <span className="ml-auto text-[10px] text-muted-foreground">描述零件与尺寸,出参数化件</span>
      </div>
      <div className="min-h-0 flex-1">
        <CadChatPanel
          projectId={projectId}
          visible={chatVisible}
          buildCostTicks={cadCostTicks}
          seedMessage={routerSeed?.kind === "text" ? routerSeed.text : undefined}
          seedKey={routerSeed?.kind === "text" ? routerSeed.key : undefined}
          onSeedConsumed={consumeRouterSeed}
          onTurnSettled={() => {
            void refreshModels();
            void refreshCadModels();
          }}
          onBuiltCadModelIds={(cadModelIds) => {
            void (async () => {
              // 顺序是必须的:先把参数行拉回来,才有 cadModelId → assetId 这张对照表。
              // 事件带的是 CadModel id,而清单按 Asset id 索引 —— 直接拿去比对永远比不中。
              const rows = await refreshCadModels();
              const assetIds = rows.filter((r) => cadModelIds.includes(r.id) && r.assetId).map((r) => r.assetId as string);
              await refreshUntilFoundById(assetIds);
            })();
          }}
        />
      </div>
      {/* 路线图位 ③(spec §8):底部细条,纯禁用、不写日期 */}
      <div className="shrink-0 border-t border-border/60 px-3 py-2">
        <RoadmapChip slot={roadmapSlot("bottomStrip")} className="w-full" />
      </div>
    </div>
  );

  return (
    <section className="model3d-workbench flex min-h-0 flex-1 flex-col bg-background text-foreground">
      {/* 头部对齐剪辑中心:眉题 + 标题 + 模式说明,右侧项目上下文操作 */}
      <header className="flex flex-wrap items-center gap-3 border-b border-border/60 px-4 py-3">
        <div>
          <p className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground">3D WORKBENCH</p>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="text-xl font-semibold">3D入口</h1>
            <span className="text-xs text-muted-foreground">文字 · 图片 · 3D 文件分流到参数化与网格线</span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden max-w-[220px] truncate text-xs text-muted-foreground sm:inline" title={boot.projectTitle}>
            {boot.projectTitle}
          </span>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => go("model3d", null)}>
            切换项目
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => void createBlankProject("canvas", (id) => go("canvas", id))}>
            <PenTool className="size-4" /> 打开画布
          </Button>
          {/* 两个开关各管一档宽度(见 railCollapsed/overlayOpen 的注释),不是同一个按钮换图标 */}
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 xl:hidden"
            aria-expanded={overlayOpen}
            onClick={() => setOverlayOpen((v) => !v)}
          >
            <PanelRightOpen className="size-4" /> AI 建模
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="hidden gap-1.5 xl:inline-flex"
            aria-expanded={!railCollapsed}
            onClick={() => setRailCollapsed((v) => !v)}
          >
            {railCollapsed ? <PanelRightOpen className="size-4" /> : <PanelRightClose className="size-4" />}
            {railCollapsed ? "展开右栏" : "收起右栏"}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* 左栏(参照剪辑中心 280px 镜头栏):上=创建区,下=模型清单 */}
        <aside className="flex min-h-0 w-full shrink-0 flex-col overflow-y-auto border-b border-border/60 max-lg:max-h-[45vh] lg:w-[300px] lg:border-b-0 lg:border-r">
          <div data-model3d-create className="space-y-2 border-b border-border/60 p-3">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {MODEL3D_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  title={m.hint}
                  onClick={() => setMode(m.id)}
                  className={`rounded-md px-2 py-1 transition-colors ${mode === m.id ? "bg-[#C94E58] text-white" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                >
                  {m.label}
                </button>
              ))}
              {/* 路线图位 ①/③(spec §8):纯禁用、不写日期。上线时换成真入口,不是并排摆着。 */}
              <RoadmapChip slot={roadmapSlot("createMode")} />
            </div>
            {mode === "router" ? (
              <ModelingInputRouterPanel onRoute={handleRouteRequest} />
            ) : mode === "generate" ? (
              <Model3dGeneratePanel
                onGenerate={handleGenerate}
                busy={genBusy}
                seedFile={routerSeed?.kind === "generate" ? routerSeed.file : null}
                seedKey={routerSeed?.kind === "generate" ? routerSeed.key : undefined}
                onSeedConsumed={consumeRouterSeed}
              />
            ) : (
              <Model3dUploadPanel
                onUpload={handleImport}
                seedFile={routerSeed?.kind === "upload" ? routerSeed.file : null}
                seedKey={routerSeed?.kind === "upload" ? routerSeed.key : undefined}
                onSeedConsumed={consumeRouterSeed}
              />
            )}
          </div>

          <div className="p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-medium text-muted-foreground">
                模型列表{visibleModels.length ? ` · ${visibleModels.length}` : ""}
              </p>
              <button
                type="button"
                title="刷新模型列表"
                aria-label="刷新模型列表"
                onClick={() => void manualRefresh()}
                className="grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <RefreshCw className={`size-3.5 ${refreshing ? "animate-spin" : ""}`} />
              </button>
            </div>
            <div className="space-y-2">
              {pending.map((job) => (
                <div
                  key={job.key}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px] ${job.error ? "border-destructive/40 bg-destructive/5" : "border-border bg-muted/30"}`}
                >
                  {job.error ? (
                    <>
                      <span className="min-w-0 flex-1 text-destructive">{job.error}</span>
                      <button
                        type="button"
                        title="关闭"
                        aria-label="关闭失败提示"
                        onClick={() => patchPending(job.key, null)}
                        className="grid size-5 shrink-0 place-items-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <X className="size-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <Loader2 className="size-3.5 shrink-0 animate-spin text-[#E87D70]" />
                      <span className="min-w-0 flex-1 truncate text-muted-foreground">{job.label}</span>
                    </>
                  )}
                </div>
              ))}

              {cadJobs.map((job) => {
                const failed = job.status === "failed";
                const elapsedMinutes = Math.max(
                  0,
                  Math.floor((Date.now() - new Date(job.updatedAt).getTime()) / 60_000),
                );
                return (
                  <div
                    key={`cad-job:${job.id}`}
                    data-cad-job={job.status}
                    className={`rounded-lg border px-2.5 py-2 text-[11px] ${failed ? "border-destructive/40 bg-destructive/5" : "border-border bg-muted/30"}`}
                  >
                    <div className="flex items-center gap-2">
                      {failed ? (
                        <X className="size-3.5 shrink-0 text-destructive" />
                      ) : (
                        <Loader2 className="size-3.5 shrink-0 animate-spin text-[#E87D70]" />
                      )}
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {failed ? `CAD 构建失败：${job.name}` : `CAD 构建中：${job.name}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                      {failed
                        ? job.errorMessage || "构建未完成，请重新提交。"
                        : `已等待 ${elapsedMinutes} 分钟；后台仍在处理时无需重复提交。`}
                    </p>
                  </div>
                );
              })}

              {visibleModels.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setSelectedKey(m.key)}
                  className={`flex w-full items-center gap-2.5 rounded-lg border p-2 text-left transition-colors ${selected?.key === m.key ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/30 hover:bg-accent/40"}`}
                >
                  {m.posterUrl ? (
                    <img src={m.posterUrl} alt="" className="size-12 shrink-0 rounded-md border border-border object-cover" />
                  ) : (
                    /* 无海报时的模件占位:金属质感(亮=浅银、暗=枪灰)。扁平色块 + 更冷一档的描边做出「拉丝金属片」观感,
                       刻意不加渐变——与整体克制的扁平基调保持一致;图标用金属前景色而非 muted,免得浅银底上糊成一片。
                       改色只在此处,项目库封面(project-model-preview)保持原样,避免顺带改到别的界面。 */
                    <span className="grid size-12 shrink-0 place-items-center rounded-md border border-[#AFB5BD] bg-[#C9CDD3] dark:border-[#575C64] dark:bg-[#383D44]">
                      <Box className="size-5 text-[#565C64] dark:text-[#AEB4BC]" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">{m.title}</span>
                    <span className="block truncate text-[10px] text-muted-foreground">
                      {m.createdAt ? new Date(m.createdAt).toLocaleDateString("zh-CN") : ""}
                      {m.sourceModel ? ` · ${m.sourceModel.replace("Tripo/Tripo-", "")}` : ""}
                    </span>
                    {/* 线别徽标:两条线的 Asset.type 都是 model3d,只有 CadModel 血统能区分(model-line.ts) */}
                    <span
                      data-model-line={classifyModelLine({ assetId: m.key, cadModelId: cadIdByModelKey.get(m.key) }).line}
                      className="mt-0.5 inline-block rounded border border-border/70 px-1 py-px text-[9px] text-muted-foreground"
                    >
                      {classifyModelLine({ assetId: m.key, cadModelId: cadIdByModelKey.get(m.key) }).badge}
                    </span>
                  </span>
                </button>
              ))}

              {!pending.length && !cadJobs.length && !visibleModels.length ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-[11px] leading-relaxed text-muted-foreground">
                  还没有 3D 模型
                  <br />
                  用上方「智能识别」「图生 3D」或「上传模型」创建第一个
                </p>
              ) : null}
            </div>
          </div>
        </aside>

        {/* 主区:选中模型后直接起 WebGL;导出/下载走全局查看弹窗(单位确认门在那里) */}
        <main className="relative flex min-h-0 flex-1 flex-col">
          {selected ? (
            <>
              <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border/60 px-4 py-2">
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{selected.title}</span>
                <Button
                  size="sm"
                  className="gap-1.5"
                  onClick={() =>
                    openModel3dViewer({
                      url: selected.viewUrl,
                      exportUrl: selected.exportUrl,
                      label: selected.title,
                      extents: selected.extents?.length ? selected.extents : undefined,
                    })
                  }
                >
                  <Rotate3d className="size-4" /> 放大查看 / 导出打印文件
                </Button>
                {/*
                  STEP 只给参数线。网格件没有特征、没有精确面,给它挂一个「导出 STEP」等于承诺
                  一份我们产不出来的制造件——对方工程师打开才发现(判据见 model-line.ts)。
                */}
                {selectedVerdict.canExportStep && selectedCad?.stepUrl ? (
                  <Button asChild size="sm" variant="outline" className="gap-1.5">
                    {/*
                      download 必须给出**文件名**:光写 `download` 会让浏览器沿用 URL 末段,
                      也就是 `cad-<数据库id>.step` —— 交给工厂的文件用我们的主键命名。
                      名字由当下的 extents/revision 现算(见 cadDownloadFilename),不会随重建过期。
                    */}
                    <a
                      href={selectedCad.stepUrl}
                      download={cadDownloadFilename(selectedCad, "step")}
                      data-cad-step-export
                    >
                      导出 STEP
                    </a>
                  </Button>
                ) : null}
                {/*
                  图纸与 STEP 共用同一条判据(canExportStep):网格件没有特征树,给它挂图纸
                  按钮与给它挂 STEP 同罪 —— 一份画得出来却量不准的图,和一份产不出来的 STEP
                  一样会到工程师手上才露馅。
                  出图要起内核、占全机两个重档名额之一,所以在飞时把两个链接都禁掉:
                  连点五下不会更快,只会把别人的出片挤掉(这就是 spec 说的「按模型防抖」)。
                */}
                {/*
                  条件必须与服务端那道门**判同一件事**(route.ts:「没有可交付的 STEP 就 409」)。
                  两边不一致时按钮照常显示,而 `<a download>` 会把 409 的 JSON 响应体
                  原样存成一个叫「底座_60x40x25_rev2.dxf」的 60 字节文件 —— 一个看起来
                  像交付物、打开才发现是错误消息的东西,比按钮不出现坏得多。
                  重建失败的模型尤其危险:它的 stepUrl 还留着上一版的,status 才是真话。
                */}
                {selectedVerdict.canExportStep && selectedCad?.stepUrl && selectedCad.status === "ready"
                  ? (["dxf", "pdf"] as const).map((fmt) => {
                      const key = `${selectedCad.id}:${fmt}`;
                      const busy = drawingBusy === key;
                      return (
                        <Button key={fmt} asChild size="sm" variant="outline" className="gap-1.5">
                          <a
                            href={`/api/cad/models/${encodeURIComponent(selectedCad.id)}/drawing?format=${fmt}`}
                            download={cadDownloadFilename(selectedCad, fmt)}
                            data-cad-drawing-export={fmt}
                            aria-disabled={busy}
                            className={busy ? "pointer-events-none opacity-50" : undefined}
                            onClick={() => {
                              setDrawingBusy(key);
                              // 没有下载完成事件可听,按时间解锁。这一档只挡「连点」,
                              // 真正的并发上限由服务端的重档闸兜着(忙时回 503)。
                              window.setTimeout(() => setDrawingBusy(null), 8000);
                            }}
                          >
                            {busy ? "出图中…" : `导出图纸 · ${fmt.toUpperCase()}`}
                          </a>
                        </Button>
                      );
                    })
                  : null}
                {selectedCad ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() =>
                      handleRouteRequest({
                        kind: "text",
                        text: `当前模型「${selected.title}」与图纸不一致。请先重新核对图纸并明确区分：哪些区域是实体材料、哪些是孔、槽、空腔或应去除区域；哪些尺寸对应齿顶、齿根、内径和外径。不要预设正负方向，也不要在歧义未说明前出件。先调用 propose_design_plan 给出修正后的方案，并明确列出仍不确定的部分。`,
                      })
                    }
                  >
                    模型与图纸不一致，重新确认
                  </Button>
                ) : null}
                {/* 路线图位 ②(spec §8) */}
                <RoadmapChip slot={roadmapSlot("exportRow")} />
              </div>
              {/* 当前生效的缩放口径:说出来,别让用户到工厂才发现差 10 倍(只对参数线说,见上) */}
              {selectedScale ? (
                <p
                  data-export-scale={selectedScale.source}
                  className="shrink-0 border-b border-border/60 px-4 py-1 text-[11px] text-muted-foreground"
                >
                  {selectedScale.text}
                </p>
              ) : null}
              <div className="min-h-0 flex-1">
                {/* key 钉住模型:切换选中时强制重挂,不复用上一个模型的 viewer 实例 */}
                <Model3dViewer key={selected.key} src={selected.viewUrl} poster={selected.posterUrl || undefined} className="h-full w-full" />
              </div>
              <p className="shrink-0 border-t border-border/60 px-4 py-1.5 text-center text-[11px] text-muted-foreground">
                拖动旋转 · 滚轮缩放 · 双指平移
              </p>
            </>
          ) : (
            <div className="grid flex-1 place-items-center px-6 text-center">
              <div>
                <Box className="mx-auto mb-3 size-10 text-muted-foreground/60" />
                <p className="text-sm font-medium">选中左侧模型即可 360° 预览</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  一张产品图生成 3D 模型,或上传已有的 GLB/FBX/OBJ/STL
                  <br />
                  生成后可导出手板级 STL/OBJ 直接打样
                </p>
              </div>
            </div>
          )}
        </main>

        {/*
          右栏(xl 及以上常驻,可收起)。收起时整栏不挂载 —— 不是 hidden,免得后台还在跑 SSE。

          ⚠️`overlayOpen` 时这一栏也**不挂载**:`hidden xl:flex` 只是 CSS 隐藏,DOM 还在,
          于是浮层一开就有**两个 CadChatPanel 同时活着** —— 两条 SSE、两份互相看不见的对话
          与确认门状态。窄屏正是浮层唯一能被打开的地方,所以这不是边角情况。
          任一时刻只许有一个,判据就写在这个条件里。
        */}
        {railCollapsed || overlayOpen ? null : (
          <aside
            ref={railAsideRef}
            data-model3d-chat-panel
            data-width-customized={railWidth !== null ? "true" : undefined}
            style={railInlineStyle}
            className="canvas-floating-chrome relative hidden w-[360px] shrink-0 border-l border-border/60 xl:flex xl:flex-col"
          >
            {railWidthBounds.min > 0 ? (
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="拖动调整 3D Agent 宽度"
                title="拖动调整宽度，双击恢复默认"
                onPointerDown={beginRailResize}
                onPointerMove={updateRailResize}
                onPointerUp={finishRailResize}
                onPointerCancel={finishRailResize}
                onDoubleClick={resetRailWidth}
                className="group absolute -left-1 top-0 z-30 hidden h-full w-2 cursor-ew-resize touch-none select-none xl:block"
              >
                <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-transparent transition-colors group-hover:bg-primary/45 group-active:bg-primary" />
              </div>
            ) : null}
            {rail}
          </aside>
        )}
      </div>

      {/* xl 以下:同一份右栏走浮层,盖在预览上(三栏在 1280 以下挤不开) */}
      {overlayOpen ? (
        <div className="fixed inset-0 z-40 flex xl:hidden" role="dialog" aria-label="AI 建模助手">
          <button
            type="button"
            aria-label="关闭 AI 建模助手"
            onClick={() => setOverlayOpen(false)}
            className="flex-1 bg-black/40"
          />
          <div className="canvas-floating-chrome flex w-[min(92vw,380px)] flex-col border-l border-border shadow-xl">{rail}</div>
        </div>
      ) : null}

      {/* 全局唯一查看弹窗(与画布同款事件通道) */}
      <Model3dViewerModal />
    </section>
  );
}
