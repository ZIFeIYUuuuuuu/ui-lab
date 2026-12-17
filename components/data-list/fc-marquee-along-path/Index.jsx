import React from "react"
import Demo from "./marquee-along-svg-path.tsx"

export default function Index() {
  return (
    <div className="relative flex h-[78dvh] w-[92vw] cursor-pointer items-center justify-center overflow-hidden rounded-xl text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo responsive draggable className="h-full w-full" viewBox="0 0 800 400" path="M -80 200 C 240 -160 560 560 880 200" repeat={2}>
        {["Studio", "Field", "Notes"].map(word => <span key={word} className="rounded-full bg-lime-300 px-6 py-3 text-3xl text-black">{word}</span>)}
      </Demo>
    </div>
  )
}
