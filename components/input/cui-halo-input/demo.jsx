import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-input.tsx"

globalThis.React = React

function Demo() {



  return <main><C.HaloInput placeholder="Project name"/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
