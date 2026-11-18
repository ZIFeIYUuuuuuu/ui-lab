/**
 * 画布视频收编规划 — 纯逻辑,供 CanvasFlow 在画布打开/回焦时调用。
 *
 * 背景:对话内视频轮询有 SSE 预算(约 7 分钟),预算耗尽后成片由后台对账循环
 * (video-polling-worker)落库,但"放上画布"只能由画布端完成。这里决定哪些任务要补放:
 * 已成且有 URL、画布上还没有(按节点 id 与视频 URL 双重去重)、且从未落位过
 * (canvasNodeId 有值=落位过,用户删掉的不复活)。
 */

import { narrationEtaMinutes } from "@/lib/narration/eta";
import { PLACEMENT_TOMBSTONE } from "./placement-tombstone";

export const VIDEO_INFLIGHT_STATUSES = ["submitted", "polling"] as const;

export interface ReconcilableVideoTask {
  id: string;
  status: string;
  videoUrl?: string | null;
  /** 低码率画布预览版;有则 AssetNode 播它,原件仍在 videoUrl。 */
  previewUrl?: string | null;
  /** 首帧封面图。 */
  posterUrl?: string | null;
  canvasNodeId?: string | null;
  prompt?: string | null;
  provider?: string;
  vendor?: string;
  model?: string | null;
  width?: number | null;
  height?: number | null;
  referenceImageUrl?: string | null;
  referenceImageUrls?: string[];
  replaceNodeId?: string | null;
  replacePreviousTaskId?: string | null;
  /** 实测/预估读长(秒),口播占位块用它算软 ETA。 */
  duration?: number | null;
  /** ISO 时间串;占位块的年龄闸与「已进行 X 分钟」都吃它,缺失即不出占位。 */
  createdAt?: string;
  /** ISO 时间串;失败行的年龄按它算(=什么时候失败的),缺失回落 createdAt。 */
  updatedAt?: string;
  errorMessage?: string | null;
  /** 供应商已接单:占位块据此分「提交中/云端渲染中」两态。 */
  submittedToProvider?: boolean;
  /** 服务端算好的预计耗时(秒);普通视频占位卡据此报 ETA。缺省=不报数。 */
  expectedLatencySec?: number | null;
  /** 失败行在钱上的结论(服务端按账本算)。缺省/unknown = 界面闭嘴。 */
  creditOutcome?: "none" | "refunded" | "unknown";
  /** `creditOutcome==="refunded"` 时退回的总额。 */
  refundedTicks?: number | null;
}

/**
 * 在飞行的年龄上限:合法渲染(口播最长 ~75 分钟)远在其内,更老的是僵尸行。
 * 它同时是**停止轮询**的判据 —— 不值得上画布的东西也不值得让这个标签页永远 20s 一发请求。
 */
export const GHOST_INFLIGHT_MAX_AGE_MS = 6 * 3600_000;
/**
 * 失败行出提示 chip 的年龄上限,按**失败发生的时刻**(updatedAt)算,不按提交时刻。
 * ⚠️它挡不住"上线首日的既有失败行":任何非零窗口在上线那天都会捞到一批历史失败,
 * 那是一次性的、随时间自然排空的,不是这道闸的职责(闸的职责是不让上周的旧账翻出来)。
 */
export const GHOST_FAILED_MAX_AGE_MS = 24 * 3600_000;
/** 失败 chip 一次最多几枚:供应商欠费这类批量失败日,打开画布不该是一屏红牌(留最新几条,其余静默)。 */
export const GHOST_FAILED_MAX_COUNT = 5;

/**
 * 口播 vendor 清单 —— **镜像**自 narration/engine.ts 的 NARRATION_VENDORS。
 * 不直接 import:engine 模块顶层拽 kling/bailian provider 进客户端包。
 * 漂移由 video-reconcile.test.ts 的同集断言钉死(engine 加 vendor 那边的测试先红)。
 */
export const NARRATION_GHOST_VENDORS = ["bailian-liveportrait", "kling-avatar"] as const;

export function isNarrationVendor(vendor?: string): boolean {
  return !!vendor && (NARRATION_GHOST_VENDORS as readonly string[]).includes(vendor);
}

