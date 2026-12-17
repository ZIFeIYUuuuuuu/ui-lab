import React from "react"
import * as C from "./fluted-glass.tsx"
import "./demo.css"
import photo from "./assets/1490750967868-88aa4486c946.jpg"

export default function Demo() {
  return <C.FlutedGlass image={photo} width="86vw" height="78vh" className="overflow-hidden rounded-3xl"/>
}
