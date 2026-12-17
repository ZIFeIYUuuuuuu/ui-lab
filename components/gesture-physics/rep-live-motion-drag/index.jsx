import React, { useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, useReducedMotion, useMotionValue } from 'motion/react'

function DragArea() {
  const bounds = useRef(null)
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  function move(event) {
    const offsets = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }
    const delta = offsets[event.key]
    if (!delta) return
    event.preventDefault()
    const max = bounds.current.clientWidth - event.currentTarget.clientWidth
    ;[x, y].forEach((axis, i) => axis.set(Math.max(0, Math.min(max, axis.get() + delta[i] * 10))))
  }
  return <div id="demo" ref={bounds}>
    <motion.div drag dragConstraints={bounds} dragElastic={reduced ? 0 : 0.2}
      dragMomentum={!reduced} style={{ x, y }} tabIndex={0} onKeyDown={move}
      role="group" aria-label="Drag or use arrow keys to move" />
  </div>
}
createRoot(document.querySelector('#root')).render(<DragArea />)
