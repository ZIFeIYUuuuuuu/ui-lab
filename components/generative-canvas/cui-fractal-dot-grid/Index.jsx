import React from "react"
import * as C from "./bg-animated-fractal-dot-grid.tsx"
import "./demo.css"

export default function Demo() {
  return <C.FractalDotGrid dotSize={6} dotSpacing={12} dotOpacity={0.65}/>
}
