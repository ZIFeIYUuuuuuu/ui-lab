import React from "react"
import Demo from "./scramble-in.tsx"

export default function Index() {
  const [run, setRun] = React.useState(0)
  return (
    <button type="button" aria-label="重播" key={run} onClick={() => setRun(run + 1)} className="flex h-[72dvh] w-[88vw] cursor-pointer items-center justify-center text-[min(14vw,22dvh)] font-bold leading-tight tracking-tight font-mono">
      <Demo text="SIGNAL" scrambledClassName="text-cyan-300" scrambleSpeed={100} />
    </button>
  )
}
