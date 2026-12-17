import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-card.tsx"

globalThis.React = React

function Demo() {



  return <main><C.HaloCard><C.HaloCardHeader><C.HaloCardTitle>Studio workspace</C.HaloCardTitle><C.HaloCardDescription>12 projects · 4 members</C.HaloCardDescription></C.HaloCardHeader></C.HaloCard></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
