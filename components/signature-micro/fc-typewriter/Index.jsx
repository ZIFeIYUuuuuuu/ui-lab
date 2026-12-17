import React from "react"
import Demo from "./typewriter.tsx"

export default function Index() {
  return (
    <div className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo text={["Imagine", "Create", "Repeat"]} speed={95} waitTime={1000} loop />
    </div>
  )
}
