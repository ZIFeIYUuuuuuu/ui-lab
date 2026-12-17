import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-toggle-group.tsx"

globalThis.React = React
const items = ["Day", "Week", "Month"].map(value => ({ value, label: value }))
function Demo() {



  return <main><C.HaloToggleGroup items={items} defaultValue="Day"/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
