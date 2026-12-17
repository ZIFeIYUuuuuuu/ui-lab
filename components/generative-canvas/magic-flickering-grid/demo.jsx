import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { FlickeringGrid } from "./flickering-grid.tsx"

function Demo() {
  return (
    <div className="h-[80vh] w-full overflow-hidden rounded-xl"><FlickeringGrid color="#4f46e5" maxOpacity={0.65} /></div>
  )
}

mountReactDemo(Demo)
