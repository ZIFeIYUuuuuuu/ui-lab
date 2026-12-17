import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = ["./assets/3.jpg"]
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo cover={pics[0]} alt="Night Waves" className="record" spinning/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
