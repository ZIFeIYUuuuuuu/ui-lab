import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./border-beam-card.tsx"

globalThis.React = React

function Demo() {



  return <main><C.BorderBeamCard><C.BorderBeamCardHeader><C.BorderBeamCardTitle>Studio Pro</C.BorderBeamCardTitle><C.BorderBeamCardDescription>Unlimited projects · 1 TB storage</C.BorderBeamCardDescription></C.BorderBeamCardHeader></C.BorderBeamCard></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
