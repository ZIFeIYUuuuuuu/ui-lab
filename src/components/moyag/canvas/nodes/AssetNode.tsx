"use client";
import { memo, useCallback, useEffect, useState } from "react";
import { Handle, Position, useConnection, type NodeProps } from "@xyflow/react";
import { Box, Loader2, Pencil } from "@/components/moyag/icons";
import type { FlowCanvasNodeData } from "@/lib/canvas/adapters";
import { shouldHighlightAsFusionTarget } from "@/lib/canvas/fusion";
import { ASSET_HEADER_HEIGHT, ASSET_MEDIA_MIN_HEIGHT, reconciledAssetHeight } from "@/lib/canvas/asset-size";
import { openModel3dViewer } from "@/components/moyag/model3d/Model3dViewer";
import { buildView3dDetail, cachedProjectEnrich, type Model3dEnrichMap } from "@/lib/canvas/model3d-view";
import { useMoyag } from "@/store/moyag";
import { authFetch } from "@/store/auth";
import { normalizeRemoteMediaUrl } from "@/lib/client/media-url";
import { useSourceMediaPlayback } from "@/components/moyag/use-source-media-playback";
import { useMultiSelection } from "../selection-context";
import { firstString } from "./common";

/** 旧节点富信息回补的取数面(模块层:全画布节点共享同一项目级缓存)。 */
async function fetchProjectEnrich(projectId: string): Promise<Model3dEnrichMap> {
  const res = await authFetch(`/api/model3d/import/enrich?projectId=${encodeURIComponent(projectId)}`);
  if (!res.ok) throw new Error("富信息拉取失败");
  const data = (await res.json().catch(() => null)) as { enrich?: Model3dEnrichMap } | null;
  return data?.enrich || {};
}

/** 360° 点击序号:回补要等网络,后点的先开时,先点的迟到结果不许把弹窗顶掉
 * (查看弹窗是全局单例,onView 会重置已选单位)。 */
let view3dClickSeq = 0;

type FreshVideoAsset = {
  videoUrl: string | null;
  playbackUrl: string | null;
  previewUrl: string | null;
  posterUrl: string | null;
  thumbnailUrl: string | null;
};

let freshVideoAssetsPromise: Promise<Map<string, FreshVideoAsset>> | null = null;

function hasTicket(value: string) {
  try {
    return new URL(value, typeof window === "undefined" ? "http://local" : window.location.origin).searchParams.has("ticket");
  } catch {
    return false;
  }
}

function videoTaskIdFromUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const assetId = new URL(value, typeof window === "undefined" ? "http://local" : window.location.origin).searchParams.get("id") || "";
    return assetId.startsWith("video_task:") ? assetId.slice("video_task:".length) : undefined;
  } catch {
    return undefined;
  }
}

async function loadFreshVideoAssets() {
  if (!freshVideoAssetsPromise) {
    freshVideoAssetsPromise = authFetch("/api/video/assets", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({})) as { videos?: unknown[] };
        const map = new Map<string, FreshVideoAsset>();
        for (const value of payload.videos || []) {
          const item = value && typeof value === "object" ? value as Record<string, unknown> : {};
          if (item.kind !== "video_task" || typeof item.id !== "string") continue;
          map.set(item.id, {
            videoUrl: typeof item.videoUrl === "string" ? item.videoUrl : null,
            playbackUrl: typeof item.playbackUrl === "string" ? item.playbackUrl : null,
            previewUrl: typeof item.previewUrl === "string" ? item.previewUrl : null,
            posterUrl: typeof item.posterUrl === "string" ? item.posterUrl : null,
            thumbnailUrl: typeof item.thumbnailUrl === "string" ? item.thumbnailUrl : null,
          });
        }
        return map;
      })
      .catch(() => new Map<string, FreshVideoAsset>());
  }
  return freshVideoAssetsPromise;
}

