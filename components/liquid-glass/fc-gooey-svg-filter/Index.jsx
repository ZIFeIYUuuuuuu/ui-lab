import React from "react"
import Demo from "./gooey-svg-filter.tsx"

export default function Index() {
  return (
    <div className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo id="merge" />
      <div className="group flex gap-[5vw] py-10" style={{ filter: "url(#merge)" }}>
        <div className="size-[17vw] rounded-full bg-lime-300 transition-transform duration-700 group-hover:translate-x-[6vw]" />
        <div className="size-[17vw] rounded-full bg-lime-300 transition-transform duration-700 group-hover:-translate-x-[6vw]" />
      </div>
    </div>
  )
}
