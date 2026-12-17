import React from "react"
import * as Kit from "./prompt-suggestion.tsx"

export default function Demo() {
  const [value, setValue] = React.useState("")
  return <main><Kit.PromptSuggestion onClick={()=>setValue(value?"":"拍摄倒影需要哪些器材？")}>{value||"推荐湖畔摄影地点"}</Kit.PromptSuggestion></main>
}
