import React from "react"
import Demo from "./text-cursor-proximity.tsx"

export default function Index() {
  const area = React.useRef(null)
  return (
    <div ref={area} className="flex h-[72dvh] w-[88vw] cursor-pointer items-center justify-center text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo containerRef={area} radius={155} styles={{fontVariationSettings:{from:'"wght" 160',to:'"wght" 980'}}}>Magnetic</Demo>
    </div>
  )
}
