/**
 * CAD 规格里的值表达式读取器 —— 刻意只是"读取器",不是解释器(spec §3.3)。
 * 文法:number | $ident | -$ident | -number | $ident op number(op ∈ + - * /,右操作数只能是数字字面量)。
 * 嵌套/函数/参数互引都不在文法内:允许互引就要处理依赖环,而派生量自己开一个参数即可。
 */
export declare class CadExprError extends Error {
}
export declare function resolveValue(value: number | string, params: Record<string, number>): number;
