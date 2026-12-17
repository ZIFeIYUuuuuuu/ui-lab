import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { Highlighter } from "./highlighter.tsx"

function Demo() {
  return (
    <p className="text-2xl font-semibold"><Highlighter action="underline" color="#ff8300">Make</Highlighter> it <Highlighter action="highlight" color="#a7f3d0">memorable.</Highlighter></p>
  )
}

mountReactDemo(Demo)
