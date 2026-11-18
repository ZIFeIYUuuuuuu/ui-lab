import type { AuthUser } from "@/lib/auth/middleware";
import { buildCadFiles } from "./build";
import { type CadParameterDef, type CadSpec } from "./spec";
/**
 * 并发重建的败者。路由映射 409。
 * name 显式钉死:同 CadBuildError / SubprocessBusyError 的定式 —— 跨 chunk 可能有多份类定义,
 * instanceof 会失手,判据落在 name 上才稳。
 */
export declare class CadRebuildConflictError extends Error {
    constructor(message?: string);
}
/** 找不到那一行。路由映射 404 —— 与「规格非法」的 400 必须分得开,否则前端只能瞎猜。 */
export declare class CadModelNotFoundError extends Error {
    constructor(message?: string);
}
/**
 * 失败归因的**机器可读**取值。存在的理由:errorMessage 是给人看的中文散文,前端要区分
 * 「等一会儿再试」和「这份规格永远建不出来」,靠匹配那句散文就是在猜。
 *
 *  · `busy`     — 重档闸满 / 等待超时。**瞬时**状态,原样重试大概率就成了(积分已在失败路上退回)。
 *  · `kernel`   — 内核判这份规格建不出来(CadBuildError,多半带 featureId)。原样重试必然再败,
 *                 用户得改参数或改规格 —— 前端该高亮那条特征,而不是给一个「重试」按钮。
 *  · `internal` — 我方进程/库出的事,含被回收器收掉的陈死 building(进程在建模窗口里被 OOM/部署杀掉)。
 *                 重试有意义,但连着几次都这样就该报警,不是让用户继续点。
 *
 * 判据落在**错误的形状**上(isSubprocessBusy / name),不落在文案上 —— 与路由层同一条纪律。
 */
export type CadFailureCode = "busy" | "kernel" | "internal";
/** 对外形态:路由与前端只见这个,不见行本身。 */
export interface CadModelStatus {
    id: string;
    projectId: string;
    name: string;
    status: string;
    revision: number;
    parameters: Record<string, CadParameterDef>;
    /**
     * 完整规格,**只有单模型详情(getCadModelStatus)才带**。
     *
     * 少了它,`POST /api/cad/build {id, spec}` 那条整份替换的路对浏览器就是不可达的:
     * 页面一刷新,刚才那份规格谁也拿不回来(/params 只能拧数字,改不了特征)。
     * 列表刻意不带 —— 一个项目几十上百行,每行塞一份规格就是把列表响应乘爆,而列表页一个特征也不渲染。
     * 库里那份坏了(JSON 解析不出来)就缺席,绝不抛:读侧的解析一律不抛(同 parametersOf)。
     */
    spec?: CadSpec;
    /** 失败归因,非失败态恒为 null。见 CadFailureCode —— 这是前端唯一该拿来做判断的字段。 */
    failureCode: CadFailureCode | null;
    stepUrl: string | null;
    stlUrl: string | null;
    objUrl: string | null;
    glbUrl: string | null;
    extents: number[] | null;
    warnings: string[];
    errorMessage: string | null;
    assetId: string | null;
    createdAt: string;
    updatedAt: string;
}
export interface CadServiceDeps {
    /** 注入内核(测试/特殊调度)。⚠️注入 = 自愿放弃 build.ts 的重档闸,调用方自己负责别撑爆 cgroup。 */
    build?: typeof buildCadFiles;
    /** 可注入时钟。⚠️产物 key 的 yyyymm **恒取行的 createdAt**,永不取 now —— 见 keys.ts 头注。 */
    now?: () => Date;
}
/**
 * 建一个 CAD 模型:扣费建行 → 跑内核 → 落四路产物 → 建资产卡片。返回终态。
 *
 * ⚠️调用方(路由)必须**先**做完这两件事,本函数一件都不复检:
 *
 *  1. **归属门**:断言这个 user 真的能写 projectId(assertProjectAccess / assertCanvasWrite)。
 *     这条有牙:本函数用 ownerSegmentForProject(projectId) 解出的是**项目**的归属段,不是调用者的 ——
 *     漏了门,传进来一个别人的 projectId,四个产物和那行 Asset 就直接落进**他人租户的 keyspace**,
 *     而且是我们自己动手写进去的。R1 跨租户读私产那个老坑的写侧版本。
 *  2. **validateCadSpec**:判决里的 error/featureId 是 400 响应的正文,在这里复检只会把一次
 *     干净的 400 降级成 500。
 *
 * 本函数只管钱、内核、资产三件事。
 */
