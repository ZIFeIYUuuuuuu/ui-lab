import { useState } from 'react'
import Noise from './Noise.jsx'

export default function Index() {
  const [active, setActive] = useState(false)
  return (
    <button className="relative h-dvh w-full cursor-pointer bg-linear-to-br from-indigo-950 via-violet-500 to-orange-300 text-5xl font-semibold tracking-tight" onClick={() => setActive(!active)}>
      {active ? 'Clean' : 'Grain'}
      {!active && <Noise opacity={0.48} dust={0.45} scratches={0.25} />}
    </button>
  )
}
