import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

function Preview() {
  const [run, setRun] = useState(0)
  const replay = () => setRun(n => n + 1)
  const [value, setValue] = useState(42)
  return <section key={run}>
    <Demo variant="solid" color="blue" size="lg" loading={value===1} onClick={()=>{setValue(1);setTimeout(()=>setValue(2),900)}}>{value===2?"Ready ✓":"Start timer"}</Demo>
  </section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
