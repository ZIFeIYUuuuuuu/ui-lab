import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./border-beam-button.tsx"

globalThis.React = React

function Demo() {
  const [active, setActive] = React.useState(false)
  const toggle = () => setActive(previous => !previous)


  return <main><C.BorderBeamButton onClick={toggle}>{active?"Started":"Get started"}</C.BorderBeamButton></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