export declare function createAndBuildCadModel(input: {
    user: AuthUser;
    projectId: string;
    name?: string;
    spec: CadSpec;
}, deps?: CadServiceDeps): Promise<CadModelStatus>;
/**
 * 原地重建一个已有模型:改参数,或整份换规格。**只要那笔钱还在我们手里就免费。**
 *
 * 三条从功能本质推出来的硬规定:
 *
 *  1. **拧参数不再收钱。** 参数化建模的全部价值就是「拧一下参数马上看结果」,每拧一次收一次钱
 *     等于把功能废掉。所以只要首建那笔钱还压在我们这儿(交付过、或者失败了但没退),
 *     重建、整份替换、失败后重试一律零成本。
 *     但**「免费」的前提是他还付着钱**,而不是「这条代码路径上没有 charge」。首建失败会退款,
 *     退完这一行就一分钱不欠我们了;此时再让重建免费,就是拿一次退款换一件成品 ——
 *     净支出 0 拿走一个 STEP。而且这不是理论:CAD_PYTHON 还没配的那段部署窗口里**每一次**
 *     首建都失败退款,等于把每一行都变成一张免费提货券。所以判据只能是账本净额(见 ②)。
 *  2. **原地覆盖,不换址。** key 由 (owner, id, 行的 createdAt) 决定,与首建那四个字节不差 ——
 *     跨月重建照样打回原来那四个文件。取「现在」分月的话,改十次参数就是四十个再没有任何
 *     引用找得到的孤儿文件,而旧 URL 还挂在别处的画布上。
 *  3. **失败按同一套规矩结账**(见 ③ 与 markFailedAndSettle):钱还在我们手里才退,退过就不再退。
 *     重扣与退款读的是**同一个**净额,方向相反 —— 两套规矩迟早对不上,这一带已经为此出过三个 bug。
 *
 * ⚠️调用方(路由)必须先做归属门。本函数只拿 modelId,**行的 projectId 是它自己读出来的**:
 * 漏了门,任何人拿到一个 id 就能重建别人租户的模型,并把产物按**那个租户的** keyspace 覆盖掉。
 * 路由的正确姿势:getCadModelStatus(modelId) → assertProjectAccess(user, projectId) → 本函数。
 */
export declare function rebuildCadModel(input: {
    user: AuthUser;
    modelId: string;
    patch?: Record<string, number>;
    spec?: CadSpec;
}, deps?: CadServiceDeps): Promise<CadModelStatus>;
export declare function listCadModels(projectId: string): Promise<CadModelStatus[]>;
/**
 * 单模型详情。**只有这条读面带整份 spec** —— 详情页要能把规格喂回
 * `POST /api/cad/build {id, spec}` 做整份替换,不然那条路刷新一次页面就再也走不通了。
 * 列表不带(见 CadModelStatus.spec)。
 */
export declare function getCadModelStatus(modelId: string): Promise<CadModelStatus | null>;
/**
 * 一个项目的兜底扫描,收两种烂摊子,返回真正被收拾掉的行数。
 *
 *  A. **ready 但没有资产卡片**:建 Asset 与认领是一笔独立事务,输了就留下这个形态
 *     (见 createAndBuildCadModel 的 ② 处长注)。模型能看能下,只是资产库少一张卡片。
 *  B. **陈死的 building**:Task 7 留下的终态黑洞。进程死在 ≤180s 的建模窗口里(OOM /
 *     部署 SIGKILL),或者「标失败 + 退款」那笔事务自己也挂了(只记了一行日志,没有任何
 *     重试),行就停在 building —— 钱扣了、产物没有、没退款,而 ready/failed 两个扫描形态
 *     都看不见它。这条线是同步出片的,没有 sweeper、没有轮询会回来纠正,所以这里是它
 *     唯一的回程。少了 B,黑洞就真的是黑洞。
 *
 * 服务层不做节流:60s 那道闸在 Task 9 的路由里(进程级状态不属于这里)。
 */
export declare function recoverStrandedCadAssets(projectId: string, deps?: CadServiceDeps): Promise<number>;
