import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = ["./assets/0.jpg", "./assets/1.jpg", "./assets/2.jpg", "./assets/3.jpg"]
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo apps={pics.map((icon,id)=>({icon,id,name:['Peak','Mist','Lake','Surf'][id]}))} title="Field kit"/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
