import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

function Preview() {
  const [run, setRun] = useState(0)
  const replay = () => setRun(n => n + 1)
  return <section key={run}>
    <button onClick={replay}>Replay intro</button><Demo container variant="pixel" background="bg-indigo-600" duration={900}/>
  </section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
