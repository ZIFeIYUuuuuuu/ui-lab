import React from "react"
import Demo from "./underline-to-background.tsx"

export default function Index() {
  return (
    <div className="flex h-[72dvh] w-[88vw] cursor-pointer items-center justify-center text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo targetTextColor="#101624">Discover</Demo>
    </div>
  )
}
