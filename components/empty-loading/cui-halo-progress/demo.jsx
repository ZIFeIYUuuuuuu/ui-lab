import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-progress.tsx"

globalThis.React = React

function Demo() {
  const [active, setActive] = React.useState(false)
  const toggle = () => setActive(previous => !previous)


  return <main><C.HaloProgress label="Exporting video" value={active?95:62} showValue onClick={toggle}/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
