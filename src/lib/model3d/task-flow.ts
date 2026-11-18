/**
 * 3D 任务客户端流:提交与轮询快照解析(图生 3D + 上传摄取)。
 *
 * 原先这段逻辑长在 CanvasFlow 的 runModel3dGeneration/runModel3dImport 里(与画布落节点耦死);
 * 3D 独立成「3D入口」后,提交/判读收口到这里,UI(工作台/上传面板)只做渲染与轮询节拍。
 * fetcher 可注入(生产传 authFetch):纯函数可测,不依赖浏览器环境。
 *
 * 判读铁律(与服务层「先转存后抢占」对齐):status=succeeded 但 fileUrl 未就绪 = 仍在飞——
 * 产物 URL 只有 2h 寿命,服务端转存成功前宣布成功,用户拿到的就是一条会过期的链接。
 */

/** authFetch 的最小面:ok/status/json。测试给替身,生产传 authFetch 本尊。 */
export type Model3dFetcher = (
  input: string,
  init?: RequestInit
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

/** 图生 3D 提交参数(与 /api/model3d/generate 白名单对齐)。 */
export interface Model3dGenerateParams {
  image: string;
  textureQuality?: "standard" | "detailed";
  /** 档位:缺省走服务层默认(P1.0 快速版);id 必须是白名单内的上游型号名。 */
  model?: string;
}

export interface Model3dSubmitOutcome {
  ok: boolean;
  taskId?: string;
  /** import 专用:queued/converting/parked(.c4d 存档不是失败) */
  status?: string;
  error?: string;
}

/** 3D 建模生成通道(表单直触):提交成功即返回,轮询由调用方按节拍驱动。 */
export type Model3dGenerate = (params: Model3dGenerateParams) => Promise<{ ok: boolean; error?: string }>;

/**
 * 3D 上传摄取通道:「上传模型」面板选中文件后调用。
 * - 走 multipart 而不是 JSON,且**不能手写 Content-Type**(浏览器要自己写 boundary);
 * - `.c4d` 会被服务端收成 `parked`(闭源格式读不了,存档留证据),这不是失败,
 *   所以终态判定要认三个:succeeded / failed / parked。
 */
export type Model3dImport = (params: {
  file: File;
  onProgress?: (phase: "uploading" | "queued" | "converting", detail?: string) => void;
  onSettled?: (result: { status: "succeeded" | "failed" | "parked" | "pending"; error?: string }) => void;
}) => Promise<{ ok: boolean; status?: string; error?: string }>;

// ⚠️ id 是上游型号名,**不可改**;label 是我们自拟的中文档位名,可以随产品口径调整。
export const MODEL3D_TIERS = [
  { id: "Tripo/Tripo-P1.0", label: "快速版", hint: "低模·快·便宜·适合打印" },
  { id: "Tripo/Tripo-H3.1", label: "高精版", hint: "高保真·适合展示/AR" },
] as const;

/** 3D 的三处操作面:统一识别 / AI 从图生成 / 用户带自己的模型进来。 */
export const MODEL3D_MODES = [
  { id: "router" as const, label: "智能识别", hint: "文字、图片或 3D 文件先判型再选链路" },
  { id: "generate" as const, label: "图生 3D", hint: "上传产品图,AI 生成 3D 模型" },
  { id: "upload" as const, label: "上传模型", hint: "把你已有的 3D 文件带进来(GLB/FBX/OBJ/STL/zip)" },
];

/** 提交图生 3D 任务。成功返回 taskId 供轮询;失败透传后端人话(402 积分/429 限次文案都在里面)。 */
export async function submitModel3dGenerate(
  fetcher: Model3dFetcher,
  canvasId: string,
  params: Model3dGenerateParams
): Promise<Model3dSubmitOutcome> {
  try {
    const submitRes = await fetcher("/api/model3d/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        canvasId,
        image: params.image,
        textureQuality: params.textureQuality || "standard",
        ...(params.model ? { model: params.model } : {}),
      }),
    });
    const task = (await submitRes.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!submitRes.ok || !task.id) return { ok: false, error: task.error || "3D 任务提交失败" };
    return { ok: true, taskId: task.id };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "3D 任务提交失败" };
  }
}

