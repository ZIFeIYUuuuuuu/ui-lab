import React from "react"
import { mountReactDemo } from "../../_shared/mount-react.jsx"
import { ConfettiButton } from "./confetti.tsx"

function Demo() {
  return (
    <ConfettiButton className="bg-black text-white">Celebrate 🎉</ConfettiButton>
  )
}

mountReactDemo(Demo)
