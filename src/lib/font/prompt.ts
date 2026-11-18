/**
 * AI 字体生成知识层 — 迁移自生产 Python font_generation_service._build_font_prompt(措辞逐字对齐)。
 * 出图走既有 /api/canvas/[id]/generate 全管线(DataEyes 图片通道/转存/建资产/落画布元素),
 * 本模块只管 prompt 与常量;生产经验:gpt-image-2 有最小像素预算,低于 1024² 报 400。
 */

/** 风格快捷预设(对齐生产 FontComposer) */
export const FONT_STYLE_PRESETS = ["书法", "优雅宋体", "现代黑体", "手写体", "艺术字", "毛笔字"];

/** 出图尺寸:gpt-image-2 最小像素预算要求(768² 报 400) */
export const FONT_OUTPUT_SIZE = 1024;

/** 画布展示尺寸(对齐生产:340² 落视口中心) */
export const FONT_DISPLAY_SIZE = 340;

export function buildFontPrompt(text: string, styleName?: string): string {
  const t = text.trim();
  const style = styleName?.trim();
  if (style) {
    return `Chinese calligraphy font art, text: '${t}', style: ${style}, high quality, artistic typography, white background`;
  }
  return `Chinese calligraphy font art, text: '${t}', elegant style, high quality, artistic typography, white background`;
}
