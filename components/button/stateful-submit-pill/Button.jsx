import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, animate } from "motion/react";
import { Check, LoaderCircle, Upload } from "lucide-react";

const pill =
  "relative inline-flex cursor-pointer items-center justify-center rounded-full font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--gm-muted)";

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
      className={pill + " h-14 bg-(--gm-tonal) hover:bg-(--gm-tonal-hover) px-6 text-(--gm-tonal-ink)"}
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
