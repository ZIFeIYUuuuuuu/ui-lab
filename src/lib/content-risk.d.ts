/**
 * 轻量内容风险过滤(提示词侧拦截 + 输出侧兜底)。
 * 定位=只挡"严重风险"(政治敏感/色情/恶意违法),不做泛化内容审核。
 * 词表全部用强指向词/组合词+双侧排除;电商设计语境的高频词
 * (情侣款/独家/独特/独显/独库/交付/交互/共识/爱心/童话/童装/bath bomb/价格炸弹等)刻意放行,
 * 取舍=宁漏勿误:罕见变体绕过可接受,误伤正常付费请求不可接受。
 * 检测跑两遍:原文一遍 + 去空白压缩一遍(治"习 近 平"式分字;英文词界靠原文那遍)。
 * 纯正则零依赖零延迟。领导人姓名一律拦(《深度合成管理规定》红线,与用途无关,国内 AIGC 通行做法)。
 */
export type RiskCategory = "politics" | "porn" | "illegal";
/** 提示词侧:命中即拦。返回命中类别供日志归因。 */
export declare function checkContentRisk(text: string): {
    hit: boolean;
    category?: RiskCategory;
};
/** 提示词被拦时给用户的统一话术 */
export declare const RISK_REFUSAL = "\u62B1\u6B49,\u8BE5\u8BF7\u6C42\u6D89\u53CA\u654F\u611F\u5185\u5BB9,\u65E0\u6CD5\u5904\u7406\u3002\u8BF7\u8C03\u6574\u63CF\u8FF0\u540E\u91CD\u8BD5\u3002";
/** 输出侧兜底:整段替换(不逐词打码,避免残句仍可读出违规语义)。 */
export declare function guardRiskOutput(text: string): string;
