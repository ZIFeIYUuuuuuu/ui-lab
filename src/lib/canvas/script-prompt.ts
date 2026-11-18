/**
 * 创意脚本 → 画布对话 prompt(Dock ② 抽屉「一键应用」用;纯逻辑可单测)。
 * 原顶栏独立页(已删)把脚本喂给项目 brief 流;下沉画布后消费方是对话 Agent:
 * 产出一段自然语言需求填入 composer,由用户过目、微调后自己发送——不代发,与确认门哲学一致。
 */

export interface ScriptTemplateLike {
  title: string;
  platform?: string;
  description?: string;
  inputs: { key: string; label: string }[];
}

export function buildScriptPrompt(template: ScriptTemplateLike, values: Record<string, string>): string {
  const fields = template.inputs
    .map((input) => {
      const value = (values[input.key] || "").trim();
      return value ? `${input.label}：${value}` : "";
    })
    .filter(Boolean)
    .join("；");
  const platform = template.platform && template.platform !== "通用" ? `目标平台：${template.platform}。` : "";
  // 描述为空时不拼冒号(而非事后 replace 削尾——那会误伤描述本身以冒号结尾的模板)
  const description = (template.description || "").trim();
  const base = description ? `使用创意脚本【${template.title}】出图：${description}` : `使用创意脚本【${template.title}】出图`;
  const prompt = [base, platform, fields ? `${fields}。` : ""].filter(Boolean).join(" ").trim();
  // 句尾标点是不变量:任何分支组合都以句号收尾,不靠某段恰好带"。"的巧合
  return /[。！？!?]$/.test(prompt) ? prompt : `${prompt}。`;
}
