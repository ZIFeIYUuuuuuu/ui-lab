import React, { useState } from "react";
import { motion, useSpring } from "motion/react";
import { Compass, Feather, Orbit, Telescope } from "lucide-react";

const spring = { type: "spring", stiffness: 400, damping: 29 };
const pop = { initial: { opacity: 0, scale: .9 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: .92 }, transition: spring };

const tools = [[Compass,"探索"],[Feather,"创作"],[Orbit,"联想"],[Telescope,"研究"]];
export default function MagneticTooltip() {
  const [active, show] = useState(null);
  const x = useSpring(0,spring), rotate = useSpring(0,spring);
  function reset(id) { x.set(0); rotate.set(0); show(id); }
  const visible = active !== null;
  React.useEffect(() => {
    if (!visible) return;
    function dismiss(event) {
      if (event.key !== "Escape") return;
      show(null);
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [visible]);
  return <div className="flex gap-3 rounded-full bg-[#f0f4f9] p-2">
    {tools.map(([Icon,name],i) => <div key={name} className="relative grid place-items-center">
      <button aria-label={name} onFocus={() => reset(i)} onBlur={() => reset(null)} onPointerEnter={() => reset(i)} onPointerLeave={() => reset(null)} onPointerMove={e => { const r=e.currentTarget.getBoundingClientRect(); const offset=e.clientX-r.left-r.width/2; x.set(offset*.5); rotate.set(offset*.32); }} className="grid size-12 place-items-center rounded-full bg-white text-[#041e49] shadow-[0_1px_2px_rgba(15,23,42,0.06)]"><Icon size={21}/></button>
      {active===i && <motion.span role="tooltip" {...pop} style={{x,rotate}} className="pointer-events-none absolute bottom-full mb-3 whitespace-nowrap rounded-xl bg-white px-4 py-2 text-sm shadow-[0_4px_14px_rgba(15,23,42,0.06)]">{name}</motion.span>}
    </div>)}
  </div>;
}
