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
    <Demo label="Exposure" max={100} step={1} defaultValue={42} onValueChange={setValue}/><output>{value}</output>
  </section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
