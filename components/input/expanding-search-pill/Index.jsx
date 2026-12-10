import React,{useState,useRef} from "react";
import {motion} from "motion/react";
import {Search,X} from "lucide-react";

const notes=["色彩手记","字体收藏","交互动效"];
export default function SearchPill(){
  const [open,setOpen]=useState(false),[query,setQuery]=useState("");
  const trigger=useRef(null), results=notes.filter(note=>note.includes(query.trim()));
  function close(){setOpen(false);setQuery("");requestAnimationFrame(()=>trigger.current?.focus());}
  return <div className="grid justify-items-center gap-3">
    <motion.div layout transition={{type:"spring",stiffness:360,damping:30}} className={"flex h-14 items-center gap-3 rounded-full border bg-white px-4 text-[#0b57d0] shadow-sm "+(open?"border-blue-500":"border-blue-100")}>
      {open?<><Search/><input autoFocus aria-label="搜索笔记" placeholder="搜索笔记" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Escape")close();}} className="w-40 text-slate-800 outline-none"/><button aria-label="清除并收起" onClick={close}><X size={18}/></button></>:<button ref={trigger} aria-label="搜索笔记" onClick={()=>setOpen(true)}><Search/></button>}
    </motion.div>
    {open&&<ul aria-live="polite" className="w-64 space-y-1 px-3 text-sm text-slate-600">{results.length?results.map(note=><li key={note}>{note}</li>):<li>没有匹配的笔记</li>}</ul>}
  </div>;
}
