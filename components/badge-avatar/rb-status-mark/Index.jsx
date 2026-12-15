import { useState } from 'react'
import StatusMark from './StatusMark.jsx'

export default function Index() {
  const [step, setStep] = useState(0)
  return (
    <button className="cursor-pointer" onClick={() => setStep((step + 1) % 3)}>
      <StatusMark status={['running', 'done', 'failed'][step]} label="Build project" />
    </button>
  )
}
