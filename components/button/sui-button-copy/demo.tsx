import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import "./react-global"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = []
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo onCopy={()=>navigator.clipboard.writeText("SmoothUI")}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
