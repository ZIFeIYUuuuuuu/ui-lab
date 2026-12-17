import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-badge.tsx"

globalThis.React = React

function Demo() {



  return <main><C.HaloBadge>Published</C.HaloBadge></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
