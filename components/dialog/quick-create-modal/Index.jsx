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
  const [name,setName]=useState("");
  function close(){setOpen(false);requestAnimationFrame(()=>trigger.current?.focus())}
  useEffect(()=>{if(!open)return;const key=e=>{if(e.key==="Escape")close()};window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key)},[open]);
  return <MotionConfig reducedMotion="user" transition={{type:"spring",stiffness:360,damping:34}}><main className="fixed inset-0 grid place-items-center overflow-hidden bg-[#f8f9fa] text-[#202124]">
    <motion.button inert={open} ref={trigger}  aria-label={"新建项目"} className={primary} onClick={()=>{setName("");setOpen(true)}}>新建项目</motion.button>
    {result&&!open&&<p role="status" className="absolute top-[62%] max-w-full truncate px-4 text-sm">{result}</p>}
    <AnimatePresence>{open&&<motion.div className="absolute inset-0 grid place-items-center">
      <motion.div aria-hidden="true" onClick={close} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-black/15"/>
      <motion.section onKeyDown={cycleFocus} role="dialog" aria-modal="true" aria-label="新建项目"   initial={{scale: .9}} animate={{x:0,y:0,scale:1}} exit={{scale: .9}} className="absolute w-72 rounded-3xl grid gap-2 border border-[#dadce0] bg-white p-4">
        <h2>新建项目</h2><form onSubmit={e=>{e.preventDefault();if(name.trim()){setResult("已创建 · "+name.trim());close()}}}><input autoFocus aria-label="项目名称" placeholder="项目名称" className="my-2 w-full rounded-lg border border-[#dadce0] px-3 py-2" value={name} onChange={e=>setName(e.target.value)}/><button disabled={!name.trim()} className={primary}>创建</button></form>
        <button  className="justify-self-end rounded-full px-3 py-1 text-sm text-[#1765cc] hover:bg-[#e8f0fe]" onClick={close}>取消</button>
      </motion.section>
    </motion.div>}</AnimatePresence>
  </main></MotionConfig>
}
