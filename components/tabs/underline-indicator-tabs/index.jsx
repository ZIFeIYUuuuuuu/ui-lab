import React,{useId,useRef,useState} from 'react'
import {motion,useReducedMotion} from 'motion/react'
const inbox=[['全部',12,'设计评审邀请'],['未读',5,'新版组件待审阅'],['已归档',7,'上周项目回顾']]
export default function UnderlineTabs({items=inbox}){
 const [active,setActive]=useState(0),id=useId(),refs=useRef([]),reduce=useReducedMotion()
 return <><div role="tablist" aria-label="消息分类">{items.map(([name,count],i)=><button key={name} ref={el=>refs.current[i]=el} role="tab" id={id+i} aria-controls={id+'panel'+i} aria-selected={active===i} tabIndex={active===i?0:-1} onClick={()=>setActive(i)} onKeyDown={e=>{
 const targets={ArrowRight:(i+1)%items.length,ArrowLeft:(i+items.length-1)%items.length,Home:0,End:items.length-1}
 if(e.key in targets){e.preventDefault();setActive(targets[e.key]);refs.current[targets[e.key]].focus()}
 }}><span>{name}{i===active&&<motion.i layoutId={id+'line'} transition={{duration:reduce?0:.22}}/>}</span><small>{count}</small></button>)}</div>{items.map(([name,,content],i)=><div key={name} hidden={i!==active} role="tabpanel" tabIndex={0} id={id+'panel'+i} aria-labelledby={id+i}>{content}</div>)}</>
}
