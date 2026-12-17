import React from "react"
import { createRoot } from "react-dom/client"
import * as C from "./bg-animated-gradient.tsx"

globalThis.React = React

function Demo() {



  return <main><C.GradientAnimation animationDuration={4} gradients={[15,85].map(centerX=>({centerX,centerY:45,stops:[{color:"#ffb99f",position:0},{color:"#765ae7",position:65},{color:"#181345",position:100}]}))}/></main>
}

createRoot(document.getElementById("root")).render(<Demo />)
