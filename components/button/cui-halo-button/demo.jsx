import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./halo-button.tsx"

globalThis.React = React

function Demo() {
  const [active, setActive] = React.useState(false)
  const toggle = () => setActive(previous => !previous)


  return <main><C.HaloButton onClick={toggle}>{active?"Created":"Create project"}</C.HaloButton></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
