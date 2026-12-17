import React from "react"
import * as C from "./shader-lens-blur.tsx"
import "./demo.css"
import photo from "./assets/1470071459604-3b5ec3a7fe05.jpg"

export default function Demo() {
  return <div style={{backgroundImage:'url('+photo+')'}} className="w-[86vw] overflow-hidden rounded-3xl bg-cover bg-center"><C.ShaderLensBlur/></div>
}
