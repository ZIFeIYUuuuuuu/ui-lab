/**
 * AssetNode 360° 弹窗的 detail 组装与旧节点富信息回补(纯逻辑;仓库无 jsdom,
 * JSX 测不了,判定全抽到这里,AssetNode 只做接线)。
 *
 * 背景:2026-08-03「3D入口」拆分后收编/种子一度不带 extents/masterUrl 落节点
 * metadata —— 已落进画布文档的存量节点不会被重放,永远缺这两样,单位确认门
 * 静默失效。回补策略:点开 360° 且节点没有 extents 时,按项目拉一次 enrich 找回;
 * 失败降级为按现有 metadata 打开(= 修复前行为),不阻断查看。AI 图生 3D 在
 * enrich 里查无此项,原样打开不问单位(设计内)。
 *
 * 铁律:观看件换成 draco preview 时 exportUrl 必须钉回 master —— trimesh 不解
 * draco,喂错拿到退化网格空壳(见 Model3dViewer.View3dDetail 注释)。旧收编节点
 * 的 glbUrl 就是 master,换件时用它兜底。
 */
import type { View3dDetail } from "@/components/moyag/model3d/Model3dViewer";
import { validModel3dExtents } from "./generation";

/** enrich 路由的返回形状(按 assetId 键)。 */
export type Model3dEnrichMap = Record<string, { previewUrl?: string; extents?: number[] }>;

export interface Model3dViewSource {
  /** 节点 metadata 里的观看件(旧收编节点=master,新节点=preview)。 */
  glbUrl: string;
  /** 节点 metadata 里的全分辨率主件(新节点才有)。 */
  masterUrl?: string;
  label?: string;
  extents?: number[];
}

export function buildView3dDetail(source: Model3dViewSource, rich?: Model3dEnrichMap[string]): View3dDetail {
  const own = validModel3dExtents(source.extents);
  // 节点自带 extents = 新式 metadata(glbUrl/masterUrl 已按契约放好),不采用回补
  if (own) {
    return {
      url: source.glbUrl,
      ...(source.masterUrl ? { exportUrl: source.masterUrl } : {}),
      ...(source.label ? { label: source.label } : {}),
      extents: own,
    };
  }
  const richExtents = validModel3dExtents(rich?.extents);
  const url = rich?.previewUrl || source.glbUrl;
  const swapped = url !== source.glbUrl;
  const exportUrl = source.masterUrl || (swapped ? source.glbUrl : undefined);
  return {
    url,
    ...(exportUrl ? { exportUrl } : {}),
    ...(source.label ? { label: source.label } : {}),
    ...(richExtents ? { extents: richExtents } : {}),
  };
}

export type Model3dEnrichCache = Map<string, { promise: Promise<Model3dEnrichMap>; at: number }>;

/** SPA 不整页刷新,缓存必须会过期:太长挡住会话中途新上传件(点开永远没门),太短白打。 */
const ENRICH_CACHE_TTL_MS = 30_000;

const defaultEnrichCache: Model3dEnrichCache = new Map();

/** 项目级 enrich 缓存(Promise 级:并发点击共享同一在飞请求;失败清条目允许下次重试;
 * TTL 过期重取 —— 也顺带钉死换账号后旧快照的存活上限)。 */
export function cachedProjectEnrich(
  projectId: string,
  fetcher: (projectId: string) => Promise<Model3dEnrichMap>,
  cache: Model3dEnrichCache = defaultEnrichCache,
  now: () => number = Date.now
): Promise<Model3dEnrichMap> {
  const cached = cache.get(projectId);
  if (cached && now() - cached.at <= ENRICH_CACHE_TTL_MS) return cached.promise;
  const promise = fetcher(projectId);
  cache.set(projectId, { promise, at: now() });
  promise.catch(() => {
    // 只清自己那次:避免误删并发期间已被更新的新条目
    if (cache.get(projectId)?.promise === promise) cache.delete(projectId);
  });
  return promise;
}
