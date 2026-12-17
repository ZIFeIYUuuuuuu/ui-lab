import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { AnimatedThemeToggler } from "./animated-theme-toggler.tsx"

function Demo() {
  return (
    <AnimatedThemeToggler className="cursor-pointer rounded-full border p-4" />
  )
}

mountReactDemo(Demo)
