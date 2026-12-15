import { useState } from 'react'
import VoicePill from './VoicePill.jsx'

export default function Index() {
  const [thinking, setThinking] = useState(false)
  return thinking
    ? <button className="cursor-pointer rounded-full bg-zinc-800 px-5 py-2 text-sm" onClick={() => setThinking(false)}>Thinking…</button>
    : <VoicePill size={44} onStop={({ reason }) => {
        if (['tap', 'release', 'key'].includes(reason)) setThinking(true)
      }} />
}
