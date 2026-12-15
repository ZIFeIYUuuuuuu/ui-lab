import { useState } from 'react'
import LatticeLoader from './LatticeLoader.jsx'

const patterns = ['orbit', 'dots', 'ripple', 'spiral', 'snake']

export default function Index() {
  const [pattern, setPattern] = useState('orbit')
  return <div className="grid justify-items-center gap-8">
    <LatticeLoader pattern={pattern} />
    <div className="rounded-full bg-white/5 p-1">
      {patterns.map(name => <button key={name} aria-pressed={pattern === name}
        className="cursor-pointer rounded-full px-3 py-1 text-xs capitalize text-white/70 aria-pressed:bg-white aria-pressed:text-black"
        onClick={() => setPattern(name)}>{name}</button>)}
    </div>
  </div>
}
