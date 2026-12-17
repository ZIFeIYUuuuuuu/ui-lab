import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { Globe } from "./globe.tsx"

function Demo() {
  return (
    <div className="relative size-[85vmin]"><Globe /></div>
  )
}

mountReactDemo(Demo)
