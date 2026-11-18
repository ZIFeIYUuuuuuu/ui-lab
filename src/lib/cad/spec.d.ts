/**
 * CAD 特征树的 schema 与校验器 —— 整条 CAD 脊柱的安全与正确性边界。
 *
 * 设计的根本约束:LLM 永远不写代码,它只填这份 JSON。所以「能被填出来的东西」这个集合
 * 就是攻击面本身,而这个文件是唯一定义该集合的地方。由此推出三条硬规定:
 *
 *  1. `validateCadSpec` 对任何输入都不许抛。它吃的是模型输出和不可信 JSON,
 *     一次裸抛就是一次 500,而且抛出去的边界后面还有 Python 内核在等着。
 *  2. `target`/`tool` 只能引用数组里更靠前的特征。这一条就是无环性的证明本身:
 *     每条依赖边都从后指向前,环在结构上构造不出来,所以本文件没有也不需要环检测。
 *  3. 每一个字符串值都在校验期真的过一遍 `resolveValue`。「校验通过但一进内核就炸」
 *     等于没有校验,所以表达式不是留给下游解释的,是在这里就兑现掉的。
 *
 * 特征词表在此锁死,Task 5 的 Python 逐条镜像这张表。
 */
import { z } from "zod";
export declare const CAD_LIMITS: {
    readonly maxFeatures: 60;
    readonly maxPatternCount: 200;
    readonly maxProfilePoints: 200;
    readonly maxSpecChars: 65536;
};
/** 尺寸值:数字字面量,或 `./expr` 文法内的表达式字符串(`$参数`、`$参数 ± × ÷ 数字`)。 */
export type CadValue = number | string;
export interface CadParameterDef {
    value: number;
    min?: number;
    max?: number;
    label?: string;
}
/**
 * 布尔运算里内联的形状:没有 id(它不进特征表,谁也引用不了它),也没有自己的 at
 * (定位由布尔特征自己的 at 负责,给两个 at 只会出现「哪个赢」这种没必要的歧义)。
 */
declare const zInlineShape: any;
declare const zFeature: any;
export type CadFeature = z.infer<typeof zFeature>;
export type CadInlineShape = z.infer<typeof zInlineShape>;
/**
 * 算子词表,**从上面那两个判别联合自己推出来** —— 不是手抄的第二份清单。
 *
 * 为什么必须是推的:这两份清单要给工具定义当 `op` 的 enum 用,也就是**对模型广告出去的
 * 那份词表**。手抄一份,就有了「广告的」与「校验的」两个真相源,而它们分头漂移的方式是
 * 安静的 —— 加了第 18 个算子却忘了同步,模型永远不知道它可以用;广告里多留一个已经删掉的,
 * 模型每次填它都被拒,而拒绝理由只说「无效输入」。这正是本项目反复吃过的
 * 「校验判据≠落库判据」,在这里是「广告判据≠校验判据」。
 */
export declare const CAD_OPERATORS: string[];
/** 布尔运算内联 shape 认的算子(创建类那一半)。同样是推出来的。 */
export declare const CAD_SHAPE_OPERATORS: string[];
/**
 * 17 个算子的字段名并集。用途同上,但守的是另一半:每份特征 schema 都是 `.strict()`,
 * **多一个键就整份规格被拒**;而少广告一个键,模型压根不知道那个能力存在。两个方向都要钉。
 */
export declare const CAD_FEATURE_FIELDS: string[];
/**
 * 三张小取值表。它们也必须**推**出来:早先工具定义那侧把这三张表手抄了一份、测试又手抄了
 * 第三份,于是「照抄校验器的取值」那条断言比的是抄本与抄本 —— 实测在 `vEdges` 里加第五个
 * 选择器、`vAxis` 里加第四根轴、`open` 里加第三个方向,28 条测试**一条都不红**。
 * 一道摘掉不会红的门不是门,是让人以为有人在把门。
 */
export declare const CAD_EDGE_SELECTORS: string[];
export declare const CAD_AXES: string[];
export declare const CAD_SHELL_OPEN: string[];
/** 布尔 `pattern` 的两种排布。同样是从 schema 推出来的,不手抄。 */
export declare const CAD_PATTERN_KINDS: string[];
export interface CadSpec {
    version: 1;
    units: "mm";
    name: string;
    parameters: Record<string, CadParameterDef>;
    features: CadFeature[];
}
export type CadSpecVerdict = {
    ok: true;
    spec: CadSpec;
} | {
    ok: false;
    error: string;
    featureId?: string;
};
export type CadSpecRepairVerdict = {
    ok: true;
    spec: CadSpec;
    removedFeatureId: string;
    warning: string;
} | {
    ok: false;
    error: string;
};
export declare function paramValues(spec: CadSpec): Record<string, number>;
export declare function validateCadSpec(input: unknown): CadSpecVerdict;
/**
 * 已知且可确定性修复的规格错误。
 *
 * 目前修两种确定性失败:
 *  1. fillet/chamfer 在当前拓扑上选不出可倒的边:删除这一特征并把后续引用桥接回它的 target;
 *  2. extrude 轮廓的 profile.fillets 整体倒圆在凹角/薄壁处失败:只去掉整体圆角,轮廓本体继续交付。
 * 不在这里做任何“猜测式”修复:修不成就原样返回失败,让 Agent/用户处理。
 */
export declare function repairKnownCadSpecIssue(input: unknown, featureId?: string): CadSpecRepairVerdict;
export declare function applyParamPatch(spec: CadSpec, patch: Record<string, number>): CadSpecVerdict;
export {};
