import React, { useState } from "react";
import { motion } from "motion/react";

export default function SpotlightLaunchAnnouncement() {
  const [started, start] = useState(false);
  return (
    <main
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.background = `radial-gradient(circle at ${e.clientX - r.left}px ${e.clientY - r.top}px,#e8f0fe,transparent 45%)`;
      }}
      onPointerLeave={(e) => (e.currentTarget.style.background = "")}
      className="w-full max-w-xl text-center py-5 rounded-3xl"
    >
      <span className="relative inline-block overflow-hidden rounded-full bg-[#e8f0fe] px-4 py-1 text-sm text-[#041e49]">
        2.0 正式发布 →
        <motion.i
          animate={{ left: ["-40%", "120%"] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
          className="absolute inset-y-0 w-8 skew-x-[-20deg] bg-white/50"
        />
      </span>
      <h1 className="my-5 text-[clamp(28px,5vw,48px)] tracking-tight">
        让灵感，即刻成形。
      </h1>
      <button
        className="rounded-full px-6 py-2 bg-[#1a73e8] text-white"
        onClick={() => start(true)}
      >
        立即体验
      </button>
      <div role="status" className="h-5 mt-2 text-sm">
        {started ? "体验已开启 ✓" : ""}
      </div>
    </main>
  );
}
