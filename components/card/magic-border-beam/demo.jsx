import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { BorderBeam } from "./border-beam.tsx"

function Demo() {
  return (
    <div className="relative grid h-44 w-80 place-items-center overflow-hidden rounded-2xl border border-neutral-200 bg-white text-2xl font-semibold">Border Beam<BorderBeam size={130} duration={4} /></div>
  )
}

mountReactDemo(Demo)
