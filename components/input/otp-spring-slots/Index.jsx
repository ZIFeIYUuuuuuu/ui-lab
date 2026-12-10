import React,{useState,useRef} from "react";
import {motion} from "motion/react";
import {Check,RotateCcw} from "lucide-react";

export default function Slots(){
  const [digits,setDigits]=useState(()=>Array(6).fill("")),[focus,setFocus]=useState(0);
  const nodes=useRef([]), done=digits.every(Boolean);
  function insert(index,text){
    const values=text.replace(/\D/g,"").slice(0,6-index).split("");
    if(!values.length)return;
    const next=[...digits];next.splice(index,values.length,...values);setDigits(next);
    nodes.current[Math.min(5,index+values.length)]?.focus();
  }
  function reset(){setDigits(Array(6).fill(""));requestAnimationFrame(()=>nodes.current[0]?.focus());}
  return <section className="rounded-3xl border border-[#dadce0] bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
    <h2 className="mb-4 flex items-center gap-2 font-medium">{done&&<Check size={19} className="text-[#041e49]"/>}{done?"验证通过":"输入六位验证码"}</h2>
    <div className="flex gap-2">{digits.map((digit,i)=><motion.input key={i} ref={el=>{nodes.current[i]=el;}} readOnly={done} inputMode="numeric" aria-label={`第 ${i+1} 位`} value={digit}
      animate={{scale:focus===i&&!done?1.065:1}} transition={{type:"spring",stiffness:450,damping:15}} onFocus={e=>{setFocus(i);e.target.select();}}
      onChange={e=>{if(e.target.value)insert(i,e.target.value);else setDigits(digits.map((d,j)=>j===i?"":d));}}
      onPaste={e=>{e.preventDefault();if(!done)insert(i,e.clipboardData.getData("text"));}}
      onKeyDown={e=>{if(done||e.key!=="Backspace")return;e.preventDefault();const j=digits[i]?i:Math.max(0,i-1);setDigits(digits.map((d,k)=>k===j?"":d));nodes.current[j].focus();}}
      className={"h-12 w-9 rounded-xl border bg-[#f8fafd] text-center text-xl outline-none "+(focus===i&&!done?"border-[#dadce0] outline-1 outline-[#0b57d0] ring-2 ring-[#dee2e8]":"border-[#dadce0]")}/>)}</div>
    {done&&<button className="mt-4 flex items-center gap-2 text-sm text-[#041e49]" onClick={reset}><RotateCcw size={16}/>重新输入</button>}
  </section>;
}
