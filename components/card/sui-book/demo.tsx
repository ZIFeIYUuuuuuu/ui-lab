import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = ["./assets/3.jpg"]
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo title="Ocean Studies" width={small?168:245} illustration={<img className="size-full object-cover" src={pics[0]} alt="Ocean"/>}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
