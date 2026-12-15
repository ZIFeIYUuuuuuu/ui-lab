import { useState } from 'react'
import CallChip from './CallChip.jsx'

export default function Index() {
  const [status, setStatus] = useState('error')

  async function retry() {
    setStatus('running')
    try {
      const response = await fetch('./component.json')
      const metadata = await response.json()
      setStatus(metadata.name === 'CallChip' ? 'done' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return <CallChip icon="file" name="read" argument="component.json" status={status} onRetry={retry} />
}
