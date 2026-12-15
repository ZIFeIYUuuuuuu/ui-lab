import React from "react"
import Demo from "./text-highlighter.tsx"

export default function Index() {
  return (
    <div className="flex h-[72dvh] w-[88vw] cursor-pointer items-center justify-center text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo triggerType="hover" highlightColor="#6640de">Highlight</Demo>
    </div>
  )
}
