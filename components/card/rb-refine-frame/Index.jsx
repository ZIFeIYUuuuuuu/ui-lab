import { useState } from 'react'
import RefineFrame from './RefineFrame.jsx'

export default function Index() {
  const [step, setStep] = useState(0)
  return (
    <button className="w-80 max-w-full cursor-pointer" onClick={() => setStep((step + 1) % 3)}>
      <RefineFrame status={['generating', 'refining', 'complete'][step]} hideAfter={0}>
        <img src="/grace-hopper.jpg" alt="Grace Hopper" />
      </RefineFrame>
    </button>
  )
}
