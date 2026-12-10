import React, { useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { Archive, Undo2 } from "lucide-react";

const primary = "flex items-center gap-2 rounded-full bg-[#1a73e8] px-5 py-2.5 text-sm text-white disabled:opacity-60";
const bottom = "absolute bottom-2 flex items-center gap-4 rounded-full px-4 py-2.5 text-sm";
const rise = { initial: {opacity:0,y:7}, animate:{opacity:1,y:0}, exit:{opacity:0,y:5}, transition:{type:"spring",stiffness:380,damping:29} };

function Stage({children}) {
  return <MotionConfig reducedMotion="user"><div className="relative grid h-56 w-full place-items-center">{children}</div></MotionConfig>;
}

export default function BottomPillUndoToast() {
  const [archived, setArchived] = useState(false);
  return <Stage>
    <button className={primary} disabled={archived} onClick={() => setArchived(true)}><Archive size={16}/>{archived ? "已归档" : "归档邮件"}</button>
    <AnimatePresence>{archived && <motion.div {...rise} className={bottom + " bg-[#202124] text-white"}>
      <span role="status">邮件已归档</span><button className="flex items-center gap-1 text-[#d3e3fd]" onClick={() => setArchived(false)}><Undo2 size={14}/>撤销</button>
    </motion.div>}</AnimatePresence>
  </Stage>;
}
