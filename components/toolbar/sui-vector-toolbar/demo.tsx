import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
import { MousePointer2, PenTool, Square, Type } from "lucide-react"
const tools = [MousePointer2, PenTool, Square, Type].map((icon,i) => {
  const label = ["Select","Pen","Rectangle","Text"][i]
  return {id:label,label,icon,shortcut:"VPRT"[i]}
})
Object.assign(globalThis, { React })

function Preview() {
  const [run, setRun] = useState(0)
  const replay = () => setRun(n => n + 1)
  return <section key={run}>
    <Demo tools={tools}/>
  </section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
