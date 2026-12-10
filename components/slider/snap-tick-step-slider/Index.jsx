import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const minimum = 0;
const maximum = 4;
const speeds = ["0.5x", "1x", "1.5x", "2x", "3x"];

export default function SnapTickStepSlider() {
  const track = useRef(null);
  const active = useRef(null);
  const reduced = useReducedMotion();
  const [values, setValues] = useState([1]);

  function update(index, next) {
    setValues(current => {
      const lower = index === 1 ? current[0] + 1 : minimum;
      const upper = index === 0 && current.length === 2 ? current[1] - 1 : maximum;
      return current.map((value, n) => n === index ? Math.max(lower, Math.min(upper, next)) : value);
    });
  }

  function position(event) {
    const box = track.current.getBoundingClientRect();
    return Math.round(minimum + (maximum - minimum) * (event.clientX - box.left) / box.width);
  }

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const next = position(event);
    const handle = event.target.closest("[data-index]");
    const index = handle ? Number(handle.dataset.index) : 0;
    active.current = index;
    track.current.querySelectorAll('[role="slider"]')[index].focus();
    track.current.setPointerCapture(event.pointerId);
    update(index, next);
  }

  function move(event) {
    if (!event.isPrimary || active.current === null) return;
    update(active.current, position(event));
  }

  function end() {
    active.current = null;
  }

  function key(event, index) {
    const delta = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[event.key];
    if (!delta) return;
    event.preventDefault();
    update(index, values[index] + delta);
  }

  const percent = values.map(value => (value - minimum) * 100 / (maximum - minimum));
  return <section className="w-80 max-w-full rounded-3xl border border-[#dadce0] bg-white px-7 py-5 text-[#202124]">
    <header className="mb-5 flex items-baseline justify-between"><span>播放速度</span><output className="tabular-nums text-[#041e49]">{speeds[values[0]]}</output></header>
    <div ref={track} className="relative touch-none select-none rounded-full bg-[#e8f0fe] my-4 h-2 w-full" onPointerDown={start} onPointerMove={move} onLostPointerCapture={end}>
      <motion.div className="pointer-events-none absolute rounded-[inherit] bg-[#1a73e8]" animate={{left: 0, width: percent[0] + "%", height: "100%"}} transition={{duration: reduced ? 0 : 0}} />
      {speeds.map((speed, index) => <button key={speed} aria-label={speed} onClick={() => update(0, index)} className="absolute top-4 -translate-x-1/2 text-xs" style={{left: index * 25 + "%"}}>{speed}</button>)}
      {values.map((value, index) => <motion.div key={index} data-index={index} role="slider" tabIndex={0}
        aria-label={"播放速度"} aria-valuemin={index === 1 ? values[0] + 1 : minimum}
        aria-valuemax={index === 0 && values.length === 2 ? values[1] - 1 : maximum} aria-valuenow={value}
        aria-valuetext={speeds[value]} onKeyDown={event => key(event, index)} className="absolute z-10 grid cursor-grab place-content-center border border-[#dadce0] bg-white focus-visible:outline-[#1a73e8] size-5 rounded-full"
        style={{translate: "-50% -50%"}} animate={{left: percent[index] + "%", top: "50%"}} transition={reduced ? {duration: 0} : {type: "spring", stiffness: 500, damping: 32}}>
      </motion.div>)}
    </div>
    <div className="h-5" />
  </section>;
}
