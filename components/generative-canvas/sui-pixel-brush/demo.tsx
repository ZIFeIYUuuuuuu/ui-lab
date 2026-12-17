import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

function Preview() {
  const [run, setRun] = useState(0)
  const replay = () => setRun(n => n + 1)
  return <section key={run}>
    <Demo width={20} height={12} pixelSize={innerWidth<500?14:22}/>
  </section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
