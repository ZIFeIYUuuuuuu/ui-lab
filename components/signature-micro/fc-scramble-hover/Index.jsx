import React from "react"
import Demo from "./scramble-hover.tsx"

export default function Index() {
  return (
    <div className="flex h-[72dvh] w-[88vw] cursor-pointer items-center justify-center text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight font-mono">
      <Demo text="DECODE" />
    </div>
  )
}
