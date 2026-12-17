import React from "react"
import * as Kit from "./reasoning.tsx"

export default function Demo() {
  const [value, setValue] = React.useState("")
  return <main><Kit.Reasoning open={!value} onOpenChange={open=>setValue(open?"":"closed")}><Kit.ReasoningTrigger>构图思路</Kit.ReasoningTrigger><Kit.ReasoningContent>让山脊和倒影沿水平线对称，保留前景的岩石作为视觉锚点。</Kit.ReasoningContent></Kit.Reasoning></main>
}
