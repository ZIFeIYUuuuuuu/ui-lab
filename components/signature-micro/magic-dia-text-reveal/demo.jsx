import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { DiaTextReveal } from "./dia-text-reveal.tsx"

function Demo() {
  return (
    <DiaTextReveal className="text-4xl font-bold tracking-tight" text={["Design freely.", "Build boldly."]} repeat repeatDelay={1.5} />
  )
}

mountReactDemo(Demo)
