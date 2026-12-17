import React from "react"
import * as C from "./merging-bubbles.tsx"
import "./demo.css"

export default function Demo() {
  return <C.MergingBubbles startIcon={<C.NextLogo/>} endIcon={<C.VercelLogo/>}/>
}
