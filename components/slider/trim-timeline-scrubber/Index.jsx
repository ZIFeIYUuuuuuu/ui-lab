import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const minimum = 0;
const maximum = 20;

export default function TrimTimelineScrubber() {
  const track = useRef(null);
  const active = useRef(null);
  const reduced = useReducedMotion();
  const [values, setValues] = useState([2, 18]);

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
    const index = handle ? Number(handle.dataset.index) : (Math.abs(next - values[0]) <= Math.abs(next - values[1]) ? 0 : 1);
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
    <header className="mb-5 flex items-baseline justify-between"><span>裁剪片段</span><output className="tabular-nums text-[#041e49]">{(values[1] - values[0]) + " 秒"}</output></header>
    <div ref={track} className="relative touch-none select-none rounded-full bg-[#e8f0fe] my-5 h-10 w-full" onPointerDown={start} onPointerMove={move} onLostPointerCapture={end}>
      <motion.div className="pointer-events-none absolute rounded-[inherit] bg-[#d3e3fd]" animate={{left: percent[0] + "%", width: percent[1] - percent[0] + "%", height: "100%"}} transition={{duration: reduced ? 0 : 0}} />
      <div className="pointer-events-none absolute inset-x-2 inset-y-3" style={{background:"repeating-linear-gradient(90deg, #7893b6 0 2px, transparent 2px 6px)"}} />
      {values.map((value, index) => <motion.div key={index} data-index={index} role="slider" tabIndex={0}
        aria-label={index === 0 ? "下限" : "上限"} aria-valuemin={index === 1 ? values[0] + 1 : minimum}
        aria-valuemax={index === 0 && values.length === 2 ? values[1] - 1 : maximum} aria-valuenow={value}
        onKeyDown={event => key(event, index)} className="absolute z-10 grid cursor-grab place-content-center border border-[#dadce0] bg-white focus-visible:outline-[#1a73e8] h-10 w-3 rounded-md"
        style={{translate: "-50% -50%"}} animate={{left: percent[index] + "%", top: "50%"}} transition={{duration: 0}}>
      </motion.div>)}
    </div>
    <div className="flex justify-between text-xs tabular-nums">{values.map((v,i) => <span key={i}>00:{String(v).padStart(2,"0")}</span>)}</div>
  </section>;
}
