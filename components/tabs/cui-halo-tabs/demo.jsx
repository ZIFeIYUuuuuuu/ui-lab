import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-tabs.tsx"

globalThis.React = React
const items = ["Day", "Week", "Month"].map(value => ({ value, label: value }))
function Demo() {



  return <main><C.HaloTabs defaultValue="Day"><C.HaloTabsList>{items.map(item=><C.HaloTabsTrigger key={item.value} value={item.value}>{item.label}</C.HaloTabsTrigger>)}<C.HaloTabsIndicator/></C.HaloTabsList>{items.map((item,index)=><C.HaloTabsContent key={item.value} value={item.value}>{[4,17,62][index]} projects</C.HaloTabsContent>)}</C.HaloTabs></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
