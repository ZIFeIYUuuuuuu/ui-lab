import React,{useState,useRef,useLayoutEffect} from "react";
import {AnimatePresence,motion,useReducedMotion} from "motion/react";

export default function Wizard(){
 const [step,setStep]=useState(0), [direction,setDirection]=useState(1);
 const [name,setName]=useState("形态研究"),[scope,setScope]=useState("个人");
 const active=useRef(null), [height,setHeight]=useState("auto");
 useLayoutEffect(()=>{
  const panel=active.current;
  const measure=()=>setHeight(panel.offsetHeight);
  measure();
  const observer=new ResizeObserver(measure);
  observer.observe(panel);
  return ()=>observer.disconnect();
 },[step]);
 const reduced=useReducedMotion();
 function move(next){setDirection(next>step?1:-1);setStep(next)}
 const titles=["命名项目","共享范围","确认配置","配置已生成"];
 const variants={enter:d=>({x:reduced?0:d*42,opacity:0}),center:{x:0,opacity:1},exit:d=>({x:reduced?0:-d*42,opacity:0})};
 return <><div className="bar"><strong>项目配置</strong><small>{String(Math.min(step+1,3)).padStart(2,"0")} / 03</small></div>
 <motion.div animate={{height}} style={{position:"relative",overflow:"hidden"}} transition={{duration:reduced?0:.25}}>
 <AnimatePresence initial={false} custom={direction} mode="popLayout"><motion.section ref={active} key={step} custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{duration:reduced?0:.22}} style={{padding:"16px 20px",width:"100%"}}>
 <h2>{titles[step]}</h2>{step===0?<input aria-label="项目名称" maxLength={40} value={name} onChange={e=>setName(e.target.value)}/>:step===1?<><p>选择可以查看此项目的成员。</p><select aria-label="可见范围" value={scope} onChange={e=>setScope(e.target.value)}><option>个人</option><option>团队</option></select></>:<p style={{overflowWrap:"anywhere"}}>{name} · {scope}可见</p>}</motion.section></AnimatePresence></motion.div>
 <div className="actions" style={{padding:"8px 20px 16px"}}><button disabled={step===0||step===3} onClick={()=>move(step-1)}>上一步</button><button style={{background:"var(--ui-fg)",color:"var(--ui-bg)"}} disabled={!name.trim()} onClick={()=>move(step===3?0:step+1)}>{["下一步 →","下一步 →","生成配置","重新配置"][step]}</button></div></>
}
