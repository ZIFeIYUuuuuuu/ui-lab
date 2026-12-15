import React from "react"
import Demo from "./text-along-path.tsx"

export default function Index() {
  return (
    <div className="flex h-[72dvh] w-[88vw] cursor-pointer items-center justify-center text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo path="M 8 102 C 140 -58 260 262 392 102" viewBox="0 0 400 200" text="FLOW · FLOW · FLOW · FLOW · " textClassName="text-[30px]" duration={10} />
    </div>
  )
}
