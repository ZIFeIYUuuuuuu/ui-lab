import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = ["./assets/0.jpg", "./assets/1.jpg", "./assets/2.jpg", "./assets/3.jpg"]
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo spacing={small?125:146} items={pics.map((image,i)=>({image,id:image,alt:'Landscape '+(i+1)}))}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