// 口播 ETA 曾经在这里手抄了一份(RTF 与 +6 各一个私有常量),理由是 engine 顶层拽 provider 进不了
// 客户端包。现在公式住在零依赖的 narration/eta 叶子里,客户端够得着 —— 镜像撤销,原样转出以免调用方改口。
export { narrationEtaMinutes };

/** 收编补放的节点 id 由任务 id 确定性导出:两个标签页同时收编也只会得到同一个节点(引擎按 id upsert)。 */
export function videoTaskNodeId(taskId: string): string {
  return `videotask-${taskId}`;
}

/** URL 归一到 pathname 再比对:同一成片可能以相对(/api/uploads/x.mp4)或绝对
 * (https://域名/api/uploads/x.mp4)两种形态出现在任务行与画布节点上。 */
export function normalizeVideoUrl(url: string | null | undefined): string {
  const raw = (url || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) {
    try {
      return new URL(raw).pathname;
    } catch {
      return raw;
    }
  }
  return raw;
}

export interface VideoReconcilePlan {
  /** 需要补放上画布的任务(节点 id 用 videoTaskNodeId 导出)。 */
  place: ReconcilableVideoTask[];
  /**
   * 是否仍有**值得等**的在飞任务:有则调用方保持短周期复查,等后台对账把它跑到终态。
   * 能证明已经是僵尸的(超 GHOST_INFLIGHT_MAX_AGE_MS)不计入 —— 它不上画布,也不该把轮询钉住;
   * 年龄判不了的仍计入(默认继续轮,见 provablyStale 的注释)。
   */
  hasInflight: boolean;
  /** 在飞未落位:画布渲染成「生成中」占位块(派生态,不入库;节点 id 同 videoTaskNodeId)。 */
  ghosts: ReconcilableVideoTask[];
  /** 失败未落位且未确认:渲染成失败提示 chip;dismiss = 打落位标记,此后永不再出。 */
  failedGhosts: ReconcilableVideoTask[];
}

/** 时间戳可解析且不老于 maxAge 才有资格出占位;缺失/畸形一律不上画布(判不了年龄就别渲染)。 */
function freshEnough(stamp: string | undefined, now: number, maxAgeMs: number): boolean {
  if (!stamp) return false;
  const at = Date.parse(stamp);
  if (!Number.isFinite(at)) return false;
  return now - at <= maxAgeMs;
}

/**
 * 「能证明它已经太老了」—— 注意与 freshEnough **不是**互为反面,两者的默认值刻意相反:
 *   渲染占位块:要求**证明够新**(判不了 → 不渲染,宁可少画一个)
 *   继续轮询  :要求**证明已老**(判不了 → 接着轮,宁可多问一次)
 * 各自倒向自己那一侧的安全方向。把两者写成同一个判据,才是真的错。
 */
function provablyStale(task: ReconcilableVideoTask, now: number, maxAgeMs: number): boolean {
  if (!task.createdAt) return false;
  const created = Date.parse(task.createdAt);
  if (!Number.isFinite(created)) return false;
  return now - created > maxAgeMs;
}

/**
 * 失败行够不够格冒一张红牌。两个条件缺一不可:
 *   ① 最近 24h 内**失败的**(按 updatedAt —— 问的是"什么时候死的",不是"什么时候提交的");
 *   ② 它是在**还够格有占位块的时候**死的(寿命 ≤ 在飞窗口)。
 *
 * ②是关键:`video-polling-worker` 24 小时后判死的僵尸行,按构造恒满足「createdAt 很老 + updatedAt 就是刚才」。
 * 我们早在 6 小时那道闸就不再给它画占位块了,一天后突然补一张红牌,是把用户早已翻篇的旧账重新翻出来
 * —— 而那恰恰是「老画布一打开就冒红牌」的主力人群。**红牌是占位块的终态,不是考古。**
 * 寿命判不了(缺时间戳/畸形)时按①放行,老数据不误杀。
 */
