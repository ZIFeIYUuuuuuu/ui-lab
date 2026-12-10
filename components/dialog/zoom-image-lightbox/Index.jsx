import React, {useState,useEffect,useRef} from "react";
import {motion,AnimatePresence,MotionConfig} from "motion/react";
function Art(){return <svg viewBox="0 0 240 96" aria-hidden="true" className="block w-full rounded-xl"><rect width="240" height="96" fill="#e8f0fe"/><circle cx="167" cy="26" r="16" fill="#1a73e8"/><path d="M0 96 80 20 158 96Z" fill="#d3e3fd"/><path d="m80 96 72-59 88 59" fill="#85aff2"/></svg>}
const primary="inline-flex justify-center rounded-full bg-[#1a73e8] px-5 py-2 text-sm text-white disabled:opacity-50";
export default function Demo(){
  const [open,setOpen]=useState(false);
  const [result,setResult]=useState("");
  const trigger=useRef(null);

  function close(){setOpen(false);requestAnimationFrame(()=>trigger.current?.focus())}
  useEffect(()=>{if(!open)return;const key=e=>{if(e.key==="Escape")close()};window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key)},[open]);
  return <MotionConfig reducedMotion="user" transition={{type:"spring",stiffness:360,damping:34}}><main className="fixed inset-0 grid place-items-center overflow-hidden bg-[#f8f9fa] text-[#202124]">
    {(!open || false) && <motion.button ref={trigger} layoutId="surface" aria-label={"放大图片"} className={"w-40 rounded-2xl border border-[#dadce0] bg-white p-1.5"} onClick={()=>{setOpen(true)}}><Art/></motion.button>}
    {result&&!open&&<p role="status" className="absolute top-[62%] max-w-full truncate px-4 text-sm">{result}</p>}
    <AnimatePresence>{open&&<motion.div className="absolute inset-0 grid place-items-center">
      <motion.div aria-hidden="true" onClick={close} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-black/15"/>
      <motion.section role="dialog" aria-modal="true" aria-label="图片预览" layoutId="surface"   className="absolute w-[min(74vw,550px,125vh)] rounded-2xl grid gap-2 border border-[#dadce0] bg-white p-2">
        <Art/>
        <button autoFocus className="justify-self-end rounded-full px-3 py-1 text-sm text-[#1765cc] hover:bg-[#e8f0fe]" onClick={close}>关闭</button>
      </motion.section>
    </motion.div>}</AnimatePresence>
  </main></MotionConfig>
}
