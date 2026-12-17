import React from "react"
import Demo from "./variable-font-cursor-proximity.tsx"

export default function Index() {
  const container = React.useRef(null)
  return (
    <div ref={container} className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo containerRef={container} radius={150} fromFontVariationSettings={'"wght" 150'} toFontVariationSettings={'"wght" 960'}>Magnet</Demo>
    </div>
  )
}
