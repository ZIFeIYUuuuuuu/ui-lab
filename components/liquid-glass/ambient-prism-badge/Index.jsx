import React, { useState } from "react";
import { motion } from "motion/react";
import { Gem as Icon } from "lucide-react";

export default function AmbientPrismBadge() {
  const [mode,set] = useState(0);
  return <motion.button whileHover={{boxShadow:"-3px 0 12px #70bfff55,3px 0 12px #a5efff44,inset 0 1px 2px #ffffff99"}} whileTap={{scale:.97}} onClick={()=>set((mode+1)%3)} className="flex items-center gap-4 rounded-full border border-blue-100/40 bg-gradient-to-br from-slate-600 via-slate-800 to-slate-950 px-6 py-3 text-blue-50 shadow-lg"><Icon size={25} strokeWidth={1.3}/><span className="w-14 text-center font-medium">{["运行中","待机","节能"][mode]}</span><span className={"size-2 rounded-full "+["bg-sky-300","bg-slate-400","bg-indigo-300"][mode]}/></motion.button>;
}
