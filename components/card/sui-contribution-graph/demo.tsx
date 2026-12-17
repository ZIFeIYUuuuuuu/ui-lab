import React, { useState } from "react"
import { createRoot } from "react-dom/client"
import Demo from "./index"
import "./demo.css"
Object.assign(globalThis, { React })

const pics:string[] = []
const small = innerWidth < 600
function Preview() {
 const [active,toggle] = useState(false)
 return <section><Demo year={2026} data={[{"date": "2026-12-17", "count": 3, "level": 1}, {"date": "2026-12-15", "count": 10, "level": 4}, {"date": "2026-12-12", "count": 4, "level": 2}, {"date": "2026-12-11", "count": 6, "level": 2}, {"date": "2026-12-10", "count": 11, "level": 4}, {"date": "2026-12-09", "count": 10, "level": 4}, {"date": "2026-12-08", "count": 7, "level": 3}, {"date": "2026-12-07", "count": 11, "level": 4}]}/></section>
}
createRoot(document.querySelector("main")!).render(<Preview/>)
