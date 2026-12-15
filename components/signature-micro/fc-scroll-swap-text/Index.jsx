import React from "react"
import Demo from "./scroll-and-swap-text.tsx"

export default function Index() {
  const area = React.useRef(null)
  return (
    <div className="w-[88vw]">
      <div ref={area} className="relative h-[66dvh] overflow-y-auto [scrollbar-width:none]">
        <div className="grid h-[140%] place-items-center text-[14vw] font-bold leading-tight tracking-tight">
          <Demo containerRef={area} offset={["center 0.7", "center 0.3"]}>Scroll</Demo>
        </div>
      </div>
      <p className="text-center text-sm text-cyan-300">↕ 滚动换字</p>
    </div>
  )
}
