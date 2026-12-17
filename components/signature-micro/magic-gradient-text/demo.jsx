import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { AnimatedGradientText } from "./animated-gradient-text.tsx"

function Demo() {
  return (
    <AnimatedGradientText className="text-4xl font-bold tracking-tight">Magic UI</AnimatedGradientText>
  )
}

mountReactDemo(Demo)
