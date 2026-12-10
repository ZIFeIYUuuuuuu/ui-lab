import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";
export default function Work() {
  const [sent, set] = useState(false);
  return (
    <button
      onClick={() => set(true)}
      className="group relative isolate overflow-hidden rounded-full border-[5px] border-white bg-[#142b60] text-white px-6 py-3 shadow-lg active:scale-95"
    >
      <motion.i
        className="absolute -z-10 inset-0"
        style={{
          background:
            "radial-gradient(ellipse at bottom,#588cff,transparent 67%)",
          backgroundSize: "60% 100%",
          backgroundRepeat: "no-repeat",
        }}
        animate={{
          backgroundPosition: ["0% center", "100% center", "0% center"],
        }}
        transition={{ repeat: Infinity, duration: 4 }}
      />
      <i className="absolute inset-0 -z-10 translate-y-full rounded-full bg-white/15 transition-transform group-hover:translate-y-2" />
      <span className="flex items-center gap-3 font-medium">
        {sent ? "Request received" : "Work with us"}
        {sent ? (
          <Check size={17} />
        ) : (
          <ArrowUpRight
            size={17}
            className="group-hover:translate-x-1 transition-transform"
          />
        )}
      </span>
    </button>
  );
}
