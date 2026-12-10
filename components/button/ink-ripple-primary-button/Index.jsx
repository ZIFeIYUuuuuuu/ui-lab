import React, { useRef, useState } from "react";
import { motion } from "motion/react";

export default function InkRipplePrimaryButton() {
  const [waves, setWaves] = useState([]);
  const nextId = useRef(0);
  function ripple(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? event.clientX - box.left : box.width / 2;
    const y = event.detail ? event.clientY - box.top : box.height / 2;
    const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    const wave = { id: nextId.current++, x, y, radius };
    setWaves(items => [...items, wave]);
  }
  return <button className="h-14 rounded-full bg-[#1a73e8] px-8 font-medium text-white hover:bg-[#1765cc] cursor-pointer relative overflow-hidden" onClick={ripple}>
    {waves.map(({ id, x, y, radius }) => <motion.span key={id} aria-hidden="true"
      className="pointer-events-none absolute rounded-full bg-white"
      style={{ left: x-radius, top: y-radius, width: radius*2, height: radius*2 }}
      initial={{ scale: 0, opacity: 0.55 }} animate={{ scale: 1, opacity: 0 }}
      transition={{ type: "spring", stiffness: 65, damping: 16 }}
      onAnimationComplete={() => setWaves(items => items.filter(w => w.id !== id))}/>)}
    <span className="relative">触发波纹　◎</span>
  </button>;
}
