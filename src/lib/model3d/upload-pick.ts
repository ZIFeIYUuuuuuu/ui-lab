/**
 * 「上传模型」面板的选文件判定。
 *
 * 抽成纯函数不是为了好看:面板里那套 if 链决定了用户看到什么(直接传 / 报错 / 进 C4D 引导),
 * 而 JSX 在本仓库没有测试基座(无 jsdom/testing-library)。把**判定**与**渲染**切开,
 * 判定这半边就能像 import-sniff / units 一样被真测到。
 *
 * ⚠️ 这里的校验只为**即时反馈**,真正说了算的是服务端(它还会做 magic bytes 一致性嗅探)。
 */

/** 与服务端 ACCEPTED_IMPORT_EXTS 对齐;服务端仍是唯一权威。 */
export const ACCEPT_EXTS = ["glb", "gltf", "fbx", "obj", "stl", "zip", "c4d"] as const;

/** 与服务端 MODEL3D_IMPORT_MAX_BYTES 默认值一致(200MB)。 */
export const MAX_BYTES = 200 * 1024 * 1024;

/** 直接能进转换器的交换格式 = 收的格式减去 c4d(闭源,永远进不了转换器)。 */
export const INTERCHANGE_EXTS = ACCEPT_EXTS.filter((e) => e !== "c4d");

export type PickOutcome =
  /** 交换格式,直接上传 */
  | { kind: "upload" }
  /** .c4d:不上传,先把面板切进导出引导 */
  | { kind: "guide" }
  /** 扩展名不收 */
  | { kind: "rejected"; reason: "unsupported"; message: string }
  /** 超过单文件帽 */
  | { kind: "rejected"; reason: "too_large"; message: string };

export function extOf(name: string): string {
  const i = name.lastIndexOf(".");
  // 开头就是点(".c4d")没有名字部分,不算扩展名;避免把隐藏文件当模型收下
  return i > 0 ? name.slice(i + 1).toLowerCase() : "";
}

export function prettyBytes(n: number): string {
  if (n >= 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(n / 1024))}KB`;
}

export function isAcceptedExt(ext: string): boolean {
  return (ACCEPT_EXTS as readonly string[]).includes(ext);
}

/**
 * 判定单个被选中的文件该走哪条路。
 *
 * 顺序是**故意**的:先认扩展名再量大小 —— 一个 300MB 的 .psd 应该被告知"格式不收",
 * 而不是让用户先去压缩到 200MB 以下再来发现根本不收这个格式。
 */
export function pickOutcome(file: { name: string; size: number }): PickOutcome {
  const ext = extOf(file.name);

  if (!isAcceptedExt(ext)) {
    return {
      kind: "rejected",
      reason: "unsupported",
      message: `暂不支持 .${ext || "?"};请上传 ${INTERCHANGE_EXTS.slice(0, 5).join(" / ").toUpperCase()} 或 zip 工程包`,
    };
  }

  if (file.size > MAX_BYTES) {
    return {
      kind: "rejected",
      reason: "too_large",
      message: `文件 ${prettyBytes(file.size)},超过 200MB 上限。请压缩贴图或减面后重导`,
    };
  }

  // .c4d 照收(服务端记 parked),但绝不静默上传:先让用户看见导出引导
  return ext === "c4d" ? { kind: "guide" } : { kind: "upload" };
}
