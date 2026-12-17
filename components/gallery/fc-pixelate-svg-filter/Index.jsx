import React from "react"
import Demo from "./pixelate-svg-filter.tsx"

export default function Index() {
  return (
    <div className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo id="mosaic" size={12} />
      <img className="relative h-full w-full object-cover [filter:url(#mosaic)] hover:filter-none" src="./assets/1470770841072-f978cf4d019e.jpg" alt="湖畔木屋" />
    </div>
  )
}
