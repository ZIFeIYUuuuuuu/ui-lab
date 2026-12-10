import React, { useState } from "react";
import { motion, animate } from "motion/react";
import { Sparkles, Check } from "lucide-react";

const pill =
  "relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--gm-muted)";

export default function ShimmerBeamCTA() {
  const [done, setDone] = useState(false);
  return (
    <motion.button
      className={pill + " overflow-hidden bg-(--gm-tonal) p-[2px] text-(--gm-tonal-ink)"}
      whileTap={{ scale: 0.94 }}
      onClick={() => setDone(!done)}
      aria-pressed={done}
    >
      <motion.span
        aria-hidden
        className="absolute aspect-square w-[120%]"
        style={{
          background:
            "conic-gradient(transparent 60%, #a8c7fa 82%, white 88%, transparent 95%)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />
      <span className="relative flex items-center gap-3 rounded-full bg-gradient-to-b from-(--gm-tonal) to-(--gm-tonal) hover:to-(--gm-tonal-hover) px-7 py-4">
        {done ? <Check /> : <Sparkles />}
        {done ? "已触发" : "触发灵感"}
      </span>
    </motion.button>
  );
}
