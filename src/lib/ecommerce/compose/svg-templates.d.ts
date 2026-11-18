export interface ComposeAccent {
    r: number;
    g: number;
    b: number;
}
export interface ComposePoint {
    text: string;
    /** 不给则按文案自动挑 */
    icon?: string;
    /**
     * 两级要点的说明行(C1)。**给了它才走两级版式**;不给则单级路径逐字节保持原样——
     * 本模块正在服务线上九槽套图,旧调用方一个字节都不能变(svg-templates.test.ts 有哈希闸)。
     */
    desc?: string;
}
/**
 * 尺寸标注线(C2)。axis:v=左侧竖线(高) / h=底部横线(长/宽) / d=右下斜线(宽/深)。
 * ⚠️三轴组合值按 长→h、宽→d、高→v 映射(见 readDimAxes);文字自带「长/宽/高」前缀,不靠位置认。
 * ⚠️`text` 印用户给的原文,**本层不做单位换算**——双单位("19.2cm / 7.55in")由调用方拼好。
 * 这与既有 dims 的口径一致:版式层只管画,不管算,免得两处各算一遍还算得不一样。
 */
export interface ComposeDimLine {
    axis: "v" | "h" | "d";
    text: string;
}
export interface ComposeSpecRow {
    label: string;
    value: string;
}
export interface ComposeData {
    kind: "infographic" | "specs" | "feature" | "icongrid" | "dimensions" | "functions" | "structure" | "audience";
    width: number;
    height: number;
    accent: ComposeAccent;
    points?: ComposePoint[];
    specTable?: ComposeSpecRow[];
    /** 参数图底部小字。R4 后无默认值:免责声明属于交付 UI,不入像素 */
    footnote?: string;
    /** 尺寸标注(kind=dimensions):印用户给的原文值 */
    dims?: {
        heightText: string;
        widthText: string;
    };
    /** 三轴尺寸标注线(C2)。非空时取代 dims 走新渲染器;为空/不给则回落既有两轴路径。 */
    dimLines?: ComposeDimLine[];
    /** 卖点图大标题(C1)。不给则整块不出,旧产物不受影响。 */
    headline?: string;
    /** 卖点图副标题(C1) */
    subhead?: string;
}
/**
 * 拼整张信息层 SVG。没有任何可渲染内容时返回 null——
 * 调用方据此降级为「交付底图 + 如实说明」,绝不画一堆空板冒充成品。
 */
export declare function buildComposeSvg(data: ComposeData): string | null;
