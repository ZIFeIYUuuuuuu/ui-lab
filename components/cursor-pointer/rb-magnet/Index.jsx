import { useState } from 'react'
import Magnet from './Magnet.jsx'

export default function Index() {
  const [active, setActive] = useState(false)
  return (
    <Magnet padding={96} maxOffset={56}>
      <button className="cursor-pointer rounded-full border border-white/40 px-8 py-4 text-lg font-medium bg-violet-300 text-zinc-950" onClick={() => setActive(!active)}>
        {active ? 'Attached' : 'Magnet'}
      </button>
    </Magnet>
  )
}
