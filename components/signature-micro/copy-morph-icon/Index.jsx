import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Copy, Check, Terminal } from "lucide-react";


const command = "npm install motion";
export default function CopyMorph() {
  const [status, setStatus] = useState("");
  const timer = React.useRef();
  React.useEffect(() => () => clearTimeout(timer.current),[]);
  async function copy() {
    let copied = false;
    try { await navigator.clipboard.writeText(command); copied=true; }
    catch {
      const field=document.createElement("textarea");
      field.value=command; document.body.append(field); field.select();
      try { copied=document.execCommand("copy"); } finally { field.remove(); }
    }
    setStatus(copied?"已复制":"请手动复制");
    clearTimeout(timer.current); timer.current=setTimeout(() => setStatus(""),1800);
  }
  const Icon = status==="已复制"?Check:Copy;
  return <div className="relative rounded-3xl border border-[#dadce0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
    <div className="mb-4 flex items-center gap-2 text-xs text-[#5f6368]"><Terminal size={15}/>Terminal<button aria-label="复制命令" onClick={copy} className="ml-auto grid size-8 place-items-center rounded-lg bg-[#d3e3fd] hover:bg-[#c2d7fa] text-[#041e49]"><AnimatePresence mode="wait"><motion.span key={Icon===Check?"done":"copy"} initial={{rotate:-30,scale:.5}} animate={{rotate:0,scale:1}} exit={{rotate:30,scale:.5}}><Icon size={16}/></motion.span></AnimatePresence></button></div>
    <code className="rounded-lg bg-[#f0f4f9] px-3 py-2 text-sm">{command}</code><span role="status" className="absolute bottom-full right-2 mb-2 text-xs text-[#041e49]">{status}</span>
  </div>;
}
