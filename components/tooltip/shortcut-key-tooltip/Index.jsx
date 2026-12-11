import React, { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { Search, Save, Undo2 } from "lucide-react";

const surface = "border border-[#dadce0] bg-white text-[#202124]";
const rise = { initial: {opacity:0,y:7}, animate:{opacity:1,y:0}, exit:{opacity:0,y:5}, transition:{type:"spring",stiffness:380,damping:29} };

function Stage({children}) {
  return <MotionConfig reducedMotion="user"><div className="relative grid h-56 w-full place-items-center">{children}</div></MotionConfig>;
}

export default function ShortcutKeyTooltip() {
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
    {[["搜索",Search,"⌘K"],["保存",Save,"⌘S"],["撤销",Undo2,"⌘Z"]].map(([label, Icon, detail, arrow]) => <div key={label} className="relative">
      <button aria-label={label} aria-describedby={(hover ?? focus) === label ? "tip-"+label : undefined} onPointerEnter={() => setHover(label)} onPointerLeave={() => setHover(null)} onFocus={() => setFocus(label)} onBlur={() => setFocus(null)} className="grid size-10 place-items-center rounded-xl hover:bg-[#e8f0fe] focus-visible:bg-[#e8f0fe]"><Icon size={18}/></button>
      {(hover ?? focus) === label && <motion.span id={"tip-"+label} role="tooltip" {...rise} className={surface+" pointer-events-none absolute z-10 flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-xs "+"top-full mt-3 left-1/2 -translate-x-1/2"}>
        {label}<kbd className="rounded border border-[#dadce0] bg-[#f8f9fa] px-1">{detail}</kbd>
      </motion.span>}</div>)}
  </div></Stage>;
}
