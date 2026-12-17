import React from "react"
import * as C from "./canvas-fractal-grid.tsx"
import "./demo.css"

export default function Demo() {
  return <C.CanvasFractalGrid enableGradient dotSize={6} dotSpacing={12} dotOpacity={0.65}/>
}
