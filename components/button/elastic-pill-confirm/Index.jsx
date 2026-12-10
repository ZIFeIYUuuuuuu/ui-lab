import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export default function ElasticPillConfirm() {
  const [phase, setPhase] = useState("ready");
  useEffect(() => {
    if (phase !== "checking") return;
    const timer = setTimeout(() => setPhase("done"), 760);
    return () => clearTimeout(timer);
  }, [phase]);
  const busy = phase === "checking";
  return <motion.button layout disabled={busy} className="h-14 rounded-full bg-[#1a73e8] px-8 font-medium text-white hover:bg-[#1765cc] cursor-pointer overflow-hidden whitespace-nowrap px-0!"
    style={{ width: busy ? 56 : phase === "done" ? 136 : 164, borderRadius: 28,
      ...(phase === "done" && { background: "#d3e3fd", color: "#041e49" }) }}
    transition={{ type: "spring", stiffness: 380, damping: 24 }}
    aria-label={busy ? "校验中" : phase === "done" ? "已发布，点击复原" : "发布更新"}
    onClick={() => setPhase(phase === "done" ? "ready" : "checking")}>
    <motion.span layout className="inline-block">{busy ? "···" : phase === "done" ? "✓　已发布" : "↑　发布更新"}</motion.span>
  </motion.button>;
}
