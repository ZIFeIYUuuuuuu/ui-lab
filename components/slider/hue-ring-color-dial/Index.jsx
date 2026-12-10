import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const minimum = 0;
const maximum = 359;

export default function HueRingColorDial() {
  const track = useRef(null);
  const active = useRef(null);
  const reduced = useReducedMotion();
  const [values, setValues] = useState([210]);

  function update(index, next) {
    setValues(current => {
      const lower = index === 1 ? current[0] + 1 : minimum;
      const upper = index === 0 && current.length === 2 ? current[1] - 1 : maximum;
      return current.map((value, n) => n === index ? Math.max(lower, Math.min(upper, next)) : value);
    });
  }

  function position(event) {
    const box = track.current.getBoundingClientRect();
    return Math.round((Math.atan2(event.clientX - box.left - box.width / 2, box.top + box.height / 2 - event.clientY) * 180 / Math.PI + 360) % 360) % 360;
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
  const channel = offset => {
    const phase = (offset + values[0] / 30) % 12;
    return Math.round(255 * (0.78 - 0.66 * 0.22 * Math.max(-1, Math.min(phase - 3, 9 - phase, 1)))).toString(16).padStart(2, "0");
  };
  const hex = "#" + [0, 8, 4].map(channel).join("").toUpperCase();
  return <section className="w-80 max-w-full rounded-3xl border border-[#dadce0] bg-white px-7 py-5 text-[#202124]">
    <header className="mb-5 flex items-baseline justify-between"><span>色相</span><output className="tabular-nums text-[#041e49]">{values[0] + "°"}</output></header>
    <div ref={track} className="relative touch-none select-none rounded-full bg-[#e8f0fe] mx-auto size-32" style={{background: "conic-gradient(#ecacac,#ebebac,#acebac,#acebeb,#acaceb,#ebaceb,#ecacac)"}} onPointerDown={start} onPointerMove={move} onLostPointerCapture={end}>
      <div className="absolute inset-4 grid place-content-center rounded-full border-4 border-white text-sm tabular-nums" style={{background: hex}}>{hex}</div>
      {values.map((value, index) => <motion.div key={index} data-index={index} role="slider" tabIndex={0}
        aria-label={"色相"} aria-valuemin={index === 1 ? values[0] + 1 : minimum}
        aria-valuemax={index === 0 && values.length === 2 ? values[1] - 1 : maximum} aria-valuenow={value}
        onKeyDown={event => key(event, index)} className="absolute z-10 grid cursor-grab place-content-center border border-[#dadce0] bg-white focus-visible:outline-[#1a73e8] size-5 rounded-full"
        style={{translate: "-50% -50%"}} animate={{left: 50 + 44 * Math.sin(value * Math.PI / 180) + "%", top: 50 - 44 * Math.cos(value * Math.PI / 180) + "%"}} transition={{duration: 0}}>
      </motion.div>)}
    </div>

  </section>;
}
