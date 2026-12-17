import React from "react"
import * as C from "./lightboard.tsx"
import "./demo.css"

export default function Demo() {
  return <div className="w-[86vw]"><C.LightBoard text="CULT UI" lightSize={9} gap={3}/></div>
}