interface AssetNodeProps extends NodeProps {
  /** 媒体真实比例与声明高度不符时上报校正高度(CanvasFlow 同步改节点顶层+data 高度)。 */
  onIntrinsicHeight?: (nodeId: string, height: number) => void;
}

// 素材/图片节点:非工具类元素(asset/image/group/迁移来的未知类)的通用渲染。
// 图片地址优先级:metadata.url(迁移器统一补的键) > thumbnail_url > asset_ref.url。
// 几何铁律:渲染必须服从声明尺寸(width/height 精确钉死,媒体 object-cover 填充),
// 内容不得把节点撑大——React Flow 的连线锚点按声明盒测量,内容一旦自由生长,
// 锚点/连线就会和画面脱节。声明比例错了不在这里迁就,而是 onIntrinsicHeight 上报校正。
export const AssetNode = memo(function AssetNode({ id, data, selected, onIntrinsicHeight }: AssetNodeProps) {
  const node = data as FlowCanvasNodeData;
  const multiSelected = useMultiSelection();
  // 拖线中且起点是图片时,本图片节点是合法融合落点 → 高亮。selector 返回布尔,拖线每帧不触发重渲染。
  const highlight = useConnection((c) =>
    c.inProgress && c.fromNode
      ? shouldHighlightAsFusionTarget({ fromNodeId: c.fromNode.id, fromData: c.fromNode.data, selfId: id, selfData: node })
      : false
  );
  const meta = (node.metadata || {}) as Record<string, unknown>;
  const assetRef = (node.asset_ref || {}) as Record<string, unknown>;
  const rawUrl = firstString(meta.url, node.thumbnail_url, assetRef.url);
  const url = normalizeRemoteMediaUrl(rawUrl);
  const persistedPreviewUrl = firstString(meta.previewUrl);
  const persistedPosterUrl = firstString(meta.posterUrl);
  const videoTaskId = firstString(meta.videoTaskId)
    || videoTaskIdFromUrl(rawUrl)
    || videoTaskIdFromUrl(persistedPreviewUrl)
    || videoTaskIdFromUrl(persistedPosterUrl);
  const [freshVideoAsset, setFreshVideoAsset] = useState<FreshVideoAsset | null>(null);
  useEffect(() => {
    if (!videoTaskId) return;
    let cancelled = false;
    void loadFreshVideoAssets().then((assets) => {
      if (!cancelled) setFreshVideoAsset(assets.get(`video_task:${videoTaskId}`) || null);
    });
    return () => { cancelled = true; };
  }, [videoTaskId]);
  // 预览双轨:视频播放优先低码率预览版(跨境瘦管道也能顺播),预览缺失/加载失败回退原件;
  // url 恒为原件,下载/二次编辑/剪辑不受影响。poster 让节点不等视频元数据就出画面。
  const previewUrl = normalizeRemoteMediaUrl(
    freshVideoAsset?.playbackUrl
      || freshVideoAsset?.previewUrl
      || (persistedPreviewUrl && !hasTicket(persistedPreviewUrl) ? persistedPreviewUrl : "")
  );
  const posterUrl = normalizeRemoteMediaUrl(
    freshVideoAsset?.thumbnailUrl
      || freshVideoAsset?.posterUrl
      || (persistedPosterUrl && !hasTicket(persistedPosterUrl) ? persistedPosterUrl : "")
  );
  const [previewBroken, setPreviewBroken] = useState(false);
  const stablePersistedUrl = rawUrl && !hasTicket(rawUrl) ? rawUrl : undefined;
  const stableFreshUrl = freshVideoAsset?.videoUrl && !hasTicket(freshVideoAsset.videoUrl)
    ? freshVideoAsset.videoUrl
    : undefined;
  const videoSrc = previewUrl && !previewBroken
    ? previewUrl
    : normalizeRemoteMediaUrl(stableFreshUrl || stablePersistedUrl);
  const label = firstString(meta.label, node.label, node.legacy_id) || "素材";
  const kind = firstString(meta.kind, meta.legacyType, assetRef.type, assetRef.asset_type, node.type) || "asset";
  const videoPlayback = useSourceMediaPlayback(kind === "video" ? videoSrc || null : null);
  // 3D 模型:节点只显示渲染图缩略(url),GLB 地址在 meta.glbUrl,点 360° 拉起单例查看弹窗
  const glbUrl = normalizeRemoteMediaUrl(firstString(meta.glbUrl, assetRef.file_url));
  // 用户上传件有两份产物:glbUrl=preview(减面+draco,给预览),masterUrl=全分辨率未压缩(给导出/下载)。
  // AI 图生 3D 只有一份,masterUrl 为空时查看弹窗自动回落 glbUrl,行为不变。
  const masterUrl = normalizeRemoteMediaUrl(firstString(meta.masterUrl));
  // 裸包围盒(仅上传件有);AI 图生 3D 没有真实尺寸,不传 = 查看弹窗不问单位
  const extents = Array.isArray(meta.extents) ? (meta.extents as unknown[]).map(Number).filter(Number.isFinite) : [];
  // 「修改」铅笔标识:图片/视频都挂,常驻右上角。点击派发 moyag:reedit(与工具栏原二次编辑同一事件),
  // 由 CanvasFlow 弹窗接管:图片走 img2img 重绘,视频按原描述+新指令重新生成。groups/无源节点不挂。
  const canReedit = Boolean(url) && kind !== "group";
  // 编号标记(Lovart 对齐):徽标压在图面左上角,对话面板芯片同号联动
  const markValue = Number(meta.markNumber);
  const markNumber = Number.isInteger(markValue) && markValue > 0 ? markValue : null;
  const reeditLoading = meta.reeditLoading === true;
  // 根盒只负责几何，标题透明放在顶部；媒体本身是完整圆角卡片。
  // 因此媒体高度直接等于节点总高减标题行，尺寸契约仍与 asset-size 的
  // media + ASSET_HEADER_HEIGHT 保持一致。
  const mediaHeight = Math.max(ASSET_MEDIA_MIN_HEIGHT, node.height - ASSET_HEADER_HEIGHT);

  const reconcile = useCallback(
    (mediaW: number, mediaH: number) => {
      const next = reconciledAssetHeight(node.width, node.height, mediaW, mediaH);
      if (next !== null) onIntrinsicHeight?.(id, next);
    },
    [id, node.width, node.height, onIntrinsicHeight]
  );
  // onLoad/onLoadedMetadata 之外再挂 ref 兜底:缓存命中/重挂载时事件可能不再触发,
  // 但元素一挂上尺寸就已可读。
  const videoRef = useCallback(
    (el: HTMLVideoElement | null) => {
      if (el && el.readyState >= 1 && el.videoWidth > 0) reconcile(el.videoWidth, el.videoHeight);
    },
    [reconcile]
  );
  // 图片加载蒙版(2026-08-19 用户真机反馈):元素落布即渲染,而 2048px 成图字节还在流,
  // 浏览器渐进绘制=「一行行糊出来/大片空白」。改为:**没加载完整就盖蒙版,onLoad 后整张淡入**。
  // 刻意做「每张各自完整现身」而非「全批攒齐一起出」——后者让最快的图陪最慢的等,纯损失。
  const [imgLoaded, setImgLoaded] = useState(false);
  // 加载失败自动重取一次:0=没试过,>0=当 cache-bust 时间戳用。图片是加载后动态渲染的 <img>,
  // 硬刷新绕不过它的 HTTP 缓存;一旦某张进了坏缓存(发版重启抖动/签名 URL 过期)就一直裂,
  // 用户只能清缓存。带 ?_cb 重取一次即可绕开坏缓存自愈,零感知。换图(url 变)时归零。
  const [imgRetry, setImgRetry] = useState(0);
  // src 换了(二次修改/收编换图)重置蒙版 + 重取计数;缓存命中由下面 ref 的 complete 判定即时揭开,不闪蒙版
  useEffect(() => {
    setImgLoaded(false);
    setImgRetry(0);
  }, [url]);
  const imageRef = useCallback(
    (el: HTMLImageElement | null) => {
      if (el && el.complete && el.naturalWidth > 0) {
        reconcile(el.naturalWidth, el.naturalHeight);
        setImgLoaded(true);
      }
    },
    [reconcile]
  );

  return (
    <div
      // 外层为何不挂 .bg-card:.bg-card 在 globals.css 里给 border 设了 oklch(1 0 0 / 0.5)=50% 白,
      // 配合 backdrop-filter:blur(18px) 时对比过弱、几乎不可见——
      // 「圆角边框像被遮挡」的真正根因。改用自身更深的边框 + 实色玻璃底,既保证可见,
      // 又不和 .bg-card 的 unlayered border-color 抢 cascade(Tailwind utility 在
      // @layer utilities、.bg-card 在 unlayered,后者无论源序总胜,任何 utility 压不过去
      // ——只能把 .bg-card 摘掉)。box-shadow 由 shadow-sm 自带,不再叠加 glass 卡那种
      // "背后模糊"的 blur,这层 blur 才是把后景白灰糊进外层 border 的真凶。
      // bg-white/85(dark:bg-zinc-900/80)+ backdrop-blur-md 是给非画布场景的玻璃面。
      className="group transition-shadow"
      style={{ width: node.width, height: node.height }}
    >
      {/* 连线锚点:整圆悬在节点外侧边缘,拖线即从此点出发。默认 CSS 是 left/right:0 +
          translate(±50%) 骑跨边缘(半压图内);改 ∓8px 后叠加既有 translate,14px 圆点
          恰好完整落在边缘外侧 1px 处。translate 用 Tailwind 类显式钉住:hover:scale
          重发整条 transform 链,若 translate 只在 xyflow 默认 CSS 里会被清掉、圆点跳位 */}
      {/* 锚点样式全部走 inline style,绕开 Tailwind v4 的坑:v4 的 -translate-x-1/2 编译成
          `translate:` 属性,会和 React Flow 基础 CSS 里 .react-flow__handle-left 的 `transform:`
          叠加成双重平移,把圆点推离该在的位置(v3 是走 transform,当年的注释已过时)。
          inline transform 覆盖 RF 的 transform、且不再引入 translate 属性,冲突根除;
          同时放大到 20px + 白边 + 常显「+」,深色画布上一眼可见、明确是「拖我连线」。
          className 仍保留 !-left-2(几何契约测试锚该字面量 + 提供 left 偏移)。 */}
      <Handle
        type="target"
        position={Position.Left}
        className="!-left-2 transition-transform hover:!scale-110"
        style={{
          width: 16,
          height: 16,
          background: "#C94E58",
          border: "2px solid #fff",
          borderRadius: "9999px",
          // !-left-2 = left:-8px;叠加-50%平移=整圆外翻到左边缘外侧、外切边缘,不再压图(根容器去 overflow-hidden,裁剪下放媒体区)
          transform: "translate(-50%, -50%)",
          boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
          zIndex: 30,
          opacity: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span data-anchor-plus className="pointer-events-none text-[9px] font-bold leading-none text-white">
          +
        </span>
      </Handle>
      <div className="flex h-8 items-center justify-between px-1 text-white/90">
        <div className="min-w-0 truncate text-[11px] font-medium">{label}</div>
        <span className="ml-2 shrink-0 text-[9px] uppercase text-white/55">{kind}</span>
      </div>
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-lg border bg-muted/40 shadow-sm ${
          highlight
            ? "border-primary ring-2 ring-primary/50"
            : selected && !multiSelected
              ? "border-primary ring-2 ring-primary/30"
              : "border-black/15 dark:border-white/25"
        }`}
        style={{ height: mediaHeight }}
      >
        {markNumber ? (
          <span className="absolute left-1.5 top-1.5 z-10 grid size-6 place-items-center rounded-full bg-[#C94E58] text-[11px] font-semibold text-white shadow-md ring-2 ring-white">
            {markNumber}
          </span>
        ) : null}
        {canReedit && !reeditLoading ? (
          <button
            type="button"
            title="二次修改"
            aria-label="二次修改"
            className="nodrag absolute right-1.5 top-1.5 z-10 inline-flex items-center gap-1 rounded-full border border-white/70 bg-black/55 px-2 py-1 text-[10px] font-medium text-white shadow-md backdrop-blur-sm transition-colors hover:bg-primary"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              window.dispatchEvent(new CustomEvent("moyag:reedit", { detail: { nodeId: id } }));
            }}
          >
            <Pencil className="size-3" />
            修改
          </button>
        ) : null}
        {kind === "model3d" ? (
          <>
            {url ? (
              <img
                ref={imageRef}
                src={url}
                alt=""
                draggable={false}
                onLoad={(event) => reconcile(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center bg-muted/40 text-xs text-muted-foreground">3D 模型</div>
            )}
            {glbUrl ? (
              <button
                type="button"
                title="360° 查看 3D 模型"
                aria-label="360° 查看 3D 模型"
                className="nodrag absolute bottom-1.5 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/70 bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white shadow-md backdrop-blur-sm transition-colors hover:bg-primary"
                onMouseDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  const seq = ++view3dClickSeq;
                  void (async () => {
                    // 旧收编节点(metadata 缺 extents)先按项目回补一次富信息:
                    // 单位确认门重新拿到燃料,观看件也换回轻量 preview。失败/查无
                    // (AI 图生 3D)降级为按现有 metadata 打开,不阻断查看。
                    const assetId = firstString(assetRef.asset_id, (node as unknown as Record<string, unknown>).assetId);
                    const projectId = useMoyag.getState().currentProjectId;
                    let rich: Model3dEnrichMap[string] | undefined;
                    if (!extents.length && assetId && projectId) {
                      try {
                        rich = (await cachedProjectEnrich(projectId, fetchProjectEnrich))[assetId];
                      } catch {
                        // 回补失败:降级打开(= 修复前行为)
                      }
                    }
                    if (seq !== view3dClickSeq) return; // 期间用户点开了别的模型:迟到结果不顶弹窗
                    openModel3dViewer(
                      buildView3dDetail(
                        {
                          glbUrl,
                          ...(masterUrl ? { masterUrl } : {}),
                          label,
                          ...(extents.length ? { extents } : {}),
                        },
                        rich
                      )
                    );
                  })();
                }}
              >
                <Box className="size-3" />
                360° 查看
              </button>
            ) : null}
          </>
        ) : url && kind === "video" ? (
          <>
            <video
              ref={videoRef}
              src={videoPlayback.url || undefined}
              poster={posterUrl || undefined}
              controls
              // 预览版体积小(~1.5MB),auto 预取几秒内全片缓冲完=点开即播;无预览时保持 metadata 不抢带宽
              preload={previewUrl && !previewBroken ? "auto" : "metadata"}
              playsInline
              onError={() => {
                if (previewUrl && videoSrc === previewUrl) setPreviewBroken(true);
              }}
              onLoadedMetadata={(event) => {
                const v = event.currentTarget;
                reconcile(v.videoWidth, v.videoHeight);
                // 无 poster 时主动 seek 到 0.1s,逼浏览器解码并绘制首帧。
                // 起因:视频轮询在 status=succeeded 拿到 videoUrl 就落画布并停轮询,而后端此刻
                // 往往还没生成 poster/preview(晚几秒),于是节点带 url、缺 poster——
                // <video preload="metadata"> 只拉元数据不画帧 = 一片黑,要等刷新(reconcile 补上
                // poster)才出画面。seek 一帧后即有画面,不再依赖 poster 的到达时机。
                if (!posterUrl && v.currentTime < 0.05) {
                  try { v.currentTime = 0.1; } catch { /* seek 失败就维持原状,不影响播放 */ }
                }
              }}
              // 视频用 contain 而非 cover:cover 在这里从不承担几何职责(钉死盒子的是 h-full w-full
              // 与顶层声明尺寸,object-fit 只管画面怎么在盒子里作画),却一直在裁画面——
              // ① 外层 border-box 有 1px 边框,媒体区实宽是 node.width-2,而 reconciledAssetHeight
              //    按完整 node.width 算高,竖版稳态下左右各裁掉约 1px;
              // ② loadedmetadata 到达之前(以及视频加载失败、元数据永不到达时),声明尺寸是服务端猜的,
              //    poster 与首帧会被任意幅度裁切,竖版口播尤其明显。
              // contain 在这两种情形下都只是留黑边(bg-black 已在),自愈完成后与 cover 视觉等价。
              className="h-full w-full bg-black object-contain"
            />
            {videoPlayback.error ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/80 p-4 text-center text-xs text-white">
                <span>{videoPlayback.error}</span>
                <button type="button" className="nodrag rounded border px-3 py-1" onClick={(event) => { event.stopPropagation(); videoPlayback.retry(); }}>重新加载视频</button>
              </div>
            ) : videoPlayback.loading && !videoPlayback.url ? (
              <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/60 text-xs text-white">正在加载视频…</div>
            ) : null}
          </>
        ) : url ? (
          <>
            {!imgLoaded ? (
              <div className="pointer-events-none absolute inset-0 z-[5] grid place-items-center" data-testid="asset-image-mask">
                <div className="absolute inset-0 animate-pulse bg-muted" />
                <span className="relative text-[10px] text-muted-foreground">图片加载中…</span>
              </div>
            ) : null}
            <img
              ref={imageRef}
              src={imgRetry > 0 ? `${url}${url.includes("?") ? "&" : "?"}_cb=${imgRetry}` : url}
              alt=""
              draggable={false}
              onLoad={(event) => {
                reconcile(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight);
                setImgLoaded(true);
              }}
              onError={() => {
                // 首次失败大概率是坏缓存/签名过期:带 cache-bust 重取一次绕开它,蒙版保持不露裂图;
                // 重取仍失败才认输揭蒙版(烂图标可见好过永远转圈,用户知道点「修改」重出)
                if (imgRetry === 0) setImgRetry(Date.now());
                else setImgLoaded(true);
              }}
              className={`h-full w-full object-cover transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
            />
          </>
        ) : (
          <div className="px-4 text-center text-xs text-muted-foreground">{label}</div>
        )}
        {reeditLoading ? (
          <div
            data-asset-reedit-loading
            className="absolute inset-0 z-20 grid place-items-center bg-black/60 text-white backdrop-blur-[2px]"
          >
            <div className="flex items-center gap-2 text-xs font-medium">
              <Loader2 className="size-4 animate-spin" />
              正在修改…
            </div>
          </div>
        ) : null}
        {/* 媒体区的 inset 描边:圆角弧线必须可见,不能只靠外层卡片边框 */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[6] rounded-lg ring-1 ring-inset ring-border/70" />
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!-right-2 transition-transform hover:!scale-110"
        style={{
          width: 16,
          height: 16,
          background: "#C94E58",
          border: "2px solid #fff",
          borderRadius: "9999px",
          // !-right-2 = right:-8px;整圆外翻到右边缘外侧,与左侧对称
          transform: "translate(50%, -50%)",
          boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
          zIndex: 30,
          opacity: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span data-anchor-plus className="pointer-events-none text-[9px] font-bold leading-none text-white">
          +
        </span>
      </Handle>
    </div>
  );
});
