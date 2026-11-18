/**
 * SVG 文本排版工具 — 纯函数、零依赖。
 *
 * 为什么要自己估宽:SVG 里没有"自动换行/自动缩放"这回事,字放不下就直接溢出卡片。
 * 服务端又没有浏览器来量文字,只能按字形宽度估。估得保守一点(CJK 按满格 1em)
 * 宁可字略小,也不让它戳出卡片——版式稳定压倒极限利用率。
 */
/** XML 五元字符转义。& 必须最先替换,否则会把后面替换出来的实体名再转一次。 */
export declare function escapeXml(raw: string): string;
/** 按字符类型估算渲染宽度(px)。拉丁 0.52em 取自常见无衬线字体的平均字宽。 */
export declare function estimateTextWidth(text: string, fontSize: number): number;
/**
 * 让文本塞进 maxWidth:先逐档缩字号(到 minSize 为止),仍放不下才截断加省略号。
 * 先缩后截的顺序是刻意的——缩字号信息不丢,截断会丢字。
 */
export declare function fitText(text: string, maxWidth: number, baseSize: number, minSize: number): {
    text: string;
    fontSize: number;
};
/**
 * 多行版排版:先尽量用大字号单行,放不下就换行(最多 maxLines 行),**原文一个字都不丢**。
 *
 * ⭐ 为什么参数值必须换行而不是截断:对抗审查实证,
 * 「满电连续使用18小时(实验室条件)」被截成「…(实验室条…」会把使宣称成立的限定条件砍掉,
 * 等于我们亲手造出一条没有限定的性能宣称——正是我们对外指着竞品说不该做的那件事。
 * 只有连 maxLines 行都塞不下时才退回截断(那已是极端异常输入)。
 */
export declare function fitTextLines(text: string, maxWidth: number, baseSize: number, minSize: number, maxLines: number): {
    lines: string[];
    fontSize: number;
};