function failedWorthShowing(task: ReconcilableVideoTask, now: number): boolean {
  if (!freshEnough(task.updatedAt ?? task.createdAt, now, GHOST_FAILED_MAX_AGE_MS)) return false;
  if (!task.createdAt || !task.updatedAt) return true;
  const born = Date.parse(task.createdAt);
  const died = Date.parse(task.updatedAt);
  if (!Number.isFinite(born) || !Number.isFinite(died)) return true;
  return died - born <= GHOST_INFLIGHT_MAX_AGE_MS;
}

/**
 * 失败 chip 的标题。三句话各自对应一个**已经发生过、可观测**的事实,没有第四句:
 *   没扣过费     → 「未扣积分」(行上 costTicks=0)
 *   扣了且退清了 → 「已退回 N 积分」(账本正负流水净额归零)
 *   其余         → 只说失败。界面不替账本作保,也不替流程承诺"以后会退"。
 */
export function failedGhostText(
  task: Pick<ReconcilableVideoTask, "creditOutcome" | "refundedTicks">
): string {
  if (task.creditOutcome === "none") return "生成失败 · 未扣积分";
  const ticks = task.refundedTicks;
  return task.creditOutcome === "refunded" && typeof ticks === "number" && ticks > 0
    ? `生成失败 · 已退回 ${ticks} 积分`
    : "生成失败";
}

/**
 * 占位卡上的「预计约 N 分钟」。口播按实测读长算,普通视频用服务端下发的预计耗时;
 * ⚠️口播缺读长时**返回 undefined 而不是掉进普通视频那条回落** —— 一支 150 秒的口播真要等 ~75 分钟,
 * 报"约 3 分钟"是用一个更精确的谎替换沉默,比不报数更糟。
 */
export function ghostEtaMinutes(
  task: Pick<ReconcilableVideoTask, "vendor" | "provider" | "duration" | "expectedLatencySec">
): number | undefined {
  if (isNarrationVendor(task.vendor || task.provider)) {
    return task.duration && task.duration > 0 ? narrationEtaMinutes(task.duration) : undefined;
  }
  const sec = task.expectedLatencySec;
  return sec && sec > 0 ? Math.max(1, Math.round(sec / 60)) : undefined;
}

