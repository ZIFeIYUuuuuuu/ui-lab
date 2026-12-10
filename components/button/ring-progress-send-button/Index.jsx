import React, { useState } from "react";
import { motion } from "motion/react";

export default function RingProgressSendButton() {
  const [phase, setPhase] = useState("ready");
  const [percent, setPercent] = useState(0);
  const busy = phase === "sending";
  return <motion.button disabled={busy} className="h-14 rounded-full bg-[#1a73e8] px-8 font-medium text-white hover:bg-[#1765cc] cursor-pointer flex items-center gap-3"
    style={phase === "done" ? { background: "#d3e3fd", color: "#041e49" } : {}}
    whileTap={{ scale: 0.96 }} transition={{ type: "spring" }}
    onClick={() => { setPercent(0); setPhase("sending"); }}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {busy ? <><circle cx="12" cy="12" r="9" opacity=".25"/>
        <motion.circle cx="12" cy="12" r="9" transform="rotate(-90 12 12)" initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }} transition={{ duration: 1.35, ease: "linear" }}
          onUpdate={v => setPercent(Math.round(100 * v.pathLength))} onAnimationComplete={() => setPhase("done")}/></>
        : <path d={phase === "done" ? "m4 12 5 5L20 6" : "M3 4l18 8-18 8 3-8z M6 12h15"}/>}
    </svg>{busy ? percent + "%" : phase === "done" ? "已发送" : "发送消息"}
  </motion.button>;
}
