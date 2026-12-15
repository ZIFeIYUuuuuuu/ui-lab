import { useState } from 'react'
import SwipeToast from './SwipeToast.jsx'

export default function Index() {
  const [step, setStep] = useState(0)
  if (step) return <button className="cursor-pointer rounded-lg bg-zinc-800 px-4 py-2" onClick={() => setStep(0)}>Show toast</button>
  return <SwipeToast inline duration={0} closeButton onClose={() => setStep(1)} />
}
