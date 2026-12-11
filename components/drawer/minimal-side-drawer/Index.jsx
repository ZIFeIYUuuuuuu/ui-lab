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
  const [flags,setFlags]=useState([true,false]);
  function close(){setOpen(false);requestAnimationFrame(()=>trigger.current?.focus())}
  useEffect(()=>{if(!open)return;const key=e=>{if(e.key==="Escape")close()};window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key)},[open]);
  return <MotionConfig reducedMotion="user" transition={{type:"spring",stiffness:360,damping:34}}><main className="fixed inset-0 grid place-items-center overflow-hidden bg-[#f8f9fa] text-[#202124]">
    <motion.button inert={open} ref={trigger}  aria-label={"偏好设置"} className={primary} onClick={()=>{setOpen(true)}}>偏好设置</motion.button>
    {result&&!open&&<p role="status" className="absolute top-[62%] max-w-full truncate px-4 text-sm">{result}</p>}
    <AnimatePresence>{open&&<motion.div className="absolute inset-0 grid place-items-center">
      <motion.div aria-hidden="true" onClick={close} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-black/15"/>
      <motion.section onKeyDown={cycleFocus} role="dialog" aria-modal="true" aria-label="偏好设置"   initial={{x: "100%"}} animate={{x:0,y:0,scale:1}} exit={{x: "100%"}} className="absolute right-0 inset-y-0 w-64 rounded-l-3xl grid gap-2 border border-[#dadce0] bg-white p-4">
        <h2>偏好设置</h2>{["桌面通知","紧凑布局"].map((label,i)=><label key={label} className="flex items-center justify-between py-2 text-sm">{label}<input type="checkbox" role="switch" checked={flags[i]} onChange={()=>setFlags(flags.map((v,j)=>j===i?!v:v))}/></label>)}
        <button autoFocus className="justify-self-end rounded-full px-3 py-1 text-sm text-[#1765cc] hover:bg-[#e8f0fe]" onClick={close}>关闭</button>
      </motion.section>
    </motion.div>}</AnimatePresence>
  </main></MotionConfig>
}
