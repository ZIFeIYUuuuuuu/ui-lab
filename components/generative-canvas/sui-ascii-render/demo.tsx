import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = ["./assets/0.jpg"]
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo className="w-full" source={{type:'image',src:pics[0]}} alt="Mountain ridge" color="source" columns={small?64:96} fontSize={small?9:10}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
