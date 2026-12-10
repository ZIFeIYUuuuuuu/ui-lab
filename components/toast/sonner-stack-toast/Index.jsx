import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, CircleCheck } from "lucide-react";

const spring = { type: "spring", stiffness: 400, damping: 29 };
const pill = "flex cursor-pointer items-center gap-3 rounded-full border border-transparent bg-[#d3e3fd] px-5 py-2.5 font-medium text-[#041e49] shadow-[0_1px_2px_rgba(15,23,42,0.06)] hover:bg-[#c2d7fa]";

export default function StackToast() {
  const [items, setItems] = useState([]);
  const [expanded, expand] = useState(false);
  const next = React.useRef(1);
  function add() { const id = next.current++; setItems(list => [id,...list]); }
  return <div className="flex flex-col items-center gap-4">
    <button className={pill} onClick={add}><Bell size={16}/>触发提示</button>
    <div className="relative h-40 w-64" onMouseEnter={() => expand(true)} onMouseLeave={() => expand(false)} onFocus={() => expand(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) expand(false); }}>
      <AnimatePresence>{items.slice(0,3).map((id,i) => <motion.div key={id} initial={{opacity:0,y:-8}} animate={{opacity:1,y:i*(expanded?55:9),scale:expanded?1:1-i*.055}} exit={{x:38,opacity:0}} transition={spring} style={{zIndex:3-i}} className="absolute inset-x-0 flex h-12 items-center gap-2 rounded-2xl border border-[#dadce0] bg-white px-4 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.06)]"><CircleCheck size={17} color="#0b57d0"/>已添加记录 {id}<button className="ml-auto text-[#041e49]" onClick={() => setItems(list => list.filter(item => item !== id))}>撤销</button></motion.div>)}</AnimatePresence>
    </div>
  </div>;
}
