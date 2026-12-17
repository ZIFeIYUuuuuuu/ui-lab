import React from "react"
import * as Kit from "./feedback-bar.tsx"

export default function Demo() {
  const [value, setValue] = React.useState("")
  return <main>{value==="关闭"?<button onClick={()=>setValue("")}>重新评价</button>:<Kit.FeedbackBar title={value||"这条回答有帮助吗？"} onHelpful={()=>setValue("有帮助")} onNotHelpful={()=>setValue("需要改进")} onClose={()=>setValue("关闭")}/>}</main>
}
