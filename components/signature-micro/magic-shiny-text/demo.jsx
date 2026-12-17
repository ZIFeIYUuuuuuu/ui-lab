import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { AnimatedShinyText } from "./animated-shiny-text.tsx"

function Demo() {
  return (
    <AnimatedShinyText className="rounded-full border border-neutral-200 px-5 py-2 font-medium">✨ Introducing Magic UI →</AnimatedShinyText>
  )
}

mountReactDemo(Demo)
