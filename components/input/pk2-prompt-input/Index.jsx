import React from "react"
import * as Kit from "./prompt-input.tsx"

export default function Demo() {
  const [value, setValue] = React.useState("")
  return <main><Kit.PromptInput value={value} onValueChange={setValue} onSubmit={()=>setValue("")}><Kit.PromptInputTextarea placeholder="输入问题，回车清空草稿…"/><Kit.PromptInputActions><button onClick={()=>setValue("")}>清空</button></Kit.PromptInputActions></Kit.PromptInput></main>
}
