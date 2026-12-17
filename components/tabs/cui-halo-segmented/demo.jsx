import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-segmented.tsx"

globalThis.React = React
const items = ["Day", "Week", "Month"].map(value => ({ value, label: value }))
function Demo() {



  return <main><C.HaloSegmented items={items} defaultValue="Day"/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
