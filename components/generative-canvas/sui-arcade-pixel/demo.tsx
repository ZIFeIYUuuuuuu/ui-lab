import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = []
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo text="ARCADE" pixelSize={small?7:11} animate="wipe" loop glow scanlines palette={['transparent','#4affbc']}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
