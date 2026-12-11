import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { RotateCw } from "lucide-react";

export default function SlidePuzzleVerifyBar() {
  const [value,setValue] = useState(0);
  const [target,setTarget] = useState(72);
  const passed = Math.abs(value-target) <= 3;
  function reset() { setValue(0); setTarget(target === 72 ? 54 : 72); }
  return <section className="grid w-full max-w-[360px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <header className="flex items-center justify-between"><h2 className="text-lg font-medium">拼图验证</h2><button aria-label="刷新" onClick={reset}><RotateCw size={18}/></button></header>
    <div className="rounded-xl bg-[#e8f0fe] px-5 py-4"><div className="relative mr-8 h-8">
      <div style={{left:target+"%"}} className="absolute size-8 rotate-12 rounded-md border-2 border-dashed border-[#1a73e8]"/>
      <motion.div style={{left:value+"%"}} animate={{rotate:12,scale:passed?1.06:1}} className="absolute size-8 rounded-md bg-[#1a73e8]"/>
    </div></div>
    <input aria-label="拼图位置" type="range" min="0" max="100" value={value} disabled={passed} onChange={e=>setValue(Number(e.target.value))} className="w-full accent-[#1a73e8]" />
    <span role="status" className="text-[#1a73e8]">{passed?"✓ 验证通过":"拖动滑块，对齐虚线缺口"}</span>
  </section>;
}
