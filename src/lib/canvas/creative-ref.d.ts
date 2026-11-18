/**
 * 创意库引用卡片(creativeRef)纯逻辑 — 类型 + 服务端写入消毒。
 * 语义:用户在画布创意库点「应用」(创意脚本/灵感库/场景规范)后,对话不再把整段 prompt
 * 糊进输入框,而是挂一张引用卡片;发送时完整 prompt+用户补充进 content(大脑链路与手改后
 * 发送完全等价),creativeRef 只是**渲染元数据**(卡片标题/分类/缩略图+气泡显示的补充话),
 * 永不进 LLM 上下文(seedHistory 只读 content)。
 * 消毒是服务端写入门的防线:字段可被直调 API 伪造,落库前钳制形状/长度/URL 协议。
 * 文本清洗器由调用方注入(route 传 sanitizeAgentText),避免 lib/canvas → lib/canvas-agent 反向依赖。
 */
export declare const CREATIVE_REF_KINDS: readonly ["script", "inspiration", "scene", "platform"];
export type CreativeRefKind = (typeof CREATIVE_REF_KINDS)[number];
/** 落库进消息的渲染元数据(不含 prompt——content 已是完整文本,历史渲染只需卡片+补充话)。 */
export interface CreativeRefMeta {
    kind: CreativeRefKind;
    /** 条目名,如「九宫格种草图集」「空状态」 */
    title: string;
    /** 分类副标题,如「小红书」「APP」「场景模板」 */
    category?: string;
    /** 缩略图(灵感条目有,脚本/场景用分类图标兜底) */
    thumbUrl?: string;
    /** 用户补充话(气泡正文只显示它;为空=只发了引用本身) */
    displayText?: string;
}
export declare const CREATIVE_REF_TITLE_MAX = 80;
export declare const CREATIVE_REF_CATEGORY_MAX = 40;
export declare const CREATIVE_REF_THUMB_MAX = 512;
export declare const CREATIVE_REF_DISPLAY_MAX = 2000;
/**
 * 服务端写入消毒:形状/长度/协议全钳制,坏值整体丢弃(返回 undefined,消息照常落库只是没卡片)。
 * @param cleanText 多行文本清洗器(route 注入 sanitizeAgentText:中和模板 token/保留标记)
 */
export declare function sanitizeCreativeRefMeta(raw: unknown, cleanText: (value: string) => string): CreativeRefMeta | undefined;
