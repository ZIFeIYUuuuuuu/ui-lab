import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import { RefreshCw, Check, CircleAlert } from "lucide-react";

const primary = "flex items-center gap-2 rounded-full bg-[#1a73e8] px-5 py-2.5 text-sm text-white disabled:opacity-60";
const bottom = "absolute bottom-2 flex items-center gap-4 rounded-full px-4 py-2.5 text-sm";
const surface = "border border-[#dadce0] bg-white text-[#202124]";
const rise = { initial: {opacity:0,y:7}, animate:{opacity:1,y:0}, exit:{opacity:0,y:5}, transition:{type:"spring",stiffness:380,damping:29} };

function Stage({children}) {
  return <MotionConfig reducedMotion="user"><div className="relative grid h-56 w-full place-items-center">{children}</div></MotionConfig>;
}

export default function AsyncPromiseToast() {
  const [status, setStatus] = useState("idle");
  const [fail, setFail] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function sync(retry = false) {
    setStatus("pending");
    timer.current = setTimeout(() => setStatus(fail && !retry ? "error" : "done"), 1050);
  }
  return <Stage><div className="grid justify-items-center gap-3">
    <button disabled={status === "pending"} className={primary} onClick={() => sync()}><RefreshCw size={16}/>同步文件</button>
    <label className="flex items-center gap-2 text-xs text-[#5f6368]"><input type="checkbox" checked={fail} onChange={e => setFail(e.target.checked)}/>模拟失败</label></div>
    {status !== "idle" && <motion.div layout {...rise} role="status" className={bottom + " " + surface}>
      {status === "pending" ? <RefreshCw className="animate-spin" size={16}/> : status === "done" ? <Check size={16}/> : <CircleAlert size={16}/>}
      { {pending:"同步中…", done:"同步完成", error:"同步失败"}[status] }
      {status === "error" && <button className="text-[#1a73e8]" onClick={() => sync(true)}>重试</button>}
    </motion.div>}
  </Stage>;
}
