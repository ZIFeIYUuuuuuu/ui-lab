/**
 * 灵感库「参数化应用」prompt 组装(纯逻辑,可单测)。
 * 语义逐字对齐旧 Python 栈 InspirationPage 的 buildParameterizedPrompt:
 * 风格参考 prompt + 可选的产品信息块(产品名称/品牌描述/目标平台)。
 */

export interface InspirationPromptParams {
  productName?: string;
  brandDesc?: string;
  platform?: string;
}

export function buildInspirationPrompt(basePrompt: string, params: InspirationPromptParams): string {
  const extras: string[] = [];
  if (params.productName?.trim()) extras.push(`产品名称：${params.productName.trim()}`);
  if (params.brandDesc?.trim()) extras.push(`品牌描述：${params.brandDesc.trim()}`);
  if (params.platform?.trim()) extras.push(`目标平台：${params.platform.trim()}`);
  let prompt = basePrompt.trim();
  if (extras.length > 0) {
    prompt += "\n\n---\n产品信息：\n" + extras.join("\n") + "\n请基于以上风格参考和产品信息生成视觉素材。";
  }
  return prompt;
}
