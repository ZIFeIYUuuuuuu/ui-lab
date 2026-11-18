/** 单次建模超时:圆角/布尔在复杂件上是分钟级,给到 180s(脚本侧无自限,这里是唯一的闸)。 */
export declare const CAD_BUILD_TIMEOUT_MS = 180000;
/** 命令执行器可注入(测试用);默认真跑 python。stdinData 是规格 JSON,返回 stdout 原文。 */
export type CadCommandRunner = (bin: string, args: string[], stdinData: string, timeoutMs: number) => Promise<string>;
export interface CadBuildStats {
    /** 三角网是否水密 —— 决定"可直接打印✅/需人工修复⚠️"标注(STEP 另有 BRepCheck 实体自检)。 */
    watertight: boolean;
    /** 包围盒 [x, y, z],读 B-rep 精确值而非网格近似(脚本侧刻意在导出 STL 之前量)。 */
    extents: number[];
    volume: number;
    warnings: string[];
}
/**
 * 建模失败的类型化错误。`featureId` 指向是哪一条特征塌的,上游据此把错误定位到具体那一行,
 * 而不是甩一句"生成失败"。跨 chunk 可能有多份类定义,故同 SubprocessBusyError 的定式钉死 name。
 */
export declare class CadBuildError extends Error {
    featureId?: string;
    constructor(message: string, featureId?: string);
}
/**
 * 「内核根本跑不起来」——解释器不存在、venv 里没有 cadquery、OCP 的原生库加载失败。
 *
 * 与 CadBuildError **必须**是两个类型,因为上游据此分流的是两件相反的事:CadBuildError
 * 说的是「**这份**规格建不出来」(改规格才有救,重试必然再败),而本类说的是「**任何**规格
 * 都建不出来」(我方停机,用户改什么都没用)。混成一个的后果在部署窗口里最刺眼:
 * CAD_PYTHON 还没配的那段时间,每个用户都会被告知他的设计不可能实现,而没有一条告警响。
 * 判据同样钉在 name 上(跨 chunk 可能有多份类定义,instanceof 会失手)。
 */
export declare class CadKernelUnavailableError extends Error {
    constructor(message: string);
}
/** 建模脚本路径(相对项目根);env 可覆盖便于部署。 */
export declare function scriptPath(): string;
/** python 解释器;env 覆盖(装了 cadquery 的那个 venv)。 */
export declare function pythonBin(): string;
/** 纯参数拼接(黄金向量单测锁死):四路产物按名传参,规格不在其中。 */
export declare function buildCadArgs(input: {
    script: string;
    stepOut: string;
    stlOut: string;
    objOut: string;
    glbOut: string;
}): string[];
/**
 * 解析脚本 stdout 的一行 JSON;ok=false 或非法输出一律抛(失败要显式暴露)。
 *
 * 抛哪一个由脚本给的 `code` 决定:`env` → CadKernelUnavailableError(我方环境坏了,
 * 与规格无关),其余 → CadBuildError。这一分岔是「用户被告知『你的设计不可能实现』」
 * 与「运维被告知『内核没装好』」之间的唯一分界,不能靠猜文案。
 */
export declare function parseCadBuildOutput(stdout: string): CadBuildStats;
/**
 * 把一份规格交给 CAD 内核,写出 STEP/STL/OBJ/GLB 四路产物,返回尺寸与水密自检结果。
 * 失败抛 CadBuildError(尽量带 featureId);内核环境不可用抛 CadKernelUnavailableError;
 * 容量不足抛 SubprocessBusyError(是瞬时状态,上游别当永久失败退款结案,用 isSubprocessBusy 判)。
 */
export declare function buildCadFiles(input: {
    specJson: string;
    stepOut: string;
    stlOut: string;
    objOut: string;
    glbOut: string;
}, deps?: {
    runner?: CadCommandRunner;
    script?: string;
    python?: string;
}): Promise<CadBuildStats>;
