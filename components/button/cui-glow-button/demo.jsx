import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./glow-button.tsx"

globalThis.React = React

function Demo() {



  return <main><C.default href="#explore" text="Explore"/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
