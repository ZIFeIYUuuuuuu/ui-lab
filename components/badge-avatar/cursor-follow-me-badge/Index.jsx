import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function CursorFollowMeBadge() {
  const [following,setFollowing] = useState(false);
  return <section className="relative grid w-full max-w-[390px] gap-4 rounded-2xl border border-[#dadce0] bg-white p-5 text-sm text-[#202124]">
    <motion.div layout animate={{borderColor:following?"#1a73e8":"#dadce0"}} className="flex items-center gap-3 rounded-full border p-2 pr-4"><button aria-label="跟随林夏" aria-pressed={following} onClick={()=>setFollowing(true)} className="grid size-10 cursor-pointer place-items-center rounded-full bg-[#d3e3fd] text-[#041e49]">林</button><span>{following?"正在跟随 林夏 的视角":"自由浏览"}</span>{following && <button className="ml-auto cursor-pointer text-[#1a73e8]" onClick={()=>setFollowing(false)}>退出跟随</button>}</motion.div>
  </section>;
}
