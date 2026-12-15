import { useState } from 'react'
import AnimatedContent from './AnimatedContent.jsx'

export default function Index() {
  const [replay, setReplay] = useState(0)
  return (
    <button className="cursor-pointer text-center" onClick={() => setReplay(count => count + 1)}>
      <AnimatedContent key={replay} distance={54} blur={10} duration={1}>
        <strong className="block text-[clamp(36px,9vw,80px)] tracking-tighter">Hello, motion.</strong>
      </AnimatedContent>
      <span className="mt-4 block text-sm text-violet-300">↻ 重播</span>
    </button>
  )
}
