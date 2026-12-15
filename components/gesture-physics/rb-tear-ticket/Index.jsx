import { useState, useRef } from 'react'
import TearTicket from './TearTicket.jsx'

export default function Index() {
  const [used, setUsed] = useState(false)
  const start = useRef(null)
  return <div className="grid w-full max-w-[420px] justify-items-center gap-3">
    <div className="w-full" onPointerDown={e => { start.current = [e.clientX, e.clientY] }}
      onClick={e => {
        if (!used && start.current && e.target.closest('[role="button"]') &&
          Math.hypot(e.clientX - start.current[0], e.clientY - start.current[1]) < 4) {
          e.target.closest('[role="button"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
        }
      }}>
      <TearTicket width={420} height={174} stubSize={116} torn={used} onTear={() => setUsed(true)}
        stub={<div className="grid h-full place-items-center text-sm">Tear here ↗</div>}>
        <div className="flex h-full flex-col justify-between p-6">
          <span className="font-mono text-xs tracking-widest">ADMIT ONE</span>
          <strong className="text-3xl">React Bits</strong>
          <span className="text-xs">Motion workshop · Seat A12</span>
        </div>
      </TearTicket>
    </div>
    <button disabled={!used} onClick={() => setUsed(false)}
      className="cursor-pointer text-sm disabled:opacity-40">Reset</button>
  </div>
}
