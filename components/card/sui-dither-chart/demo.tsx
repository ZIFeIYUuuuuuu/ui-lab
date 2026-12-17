import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = []
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo label="Monthly distance · km" width={small?340:510} height={small?160:240} palette={['#5145cd']} data={[{name:'Distance',points:[14,32,26,45,52,39,74,64,52,69,93,87].map((value,i)=>({value,label:String(i+1)}))}]}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
