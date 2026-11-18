/**
 * 内置线性图标 — 24×24 viewBox 的 stroke path。
 *
 * 图标形状取自 Lucide(ISC 许可,允许内联再分发),手工摘成 path 数据。
 * 为什么内置不引包:合成发生在服务端,图标必须零网络、零运行时依赖,
 * 且必须在没有 DOM 的环境里能直接拼进 SVG 字符串。
 */
export declare const ICON_PATHS: Record<string, string>;
/** 按文案挑图标;无命中回落 generic。返回值保证是 ICON_PATHS 的真实键。 */
export declare function pickIcon(text: string): string;
