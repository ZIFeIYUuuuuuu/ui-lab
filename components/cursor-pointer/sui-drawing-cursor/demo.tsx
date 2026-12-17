import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = []
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo className="w-full h-full" color="#5742ed" lineWidth={6}><div className="zone">Draw here</div></Demo></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
