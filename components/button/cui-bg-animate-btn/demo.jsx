import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./bg-animate-button.tsx"

globalThis.React = React

function Demo() {
  const [active, setActive] = React.useState(false)
  const toggle = () => setActive(previous => !previous)


  return <main><C.BgAnimateButton gradient="nebula" animation="spin" onClick={toggle}>{active?"Joined":"Join waitlist"}</C.BgAnimateButton></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
