/**
 * 「3D入口」的统一输入判型。
 *
 * 这里刻意做确定性判型,不调大模型:文件扩展名、MIME 与输入来源本身就是事实,先用代码
 * 得到稳定答案,后面才谈得上让模型处理真正模糊的语义。当前只把输入路由到三条已存在链路:
 * 文字→参数化 CAD、图片→图生 3D、网格文件→上传转换。
 *
 * STEP/IGES 与 DXF/PDF/DWG 暂未实现,但必须识别并明确标成规划中——不能把它们伪装成
 * 网格文件送进 blender,那会让用户拿到一个"能看但改不了"的结果,而问题真正出在输入级。
 */
import { ACCEPT_EXTS, extOf } from "./upload-pick";

export type ModelingRouteId =
  | "parametric-cad"
  | "image-to-mesh"
  | "mesh-convert"
  | "c4d-guide"
  | "brep-convert"
  | "drawing-to-cad"
  | "unsupported";

export type ModelingRouteStatus = "ready" | "guide" | "planned" | "unsupported";

export interface ModelingRouteDecision {
  id: ModelingRouteId;
  status: ModelingRouteStatus;
  badge: string;
  title: string;
  summary: string;
  /** 用户提交前最该知道的少量能力标签。 */
  chips: readonly string[];
  /** 必须说出口的边界,尤其是「不能改参数 / 没有 STEP」。 */
  limitations: readonly string[];
  /** 可执行路由的按钮文案;规划中/不支持时为 null。 */
  actionLabel: string | null;
}

const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp"]);
const MESH_EXTS = new Set<string>(ACCEPT_EXTS.filter((ext) => ext !== "c4d"));
const BREP_EXTS = new Set(["step", "stp", "iges", "igs"]);
const DRAWING_EXTS = new Set(["dxf", "dwg", "pdf"]);

/** 必须排在 mesh 后面的闭源引导,不能误判成可直接转换。 */
const C4D_EXTS = new Set(["c4d"]);

export const MODELING_ROUTER_ACCEPT = Array.from(
  new Set([
    ...IMAGE_EXTS,
    ...MESH_EXTS,
    ...C4D_EXTS,
    ...BREP_EXTS,
    ...DRAWING_EXTS,
  ]),
)
  .map((ext) => `.${ext}`)
  .join(",");

/** 文字描述进入参数化 CAD。确认门、计费和 CadSpec 校验仍由既有服务端链路负责。 */
export function textRouteDecision(): ModelingRouteDecision {
  return {
    id: "parametric-cad",
    status: "ready",
    badge: "文字 · 参数化 CAD",
    title: "规则几何 → 可编辑实体",
    summary: "先把零件结构、关键尺寸和默认值整理成建模方案,你确认后再出件。",
    chips: ["方案先确认", "可改参数", "STEP / STL / OBJ / GLB"],
    limitations: ["自由曲面和有机造型会改走图生 3D"],
    actionLabel: "交给参数化 CAD",
  };
}

/** 普通产品图/参考图进入 Tripo 网格线。 */
export function imageRouteDecision(): ModelingRouteDecision {
  return {
    id: "image-to-mesh",
    status: "ready",
    badge: "图片 · 图生 3D",
    title: "产品图 → 网格模型",
    summary: "按图片生成适合展示和手板打印的 3D 网格,完成后自动进入模型列表。",
    chips: ["约 1-2 分钟", "GLB / STL / OBJ", "按积分扣费"],
    limitations: ["不能改参数", "导不出 STEP"],
    actionLabel: "用这张图片生成 3D",
  };
}

/** 已有网格交换格式进入本地转换与预览链路。 */
function meshFileRouteDecision(): ModelingRouteDecision {
  return {
    id: "mesh-convert",
    status: "ready",
    badge: "3D 文件 · 格式转换",
    title: "已有模型 → 统一 GLB 预览",
    summary: "把 GLB / GLTF / FBX / OBJ / STL / zip 转成统一资产,尽量保留贴图与材质。",
    chips: ["自动转换", "GLB / STL / OBJ", "保留原始网格"],
    limitations: ["网格文件不能改参数", "没有 STEP"],
    actionLabel: "转换并加入模型",
  };
}

function c4dRouteDecision(): ModelingRouteDecision {
  return {
    id: "c4d-guide",
    status: "guide",
    badge: "C4D · 先导出 GLB",
    title: "源工程留在 C4D,导出 GLB 再上传",
    summary: "C4D 是闭源工程格式,服务端不能直接解析;从 C4D 自身导出反而是保真度最高的路径。",
    chips: ["程序化内容转真几何", "贴图随工程导出"],
    limitations: ["服务端不直接读取 .c4d", "仅能先存档,不能直接预览"],
    actionLabel: "查看 C4D 导出步骤",
  };
}

function brepRouteDecision(): ModelingRouteDecision {
  return {
    id: "brep-convert",
    status: "planned",
    badge: "STEP / IGES · 即将支持",
    title: "B-rep 文件 → GLB 预览",
    summary: "后续会直接转换为 GLB 供浏览器查看,并保留原文件;这一步是确定性格式转换,不需要 AI 重建。",
    chips: ["原文件保留", "GLB 预览"],
    limitations: ["当前版本暂不能导入", "不以格式转换冒充参数化编辑"],
    actionLabel: null,
  };
}

function drawingRouteDecision(): ModelingRouteDecision {
  return {
    id: "drawing-to-cad",
    status: "planned",
    badge: "2D 图纸 · 规划中",
    title: "DXF / PDF / DWG → 图纸理解与 CAD 草案",
    summary: "后续先提取视图、标注和尺寸,生成可核对的理解结果;确认后再转参数化 CAD。",
    chips: ["先确认再建模", "尺寸缺失会显式列出"],
    limitations: ["当前版本暂不能识别", "不会直接把二维图纸当成照片生成网格"],
    actionLabel: null,
  };
}

function unsupportedDecision(ext: string): ModelingRouteDecision {
  const suffix = ext ? ` .${ext}` : "这个文件";
  return {
    id: "unsupported",
    status: "unsupported",
    badge: "未识别 · 暂不能建模",
    title: "文件类型不在当前 3D 链路内",
    summary: `${suffix} 不能确定应交给哪条生成链路,现在提交会得到错误结果。`,
    chips: [],
    limitations: ["图片请用 JPG / PNG / WebP", "模型请用 GLB / GLTF / FBX / OBJ / STL / zip"],
    actionLabel: null,
  };
}

/** 单个文件的确定性分流。只做识别与解释,不产生上传或模型任务。 */
export function fileRouteDecision(file: { name?: string | null; type?: string | null }): ModelingRouteDecision {
  const name = file.name || "";
  const ext = extOf(name);
  const mime = (file.type || "").toLowerCase();

  if (IMAGE_EXTS.has(ext) || ["image/jpeg", "image/png", "image/webp"].includes(mime)) {
    return imageRouteDecision();
  }
  if (MESH_EXTS.has(ext)) return meshFileRouteDecision();
  if (C4D_EXTS.has(ext)) return c4dRouteDecision();
  if (BREP_EXTS.has(ext)) return brepRouteDecision();
  if (DRAWING_EXTS.has(ext)) return drawingRouteDecision();
  return unsupportedDecision(ext);
}
