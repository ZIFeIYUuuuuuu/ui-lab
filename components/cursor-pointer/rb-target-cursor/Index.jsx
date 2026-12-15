import { useState } from 'react'
import TargetCursor from './TargetCursor.jsx'

export default function Index() {
  const [active, setActive] = useState(false)
  return (
    <div className="relative grid h-dvh w-full place-items-center overflow-hidden bg-[#101018]">
      <TargetCursor />
      <button className="cursor-target cursor-pointer rounded-full border border-white/40 px-8 py-4 text-lg font-medium" data-cursor-label="Select" onClick={() => setActive(!active)}>
        {active ? 'Selected' : 'Hover me'}
      </button>
    </div>
  )
}
