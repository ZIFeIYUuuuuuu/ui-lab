import React from "react"
import * as Kit from "./system-message.tsx"

export default function Demo() {
  const [value, setValue] = React.useState("")
  return <main><Kit.SystemMessage variant="warning" fill cta={{label:value?"恢复":"忽略",onClick:()=>setValue(value?"":"提醒已忽略")}}>{value||"离开前请保存草稿"}</Kit.SystemMessage></main>
}
