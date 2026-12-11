import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

const bottom = "absolute bottom-2 flex items-center gap-4 rounded-full px-4 py-2.5 text-sm";
const surface = "border border-[#dadce0] bg-white text-[#202124]";
const rise = { initial: {opacity:0,y:7}, animate:{opacity:1,y:0}, exit:{opacity:0,y:5}, transition:{type:"spring",stiffness:380,damping:29} };

function Stage({children}) {
  return <MotionConfig reducedMotion="user"><div className="relative grid h-56 w-full place-items-center">{children}</div></MotionConfig>;
}

export default function DirectionalArrowTooltip() {
  const [hover, setHover] = useState(null);
  const [focus, setFocus] = useState(null);
  const visible = (hover ?? focus) !== null;
  React.useEffect(() => {
    if (!visible) return;
    function dismiss(event) {
      if (event.key !== "Escape") return;
      setHover(null);
      setFocus(null);
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [visible]);
  return <Stage><div className={surface+" flex items-center gap-1 rounded-2xl p-1.5"}>
    {[["上", ArrowUp,"bottom-full mb-3 left-1/2 -translate-x-1/2","top-full left-1/2 -translate-x-1/2 -translate-y-1/2 border-r border-b"],["下", ArrowDown,"top-full mt-3 left-1/2 -translate-x-1/2","bottom-full left-1/2 -translate-x-1/2 translate-y-1/2 border-l border-t"],["左", ArrowLeft,"right-full mr-3 top-1/2 -translate-y-1/2","left-full top-1/2 -translate-x-1/2 -translate-y-1/2 border-t border-r"],["右", ArrowRight,"left-full ml-3 top-1/2 -translate-y-1/2","right-full top-1/2 translate-x-1/2 -translate-y-1/2 border-l border-b"]].map(([label, Icon, detail, arrow]) => <div key={label} className="relative">
      <button aria-label={label} aria-describedby={(hover ?? focus) === label ? "tip-"+label : undefined} onPointerEnter={() => setHover(label)} onPointerLeave={() => setHover(null)} onFocus={() => setFocus(label)} onBlur={() => setFocus(null)} className="grid size-10 place-items-center rounded-xl hover:bg-[#e8f0fe] focus-visible:bg-[#e8f0fe]"><Icon size={18}/></button>
      {(hover ?? focus) === label && <motion.span id={"tip-"+label} role="tooltip" {...rise} className={surface+" pointer-events-none absolute z-10 flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-xs "+detail}>
        向{label}<i className={"absolute size-2 rotate-45 border-[#dadce0] bg-white "+arrow}/>
      </motion.span>}</div>)}
  </div></Stage>;
}
