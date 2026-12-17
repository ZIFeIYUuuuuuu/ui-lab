import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = []
const small = innerWidth < 600
function Preview() {
 const [selected,select] = useState("")
 return <section><Demo size="lg" onReact={(id,next)=>select(next?id:"")} reactions={['❤️','🔥','🙌'].map((emoji,i)=>({id:String(i),emoji,label:['Love','Fire','Celebrate'][i],reacted:selected===String(i),count:[18,9,5][i]+Number(selected===String(i))}))}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