/** 图生 3D 任务的一次轮询快照。 */
export interface Model3dTaskSnapshot {
  state: "inflight" | "succeeded" | "failed";
  fileUrl?: string;
  posterUrl?: string;
  errorMessage?: string;
}

/** 问一次生成任务状态。网络抖动归 inflight(下一轮再问),不把瞬断当失败。 */
export async function fetchModel3dTask(fetcher: Model3dFetcher, taskId: string): Promise<Model3dTaskSnapshot> {
  try {
    const pollRes = await fetcher(`/api/model3d/tasks/${taskId}`);
    const polled = (await pollRes.json().catch(() => ({}))) as {
      status?: string;
      fileUrl?: string | null;
      posterUrl?: string | null;
      errorMessage?: string;
      error?: string;
    };
    if (polled.status === "succeeded" && polled.fileUrl) {
      return { state: "succeeded", fileUrl: polled.fileUrl, posterUrl: polled.posterUrl || "" };
    }
    if (polled.status === "failed") {
      return { state: "failed", errorMessage: polled.errorMessage || polled.error || "3D 生成失败" };
    }
    return { state: "inflight" };
  } catch {
    return { state: "inflight" };
  }
}

/** 提交 3D 文件摄取任务(multipart)。parked=已存档未生成模型,由调用方给准话术。 */
export async function submitModel3dImport(
  fetcher: Model3dFetcher,
  canvasId: string,
  file: File
): Promise<Model3dSubmitOutcome> {
  try {
    const form = new FormData();
    form.append("file", file);
    form.append("canvasId", canvasId);
    // ⚠️ 不要手写 Content-Type:multipart 的 boundary 必须由浏览器生成(authFetch 只加 Authorization)。
    const submitRes = await fetcher("/api/model3d/import", { method: "POST", body: form });
    const task = (await submitRes.json().catch(() => ({}))) as { id?: string; status?: string; error?: string };
    if (!submitRes.ok || !task.id) return { ok: false, error: task.error || "上传失败" };
    return { ok: true, taskId: task.id, status: task.status };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "上传失败" };
  }
}

/** 摄取任务的一次轮询快照。preview 与 master 是两个地址,必须分开带(trimesh 不解 draco)。 */
export interface Model3dImportSnapshot {
  state: "inflight" | "succeeded" | "failed" | "parked";
  /** 在飞细分(排队/转换中),给上传面板准话术;终态与未知状态不带。 */
  phase?: "queued" | "converting";
  fileUrl?: string;
  previewUrl?: string;
  posterUrl?: string;
  errorMessage?: string;
  stats?: { tris?: number; extents?: number[] } | null;
}

/** 问一次摄取任务状态。succeeded 必须有 master fileUrl 才算成(与生成链同一铁律)。 */
export async function fetchModel3dImportTask(
  fetcher: Model3dFetcher,
  taskId: string
): Promise<Model3dImportSnapshot> {
  try {
    const pollRes = await fetcher(`/api/model3d/import/${taskId}`);
    const polled = (await pollRes.json().catch(() => ({}))) as {
      status?: string;
      fileUrl?: string | null;
      previewUrl?: string | null;
      posterUrl?: string | null;
      errorMessage?: string;
      stats?: { tris?: number; extents?: number[] } | null;
    };
    if (polled.status === "succeeded" && polled.fileUrl) {
      return {
        state: "succeeded",
        fileUrl: polled.fileUrl,
        previewUrl: polled.previewUrl || "",
        posterUrl: polled.posterUrl || "",
        stats: polled.stats ?? null,
      };
    }
    if (polled.status === "failed") {
      return { state: "failed", errorMessage: polled.errorMessage || "模型转换失败" };
    }
    if (polled.status === "parked") return { state: "parked" };
    if (polled.status === "queued" || polled.status === "converting") {
      return { state: "inflight", phase: polled.status };
    }
    return { state: "inflight" };
  } catch {
    return { state: "inflight" };
  }
}
