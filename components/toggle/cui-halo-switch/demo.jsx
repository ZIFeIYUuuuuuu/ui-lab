import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-switch.tsx"

globalThis.React = React

function Demo() {



  return <main><C.HaloSwitch aria-label="Notifications"/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
