import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

const pill =
  "relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--gm-muted)";

export default function LiquidFillHoverButton() {
  const [done, setDone] = useState(false);
  return (
    <motion.button
      initial="rest"
      whileHover="fill"
      whileFocus="fill"
      whileTap={{ scale: 0.95 }}
      onClick={() => setDone(!done)}
      className={
        pill + " overflow-hidden border border-(--gm-border) bg-white px-8 py-4"
      }
    >
      <motion.span
        className="absolute inset-x-[-20%] top-0 h-[180%] rounded-[45%] bg-(--gm-tonal)"
        variants={{
          rest: { y: "65%", rotate: -9 },
          fill: { y: "-22%", rotate: 4 },
        }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      />
      <motion.span
        className="relative flex items-center gap-4"
        variants={{
          rest: { color: "#444746", x: 0 },
          fill: { color: "#041e49", x: 3 },
        }}
      >
        {done ? "已继续" : "继续探索"}
        {done ? <Check /> : <ArrowRight />}
      </motion.span>
    </motion.button>
  );
}
