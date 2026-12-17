import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { CoolMode } from "./cool-mode.tsx"

function Demo() {
  return (
    <CoolMode><button className="cursor-pointer rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white">Press &amp; hold</button></CoolMode>
  )
}

mountReactDemo(Demo)
