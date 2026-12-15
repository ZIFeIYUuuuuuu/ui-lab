import React from "react"
import Demo from "./vertical-cut-reveal.tsx"

export default function Index() {
  const [run, setRun] = React.useState(0)
  return (
    <button type="button" aria-label="重播" key={run} onClick={() => setRun(run + 1)} className="flex h-[72dvh] w-[88vw] cursor-pointer items-center justify-center text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight">
      <Demo splitBy="characters" staggerDuration={0.08}>Reveal</Demo>
    </button>
  )
}
