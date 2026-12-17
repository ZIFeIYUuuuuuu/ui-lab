import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'

const options = ['🍅 Tomato', '🥬 Lettuce', '🧀 Cheese']
function Ingredients() {
  const [current, select] = useState(0)
  const reduced = useReducedMotion()
  return <div id="demo">
    <nav><ul>{options.map((label, index) =>
      <motion.li key={label} animate={{ backgroundColor: index === current ? '#eee' : '#eee0' }}>
        <button aria-pressed={index === current} onClick={() => select(index)}>{label}</button>
        {index === current && <motion.div id="underline" layoutId={reduced ? undefined : 'line'} />}
      </motion.li>
    )}</ul></nav>
    <main><AnimatePresence initial={false} mode="wait">
      <motion.div key={current} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }} transition={{ duration: reduced ? 0 : 0.2 }}>
        {options[current].split(' ')[0]}
      </motion.div>
    </AnimatePresence></main>
  </div>
}
createRoot(document.querySelector('#root')).render(<Ingredients />)
