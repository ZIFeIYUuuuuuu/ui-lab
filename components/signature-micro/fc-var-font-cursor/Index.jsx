import React from "react"
import Demo from "./variable-font-and-cursor.tsx"

export default function Index() {
  const container = React.useRef(null)
  return (
    <div ref={container} className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo containerRef={container} fontVariationMapping={{ x: { name: "wght", min: 100, max: 960 }, y: { name: "wdth", min: 40, max: 140 } }}>Flex</Demo>
    </div>
  )
}
