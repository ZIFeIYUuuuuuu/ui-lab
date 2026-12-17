import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-select.tsx"

globalThis.React = React
const items = ["Day", "Week", "Month"].map(value => ({ value, label: value }))
function Demo() {



  return <main><C.HaloSelect items={items}><C.HaloSelectTrigger><C.HaloSelectValue/><C.HaloSelectTrailingIndicator/></C.HaloSelectTrigger><C.HaloSelectContent>{items.map(item=><C.HaloSelectItem key={item.value} value={item}>{item.label}</C.HaloSelectItem>)}</C.HaloSelectContent></C.HaloSelect></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
