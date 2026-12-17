import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./border-beam-input.tsx"

globalThis.React = React

function Demo() {



  return <main><C.BorderBeamInput placeholder="Email address"/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
