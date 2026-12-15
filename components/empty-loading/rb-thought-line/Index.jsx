import { useState } from 'react'
import ThoughtLine from './ThoughtLine.jsx'

const steps = ['Read the prompt', 'Compare options', 'Outline the answer']

export default function Index() {
  const [working, setWorking] = useState(true)
  return <div className="grid justify-items-start gap-5">
    <ThoughtLine steps={steps} working={working} doneLabel="Thought for" />
    <button className="cursor-pointer rounded-full border border-white/20 px-4 py-1 text-xs"
      onClick={() => setWorking(!working)}>{working ? 'Finish' : 'Restart'}</button>
  </div>
}
