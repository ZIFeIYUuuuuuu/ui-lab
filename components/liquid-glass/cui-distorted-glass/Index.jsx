import React from "react"
import * as C from "./distorted-glass.tsx"
import "./demo.css"
import photo from "./assets/1470770841072-f978cf4d019e.jpg"

export default function Demo() {
  return <div className="relative overflow-hidden rounded-3xl"><img src={photo} alt="Alpine lake" className="h-[78vh] w-[85vw] object-cover"/><C.DistortedGlass className="absolute bottom-0 block h-1/3 w-full"/></div>
}
