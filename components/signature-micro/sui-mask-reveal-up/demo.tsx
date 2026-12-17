import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

function Preview() {
  const [run, setRun] = useState(0)
  const replay = () => setRun(n => n + 1)
  return <section key={run}>
    <Demo lines={["Make room","for ideas."]}/> 
    <button className="again" onClick={replay}>Replay</button>
  </section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