export function planVideoReconcile(
  tasks: ReconcilableVideoTask[],
  existing: {
    nodeIds: Iterable<string>;
    videoUrls: Iterable<string>;
    videoUrlByNodeId?: ReadonlyMap<string, string>;
  },
  now: number = Date.now()
): VideoReconcilePlan {
  const nodeIds = new Set(existing.nodeIds);
  const urls = new Set(Array.from(existing.videoUrls, normalizeVideoUrl).filter(Boolean));
  const latestSucceededByNodeId = new Map<string, ReconcilableVideoTask>();
  for (const task of tasks) {
    if (task.status === "succeeded" && task.videoUrl && task.canvasNodeId && task.canvasNodeId !== PLACEMENT_TOMBSTONE) {
      latestSucceededByNodeId.set(task.canvasNodeId, task);
    }
  }
  const place: ReconcilableVideoTask[] = [];
  const ghosts: ReconcilableVideoTask[] = [];
  const failedGhosts: ReconcilableVideoTask[] = [];
  let hasInflight = false;

  for (const task of tasks) {
    if ((VIDEO_INFLIGHT_STATUSES as readonly string[]).includes(task.status)) {
      // ⭐能证明是僵尸行(>6h)的既不上画布,也不再把轮询钉住:一行卡死的任务曾让整个标签页
      //   永久 20s 一发请求(熔断只数连败,不数"等的是不是还有意义")。两个口径必须是同一条线。
      if (!provablyStale(task, now, GHOST_INFLIGHT_MAX_AGE_MS)) hasInflight = true;
      if (!task.canvasNodeId && freshEnough(task.createdAt, now, GHOST_INFLIGHT_MAX_AGE_MS)) ghosts.push(task);
      continue;
    }
    if (task.status === "failed") {
      // canvasNodeId 兼作失败 chip 的「已确认」标记:dismiss 写入后刷新不复活。
      if (!task.canvasNodeId && failedWorthShowing(task, now)) failedGhosts.push(task);
      continue;
    }
    if (task.status !== "succeeded" || !task.videoUrl) continue; // cancelled/无片皆无事可做
    if (task.canvasNodeId === PLACEMENT_TOMBSTONE) continue; // 用户主动删除,不复活
    if (task.replaceNodeId) {
      // 二次修改的落位目标固定是原节点；原节点仍在就原位替换，已删就不复活。
      const nodeUrl = existing.videoUrlByNodeId?.get(task.replaceNodeId);
      const targetExists = nodeIds.has(task.replaceNodeId);
      const targetStillHasOldMedia = nodeUrl !== undefined
        && normalizeVideoUrl(nodeUrl) !== normalizeVideoUrl(task.videoUrl);
      const sharedPlacement = task.canvasNodeId === task.replaceNodeId;
      const latest = sharedPlacement ? latestSucceededByNodeId.get(task.replaceNodeId) : undefined;
      if (targetExists
        && (task.canvasNodeId !== task.replaceNodeId || targetStillHasOldMedia)
        && (!latest || latest.id === task.id)) {
        place.push(task);
      }
      continue;
    }
    if (task.canvasNodeId && nodeIds.has(task.canvasNodeId)) {
      const nodeUrl = existing.videoUrlByNodeId?.get(task.canvasNodeId);
      const latest = latestSucceededByNodeId.get(task.canvasNodeId);
      if (nodeUrl !== undefined
        && latest?.id === task.id
        && normalizeVideoUrl(nodeUrl) !== normalizeVideoUrl(task.videoUrl)) {
        place.push({ ...task, replaceNodeId: task.canvasNodeId });
      }
      continue;
    }
    // 有落位标记但画布状态里找不到该节点:说明此前持久化竞态/状态丢失。
    // 旧逻辑在这里直接 continue,导致视频永远回不来;现改为补放,再由正常去重防重复。
    if (task.canvasNodeId && nodeIds.has(task.canvasNodeId)) continue;
    if (nodeIds.has(videoTaskNodeId(task.id))) continue; // 本会话已补放
    // 部署前已在轮询预算内落画布的历史元素用的是随机节点 id 且未打落位标记,按成片 URL 兜底去重
    if (urls.has(normalizeVideoUrl(task.videoUrl))) continue;
    place.push(task);
  }

  // 行序为 createdAt asc(listCanvasVideoTasks 的口径),slice 尾部 = 最新几条
  return { place, hasInflight, ghosts, failedGhosts: failedGhosts.slice(-GHOST_FAILED_MAX_COUNT) };
}

/** 与 run-turn 落画布的视频元素同形状(kind=video,AssetNode 直接可播);x/y 交由落位通道 freeSpot 决定。 */
export function videoTaskToCanvasElement(task: ReconcilableVideoTask): Record<string, unknown> {
  const url = task.videoUrl || "";
  const label = (task.prompt || "").slice(0, 24) || "AI 视频";
  return {
    id: task.replaceNodeId || videoTaskNodeId(task.id),
    type: "image",
    label,
    x: 0,
    y: 0,
    width: 300,
    height: 225,
    thumbnail_url: url,
    asset_ref: { type: "video", url },
    metadata: {
      label,
      url,
      // 预览双轨:画布播低码率预览版(跨境瘦管道顺播),原件仍在 url 供下载/剪辑
      ...(task.previewUrl ? { previewUrl: task.previewUrl } : {}),
      ...(task.posterUrl ? { posterUrl: task.posterUrl } : {}),
      kind: "video",
      videoTaskId: task.id,
      prompt: task.prompt || "",
      provider: task.provider || task.vendor,
      ...(task.duration ? { duration: task.duration } : {}),
      ...(task.width ? { outWidth: task.width } : {}),
      ...(task.height ? { outHeight: task.height } : {}),
      ...(task.model ? { videoModel: task.model } : {}),
      ...(task.referenceImageUrl ? { referenceImageUrl: task.referenceImageUrl } : {}),
      ...(task.referenceImageUrls?.length ? { referenceImageUrls: task.referenceImageUrls } : {}),
      ...(task.replaceNodeId ? { replaceVideoNodeId: task.replaceNodeId } : {}),
      ...(task.replacePreviousTaskId ? { replacePreviousVideoTaskId: task.replacePreviousTaskId } : {}),
      source: "canvas-agent-video",
    },
  };
}
