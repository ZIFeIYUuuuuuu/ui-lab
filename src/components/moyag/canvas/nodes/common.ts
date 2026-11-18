// 节点渲染的小工具:元素字段有迁移残留(label 在顶层)和新形状(metadata.label)两套,按优先级取首个非空串。
export function firstString(...vals: unknown[]): string | undefined {
  for (const v of vals) {
    if (typeof v === "string" && v) return v;
  }
  return undefined;
}
