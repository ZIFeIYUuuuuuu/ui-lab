import React from "react"
import * as Kit from "./thinking-bar.tsx"

export default function Demo() {
  const [value, setValue] = React.useState("")
  return <main>{value?<button onClick={()=>setValue("")}>重新开始</button>:<Kit.ThinkingBar text="正在梳理思路" stopLabel="停止" onStop={()=>setValue("stop")}/>}</main>
}
