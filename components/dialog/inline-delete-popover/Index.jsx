import React, {useState,useEffect,useRef} from "react";
import {motion,AnimatePresence,MotionConfig} from "motion/react";

const primary="inline-flex justify-center rounded-full bg-[#1a73e8] px-5 py-2 text-sm text-white disabled:opacity-50";
function cycleFocus(event) {
  if (event.key !== "Tab") return;
  const controls = event.currentTarget.querySelectorAll("button:enabled, input:enabled");
  const first = controls[0];
  const last = controls[controls.length - 1];
  const boundary = event.shiftKey ? first : last;
  if (document.activeElement === boundary) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

export default function Demo(){
  const [open,setOpen]=useState(false);
  const [result,setResult]=useState("");
  const trigger=useRef(null);

  function close(){setOpen(false);requestAnimationFrame(()=>trigger.current?.focus())}
  useEffect(()=>{if(!open)return;const key=e=>{if(e.key==="Escape")close()};window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key)},[open]);
  return <MotionConfig reducedMotion="user" transition={{type:"spring",stiffness:360,damping:34}}><main className="fixed inset-0 grid place-items-center overflow-hidden bg-[#f8f9fa] text-[#202124]">
    <motion.button inert={open} ref={trigger}  aria-label={result?"恢复草稿":"删除草稿"} className={primary} onClick={()=>{if(result){setResult("");return}setOpen(true)}}>{result?"恢复草稿":"删除草稿"}</motion.button>
    {result&&!open&&<p role="status" className="absolute top-[62%] max-w-full truncate px-4 text-sm">{result}</p>}
    <AnimatePresence>{open&&<motion.div className="absolute inset-0 grid place-items-center">
      <motion.div aria-hidden="true" onClick={close} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-transparent"/>
      <motion.section onKeyDown={cycleFocus} role="dialog" aria-modal="true" aria-label="删除草稿"   initial={{scale: .9,y: 6}} animate={{x:0,y:0,scale:1}} exit={{scale: .9,y: 6}} className="relative w-60 rounded-2xl grid gap-2 border border-[#dadce0] bg-white p-4">
        <h2>删除这份草稿？</h2><button className={primary} onClick={()=>{setResult("已删除");close()}}>确认删除</button>
        <button autoFocus className="justify-self-end rounded-full px-3 py-1 text-sm text-[#1765cc] hover:bg-[#e8f0fe]" onClick={close}>取消</button>
      </motion.section>
    </motion.div>}</AnimatePresence>
  </main></MotionConfig>
}
