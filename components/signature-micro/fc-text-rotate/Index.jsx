import React from "react"
import Demo from "./text-rotate.tsx"

export default function Index() {
  return (
    <div className="flex h-[72dvh] w-[88vw] cursor-pointer items-center justify-center text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo texts={["Shape","Color","Motion"]} staggerDuration={0.04} rotationInterval={1550} />
    </div>
  )
}
