import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = []
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo className="w-full h-full" colors={['#34efbd','#567afc','#cc7cfa']}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
