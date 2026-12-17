import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = ["./assets/0.jpg", "./assets/1.jpg", "./assets/2.jpg", "./assets/3.jpg"]
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo className="w-full h-full" distance={32} imageSize={small?96:144} images={pics.map(src=>({src,alt:'Landscape'}))}><div className="zone">Move your cursor</div></Demo></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
