/**
 * Canvas type definitions — the data model for the infinite canvas.
 */
export interface CanvasElement {
    id: string;
    /** frame(画板)/mark(批注)/freedraw(手绘)是老画布已有的类型,迁移数据原样保留,渲染器按 type 选组件 */
    type: "asset" | "text" | "shape" | "group" | "image" | "connection-label" | "frame" | "mark" | "freedraw";
    x: number;
    y: number;
    width: number;
    height: number;
    rotation?: number;
    /** Reference to an Asset record for asset-type elements. */
    assetId?: string;
    /** Inline content for text/shape elements. */
    content?: string;
    /** CSS-compatible style overrides. */
    style?: Record<string, string>;
    /** Whether the element is locked (non-editable). */
    locked?: boolean;
    /** Whether the element is visible. */
    visible?: boolean;
    /** z-index ordering within parent. */
    zIndex?: number;
    /** Parent group element ID. */
    parentId?: string;
    /** Arbitrary metadata. */
    metadata?: Record<string, unknown>;
}
export interface Connection {
    id: string;
    sourceElementId: string;
    targetElementId: string;
    /** React Flow 锚点 id；用于刷新后仍从用户实际连接的那一侧绘制。 */
    sourceHandle?: string | null;
    targetHandle?: string | null;
    /** Type of connection line. */
    lineStyle?: "solid" | "dashed" | "dotted";
    /** Label text on the connection. */
    label?: string;
    /** Arrow at target end. */
    arrowTarget?: boolean;
    /** CSS color for the line. */
    color?: string;
    /** 连线升级/内部语义标记。融合链路里 data.fusionInput=true 表示图片参与融合。 */
    data?: Record<string, unknown>;
}
export interface Viewport {
    x: number;
    y: number;
    /** Zoom scale (0.1 - 5.0). */
    scale: number;
}
export interface CanvasStateData {
    elements: CanvasElement[];
    connections: Connection[];
    viewport: Viewport;
    /** 服务端状态版本；客户端写回时用作乐观锁，防止多标签页旧快照覆盖新改动。 */
    revision?: string;
}
export interface CanvasChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    /** Referenced element IDs. */
    elementIds?: string[];
    /** Timestamp in ISO format. */
    createdAt: string;
    /** "step" = agent 思考链步骤(折叠显示),缺省为正文。 */
    kind?: "step";
    /** 步骤名,如 创意策略 / 🔍 分析参考图 / 🎨 生成图片。 */
    step?: string;
    /** 该轮携带的参考图(i2i 视觉锁)。 */
    referenceImageUrl?: string;
    /** Server-generated plan registration associated with this step. */
    designRunId?: string;
    planRef?: import("@/lib/canvas-agent/protocol").CanvasPlanRef;
    /** Server-resolved reference selection saved with a registered plan. */
    planReferences?: {
        primary: string;
        additional: string[];
    };
    /** 视频分析步骤的服务端结果，用于同会话续聊，不把 URL 当作已读取证据。 */
    videoReference?: {
        url: string;
        analysis: string;
    };
    /** 创意库引用卡片(脚本/灵感/场景应用):纯渲染元数据,content 仍是喂给大脑的完整文本。 */
    creativeRef?: import("./creative-ref").CreativeRefMeta;
    /** Server-generated reference to a production job in this conversation. */
    longVideoRunId?: string;
    storyIntakePending?: {
        product?: string;
        productExplicit?: boolean;
        reference?: string;
    };
}
export interface CanvasSummary {
    id: string;
    projectId: string;
    name: string;
    sortOrder: number;
    /** Fixed at insert time; the canvas header uses it as the title (see ./canvas-title). */
    createdAt: string;
    updatedAt: string;
}
export declare const DEFAULT_VIEWPORT: Viewport;
export declare function createDefaultCanvasState(): CanvasStateData;
