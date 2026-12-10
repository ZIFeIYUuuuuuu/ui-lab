import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, animate } from "motion/react";
import { Check, LoaderCircle, Upload } from "lucide-react";

const pill =
  "relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium tracking-wide shadow-[0_5px_15px_-6px_#4977ab66] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600";

export default function StatefulSubmitPill() {
  const [state, setState] = useState("idle");
  useEffect(() => {
    if (state === "busy") {
      const timer = setTimeout(() => setState("saved"), 950);
      return () => clearTimeout(timer);
    }
  }, [state]);
  return (
    <motion.button
      layout
      disabled={state === "busy"}
      aria-label={state === "busy" ? "正在保存" : undefined}
      onClick={() => setState(state === "saved" ? "idle" : "busy")}
      className={pill + " h-14 bg-[#0b57d0] px-6 text-white"}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          layout="position"
          key={state}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className="flex items-center gap-3 whitespace-nowrap"
        >
          {state === "busy" ? (
            <LoaderCircle className="animate-spin" />
          ) : state === "saved" ? (
            <>
              <Check />
              已保存
            </>
          ) : (
            <>
              <Upload />
              提交变更
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
