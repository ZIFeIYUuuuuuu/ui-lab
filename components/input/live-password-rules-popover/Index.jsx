import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";

export default function LivePasswordRulesPopover() {
  const [value,setValue] = useState("");
  const rules = [["至少 8 位",value.length>=8],["含数字",/\d/.test(value)],["含大小写",/[a-z]/.test(value)&&/[A-Z]/.test(value)],["含符号",/[^a-zA-Z0-9\s]/.test(value)]];
  const count = rules.filter(([,ok])=>ok).length;
  return <section className="grid w-full max-w-[360px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <label className="text-lg font-medium" htmlFor="password">创建密码</label>
    <div className="h-1 overflow-hidden rounded bg-[#e8f0fe]"><motion.div className="h-full bg-[#1a73e8]" animate={{width:count*25+"%"}}/></div>
    <input id="password" autoComplete="new-password" type="password" placeholder="输入新密码" className="w-full rounded-xl border border-[#dadce0] px-3 py-2 outline-[#1a73e8]" value={value} onChange={e=>setValue(e.target.value)}/>
    <ul className="grid grid-cols-2 gap-2 rounded-xl bg-[#f8f9fa] p-3">{rules.map(([label,ok])=><li key={label} className={ok?"text-[#1a73e8]":"text-[#5f6368]"}><motion.span animate={{scale:ok?[0.75,1.2,1]:1}} className="inline-block w-5">{ok?<Check size={15}/>:"○"}</motion.span>{label}</li>)}</ul>
  </section>;
}
