import React from "react"
import Demo from "./random-letter-swap-pingpong-anim.tsx"

export default function Index() {
  return (
    <div className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo label="Shuffle" />
    </div>
  )
}
